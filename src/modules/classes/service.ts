import { and, eq, gt, lt, ne, or, sql } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,batchTeachers,classSessions,enrollments,meetingLinks,notifications,whatsappGroups } from "@/db/schema";

type ClassInput=Pick<typeof classSessions.$inferInsert,"batchId"|"title"|"startsAt"|"endsAt"|"notes">;
type Meeting=Pick<typeof meetingLinks.$inferInsert,"platform"|"url">;

export async function scheduleClass(teacherId:string,input:ClassInput,meeting?:Meeting) {
  return database().transaction(async tx=>{
    await tx.execute(sql`select pg_advisory_xact_lock(741, 1)`);
    const assignment=await tx.query.batchTeachers.findFirst({where:and(eq(batchTeachers.batchId,input.batchId),eq(batchTeachers.teacherId,teacherId))});
    if (!assignment) throw new Error("Teacher is not assigned to this batch");
    const conflict=await tx.query.classSessions.findFirst({where:and(
      or(eq(classSessions.batchId,input.batchId),eq(classSessions.teacherId,teacherId)),
      ne(classSessions.status,"CANCELLED"),lt(classSessions.startsAt,input.endsAt),gt(classSessions.endsAt,input.startsAt),
    )});
    if (conflict) throw new Error("This time overlaps an existing class");
    const [session]=await tx.insert(classSessions).values({...input,teacherId,status:"SCHEDULED"}).returning({id:classSessions.id});
    if (meeting) await tx.insert(meetingLinks).values({...meeting,classId:session.id});
    await tx.insert(auditLogs).values({actorId:teacherId,operation:"class.schedule",entity:"class",entityId:session.id,details:{}});
    const audience=await tx.select({id:enrollments.studentId}).from(enrollments).where(and(eq(enrollments.batchId,input.batchId),eq(enrollments.status,"ACTIVE")));
    if(audience.length) await tx.insert(notifications).values(audience.map(user=>({userId:user.id,title:"New scheduled class",body:input.title})));
  });
}

export async function saveGroup(actorId:string,input:typeof whatsappGroups.$inferInsert) {
  return database().transaction(async tx=>{
    const [saved]=await tx.insert(whatsappGroups).values(input).onConflictDoUpdate({
      target:whatsappGroups.batchId,set:{title:input.title,url:input.url,active:input.active,instructions:input.instructions},
    }).returning({id:whatsappGroups.id});
    await tx.insert(auditLogs).values({actorId,operation:"whatsapp.update",entity:"whatsapp",entityId:saved.id,details:{batchId:input.batchId,active:input.active}});
  });
}

export async function changeClassStatus(actorId:string,id:string,status:"LIVE"|"COMPLETED"|"CANCELLED",teacher:boolean) {
  return database().transaction(async tx=>{
    const [session]=await tx.select().from(classSessions).where(eq(classSessions.id,id)).for("update");
    if (!session || !["SCHEDULED","LIVE"].includes(session.status)) throw new Error("This class cannot be changed");
    if (teacher && !await tx.query.batchTeachers.findFirst({where:and(eq(batchTeachers.batchId,session.batchId),eq(batchTeachers.teacherId,actorId))})) throw new Error("Batch scope required");
    await tx.update(classSessions).set({status}).where(eq(classSessions.id,id));
    await tx.insert(auditLogs).values({actorId,operation:"class.status",entity:"class",entityId:id,details:{from:session.status,to:status}});
    if(status==="CANCELLED") {
      const audience=await tx.select({id:enrollments.studentId}).from(enrollments).where(and(eq(enrollments.batchId,session.batchId),eq(enrollments.status,"ACTIVE")));
      if(audience.length) await tx.insert(notifications).values(audience.map(user=>({userId:user.id,title:"Class cancelled",body:session.title})));
    }
  });
}
