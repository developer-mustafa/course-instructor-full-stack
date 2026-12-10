import { eq, sql } from "drizzle-orm";
import { database } from "@/db";
import { rateLimits, users, userRoles } from "@/db/schema";
import { createHash } from "node:crypto";

export async function allowAttempt(scope: string, identity: string, limit: number) {
  const key = createHash("sha256").update(scope + ":" + identity).digest("hex");
  const expires = new Date(Date.now() + 15 * 60_000);
  const [attempt] = await database().insert(rateLimits).values({ key, expires, count: 1 })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.expires} <= now() then 1 else least(${rateLimits.count} + 1, ${limit + 1}) end`,
        expires: sql`case when ${rateLimits.expires} <= now() then now() + interval '15 minutes' else ${rateLimits.expires} end`,
      },
    }).returning({ count: rateLimits.count });
  return attempt.count <= limit;
}

export async function accountByEmail(email: string) {
  return database().query.users.findFirst({ where: eq(users.email, email) });
}

export async function currentActor(id: string) {
  const [actor] = await database().select({
    id: users.id, name: users.name, email: users.email, role: userRoles.role,
    disabled: users.disabled, version: users.sessionVersion, verified: users.emailVerified,
  }).from(users).innerJoin(userRoles, eq(users.id, userRoles.userId)).where(eq(users.id, id));
  return actor;
}
