"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { submitAnswer,updateAcademic } from "./service";

const uuid=z.uuid();
const title=z.string().trim().min(2).max(160);
const marks=z.string().regex(/^\d{1,5}$/).transform(Number);
const datetime=z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).transform(value=>new Date(value + ":00+06:00")).pipe(z.date());
const changeSchema=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("attendance"),sessionId:uuid,enrollmentId:uuid,status:z.enum(["PRESENT","ABSENT","LATE","EXCUSED"])}),
  z.object({kind:z.literal("progress"),lessonId:uuid,enrollmentId:uuid,completed:z.enum(["yes","no"]).transform(value=>value==="yes")}),
  z.object({kind:z.literal("assignment"),batchId:uuid,title,instructions:z.string().trim().min(1).max(5000),dueAt:datetime,totalMarks:marks.refine(value=>value>0)}),
  z.object({kind:z.literal("feedback"),submissionId:uuid,feedback:z.string().trim().max(5000),marks,returned:z.enum(["yes","no"]).transform(value=>value==="yes")}),
  z.object({kind:z.literal("exam"),batchId:uuid,title,type:title,examDate:datetime,totalMarks:marks.refine(value=>value>0),passingMarks:marks}),
  z.object({kind:z.literal("result"),examId:uuid,enrollmentId:uuid,marks}),
  z.object({kind:z.literal("publish"),examId:uuid}),
]);
export async function academicAction(form:FormData) {
  const actor=await requireActor(["TEACHER","ADMIN","SUPER_ADMIN"]);
  if(actor.role!=="TEACHER" && actor.role!=="ADMIN" && actor.role!=="SUPER_ADMIN") return;
  const path=actor.role==="TEACHER"?"/teacher/academics":"/admin/academics";
  const change=changeSchema.safeParse(Object.fromEntries(form));
  if(!change.success) redirect(path+"?message=Check+the+submitted+fields");
  try { await updateAcademic({id:actor.id,role:actor.role},change.data); }
  catch { redirect(path+"?message=Could+not+save.+Check+the+record+status,+marks,+and+batch+assignment."); }
  redirect(path+"?message=Saved+successfully");
}
export async function answerAction(form:FormData) {
  const actor=await requireActor(["STUDENT"]);
  const data=z.object({assignmentId:uuid,enrollmentId:uuid,answer:z.string().trim().max(12000),document:z.instanceof(File).optional()}).safeParse(Object.fromEntries(form));
  if(!data.success || (!data.data.answer && !data.data.document?.size)) redirect("/student/academics?message=Enter+an+answer+or+choose+a+document");
  try { await submitAnswer(actor.id,data.data.assignmentId,data.data.enrollmentId,data.data.answer,data.data.document?.size?data.data.document:undefined); }
  catch { redirect("/student/academics?message=This+assignment+could+not+accept+your+submission"); }
  redirect("/student/academics?message=Answer+submitted");
}
