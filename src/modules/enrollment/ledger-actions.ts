"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { EnrollmentError } from "./service";
import { changeLedger } from "./ledger";

const id=z.uuid();
const reason=z.string().trim().min(3).max(500);
const amount=z.string().regex(/^\d{1,7}(\.\d{1,2})?$/).transform(value=>Math.round(Number(value)*100)).refine(value=>value>0);
const change=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("refund"),id,reason}),
  z.object({kind:z.literal("discount"),id,amount,reason}),
  z.object({kind:z.literal("installment"),id,amount,dueOn:z.iso.date()}),
]);
export async function ledgerAction(form:FormData) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN"]);
  const result=change.safeParse(Object.fromEntries(form));
  const returnTo="/admin/ledger?message=";
  if(!result.success) redirect(returnTo+"Check+the+ledger+fields");
  try { await changeLedger(actor.id,result.data); }
  catch(error) { redirect(returnTo+encodeURIComponent(error instanceof EnrollmentError?error.message:"Could not update the ledger.")); }
  redirect(returnTo+"Ledger+updated");
}
