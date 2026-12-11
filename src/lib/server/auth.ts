import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role, UserStatus } from "@/lib/domain";
import { DATA_DIR, getDb } from "@/lib/server/db";

export const SESSION_COOKIE = "wt_session";
const SESSION_DAYS = 30;
const SHORT_SESSION_HOURS = 12;

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
};

type UserRow = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  created_at: string;
};

export function toSessionUser(row: UserRow): SessionUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
  };
}

/*
 * Sessions are stateless signed cookies (HMAC-SHA256), so any server instance can verify them
 * without a shared session table — required on serverless hosts such as Vercel, where every
 * instance has its own copy of the database. The token carries a fingerprint of the user's
 * password hash: changing the password invalidates every other session. Suspension is enforced
 * on each request by re-reading the user's status.
 */
type SessionPayload = { u: number; e: number; r: 0 | 1; f: string };

let cachedSecret: Buffer | undefined;
function sessionSecret(): Buffer {
  if (cachedSecret) return cachedSecret;
  const fromEnv = process.env.WT_SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 32) {
    cachedSecret = Buffer.from(fromEnv, "utf8");
  } else if (process.env.VERCEL) {
    throw new Error("WT_SESSION_SECRET is missing or shorter than 32 characters. Add it in Vercel → Settings → Environment Variables.");
  } else {
    // Local: generate once and keep it next to the database so sessions survive restarts.
    const file = path.join(/*turbopackIgnore: true*/ DATA_DIR, "session-secret");
    try {
      cachedSecret = Buffer.from(readFileSync(file, "utf8").trim(), "base64url");
    } catch {
      mkdirSync(DATA_DIR, { recursive: true });
      cachedSecret = randomBytes(32);
      writeFileSync(file, cachedSecret.toString("base64url"), { mode: 0o600 });
    }
  }
  return cachedSecret;
}

function sign(data: string): string {
  return createHmac("sha256", sessionSecret()).update(data).digest("base64url");
}

function passwordFingerprint(userId: number): string | null {
  const row = getDb().prepare("SELECT password_hash FROM users WHERE id = ?").get(userId) as
    | { password_hash: string }
    | undefined;
  return row ? createHash("sha256").update(row.password_hash).digest("base64url").slice(0, 16) : null;
}

function readToken(token: string): SessionPayload | null {
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    return typeof payload.u === "number" && payload.e > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

async function writeSessionCookie(userId: number, remember: boolean, expiresAt?: number) {
  const fingerprint = passwordFingerprint(userId);
  if (!fingerprint) return;
  const lifetimeMs = remember ? SESSION_DAYS * 86_400_000 : SHORT_SESSION_HOURS * 3_600_000;
  const expires = expiresAt ?? Date.now() + lifetimeMs;
  const payload: SessionPayload = { u: userId, e: expires, r: remember ? 1 : 0, f: fingerprint };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");

  const store = await cookies();
  store.set(SESSION_COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { expires: new Date(expires) } : {}),
  });
}

/** Creates a session for `userId` and sets the session cookie. Call only from a Server Action. */
export async function createSession(userId: number, remember: boolean) {
  await writeSessionCookie(userId, remember);
}

/**
 * Re-signs the current session after a password change (which invalidates every other
 * session through the password fingerprint). Call only from a Server Action.
 */
export async function renewSession(userId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const payload = token ? readToken(token) : null;
  if (payload && payload.u === userId) await writeSessionCookie(userId, payload.r === 1, payload.e);
  else await writeSessionCookie(userId, false);
}

/** Deletes the session cookie. Call only from a Server Action. */
export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in user for this request, or null. Memoised per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const payload = token ? readToken(token) : null;
  if (!payload) return null;
  const row = getDb()
    .prepare("SELECT id, name, email, phone, role, status, created_at, password_hash FROM users WHERE id = ?")
    .get(payload.u) as (UserRow & { password_hash: string }) | undefined;
  if (!row || row.status === "suspended") return null;
  if (createHash("sha256").update(row.password_hash).digest("base64url").slice(0, 16) !== payload.f) return null;
  return toSessionUser(row);
});

/** For pages: redirects to /login when signed out. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** For pages: requires an active account with one of `roles`; otherwise back to the dashboard. */
export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (user.status !== "active" || (roles.length > 0 && !roles.includes(user.role))) {
    redirect("/dashboard");
  }
  return user;
}

export class AuthError extends Error {}

/** For Server Actions: throws unless the caller is an active user with one of `roles`. */
export async function assertRole(...roles: Role[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("يجب تسجيل الدخول أولًا.");
  if (user.status !== "active") throw new AuthError("حسابك غير مفعّل بعد.");
  if (roles.length > 0 && !roles.includes(user.role)) throw new AuthError("ليست لديك صلاحية لهذا الإجراء.");
  return user;
}
