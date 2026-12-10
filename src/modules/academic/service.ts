import { randomUUID } from "node:crypto";
import { removeDocument,uploadDocument } from "@/modules/materials/storage";
import { and, eq } from "drizzle-orm";
import { database } from "@/db";
import { assignments,auditLogs,batches,batchTeachers,classAttendance,classSessions,curriculumSections,curriculumTopics,enrollments,examResults,exams,lessonProgress,lessons,submissionFeedback,submissions } from "@/db/schema";
type Transaction=Parameters<Parameters<ReturnType<typeof database>["transaction"]>[0]>[0];
type Operator={id:string;role:"TEACHER"|"ADMIN"|"SUPER_ADMIN"};

async function checkBatch(tx:Transaction,actor:Operator,batchId:string) {
  if(actor.role!=="TEACHER") return;
  const scope=await tx.query.batchTeachers.findFirst({where:and(eq(batchTeachers.batchId,batchId),eq(batchTeachers.teacherId,actor.id))});
  if(!scope) throw new Error("Batch scope required");
}
async function activeEnrollment(tx:Transaction,id:string,batchId?:string,studentId?:string) {
  const record=await tx.query.enrollments.findFirst({where:and(eq(enrollments.id,id),eq(enrollments.status,"ACTIVE"),
    batchId?eq(enrollments.batchId,batchId):undefined,studentId?eq(enrollments.studentId,studentId):undefined)});
  if(!record?.batchId) throw new Error("Active enrollment required");
  return record;
}
async function recordAudit(tx:Transaction,actorId:string,entity:string,entityId:string,details:Record<string,unknown>) {
  await tx.insert(auditLogs).values({actorId,operation:"academic.update",entity,entityId,details});
}

type AcademicChange =
  | {kind:"attendance";sessionId:string;enrollmentId:string;status:typeof classAttendance.$inferInsert.status}
  | {kind:"progress";lessonId:string;enrollmentId:string;completed:boolean}
  | {kind:"assignment";batchId:string;title:string;instructions:string;dueAt:Date;totalMarks:number}
  | {kind:"feedback";submissionId:string;feedback:string;marks:number;returned:boolean}
  | {kind:"exam";batchId:string;title:string;type:string;examDate:Date;totalMarks:number;passingMarks:number}
  | {kind:"result";examId:string;enrollmentId:string;marks:number}
  | {kind:"publish";examId:string};

export async function updateAcademic(actor:Operator,change:AcademicChange) {
  await database().transaction(async tx=>{
    switch(change.kind) {
      case "attendance": {
        const session=await tx.query.classSessions.findFirst({where:eq(classSessions.id,change.sessionId)});
        if (!session || session.status==="CANCELLED") throw new Error("Eligible class required");
        await checkBatch(tx,actor,session.batchId);
        await activeEnrollment(tx,change.enrollmentId,session.batchId);
        await tx.insert(classAttendance).values({classId:session.id,enrollmentId:change.enrollmentId,status:change.status,markedBy:actor.id})
          .onConflictDoUpdate({target:[classAttendance.classId,classAttendance.enrollmentId],set:{status:change.status,markedBy:actor.id}});
        await recordAudit(tx,actor.id,"attendance",session.id,{enrollmentId:change.enrollmentId,status:change.status});
        break;
      }
      case "progress": {
        const enrollment=await activeEnrollment(tx,change.enrollmentId);
        await checkBatch(tx,actor,enrollment.batchId!);
        const [lesson]=await tx.select({id:lessons.id}).from(lessons)
          .innerJoin(curriculumTopics,eq(curriculumTopics.id,lessons.topicId))
          .innerJoin(curriculumSections,eq(curriculumSections.id,curriculumTopics.sectionId))
          .where(and(eq(lessons.id,change.lessonId),eq(curriculumSections.courseId,enrollment.courseId),eq(lessons.published,true)));
        if(!lesson) throw new Error("Lesson scope required");
        await tx.insert(lessonProgress).values({lessonId:lesson.id,enrollmentId:enrollment.id,completed:change.completed,markedBy:actor.id})
          .onConflictDoUpdate({target:[lessonProgress.lessonId,lessonProgress.enrollmentId],set:{completed:change.completed,markedBy:actor.id}});
        await recordAudit(tx,actor.id,"progress",lesson.id,{enrollmentId:enrollment.id,completed:change.completed});
        break;
      }
      case "assignment": {
        await checkBatch(tx,actor,change.batchId);
        const [assignment]=await tx.insert(assignments).values({...change,published:true}).returning({id:assignments.id});
        await recordAudit(tx,actor.id,"assignment",assignment.id,{batchId:change.batchId});
        break;
      }
      case "feedback": {
        const [submission]=await tx.select({assignmentId:submissions.assignmentId,status:submissions.status}).from(submissions)
          .where(eq(submissions.id,change.submissionId)).for("update");
        if(!submission || !["SUBMITTED","LATE"].includes(submission.status)) throw new Error("Submission is not eligible for review");
        const assignment=await tx.query.assignments.findFirst({where:eq(assignments.id,submission.assignmentId)});
        if(!assignment || change.marks>assignment.totalMarks) throw new Error("Invalid marks");
        await checkBatch(tx,actor,assignment.batchId);
        await tx.update(submissions).set({status:change.returned?"RETURNED":"REVIEWED"}).where(eq(submissions.id,change.submissionId));
        await tx.insert(submissionFeedback).values({submissionId:change.submissionId,reviewerId:actor.id,feedback:change.feedback,marks:change.marks});
        await recordAudit(tx,actor.id,"submission",change.submissionId,{marks:change.marks});
        break;
      }
      case "exam": {
        await checkBatch(tx,actor,change.batchId);
        if(change.passingMarks>change.totalMarks) throw new Error("Passing marks exceed maximum");
        const [exam]=await tx.insert(exams).values({...change,published:false}).returning({id:exams.id});
        await recordAudit(tx,actor.id,"exam",exam.id,{batchId:change.batchId});
        break;
      }
      case "publish":
      case "result": {
        const [exam]=await tx.select().from(exams).where(eq(exams.id,change.examId)).for("update");
        if(!exam || exam.published) throw new Error("Draft exam required");
        await checkBatch(tx,actor,exam.batchId);
        if(change.kind==="publish") {
          if(actor.role==="TEACHER") throw new Error("Administrator publication required");
          await tx.update(exams).set({published:true}).where(eq(exams.id,exam.id));
          await recordAudit(tx,actor.id,"exam",exam.id,{published:true});
          break;
        }
        if(change.marks>exam.totalMarks) throw new Error("Invalid marks");
        await activeEnrollment(tx,change.enrollmentId,exam.batchId);
        await tx.insert(examResults).values({examId:exam.id,enrollmentId:change.enrollmentId,marks:change.marks})
          .onConflictDoUpdate({target:[examResults.examId,examResults.enrollmentId],set:{marks:change.marks}});
        await recordAudit(tx,actor.id,"exam",exam.id,{enrollmentId:change.enrollmentId,marks:change.marks});
        break;
      }
    }
  });
}

export async function submitAnswer(studentId:string,assignmentId:string,enrollmentId:string,answer:string,file?:File) {
  let objectKey:string|undefined;
  try {
    await database().transaction(async tx=>{
    const assignment=await tx.query.assignments.findFirst({where:and(eq(assignments.id,assignmentId),eq(assignments.published,true))});
    if(!assignment) throw new Error("Published assignment required");
    const enrollment=await activeEnrollment(tx,enrollmentId,assignment.batchId,studentId);
    const [existing]=await tx.select().from(submissions).where(and(eq(submissions.assignmentId,assignmentId),eq(submissions.enrollmentId,enrollment.id))).for("update");
    if(existing && existing.status!=="RETURNED") throw new Error("Your submission has already been received");
    if(file) {
      const suffix=file.name.split(".").at(-1)?.toLowerCase() ?? "";
      const key="submissions/"+randomUUID()+"."+suffix;
      await uploadDocument(key,file);
      objectKey=key;
    }
    const status=new Date()>assignment.dueAt?"LATE":"SUBMITTED";
    const [saved]=await tx.insert(submissions).values({assignmentId,enrollmentId:enrollment.id,answer,status,objectKey:objectKey??null})
      .onConflictDoUpdate({target:[submissions.assignmentId,submissions.enrollmentId],set:{answer,status,objectKey:objectKey??null},setWhere:eq(submissions.status,"RETURNED")})
      .returning({id:submissions.id});
    if(!saved) throw new Error("Your submission has already been received");
    await recordAudit(tx,studentId,"submission",saved.id,{status,priorObjectKey:existing?.objectKey??null});
    });
  } catch(error) {
    if(objectKey) {
      const stored=await database().query.submissions.findFirst({where:eq(submissions.objectKey,objectKey)}).then(row=>!!row,()=>true);
      if(!stored) await removeDocument(objectKey).catch(()=>undefined);
    }
    throw error;
  }
}

export function batchOptions(teacherId?:string) {
  const db=database();
  return teacherId ? db.select({id:batches.id,name:batches.name}).from(batches)
    .innerJoin(batchTeachers,and(eq(batchTeachers.batchId,batches.id),eq(batchTeachers.teacherId,teacherId))).limit(100)
    : db.select({id:batches.id,name:batches.name}).from(batches).limit(100);
}
