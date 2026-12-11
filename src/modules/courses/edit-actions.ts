"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { updateCatalog,type CatalogEdit } from "./editor";

const id=z.uuid();
const title=z.string().trim().min(2).max(160);
const slug=z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const count=z.string().regex(/^\d{1,5}$/).transform(Number);
const positive=count.refine(value=>value>0);
const amount=z.string().regex(/^\d{1,7}(\.\d{1,2})?$/).transform(value=>Math.round(Number(value)*100));
const discount=z.union([z.literal("").transform(()=>null),z.string().regex(/^\d{1,7}$/).transform(value=>Number(value)*100)]);
const formSchema=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("course"),id,title,slug,description:z.string().trim().min(10).max(5000),duration:title,totalMarks:positive,totalClasses:positive,
    capacity:positive,deadline:z.union([z.literal(""),z.iso.date()]).transform(value=>value?new Date(value+"T23:59:59+06:00"):null),
    status:z.enum(["DRAFT","PUBLISHED","CLOSED","ARCHIVED"]),
    coverUrl:z.union([z.literal(""),z.string().regex(/^\/media\/[a-z0-9_-]+\.(?:webp|jpe?g|png)$/i),z.url({protocol:/^https$/}).max(1000)]).transform(value=>value||null),amount,
    discountAmount:discount,offerExpiresAt:z.union([z.literal(""),z.iso.date()]).transform(value=>value?new Date(value+"T23:59:59+06:00"):null),
    whatsappUrl:z.union([z.literal(""),z.url({protocol:/^https$/}).refine(value=>value.includes("chat.whatsapp.com")||value.includes("wa.me")).max(1000)]).transform(value=>value||null),
    installmentAmount:z.union([z.literal("").transform(()=>null),amount.refine(value=>value>0)])}),
  z.object({kind:z.literal("batch"),id,name:title,code:slug,startsOn:z.iso.date(),endsOn:z.iso.date(),capacity:positive,
    location:z.string().trim().max(200),routine:z.string().trim().max(1000),admissionOpen:z.enum(["yes","no"]).transform(value=>value==="yes")}),
  z.object({kind:z.literal("section"),id,title,position:positive}),
  z.object({kind:z.literal("topic"),id,title,position:positive}),
  z.object({kind:z.literal("lesson"),id,title,position:positive,classCount:count,durationMinutes:z.union([z.literal("").transform(()=>null),positive]),
    published:z.enum(["yes","no"]).transform(value=>value==="yes")}),
]);
export async function editCatalogAction(form:FormData) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN"]);
  const result=formSchema.safeParse(Object.fromEntries(form));
  if(!result.success) redirect("/admin/catalog/edit?message=Check+the+catalog+fields");
  const row=result.data;
  try {
    let change:CatalogEdit;
    if(row.kind==="course") {
      const {id,kind,amount,installmentAmount,...values}=row;
      if(installmentAmount!==null && installmentAmount>amount) throw new Error("Installment exceeds price");
      if(values.discountAmount!==null && values.discountAmount!==undefined && values.discountAmount>amount) throw new Error("Discount exceeds price");
      change={id,kind,amount,installmentAmount,values};
    } else if(row.kind==="batch") {
      const {id,kind,...values}=row;
      if(values.endsOn<values.startsOn) throw new Error("Check batch dates");
      change={id,kind,values};
    } else if(row.kind==="lesson") {
      const {id,kind,...values}=row;
      change={id,kind,values};
    } else {
      const {id,kind,...values}=row;
      change={id,kind,values};
    }
    await updateCatalog(actor.id,change);
  } catch {
    redirect("/admin/catalog/edit?message=Could+not+save.+Check+capacity,+prices,+dates,+and+duplicate+identifiers.");
  }
  redirect("/admin/catalog/edit?message=Catalog+record+updated");
}
