"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { defaults,saveWebsiteContent,type WebsitePage } from "./cms";
export async function cmsAction(form:FormData) {
  const actor=await requireActor(["SUPER_ADMIN"]);
  const data=z.object({
    slug:z.string().refine((value):value is WebsitePage=>Object.hasOwn(defaults,value)),title:z.string().trim().min(2).max(160),
    body:z.string().trim().min(10).max(8000),description:z.string().trim().max(240).transform(value=>value || null),
  }).safeParse(Object.fromEntries(form));
  if(!data.success) redirect("/admin/website?message=Check+the+page+content");
  try { await saveWebsiteContent(actor.id,data.data); }
  catch { redirect("/admin/website?message=The+page+could+not+be+saved"); }
  redirect("/admin/website?message=Page+saved");
}
