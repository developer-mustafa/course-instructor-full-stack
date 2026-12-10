"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { changeClassStatus,saveGroup,scheduleClass } from "./service";

const urlSchema=z.url({protocol:/^https$/}).max(1000);
const datetime=z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).transform(value=>new Date(value + ":00+06:00")).pipe(z.date());
const fields=z.object({batchId:z.uuid(),title:z.string().trim().min(2).max(160),startsAt:datetime,endsAt:datetime,notes:z.string().trim().max(2000),
  platform:z.enum(["GOOGLE_MEET","ZOOM","OTHER"]),url:z.union([z.literal(""),urlSchema])});

export async function scheduleAction(form:FormData) {
  const actor=await requireActor(["TEACHER"]);
  const result=fields.safeParse(Object.fromEntries(form));
  if (!result.success || result.data.endsAt<=result.data.startsAt) redirect("/teacher/classes?message=Check+dates+and+meeting+details");
  const {url,platform,...input}=result.data;
  if (url && ((platform==="GOOGLE_MEET" && new URL(url).hostname!=="meet.google.com") ||
      (platform==="ZOOM" && !/^(?:[a-z0-9-]+\.)*zoom\.us$/.test(new URL(url).hostname)))) redirect("/teacher/classes?message=Use+the+meeting+provider+URL");
  try { await scheduleClass(actor.id,input,url?{url,platform}:undefined); }
  catch { redirect("/teacher/classes?message=Could+not+schedule.+Check+batch+assignment+and+time+conflicts."); }
  redirect("/teacher/classes?message=Class+scheduled");
}

export async function groupAction(form:FormData) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN"]);
  const result=z.object({batchId:z.uuid(),title:z.string().trim().min(2).max(160),url:urlSchema.refine(value=>new URL(value).hostname==="chat.whatsapp.com"),
    instructions:z.string().trim().max(2000),active:z.enum(["yes","no"]).transform(value=>value==="yes")}).safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/admin/classes?message=Enter+a+valid+WhatsApp+invitation");
  try { await saveGroup(actor.id,result.data); }
  catch { redirect("/admin/classes?message=Could+not+save+the+invitation"); }
  redirect("/admin/classes?message=Invitation+saved");
}

export async function classStatusAction(form:FormData) {
  const actor=await requireActor(["TEACHER","ADMIN","SUPER_ADMIN"]);
  const target=actor.role==="TEACHER"?"/teacher/classes":"/admin/classes";
  const data=z.object({id:z.uuid(),status:z.enum(["LIVE","COMPLETED","CANCELLED"])}).safeParse(Object.fromEntries(form));
  if(!data.success) redirect(target+"?message=Invalid+class+status");
  try { await changeClassStatus(actor.id,data.data.id,data.data.status,actor.role==="TEACHER"); }
  catch { redirect(target+"?message=Could+not+change+the+class+status"); }
  redirect(target+"?message=Class+status+saved");
}
