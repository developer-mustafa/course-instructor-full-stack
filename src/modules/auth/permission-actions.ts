"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { requireActor } from "./authorize";
import { grantStaff } from "./permissions";
export async function staffGrantAction(form:FormData) {
  const actor=await requireActor(["SUPER_ADMIN"]);
  const input=z.object({key:z.enum(["admissions.review","payments.review"]),enabled:z.enum(["yes","no"])}).safeParse(Object.fromEntries(form));
  if(!input.success) redirect("/admin/permissions?message=Choose+a+valid+permission");
  await grantStaff(actor.id,input.data.key,input.data.enabled==="yes");
  redirect("/admin/permissions?message=Permission+saved");
}
