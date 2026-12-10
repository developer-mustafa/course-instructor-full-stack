"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { changeEnrollment,requestBatch } from "./lifecycle";
import { EnrollmentError } from "./service";

export async function requestBatchAction(form:FormData) {
  const actor=await requireActor(["STUDENT"]);
  const input=z.object({courseId:z.uuid(),mode:z.enum(["ONLINE","OFFLINE"])}).safeParse(Object.fromEntries(form));
  if(!input.success) redirect("/student/admission?message=Choose+a+course+and+learning+mode");
  try { await requestBatch(actor.id,input.data.courseId,input.data.mode); }
  catch(error) { redirect("/student/admission?message="+encodeURIComponent(error instanceof EnrollmentError?error.message:"Could not save the application.")); }
  redirect("/student/admission?message=Application+submitted");
}

export async function lifecycleAction(form:FormData) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN"]);
  const input=z.discriminatedUnion("kind",[
    z.object({id:z.uuid(),kind:z.literal("batch"),batchId:z.uuid()}),
    z.object({id:z.uuid(),kind:z.literal("status"),status:z.enum(["ACTIVE","SUSPENDED","COMPLETED","CANCELLED"])}),
  ]).safeParse(Object.fromEntries(form));
  if(!input.success) redirect("/admin/enrollments?message=Check+the+selected+change");
  try { await changeEnrollment(actor.id,input.data.id,input.data); }
  catch(error) { redirect("/admin/enrollments?message="+encodeURIComponent(error instanceof EnrollmentError?error.message:"Could not update enrollment.")); }
  redirect("/admin/enrollments?message=Enrollment+updated");
}
