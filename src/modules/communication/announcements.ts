import { and,eq } from "drizzle-orm";
import { database } from "@/db";
import { announcements,auditLogs,batchTeachers,enrollments,notifications,userRoles } from "@/db/schema";
export async function publishAnnouncement(actorId:string,teacher:boolean,scope:{batchId:string|null;title:string;body:string}) {
  return database().transaction(async tx=>{
    if(teacher) {
      if(!scope.batchId) throw new Error("Choose an assigned batch");
      const assignment=await tx.query.batchTeachers.findFirst({where:and(eq(batchTeachers.batchId,scope.batchId),eq(batchTeachers.teacherId,actorId))});
      if(!assignment) throw new Error("Batch scope required");
    }
    const [record]=await tx.insert(announcements).values({...scope,authorId:actorId}).returning({id:announcements.id});
    const audience=scope.batchId
      ? await tx.selectDistinct({id:enrollments.studentId}).from(enrollments).where(and(eq(enrollments.batchId,scope.batchId),eq(enrollments.status,"ACTIVE")))
      : await tx.select({id:userRoles.userId}).from(userRoles).where(eq(userRoles.role,"STUDENT"));
    for(let offset=0;offset<audience.length;offset+=250) {
      await tx.insert(notifications).values(audience.slice(offset,offset+250).map(({id})=>({userId:id,title:scope.title,body:scope.body})));
    }
    await tx.insert(auditLogs).values({actorId,operation:"announcement.publish",entity:"announcement",entityId:record.id,details:{batchId:scope.batchId}});
  });
}
