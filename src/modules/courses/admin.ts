import { asc, eq } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,batches,batchTeachers,courseCategories,courses,coursePricing,curriculumSections,curriculumTopics,lessons,userRoles,users } from "@/db/schema";

export async function catalogOptions() {
  return Promise.all([
    database().select().from(courseCategories).orderBy(asc(courseCategories.name)).limit(200),
    database().select().from(courses).orderBy(asc(courses.title)).limit(200),
    database().select().from(batches).orderBy(asc(batches.name)).limit(200),
    database().select().from(curriculumSections).orderBy(asc(curriculumSections.position)).limit(200),
    database().select().from(curriculumTopics).orderBy(asc(curriculumTopics.position)).limit(200),
    database().select({id:users.id,name:users.name}).from(users).innerJoin(userRoles,eq(userRoles.userId,users.id)).where(eq(userRoles.role,"TEACHER")).limit(200),
  ]);
}

type CatalogChange =
  | { kind:"category"; values:typeof courseCategories.$inferInsert }
  | { kind:"course"; values:typeof courses.$inferInsert; pricing: Omit<typeof coursePricing.$inferInsert,"courseId"> }
  | { kind:"batch"; values:typeof batches.$inferInsert }
  | { kind:"section"; values:typeof curriculumSections.$inferInsert }
  | { kind:"topic"; values:typeof curriculumTopics.$inferInsert }
  | { kind:"lesson"; values:typeof lessons.$inferInsert }
  | { kind:"teacher"; values:typeof batchTeachers.$inferInsert }
  | { kind:"courseStatus"; id:string; status:typeof courses.$inferInsert.status }
  | { kind:"batchStatus"; id:string; status:typeof batches.$inferInsert.status };

export async function saveCatalog(actorId:string, change:CatalogChange) {
  return database().transaction(async (tx) => {
    let saved: {id:string}[];
    switch (change.kind) {
      case "category": saved=await tx.insert(courseCategories).values(change.values).returning({id:courseCategories.id}); break;
      case "course":
        saved=await tx.insert(courses).values(change.values).returning({id:courses.id});
        await tx.insert(coursePricing).values({...change.pricing,courseId:saved[0].id});
        break;
      case "batch": {
        const course=await tx.query.courses.findFirst({where:eq(courses.id,change.values.courseId)});
        if(!course || (course.mode!=="HYBRID" && course.mode!==change.values.mode)) throw new Error("Batch mode is unavailable for this course");
        saved=await tx.insert(batches).values(change.values).returning({id:batches.id});
        break;
      }
      case "section": saved=await tx.insert(curriculumSections).values(change.values).returning({id:curriculumSections.id}); break;
      case "topic": saved=await tx.insert(curriculumTopics).values(change.values).returning({id:curriculumTopics.id}); break;
      case "lesson": saved=await tx.insert(lessons).values(change.values).returning({id:lessons.id}); break;
      case "teacher": {
        const teacher=await tx.query.userRoles.findFirst({where:eq(userRoles.userId,change.values.teacherId)});
        if (teacher?.role!=="TEACHER") throw new Error("Teacher role required");
        saved=await tx.insert(batchTeachers).values(change.values).onConflictDoNothing().returning({id:batchTeachers.id});
        break;
      }
      case "courseStatus": saved=await tx.update(courses).set({status:change.status}).where(eq(courses.id,change.id)).returning({id:courses.id}); break;
      case "batchStatus": saved=await tx.update(batches).set({status:change.status}).where(eq(batches.id,change.id)).returning({id:batches.id}); break;
    }
    if (saved[0]) await tx.insert(auditLogs).values({actorId,operation:"catalog." + change.kind,entity:change.kind,entityId:saved[0].id,details:{}});
  });
}
