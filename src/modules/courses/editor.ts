import { and,count,eq,inArray } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,batches,courses,coursePricing,curriculumSections,curriculumTopics,enrollments,lessons } from "@/db/schema";

type CourseEdit=Pick<typeof courses.$inferInsert,"title"|"slug"|"description"|"duration"|"totalMarks"|"totalClasses"|"capacity"|"deadline"|"coverUrl"|"discountAmount"|"offerExpiresAt"|"whatsappUrl"|"status">;
type BatchEdit=Pick<typeof batches.$inferInsert,"name"|"code"|"startsOn"|"endsOn"|"capacity"|"location"|"routine"|"admissionOpen">;
export type CatalogEdit=
  | {kind:"course";id:string;values:CourseEdit;amount:number;installmentAmount:number|null}
  | {kind:"batch";id:string;values:BatchEdit}
  | {kind:"section"|"topic";id:string;values:{title:string;position:number}}
  | {kind:"lesson";id:string;values:{title:string;position:number;classCount:number;durationMinutes:number|null;published:boolean}};

export async function editOptions() {
  const db=database();
  return Promise.all([
    db.select().from(courses).leftJoin(coursePricing,eq(coursePricing.courseId,courses.id)).orderBy(courses.title).limit(100),
    db.select().from(batches).orderBy(batches.name).limit(100),
    db.select().from(curriculumSections).orderBy(curriculumSections.position).limit(100),
    db.select().from(curriculumTopics).orderBy(curriculumTopics.position).limit(100),
    db.select().from(lessons).orderBy(lessons.position).limit(200),
  ]);
}

const seatStatuses=["ACTIVE","APPROVED","SUSPENDED"] as const;
export async function updateCatalog(actorId:string,change:CatalogEdit) {
  return database().transaction(async tx=>{
    const {id,kind}=change;
    let updated:{id:string}[];
    switch(change.kind) {
      case "course": {
        await tx.select({id:courses.id}).from(courses).where(eq(courses.id,id)).for("update");
        const [occupied]=await tx.select({value:count()}).from(enrollments).where(and(eq(enrollments.courseId,id),inArray(enrollments.status,[...seatStatuses])));
        if(change.values.capacity<occupied.value) throw new Error("Capacity must cover existing enrollments");
        updated=await tx.update(courses).set(change.values).where(eq(courses.id,id)).returning({id:courses.id});
        if(updated.length) await tx.insert(coursePricing).values({courseId:id,amount:change.amount,installmentAmount:change.installmentAmount}).onConflictDoUpdate({
          target:coursePricing.courseId,set:{amount:change.amount,installmentAmount:change.installmentAmount},
        });
        break;
      }
      case "batch": {
        const [batch]=await tx.select().from(batches).where(eq(batches.id,id)).for("update");
        if(!batch || (batch.mode==="OFFLINE" && !change.values.location)) throw new Error("Offline batches require a classroom");
        const [occupied]=await tx.select({value:count()}).from(enrollments).where(and(eq(enrollments.batchId,id),inArray(enrollments.status,[...seatStatuses])));
        if(change.values.capacity<occupied.value) throw new Error("Capacity must cover existing enrollments");
        updated=await tx.update(batches).set(change.values).where(eq(batches.id,id)).returning({id:batches.id});
        break;
      }
      case "section": updated=await tx.update(curriculumSections).set(change.values).where(eq(curriculumSections.id,id)).returning({id:curriculumSections.id}); break;
      case "topic": updated=await tx.update(curriculumTopics).set(change.values).where(eq(curriculumTopics.id,id)).returning({id:curriculumTopics.id}); break;
      case "lesson": updated=await tx.update(lessons).set(change.values).where(eq(lessons.id,id)).returning({id:lessons.id}); break;
      default: throw new Error("Unknown catalog record");
    }
    if(!updated.length) throw new Error("Record not found");
    await tx.insert(auditLogs).values({actorId,operation:"catalog.edit",entity:kind,entityId:id,details:{}});
  });
}
