import { desc, eq } from "drizzle-orm";
import { database } from "@/db";
import { batches, courses, enrollments, payments, paymentReceipts, users } from "@/db/schema";

export function enrollmentRows(studentId?: string) {
  return database().select({
    id:enrollments.id,courseId:enrollments.courseId,student:users.name,course:courses.title,batch:batches.name,status:enrollments.status,amount:enrollments.agreedAmount,
  }).from(enrollments).innerJoin(users,eq(users.id,enrollments.studentId)).innerJoin(courses,eq(courses.id,enrollments.courseId))
    .leftJoin(batches,eq(batches.id,enrollments.batchId)).where(studentId?eq(enrollments.studentId,studentId):undefined)
    .orderBy(desc(enrollments.createdAt)).limit(100);
}

export function paymentRows(studentId?: string) {
  return database().select({
    id:payments.id, student:users.name, course:courses.title, amount:payments.amount, method:payments.method,
    status:payments.status, reference:payments.reference, receipt:paymentReceipts.number,
  }).from(payments).innerJoin(enrollments,eq(enrollments.id,payments.enrollmentId)).innerJoin(users,eq(users.id,enrollments.studentId))
    .innerJoin(courses,eq(courses.id,enrollments.courseId)).leftJoin(paymentReceipts,eq(paymentReceipts.paymentId,payments.id))
    .where(studentId?eq(enrollments.studentId,studentId):undefined).orderBy(desc(payments.createdAt)).limit(100);
}
