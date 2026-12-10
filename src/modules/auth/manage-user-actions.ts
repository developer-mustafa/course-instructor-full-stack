"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireActor } from "./authorize";
import { createManagedUser, resetManagedPassword, updateUser } from "./manage-users";
import { passwordSchema } from "./config";
export async function updateUserAction(form:FormData) {
  const actor=await requireActor(["SUPER_ADMIN","ADMIN"]);
  const data=z.discriminatedUnion("change",[
    z.object({change:z.literal("status"),id:z.uuid(),disabled:z.enum(["yes","no"]).transform(value=>value==="yes")}),
    z.object({change:z.literal("role"),id:z.uuid(),role:z.enum(["ADMIN","TEACHER","STAFF","STUDENT"])}),
  ]).safeParse(Object.fromEntries(form));
  if(!data.success) redirect("/admin/users?message=Invalid+account+update");
  try { await updateUser(actor,data.data.id,data.data.change==="role"?{role:data.data.role}:{disabled:data.data.disabled}); }
  catch { redirect("/admin/users?message=This+account+could+not+be+changed"); }
  redirect("/admin/users?message=Account+updated");
}

export async function createUserAction(form:FormData) {
  const actor=await requireActor(["SUPER_ADMIN","ADMIN"]);
  const data=z.object({
    name:z.string().trim().min(2).max(100),
    email:z.string().trim().toLowerCase().email().max(254),
    password:passwordSchema,
    role:z.enum(["SUPER_ADMIN","ADMIN","TEACHER","STAFF","STUDENT"]),
  }).safeParse(Object.fromEntries(form));
  if(!data.success) redirect("/admin/users?message=Invalid+account+details");
  try {
    await createManagedUser(actor,data.data);
  } catch {
    redirect("/admin/users?message=The+account+could+not+be+created");
  }
  redirect("/admin/users?message=Account+created");
}

export async function resetUserPasswordAction(form:FormData) {
  const actor=await requireActor(["SUPER_ADMIN"]);
  const data=z.object({
    id:z.uuid(),
    password:passwordSchema,
  }).safeParse(Object.fromEntries(form));
  if(!data.success) redirect("/admin/users?message=Invalid+password");
  try {
    await resetManagedPassword(actor,data.data.id,data.data.password);
  } catch {
    redirect("/admin/users?message=The+password+could+not+be+reset");
  }
  redirect("/admin/users?message=Password+reset");
}
