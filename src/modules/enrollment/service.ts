import { and, count, eq, inArray, ne, sql } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs, batches, courses, coursePricing, enrollments, notifications, payments, paymentReceipts, paymentTransactions } from "@/db/schema";

export class EnrollmentError extends Error {}

const openBatch = ["UPCOMING", "ACTIVE"];
const occupied = ["APPROVED", "ACTIVE", "SUSPENDED"] as const;

export async function apply(studentId: string, batchId: string) {
  return database().transaction(async (tx) => {
    const batch = await tx.query.batches.findFirst({where:eq(batches.id,batchId)});
    if (!batch) throw new EnrollmentError("That batch is unavailable.");
    const [course] = await tx.select().from(courses).where(eq(courses.id,batch.courseId)).for("update");
    const [lockedBatch] = await tx.select().from(batches).where(eq(batches.id,batch.id)).for("update");
    if (!course || course.status !== "PUBLISHED" || (course.deadline && course.deadline < new Date()) ||
      !lockedBatch || !lockedBatch.admissionOpen || !openBatch.includes(lockedBatch.status) ||
      (course.mode !== "HYBRID" && course.mode !== lockedBatch.mode)) throw new EnrollmentError("Admissions are closed for that batch.");
    const [{used}] = await tx.select({used:count()}).from(enrollments).where(and(eq(enrollments.batchId,batch.id),inArray(enrollments.status,[...occupied])));
    if (used >= lockedBatch.capacity) throw new EnrollmentError("That batch is full.");
    const pricing = await tx.query.coursePricing.findFirst({where:eq(coursePricing.courseId,course.id)});
    if (!pricing) throw new EnrollmentError("The institution has not set a fee for that course.");
    const [record] = await tx.insert(enrollments).values({
      studentId, courseId:course.id, batchId:batch.id, mode:lockedBatch.mode, agreedAmount:pricing.amount, status:"PENDING",
    }).onConflictDoNothing().returning({id:enrollments.id});
    if (!record) throw new EnrollmentError("You already have an open application or enrollment for this course.");
    await tx.insert(auditLogs).values({actorId:studentId,operation:"enrollment.apply",entity:"enrollment",entityId:record.id,details:{}});
  });
}

type Payment = Pick<typeof payments.$inferInsert,"amount"|"method"|"reference"|"paidAt">;

export async function submitPayment(studentId:string, enrollmentId:string, payment:Payment) {
  return database().transaction(async (tx) => {
    const record=await tx.query.enrollments.findFirst({where:and(eq(enrollments.id,enrollmentId),eq(enrollments.studentId,studentId),inArray(enrollments.status,["PENDING","APPROVED","ACTIVE"]))});
    if (!record) throw new EnrollmentError("Choose one of your open enrollments.");
    const [created]=await tx.insert(payments).values({...payment,enrollmentId,status:"PENDING"})
      .onConflictDoNothing().returning({id:payments.id});
    if (!created) throw new EnrollmentError("This payment reference has already been submitted.");
    await tx.insert(paymentTransactions).values({paymentId:created.id,actorId:studentId,status:"PENDING"});
    await tx.insert(auditLogs).values({actorId:studentId,operation:"payment.submit",entity:"payment",entityId:created.id,details:{}});
  });
}

export async function reviewPayment(actorId:string, paymentId:string, decision:"VERIFIED"|"REJECTED") {
  return database().transaction(async (tx) => {
    const payment=await tx.query.payments.findFirst({where:eq(payments.id,paymentId)});
    if (!payment) throw new EnrollmentError("Payment not found.");
    const [enrollment]=await tx.select().from(enrollments).where(eq(enrollments.id,payment.enrollmentId)).for("update");
    if (!enrollment) throw new EnrollmentError("Enrollment not found.");
    if (decision==="VERIFIED") {
      const [{total}]=await tx.select({total:sql<number>`coalesce(sum(${payments.amount}),0)::int`}).from(payments)
        .where(and(eq(payments.enrollmentId,enrollment.id),eq(payments.status,"VERIFIED")));
      if (total + payment.amount > enrollment.agreedAmount) throw new EnrollmentError("The payment exceeds the outstanding balance.");
    }
    const [reviewed]=await tx.update(payments).set({
      status:decision, verifiedAt:decision==="VERIFIED"?new Date():null, verifiedBy:decision==="VERIFIED"?actorId:null,
    }).where(and(eq(payments.id,paymentId),eq(payments.status,"PENDING"))).returning({id:payments.id});
    if (!reviewed) throw new EnrollmentError("This payment has already been reviewed.");
    if (decision==="VERIFIED") await tx.insert(paymentReceipts).values({paymentId,number:"GEP-" + paymentId});
    await tx.insert(paymentTransactions).values({paymentId,actorId,status:decision});
    await tx.insert(auditLogs).values({actorId,operation:"payment.review",entity:"payment",entityId:paymentId,details:{decision}});
    await tx.insert(notifications).values({userId:enrollment.studentId,title:"Payment review",body:"Your payment was " + decision.toLowerCase() + "."});
  });
}

export async function decideAdmission(actorId:string, enrollmentId:string, decision:"ACTIVE"|"REJECTED") {
  return database().transaction(async (tx) => {
    const candidate=await tx.query.enrollments.findFirst({where:eq(enrollments.id,enrollmentId)});
    if (!candidate) throw new EnrollmentError("Enrollment not found.");
    if (!candidate.batchId && decision==="ACTIVE") throw new EnrollmentError("Assign a batch first.");
    const [course]=await tx.select().from(courses).where(eq(courses.id,candidate.courseId)).for("update");
    const [batch]=candidate.batchId?await tx.select().from(batches).where(eq(batches.id,candidate.batchId)).for("update"):[];
    const [record]=await tx.select().from(enrollments).where(eq(enrollments.id,enrollmentId)).for("update");
    if (!record || record.batchId!==candidate.batchId || record.status!=="PENDING") throw new EnrollmentError("This admission is no longer pending.");
    if (decision==="ACTIVE") {
      if (!batch || !course || !batch.admissionOpen || !openBatch.includes(batch.status) || course.status!=="PUBLISHED") throw new EnrollmentError("This batch or course is closed.");
      const [{batchUsed, courseUsed}]=await tx.select({
        batchUsed:sql<number>`count(*) filter (where ${enrollments.batchId} = ${batch.id})::int`,courseUsed:count(),
      }).from(enrollments).where(and(eq(enrollments.courseId,course.id),inArray(enrollments.status,[...occupied]),ne(enrollments.id,record.id)));
      if (batchUsed>=batch.capacity || courseUsed>=course.capacity) throw new EnrollmentError("Enrollment capacity has been reached.");
      const verified=await tx.query.payments.findFirst({where:and(eq(payments.enrollmentId,record.id),eq(payments.status,"VERIFIED"))});
      if (record.agreedAmount>0 && !verified) throw new EnrollmentError("Verify a payment before activating the admission.");
    }
    await tx.update(enrollments).set({status:decision}).where(eq(enrollments.id,record.id));
    await tx.insert(auditLogs).values({actorId,operation:"enrollment.review",entity:"enrollment",entityId:record.id,details:{decision}});
    await tx.insert(notifications).values({userId:record.studentId,title:"Admission decision",body:decision==="ACTIVE"?"Your admission is approved and your workspace is active.":"Your admission application was declined."});
  });
}
