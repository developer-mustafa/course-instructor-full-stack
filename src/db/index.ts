import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as relationships from "./relations";

function connect(url: string) {
  return drizzle(postgres(url, { prepare: false, max: 4 }), { schema: {...schema,...relationships} });
}

type CachedConnection = { url: string; db: ReturnType<typeof connect> };
const globalDb = globalThis as typeof globalThis & { gepConnection?: CachedConnection };

export function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const cached = globalDb.gepConnection;
  if (cached?.url === url) return cached.db;

  const db = connect(url);
  globalDb.gepConnection = { url, db };
  if (cached) void cached.db.$client.end().catch(() => undefined);
  return db;
}
