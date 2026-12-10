"use server";
import { requireActor } from "@/modules/auth/authorize";
import { redirect } from "next/navigation";
import { z } from "zod";
import { saveMaterial } from "./dal";
export async function materialAction(form:FormData) {
  const actor=await requireActor(["TEACHER","ADMIN","SUPER_ADMIN"]);
  const target=actor.role==="TEACHER"?"/teacher/materials":"/admin/materials";
  const data=z.object({batchId:z.uuid(),title:z.string().trim().min(2).max(150),file:z.instanceof(File)}).safeParse(Object.fromEntries(form));
  if(!data.success) redirect(target+"?message=Choose+a+batch+and+document");
  try { await saveMaterial(actor.id,data.data.batchId,data.data.title,data.data.file,actor.role==="TEACHER"); }
  catch { redirect(target+"?message=Upload+failed.+Check+storage+configuration,+document+format,+and+batch+access."); }
  redirect(target+"?message=Material+published");
}
