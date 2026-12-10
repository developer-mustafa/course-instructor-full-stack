"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { database } from "@/db";
import { contactMessages } from "@/db/schema";
import { allowAttempt } from "@/modules/auth/dal";
const contact = z.object({name:z.string().trim().min(2).max(100),email:z.string().trim().toLowerCase().email().max(254),message:z.string().trim().min(10).max(3000)});
export async function submitContact(form:FormData) {
  const data=contact.safeParse(Object.fromEntries(form));
  if (!data.success || !process.env.DATABASE_URL) redirect("/contact?status=invalid");
  if (!await allowAttempt("contact", data.data.email, 5)) redirect("/contact?status=invalid");
  await database().insert(contactMessages).values(data.data);
  redirect("/contact?status=sent");
}
