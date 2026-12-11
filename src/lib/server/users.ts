import type { Role, UserStatus } from "@/lib/domain";
import { getDb } from "@/lib/server/db";
import { hashPassword, verifyPassword } from "@/lib/server/password";

export type UserRecord = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
  reportCount: number;
};

type Row = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  created_at: string;
  report_count?: number;
};

export function findUserByEmail(email: string) {
  return getDb()
    .prepare("SELECT id, name, email, phone, role, status, created_at, password_hash FROM users WHERE email = ?")
    .get(email.trim()) as (Row & { password_hash: string }) | undefined;
}

export function emailExists(email: string): boolean {
  return Boolean(getDb().prepare("SELECT 1 FROM users WHERE email = ?").get(email.trim()));
}

export function insertUser(input: {
  name: string;
  email: string;
  phone: string | null;
  password: string;
  role: Role;
  status: UserStatus;
}): number {
  const result = getDb()
    .prepare("INSERT INTO users (name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)")
    .run(input.name, input.email.trim().toLowerCase(), input.phone, hashPassword(input.password), input.role, input.status);
  return Number(result.lastInsertRowid);
}

export function listUsers(filter: { role?: Role; status?: UserStatus; q?: string } = {}): UserRecord[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filter.role) {
    where.push("u.role = ?");
    params.push(filter.role);
  }
  if (filter.status) {
    where.push("u.status = ?");
    params.push(filter.status);
  }
  if (filter.q) {
    where.push("(u.name LIKE ? OR u.email LIKE ?)");
    params.push(`%${filter.q}%`, `%${filter.q}%`);
  }
  const rows = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at,
         (SELECT COUNT(*) FROM reports r WHERE r.reporter_id = u.id) AS report_count
       FROM users u ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY CASE u.status WHEN 'pending' THEN 0 ELSE 1 END, u.created_at DESC`,
    )
    .all(...params) as Row[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    role: r.role,
    status: r.status,
    createdAt: r.created_at,
    reportCount: r.report_count ?? 0,
  }));
}

export function getUserById(id: number) {
  return getDb().prepare("SELECT id, name, email, role, status FROM users WHERE id = ?").get(id) as
    | Pick<Row, "id" | "name" | "email" | "role" | "status">
    | undefined;
}

export function setUserStatus(id: number, status: UserStatus) {
  getDb().prepare("UPDATE users SET status = ? WHERE id = ?").run(status, id);
}

export function countUsersByStatus(status: UserStatus): number {
  return (getDb().prepare("SELECT COUNT(*) AS c FROM users WHERE status = ?").get(status) as { c: number }).c;
}

export function updateProfile(id: number, name: string, phone: string | null) {
  getDb().prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?").run(name, phone, id);
}

export function checkPassword(id: number, password: string): boolean {
  const row = getDb().prepare("SELECT password_hash FROM users WHERE id = ?").get(id) as
    | { password_hash: string }
    | undefined;
  return row ? verifyPassword(password, row.password_hash) : false;
}

export function setPassword(id: number, password: string) {
  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), id);
}
