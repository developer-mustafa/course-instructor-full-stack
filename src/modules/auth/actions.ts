"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { emailSchema, passwordSchema } from "./config";
import { accountByEmail, allowAttempt } from "./dal";
import { redeemAccountLink, registerStudent, sendAccountLink } from "./accounts";

const nameSchema = z.string().trim().min(2).max(100);
const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);

export async function register(form: FormData) {
  const values = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema }).safeParse(Object.fromEntries(form));
  if (!values.success) redirect("/register?status=invalid");
  const { name, email, password } = values.data;
  try {
    if (await allowAttempt("registration", email, 3)) {
      const account = await registerStudent(name, email, password) ?? await accountByEmail(email);
      if (account && !("emailVerified" in account && account.emailVerified)) await sendAccountLink(account.id, email, "verify");
    }
  } catch {
    redirect("/register?status=unavailable");
  }
  redirect("/register?status=sent");
}

export async function forgot(form: FormData) {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) redirect("/forgot-password?status=invalid");
  try {
    if (await allowAttempt("reset", email.data, 3)) {
      const account = await accountByEmail(email.data);
      if (account?.emailVerified && !account.disabled) await sendAccountLink(account.id, email.data, "reset");
    }
  } catch {
    console.error("Password reset request could not be processed");
  }
  redirect("/forgot-password?status=sent");
}

export async function verify(form: FormData) {
  const token = tokenSchema.safeParse(form.get("token"));
  if (!token.success || !await redeemAccountLink(token.data, "verify")) redirect("/verify-email?status=invalid");
  redirect("/login?status=verified");
}

export async function reset(form: FormData) {
  const token = tokenSchema.safeParse(form.get("token"));
  const password = passwordSchema.safeParse(form.get("password"));
  if (!token.success || !password.success || !await redeemAccountLink(token.data, "reset", password.data)) redirect("/reset-password?status=invalid");
  redirect("/login?status=reset");
}
