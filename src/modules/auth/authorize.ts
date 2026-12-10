import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authOptions } from "./config";
import { currentActor } from "./dal";
import type { Role } from "./roles";

export async function requireActor(roles?: readonly Role[]) {
  const session = await getServerSession(authOptions);
  if (!session || !("accountId" in session) || !("version" in session)) redirect("/login");
  const id = z.uuid().safeParse(session.accountId);
  if (!id.success) redirect("/login");
  const actor = await currentActor(id.data);
  if (!actor || !actor.verified || actor.disabled || actor.version !== session.version) redirect("/login");
  if (roles && !roles.includes(actor.role)) redirect("/dashboard");
  return actor;
}
