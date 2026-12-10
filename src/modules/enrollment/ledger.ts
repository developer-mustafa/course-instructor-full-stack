import { and,eq,sql } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,discounts,enrollments,installmentPlans,notifications,payments,paymentTransactions } from "@/db/schema";
import { EnrollmentError } from "./service";

type LedgerChange =
  | {kind:"refund";id:string;reason:string}
  | {kind:"discount";id:string;amount:number;reason:string}
  | {kind:"installment";id:string;amount:number;dueOn:string};

export async function changeLedger(actorId:string,change:LedgerChange) {
  return database().transaction(async tx=>{
    const payment=change.kind==="refund"?await tx.query.payments.findFirst({where:eq(payments.id,change.id)}):undefined;
    if(change.kind==="refund" && !payment) throw new EnrollmentError("Payment not found.");
    const id=payment?.enrollmentId ?? change.id;
    const [record]=await tx.select().from(enrollments).where(eq(enrollments.id,id)).for("update");
    if(!record) throw new EnrollmentError("Enrollment not found.");
    if(change.kind==="refund") {
      const [refund]=await tx.update(payments).set({status:"REFUNDED"})
        .where(and(eq(payments.id,change.id),eq(payments.status,"VERIFIED"))).returning({id:payments.id});
      if(!refund) throw new EnrollmentError("Only a verified payment can be refunded.");
      await tx.insert(paymentTransactions).values({paymentId:refund.id,actorId,status:"REFUNDED",notes:change.reason});
      await tx.insert(notifications).values({userId:record.studentId,title:"Refund recorded",body:"The institution recorded a refund for one of your payments."});
    } else if(change.kind==="discount") {
      const balance=await tx.select({verified:sql<number>`coalesce(sum(${payments.amount}),0)::int`}).from(payments)
        .where(and(eq(payments.enrollmentId,id),eq(payments.status,"VERIFIED")));
      if(record.agreedAmount-change.amount<balance[0].verified) throw new EnrollmentError("Discount exceeds the balance.");
      const scheduled=await tx.select({total:sql<number>`coalesce(sum(${installmentPlans.amount}),0)::int`}).from(installmentPlans)
        .where(eq(installmentPlans.enrollmentId,id));
      if(record.agreedAmount-change.amount<scheduled[0].total) throw new EnrollmentError("The discount would reduce the fee below scheduled installments.");
      await tx.insert(discounts).values({enrollmentId:id,amount:change.amount,reason:change.reason});
      await tx.update(enrollments).set({agreedAmount:record.agreedAmount-change.amount}).where(eq(enrollments.id,id));
    } else {
      const scheduled=await tx.select({total:sql<number>`coalesce(sum(${installmentPlans.amount}),0)::int`}).from(installmentPlans)
        .where(eq(installmentPlans.enrollmentId,id));
      if(scheduled[0].total+change.amount>record.agreedAmount) throw new EnrollmentError("Installments exceed the agreed fee.");
      await tx.insert(installmentPlans).values({enrollmentId:id,amount:change.amount,dueOn:change.dueOn});
    }
    await tx.insert(auditLogs).values({actorId,operation:"ledger."+change.kind,entity:"enrollment",entityId:id,details:change});
  });
}

export async function studentBalances(studentId:string) {
  const db=database();
  const [sums,due]=await Promise.all([
    db.select({id:enrollments.id,agreed:enrollments.agreedAmount,
      verified:sql<number>`coalesce(sum(${payments.amount}),0)::int`}).from(enrollments)
      .leftJoin(payments,and(eq(payments.enrollmentId,enrollments.id),eq(payments.status,"VERIFIED")))
      .where(eq(enrollments.studentId,studentId)).groupBy(enrollments.id),
    db.select({id:installmentPlans.id,enrollmentId:installmentPlans.enrollmentId,dueOn:installmentPlans.dueOn,amount:installmentPlans.amount})
      .from(installmentPlans).innerJoin(enrollments,eq(enrollments.id,installmentPlans.enrollmentId))
      .where(eq(enrollments.studentId,studentId)).orderBy(installmentPlans.dueOn).limit(100),
  ]);
  return {sums,due};
}
