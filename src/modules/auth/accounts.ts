import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { Resend } from "resend";
import { database } from "@/db";
import { users, userRoles, profiles, verificationTokens } from "@/db/schema";
import { hashPassword } from "./password";

type Purpose = "verify" | "reset";
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export async function registerStudent(name: string, email: string, password: string) {
  const passwordHash = await hashPassword(password);
  return database().transaction(async (tx) => {
    const [user] = await tx.insert(users).values({
      name, email, passwordHash, disabled: false, sessionVersion: 0,
    }).onConflictDoNothing({ target: users.email }).returning({ id: users.id });
    if (!user) return undefined;
    await tx.insert(userRoles).values({ userId: user.id, role: "STUDENT" });
    await tx.insert(profiles).values({ userId: user.id });
    return user;
  });
}

export async function sendAccountLink(userId: string, email: string, purpose: Purpose) {
  const { RESEND_API_KEY, EMAIL_FROM, NEXT_PUBLIC_APP_URL } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM || !NEXT_PUBLIC_APP_URL) throw new Error("Email delivery is unavailable");
  const token = randomBytes(32).toString("hex");
  const url = new URL(purpose === "verify" ? "/verify-email" : "/reset-password", NEXT_PUBLIC_APP_URL);
  url.searchParams.set("token", token);
  await database().insert(verificationTokens).values({
    userId, purpose, digest: digest(token), expires: new Date(Date.now() + (purpose === "verify" ? 86_400_000 : 1_800_000)),
  });
  const subject = purpose === "verify" ? "Verify your Global English Point account" : "Reset your Global English Point password";
  const { error } = await new Resend(RESEND_API_KEY).emails.send({ from: EMAIL_FROM, to: email, subject, text: subject + "\n\n" + url.href });
  if (error) throw new Error("Email delivery failed");
}

export async function redeemAccountLink(token: string, purpose: Purpose, password?: string) {
  const passwordHash = password ? await hashPassword(password) : undefined;
  return database().transaction(async (tx) => {
    const query = and(eq(verificationTokens.digest, digest(token)), eq(verificationTokens.purpose, purpose), gt(verificationTokens.expires, new Date()));
    const [candidate] = await tx.select({ userId: verificationTokens.userId }).from(verificationTokens).where(query);
    if (!candidate) return false;
    await tx.select({ id: users.id }).from(users).where(eq(users.id, candidate.userId)).for("update");
    const [link] = await tx.delete(verificationTokens).where(query).returning({ userId: verificationTokens.userId });
    if (!link) return false;
    await tx.update(users).set(passwordHash ? {
      passwordHash, sessionVersion: sql`${users.sessionVersion} + 1`,
    } : { emailVerified: new Date() }).where(eq(users.id, link.userId));
    await tx.delete(verificationTokens).where(and(eq(verificationTokens.userId, link.userId), eq(verificationTokens.purpose, purpose)));
    return true;
  });
}
