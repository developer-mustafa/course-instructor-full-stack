import { and,count,eq,inArray,ne } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,batches,courses,coursePricing,enrollments,notifications } from "@/db/schema";
import { EnrollmentError } from "./service";

export async function requestBatch(studentId:string,courseId:string,mode:"ONLINE"|"OFFLINE") {
  return database().transaction(async tx=>{
    const [course]=await tx.select().from(courses).where(eq(courses.id,courseId)).for("update");
    if(!course || course.status!=="PUBLISHED" || (course.mode!==mode && course.mode!=="HYBRID") || (course.deadline && course.deadline<new Date())) throw new EnrollmentError("This course is not accepting applications for that study mode.");
    const price=await tx.query.coursePricing.findFirst({where:eq(coursePricing.courseId,courseId)});
    if(!price) throw new EnrollmentError("Course pricing is unavailable.");
    const [record]=await tx.insert(enrollments).values({studentId,courseId,agreedAmount:price.amount,mode,status:"PENDING"})
      .onConflictDoNothing().returning({id:enrollments.id});
    if(!record) throw new EnrollmentError("You already have an application or enrollment for this course.");
    await tx.insert(auditLogs).values({actorId:studentId,operation:"enrollment.request_batch",entity:"enrollment",entityId:record.id,details:{mode}});
  });
}

const assignedStatuses=["PENDING","APPROVED","ACTIVE","SUSPENDED"];
const seatStatuses=["APPROVED","ACTIVE","SUSPENDED"] as const;
const transitions={
  ACTIVE:["SUSPENDED","COMPLETED","CANCELLED"],
  SUSPENDED:["ACTIVE","CANCELLED"],
  PENDING:["CANCELLED"],
  APPROVED:["CANCELLED"],
} as Record<string,string[]>;

type Change={kind:"batch";batchId:string}|{kind:"status";status:"ACTIVE"|"SUSPENDED"|"COMPLETED"|"CANCELLED"};

export async function changeEnrollment(actorId:string,id:string,change:Change) {
  return database().transaction(async tx=>{
    const candidate=await tx.query.enrollments.findFirst({where:eq(enrollments.id,id)});
    if(!candidate) throw new EnrollmentError("Enrollment not found.");
    await tx.select({id:courses.id}).from(courses).where(eq(courses.id,candidate.courseId)).for("update");
    const target=change.kind==="batch"?change.batchId:candidate.batchId;
    const [batch]=target?await tx.select().from(batches).where(eq(batches.id,target)).for("update"):[];
    const [record]=await tx.select().from(enrollments).where(eq(enrollments.id,id)).for("update");
    if(!record || record.batchId!==candidate.batchId) throw new EnrollmentError("The enrollment changed. Reload and try again.");
    if(change.kind==="batch") {
      if(!batch || batch.courseId!==record.courseId || !["UPCOMING","ACTIVE"].includes(batch.status) || !assignedStatuses.includes(record.status))
        throw new EnrollmentError("Choose an available batch for the same course.");
      const [{used}]=await tx.select({used:count()}).from(enrollments).where(and(eq(enrollments.batchId,batch.id),
        inArray(enrollments.status,[...seatStatuses]),ne(enrollments.id,id)));
      if(used>=batch.capacity) throw new EnrollmentError("The destination batch is full.");
      await tx.update(enrollments).set({batchId:batch.id,mode:batch.mode}).where(eq(enrollments.id,id));
      await tx.insert(notifications).values({userId:record.studentId,title:"Batch assignment",body:"Your assigned batch is "+batch.name+"."});
    } else {
      if(!transitions[record.status]?.includes(change.status) || (change.status==="ACTIVE" && (!batch || !["UPCOMING","ACTIVE","FULL"].includes(batch.status))))
        throw new EnrollmentError("This enrollment status change is unavailable.");
      await tx.update(enrollments).set({status:change.status}).where(eq(enrollments.id,id));
      await tx.insert(notifications).values({userId:record.studentId,title:"Enrollment update",body:"Your enrollment status changed to "+change.status.toLowerCase()+"."});
    }
    await tx.insert(auditLogs).values({actorId,operation:"enrollment."+change.kind,entity:"enrollment",entityId:id,details:change});
  });
}
