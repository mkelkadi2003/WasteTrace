import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const COST = 16384;

/**
 * Hashes a password with scrypt. Pass `saltSeed` only for seeded demo accounts: it makes the
 * salt (and so the hash) identical on every server instance, which keeps signed session cookies
 * valid across instances that each seeded their own database.
 */
export function hashPassword(password: string, saltSeed?: string): string {
  const salt = saltSeed ? createHash("sha256").update(`wastetrace-seed:${saltSeed}`).digest().subarray(0, 16) : randomBytes(16);
  const hash = scryptSync(password, salt, KEY_LENGTH, { N: COST });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, { N: COST });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** A hash of a random password, used to keep login timing constant for unknown emails. */
export const DUMMY_HASH = hashPassword(randomBytes(12).toString("hex"));
