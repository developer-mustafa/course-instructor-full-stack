import { and,count,countDistinct,eq,gte,inArray,sql } from "drizzle-orm";
import { database } from "@/db";
import { batches,classSessions,courses,enrollments,payments,userRoles } from "@/db/schema";

export async function adminOverview() {
  const db=database();
  const month=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dhaka"}).format(new Date()).slice(0,7);
  const [students,catalog,batchTotals,admissions,classTotals,finance]=await Promise.all([
    db.select({value:count()}).from(userRoles).where(eq(userRoles.role,"STUDENT")),
    db.select({value:count()}).from(courses),
    db.select({value:count()}).from(batches).where(inArray(batches.status,["ACTIVE","FULL"])),
    db.select({
      active:countDistinct(sql`case when ${enrollments.status}='ACTIVE' then ${enrollments.studentId} end`),
      online:countDistinct(sql`case when ${enrollments.status}='ACTIVE' and ${enrollments.mode}='ONLINE' then ${enrollments.studentId} end`),
      offline:countDistinct(sql`case when ${enrollments.status}='ACTIVE' and ${enrollments.mode}='OFFLINE' then ${enrollments.studentId} end`),
      pending:sql<number>`count(*) filter (where ${enrollments.status}='PENDING')::int`,
    }).from(enrollments),
    db.select({value:count()}).from(classSessions).where(and(eq(classSessions.status,"SCHEDULED"),gte(classSessions.startsAt,new Date()))),
    db.select({
      pending:sql<number>`count(*) filter (where ${payments.status}='PENDING')::int`,
      revenue:sql<string>`coalesce(sum(${payments.amount}) filter (where ${payments.status}='VERIFIED' and ${payments.paidAt} >= ${new Date(month+"-01T00:00:00+06:00").toISOString()}::timestamptz),0)::text`,
    }).from(payments),
  ]);
  return {
    "Total students":students[0].value,"Active students":admissions[0].active,"Courses":catalog[0].value,
    "Active batches":batchTotals[0].value,"Online students":admissions[0].online,"Offline students":admissions[0].offline,
    "Upcoming classes":classTotals[0].value,"Pending admissions":admissions[0].pending,"Pending payments":finance[0].pending,
    monthlyRevenue:Number(finance[0].revenue),
  };
}
