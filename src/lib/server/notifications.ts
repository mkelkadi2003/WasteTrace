import type { Role } from "@/lib/domain";
import { getDb } from "@/lib/server/db";

export type Notification = {
  id: number;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

type Row = { id: number; title: string; body: string; link: string | null; read: number; created_at: string };

export function notify(userId: number, title: string, body = "", link: string | null = null) {
  getDb()
    .prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)")
    .run(userId, title, body, link);
}

/** Notifies every active user with `role` (optionally skipping one user). */
export function notifyRole(role: Role, title: string, body = "", link: string | null = null, exceptUserId?: number) {
  const ids = getDb()
    .prepare("SELECT id FROM users WHERE role = ? AND status = 'active'")
    .all(role) as { id: number }[];
  for (const { id } of ids) if (id !== exceptUserId) notify(id, title, body, link);
}

export function listNotifications(userId: number, limit = 100): Notification[] {
  const rows = getDb()
    .prepare("SELECT id, title, body, link, read, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT ?")
    .all(userId, limit) as Row[];
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    link: r.link,
    read: r.read === 1,
    createdAt: r.created_at,
  }));
}

export function unreadCount(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read = 0")
    .get(userId) as { count: number };
  return row.count;
}

export function markRead(userId: number, id: number) {
  getDb().prepare("UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?").run(id, userId);
}

export function markAllRead(userId: number) {
  getDb().prepare("UPDATE notifications SET read = 1 WHERE user_id = ?").run(userId);
}
