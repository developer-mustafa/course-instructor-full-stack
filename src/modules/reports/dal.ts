import { and, eq, gte, lt, sql } from "drizzle-orm";
import { database } from "@/db";
import { batches,classAttendance,courses,enrollments,payments } from "@/db/schema";

export async function reportData(from:Date,to:Date) {
  const db=database();
  const [admissions,finances,attendance]=await Promise.all([
    db.select({course:courses.title,mode:batches.mode,total:sql<number>`count(*)::int`,
      active:sql<number>`count(*) filter (where ${enrollments.status}='ACTIVE')::int`})
      .from(enrollments).innerJoin(courses,eq(courses.id,enrollments.courseId)).innerJoin(batches,eq(batches.id,enrollments.batchId))
      .where(and(gte(enrollments.createdAt,from),lt(enrollments.createdAt,to))).groupBy(courses.title,batches.mode),
    db.select({course:courses.title,status:payments.status,total:sql<string>`sum(${payments.amount})::text`,
      month:sql<string>`to_char(${payments.paidAt} at time zone 'Asia/Dhaka', 'YYYY-MM')`})
      .from(payments).innerJoin(enrollments,eq(enrollments.id,payments.enrollmentId)).innerJoin(courses,eq(courses.id,enrollments.courseId))
      .where(and(gte(payments.paidAt,from),lt(payments.paidAt,to))).groupBy(courses.title,payments.status,sql`4`),
    db.select({status:classAttendance.status,total:sql<number>`count(*)::int`}).from(classAttendance)
      .where(and(gte(classAttendance.createdAt,from),lt(classAttendance.createdAt,to))).groupBy(classAttendance.status),
  ]);
  return {admissions,finances,attendance};
}
export function reportPeriod(input:{from?:string|null;to?:string|null}) {
  const format=/^\d{4}-\d{2}-\d{2}$/;
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dhaka"}).format(new Date());
  const from=input.from && format.test(input.from)?input.from:today.slice(0,7)+"-01";
  const to=input.to && format.test(input.to)?input.to:today;
  const starts=new Date(from+"T00:00:00+06:00");
  const ends=new Date(new Date(to+"T00:00:00+06:00").getTime()+86_400_000);
  return {from,to,starts,ends,valid:starts<ends && ends.getTime()-starts.getTime()<=366*86_400_000};
}
export function csvCell(value:unknown) {
  const text=String(value ?? "");
  const escaped=/^[\s]*[=+\-@]/.test(text)?"'"+text:text;
  return '"'+escaped.replaceAll('"','""')+'"';
}
