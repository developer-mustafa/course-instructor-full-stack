import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { database } from "@/db";
import { batchTeachers,batches,classSessions,courses,enrollments,meetingLinks,whatsappGroups } from "@/db/schema";

export function teacherBatches(userId?:string) {
  const query=database().select({id:batches.id,name:batches.name,course:courses.title})
    .from(batches).innerJoin(courses,eq(courses.id,batches.courseId));
  return userId ? query.innerJoin(batchTeachers,and(eq(batchTeachers.batchId,batches.id),eq(batchTeachers.teacherId,userId))).orderBy(batches.name).limit(100)
    : query.orderBy(batches.name).limit(100);
}
const classFields={id:classSessions.id,title:classSessions.title,startsAt:classSessions.startsAt,endsAt:classSessions.endsAt,status:classSessions.status,
  batch:batches.name,platform:meetingLinks.platform,notes:classSessions.notes};

export function assignedClasses(teacherId?:string) {
  const query=database().select(classFields).from(classSessions).innerJoin(batches,eq(batches.id,classSessions.batchId))
    .leftJoin(meetingLinks,eq(meetingLinks.classId,classSessions.id));
  return teacherId ? query.innerJoin(batchTeachers,and(eq(batchTeachers.batchId,batches.id),eq(batchTeachers.teacherId,teacherId))).orderBy(asc(classSessions.startsAt)).limit(100)
    : query.orderBy(asc(classSessions.startsAt)).limit(100);
}
export async function studentSchedule(studentId:string) {
  return Promise.all([
    database().select(classFields).from(classSessions).innerJoin(batches,eq(batches.id,classSessions.batchId))
      .leftJoin(meetingLinks,eq(meetingLinks.classId,classSessions.id))
      .innerJoin(enrollments,and(eq(enrollments.batchId,batches.id),eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE")))
      .orderBy(asc(classSessions.startsAt)).limit(100),
    database().select({id:whatsappGroups.id,title:whatsappGroups.title,batch:batches.name,instructions:whatsappGroups.instructions})
      .from(whatsappGroups).innerJoin(batches,eq(batches.id,whatsappGroups.batchId))
      .innerJoin(enrollments,and(eq(enrollments.batchId,batches.id),eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE")))
      .where(eq(whatsappGroups.active,true)).limit(100),
  ]);
}
export async function permittedLink(studentId:string,kind:"class"|"group",id:string) {
  if(kind==="class") {
    const [link]=await database().select({url:meetingLinks.url}).from(meetingLinks)
      .innerJoin(classSessions,eq(classSessions.id,meetingLinks.classId))
      .innerJoin(enrollments,and(eq(enrollments.batchId,classSessions.batchId),eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE")))
      .where(and(eq(classSessions.id,id),inArray(classSessions.status,["SCHEDULED","LIVE"])));
    return link?.url;
  }
  const [link]=await database().select({url:whatsappGroups.url}).from(whatsappGroups)
    .innerJoin(enrollments,and(eq(enrollments.batchId,whatsappGroups.batchId),eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE")))
    .where(and(eq(whatsappGroups.id,id),eq(whatsappGroups.active,true)));
  return link?.url;
}
export function dhaka(date:Date) {
  return new Intl.DateTimeFormat("en-BD",{timeZone:"Asia/Dhaka",dateStyle:"medium",timeStyle:"short"}).format(date);
}

export async function nextStudentClass(studentId:string) {
  const [session]=await database().select({title:classSessions.title,startsAt:classSessions.startsAt}).from(classSessions)
    .innerJoin(enrollments,and(eq(enrollments.batchId,classSessions.batchId),eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE")))
    .where(and(gte(classSessions.endsAt,new Date()),inArray(classSessions.status,["SCHEDULED","LIVE"])))
    .orderBy(asc(classSessions.startsAt)).limit(1);
  return session;
}
