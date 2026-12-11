"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { requireActor } from "@/modules/auth/authorize";
import { saveCatalog } from "./admin";

const title=z.string().trim().min(2).max(160);
const slug=z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const positive=z.coerce.number().int().min(1).max(100_000);
const amount=z.string().regex(/^\d{1,7}(\.\d{1,2})?$/).transform(value=>Math.round(Number(value)*100));
const discount=z.union([z.literal("").transform(()=>null),z.string().regex(/^\d{1,7}$/).transform(value=>Number(value)*100)]);
const courseStatus=z.enum(["DRAFT","PUBLISHED","CLOSED","ARCHIVED"]);
const batchStatus=z.enum(["UPCOMING","ACTIVE","FULL","COMPLETED","CANCELLED","ARCHIVED"]);
const item=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("category"),name:title,slug}),
  z.object({kind:z.literal("course"),title,slug,categoryId:z.uuid(),description:z.string().trim().min(10).max(5000),duration:title,totalMarks:positive,totalClasses:positive,capacity:positive,mode:z.enum(["ONLINE","OFFLINE","HYBRID"]),status:courseStatus,amount,coverUrl:z.union([z.literal(""),z.string().regex(/^\/media\/[a-z0-9_-]+\.(?:webp|jpe?g|png)$/i),z.url({protocol:/^https$/}).max(1000)]).transform(value=>value||null),discountAmount:discount,
    offerExpiresAt:z.union([z.literal(""),z.iso.date()]).transform(value=>value?new Date(value+"T23:59:59+06:00"):null),
    whatsappUrl:z.union([z.literal(""),z.url({protocol:/^https$/}).refine(value=>value.includes("chat.whatsapp.com")||value.includes("wa.me")).max(1000)]).transform(value=>value||null)}),
  z.object({kind:z.literal("batch"),courseId:z.uuid(),name:title,code:slug,mode:z.enum(["ONLINE","OFFLINE"]),startsOn:z.iso.date(),endsOn:z.iso.date(),capacity:positive,status:batchStatus,location:z.string().trim().max(200),routine:z.string().trim().max(1000)}),
  z.object({kind:z.literal("section"),courseId:z.uuid(),title,position:positive}),
  z.object({kind:z.literal("topic"),sectionId:z.uuid(),title,position:positive}),
  z.object({kind:z.literal("lesson"),topicId:z.uuid(),title,position:positive,classCount:z.coerce.number().int().min(0).max(1000)}),
  z.object({kind:z.literal("teacher"),batchId:z.uuid(),teacherId:z.uuid()}),
  z.object({kind:z.literal("courseStatus"),id:z.uuid(),status:courseStatus}),
  z.object({kind:z.literal("batchStatus"),id:z.uuid(),status:batchStatus}),
]);

export async function catalogAction(form:FormData) {
  const actor=await requireActor(["SUPER_ADMIN","ADMIN"]);
  const itemResult=item.safeParse(Object.fromEntries(form));
  if (!itemResult.success) redirect("/admin/catalog?message=Check+the+form+fields");
  const data=itemResult.data;
  try {
    if (data.kind==="course") {
      const {amount,...values}=data;
      if(values.discountAmount!==null && values.discountAmount>amount) throw new Error("Discount exceeds course fee");
      await saveCatalog(actor.id,{kind:data.kind,values,pricing:{amount}});
    } else if (data.kind==="batch") {
      if (data.endsOn<data.startsOn || (data.mode==="OFFLINE" && !data.location)) throw new Error("Invalid batch schedule or location");
      await saveCatalog(actor.id,{kind:data.kind,values:{...data,admissionOpen:true}});
    } else if (data.kind==="lesson") {
      await saveCatalog(actor.id,{kind:data.kind,values:{...data,published:true}});
    } else if (data.kind==="courseStatus" || data.kind==="batchStatus") {
      await saveCatalog(actor.id,data);
    } else {
      switch (data.kind) {
        case "category": await saveCatalog(actor.id,{kind:data.kind,values:data}); break;
        case "section": await saveCatalog(actor.id,{kind:data.kind,values:data}); break;
        case "topic": await saveCatalog(actor.id,{kind:data.kind,values:data}); break;
        case "teacher": await saveCatalog(actor.id,{kind:data.kind,values:data}); break;
      }
    }
  } catch {
    redirect("/admin/catalog?message=Could+not+save+this+record.+Check+for+duplicates+and+invalid+references.");
  }
  redirect("/admin/catalog?message=Saved+successfully");
}
