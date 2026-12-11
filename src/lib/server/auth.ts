import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role, UserStatus } from "@/lib/domain";
import { getDb, nowIso } from "@/lib/server/db";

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

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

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

/** Creates a session for `userId` and sets the session cookie. Call only from a Server Action. */
export async function createSession(userId: number, remember: boolean) {
  const token = randomBytes(32).toString("base64url");
  const lifetimeMs = remember ? SESSION_DAYS * 86_400_000 : SHORT_SESSION_HOURS * 3_600_000;
  const expires = new Date(Date.now() + lifetimeMs);
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(nowIso());
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    expires.toISOString(),
  );

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { expires } : {}),
  });
}

/** Deletes the current session and its cookie. Call only from a Server Action. */
export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) getDb().prepare("DELETE FROM sessions WHERE id = ?").run(hashToken(token));
  store.delete(SESSION_COOKIE);
}

/** Removes every session of a user (e.g. after suspension or a password change). */
export function revokeUserSessions(userId: number, exceptToken?: string) {
  const db = getDb();
  if (exceptToken) {
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND id <> ?").run(userId, hashToken(exceptToken));
  } else {
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  }
}

export async function currentSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** The signed-in user for this request, or null. Memoised per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > ?`,
    )
    .get(hashToken(token), nowIso()) as UserRow | undefined;
  if (!row || row.status === "suspended") return null;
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
