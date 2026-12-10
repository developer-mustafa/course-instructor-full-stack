import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { database } from "@/db";
import { assignments,batchTeachers,classAttendance,classSessions,curriculumSections,curriculumTopics,enrollments,examResults,exams,lessonProgress,lessons,submissionFeedback,submissions,users } from "@/db/schema";
import { batchOptions } from "./service";

export async function academicOptions(teacherId?:string) {
  const batches=await batchOptions(teacherId);
  const ids=batches.map(batch=>batch.id);
  const db=database();
  const [students,sessions,curriculum,examinations,answers]=await Promise.all([
    db.select({id:enrollments.id,name:users.name,batchId:enrollments.batchId}).from(enrollments)
      .innerJoin(users,eq(enrollments.studentId,users.id))
      .where(and(inArray(enrollments.batchId,ids),eq(enrollments.status,"ACTIVE"))).limit(200),
    db.select({id:classSessions.id,title:classSessions.title,batchId:classSessions.batchId}).from(classSessions)
      .where(inArray(classSessions.batchId,ids)).orderBy(desc(classSessions.startsAt)).limit(100),
    db.select({id:lessons.id,title:lessons.title,section:curriculumSections.title}).from(lessons)
      .innerJoin(curriculumTopics,eq(curriculumTopics.id,lessons.topicId))
      .innerJoin(curriculumSections,eq(curriculumSections.id,curriculumTopics.sectionId))
      .where(and(eq(lessons.published,true),inArray(curriculumSections.courseId,
        db.selectDistinct({courseId:enrollments.courseId}).from(enrollments).where(inArray(enrollments.batchId,ids))))).limit(200),
    db.select({id:exams.id,title:exams.title,batchId:exams.batchId,totalMarks:exams.totalMarks}).from(exams)
      .where(and(inArray(exams.batchId,ids),eq(exams.published,false))).limit(100),
    db.select({id:submissions.id,answer:submissions.answer,status:submissions.status,hasDocument:sql<boolean>`${submissions.objectKey} is not null`,title:assignments.title,student:users.name,maximum:assignments.totalMarks})
      .from(submissions).innerJoin(assignments,eq(assignments.id,submissions.assignmentId))
      .innerJoin(enrollments,eq(enrollments.id,submissions.enrollmentId)).innerJoin(users,eq(users.id,enrollments.studentId))
      .where(and(inArray(assignments.batchId,ids),inArray(submissions.status,["SUBMITTED","LATE"]))).limit(100),
  ]);
  return {batches,students,sessions,curriculum,examinations,answers};
}

export async function studentAcademics(studentId:string) {
  const db=database();
  const own=and(eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE"));
  const latestFeedback=db.selectDistinctOn([submissionFeedback.submissionId],{
    submissionId:submissionFeedback.submissionId,feedback:submissionFeedback.feedback,marks:submissionFeedback.marks,
  }).from(submissionFeedback).orderBy(submissionFeedback.submissionId,desc(submissionFeedback.createdAt)).as("latest_feedback");
  return Promise.all([
    db.select({id:assignments.id,enrollmentId:enrollments.id,title:assignments.title,instructions:assignments.instructions,dueAt:assignments.dueAt,
      status:submissions.status,submissionId:submissions.id,hasDocument:sql<boolean>`${submissions.objectKey} is not null`,feedback:latestFeedback.feedback,marks:latestFeedback.marks,totalMarks:assignments.totalMarks})
      .from(enrollments).innerJoin(assignments,eq(assignments.batchId,enrollments.batchId))
      .leftJoin(submissions,and(eq(submissions.assignmentId,assignments.id),eq(submissions.enrollmentId,enrollments.id)))
      .leftJoin(latestFeedback,eq(latestFeedback.submissionId,submissions.id))
      .where(and(own,eq(assignments.published,true))).orderBy(desc(assignments.dueAt)).limit(100),
    db.select({id:examResults.id,title:exams.title,marks:examResults.marks,total:exams.totalMarks,passing:exams.passingMarks})
      .from(enrollments).innerJoin(examResults,eq(examResults.enrollmentId,enrollments.id))
      .innerJoin(exams,eq(exams.id,examResults.examId))
      .where(and(own,eq(exams.published,true))).orderBy(desc(exams.examDate)).limit(100),
    db.select({id:classAttendance.id,title:classSessions.title,date:classSessions.startsAt,status:classAttendance.status})
      .from(enrollments).innerJoin(classAttendance,eq(classAttendance.enrollmentId,enrollments.id))
      .innerJoin(classSessions,eq(classSessions.id,classAttendance.classId)).where(own).orderBy(desc(classSessions.startsAt)).limit(100),
    db.select({id:curriculumSections.id,title:curriculumSections.title,total:sql<number>`count(${lessons.id})::int`,
      completed:sql<number>`count(*) filter (where ${lessonProgress.completed})::int`})
      .from(enrollments).innerJoin(curriculumSections,eq(curriculumSections.courseId,enrollments.courseId))
      .innerJoin(curriculumTopics,eq(curriculumTopics.sectionId,curriculumSections.id))
      .innerJoin(lessons,and(eq(lessons.topicId,curriculumTopics.id),eq(lessons.published,true)))
      .leftJoin(lessonProgress,and(eq(lessonProgress.enrollmentId,enrollments.id),eq(lessonProgress.lessonId,lessons.id)))
      .where(own).groupBy(curriculumSections.id).orderBy(curriculumSections.position),
  ]);
}

export async function allowedSubmissionDocument(actor:{id:string;role:string},id:string) {
  const db=database();
  const query=db.select({key:submissions.objectKey}).from(submissions)
    .innerJoin(assignments,eq(assignments.id,submissions.assignmentId))
    .innerJoin(enrollments,eq(enrollments.id,submissions.enrollmentId));
  if(actor.role==="STUDENT") {
    const [row]=await query.where(and(eq(submissions.id,id),eq(enrollments.studentId,actor.id),eq(enrollments.status,"ACTIVE")));
    return row?.key;
  }
  if(actor.role==="TEACHER") {
    const [row]=await query.innerJoin(batchTeachers,and(eq(batchTeachers.batchId,assignments.batchId),eq(batchTeachers.teacherId,actor.id))).where(eq(submissions.id,id));
    return row?.key;
  }
  if(actor.role==="ADMIN" || actor.role==="SUPER_ADMIN") {
    const [row]=await query.where(eq(submissions.id,id));
    return row?.key;
  }
}
