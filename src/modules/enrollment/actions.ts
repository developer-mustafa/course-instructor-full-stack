"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireReview } from "@/modules/auth/permissions";
import { requireActor } from "@/modules/auth/authorize";
import { apply, decideAdmission, EnrollmentError, reviewPayment, submitPayment } from "./service";

async function run(path:string, operation:()=>Promise<void>) {
  try { await operation(); }
  catch (error) {
    const message=error instanceof EnrollmentError?error.message:"The request could not be completed.";
    if (!(error instanceof EnrollmentError)) console.error("Enrollment operation failed");
    redirect(path + "?message=" + encodeURIComponent(message));
  }
  redirect(path + "?message=" + encodeURIComponent("Saved successfully."));
}

export async function applyAction(form:FormData) {
  const actor=await requireActor(["STUDENT"]);
  const id=z.uuid().safeParse(form.get("batch"));
  if (!id.success) redirect("/student/admission?message=Select+a+batch");
  return run("/student/admission",()=>apply(actor.id,id.data));
}

export async function paymentAction(form:FormData) {
  const actor=await requireActor(["STUDENT"]);
  const parsed=z.object({
    enrollmentId:z.uuid(),amount:z.string().regex(/^\d{1,7}(\.\d{1,2})?$/),
    method:z.enum(["BKASH","NAGAD","BANK_TRANSFER","CASH"]),
    reference:z.string().trim().min(3).max(100).toUpperCase(),
    paidOn:z.iso.date(),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/student/payments?message=Check+your+payment+details");
  const {enrollmentId,amount,method,reference,paidOn}=parsed.data;
  const paidAt=new Date(paidOn + "T00:00:00+06:00");
  const poisha=Math.round(Number(amount)*100);
  if (poisha<=0 || paidAt>new Date()) redirect("/student/payments?message=Check+your+payment+amount+and+date");
  return run("/student/payments",()=>submitPayment(actor.id,enrollmentId,{amount:poisha,method,reference,paidAt}));
}

export async function reviewAction(form:FormData) {
  const actor=await requireReview("payments.review");
  const path=actor.role==="STAFF"?"/staff/payments":"/admin/payments";
  const parsed=z.object({id:z.uuid(),status:z.enum(["VERIFIED","REJECTED"])}).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(path+"?message=Invalid+decision");
  return run(path,()=>reviewPayment(actor.id,parsed.data.id,parsed.data.status));
}

export async function admissionDecisionAction(form:FormData) {
  const actor=await requireReview("admissions.review");
  const path=actor.role==="STAFF"?"/staff/enrollments":"/admin/enrollments";
  const parsed=z.object({id:z.uuid(),status:z.enum(["ACTIVE","REJECTED"])}).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(path+"?message=Invalid+decision");
  return run(path,()=>decideAdmission(actor.id,parsed.data.id,parsed.data.status));
}
