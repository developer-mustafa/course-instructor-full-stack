"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { publishAnnouncement } from "./announcements";
export async function announcementAction(form:FormData) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN","TEACHER"]);
  const target=actor.role==="TEACHER"?"/teacher/announcements":"/admin/announcements";
  const data=z.object({batchId:z.union([z.uuid(),z.literal("")]).transform(value=>value||null),title:z.string().trim().min(2).max(150),body:z.string().trim().min(2).max(4000)})
    .safeParse(Object.fromEntries(form));
  if(!data.success) redirect(target+"?message=Check+the+announcement+details");
  try { await publishAnnouncement(actor.id,actor.role==="TEACHER",data.data); }
  catch { redirect(target+"?message=Could+not+publish+this+announcement"); }
  redirect(target+"?message=Announcement+published");
}
