import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64) as Buffer;
  return salt + ":" + key.toString("hex");
}

export async function verifyPassword(password: string, hash?: string) {
  const [salt, key] = (hash ?? "").split(":");
  const expected = Buffer.from(key ?? "", "hex");
  const candidate = await derive(password, salt || "00000000000000000000000000000000", 64) as Buffer;
  return expected.length === candidate.length && timingSafeEqual(expected, candidate);
}
