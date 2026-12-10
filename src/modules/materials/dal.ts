import { and, eq, or, isNull } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,batches,batchTeachers,enrollments,studyMaterials } from "@/db/schema";
import { randomUUID } from "node:crypto";
import { uploadDocument } from "./storage";

const audience=(studentId:string)=>and(
    eq(enrollments.courseId,studyMaterials.courseId),eq(enrollments.studentId,studentId),eq(enrollments.status,"ACTIVE"),
    or(isNull(studyMaterials.batchId),eq(studyMaterials.batchId,enrollments.batchId)),
);
export function studentMaterials(studentId:string) {
  return database().selectDistinct({id:studyMaterials.id,title:studyMaterials.title,filename:studyMaterials.filename}).from(studyMaterials)
    .innerJoin(enrollments,audience(studentId)).where(eq(studyMaterials.published,true)).limit(100);
}
export async function allowedDocument(studentId:string,id:string) {
  const [row]=await database().selectDistinct({filename:studyMaterials.filename,key:studyMaterials.objectKey}).from(studyMaterials)
    .innerJoin(enrollments,audience(studentId)).where(and(eq(studyMaterials.id,id),eq(studyMaterials.published,true)));
  return row;
}
export async function saveMaterial(actorId:string,batchId:string,title:string,file:File,teacher:boolean) {
  const db=database();
  const batch=await db.query.batches.findFirst({where:eq(batches.id,batchId)});
  if(!batch) throw new Error("Batch not found");
  if(teacher && !await db.query.batchTeachers.findFirst({where:and(eq(batchTeachers.batchId,batchId),eq(batchTeachers.teacherId,actorId))})) throw new Error("Batch scope required");
  const objectKey="materials/" + randomUUID();
  await uploadDocument(objectKey,file);
  const filename=file.name.replace(/[\r\n/\\]/g,"_").slice(-140);
  await db.transaction(async tx=>{
    const [material]=await tx.insert(studyMaterials).values({batchId,courseId:batch.courseId,title,filename,objectKey,published:true}).returning({id:studyMaterials.id});
    await tx.insert(auditLogs).values({actorId,operation:"material.publish",entity:"material",entityId:material.id,details:{batchId}});
  });
}
