import { WASTE_TYPES, type ReportStatus, type WasteType } from "@/lib/domain";
import type { SessionUser } from "@/lib/server/auth";
import { getCenterByUserId, listCenters } from "@/lib/server/centers";
import { getDb } from "@/lib/server/db";
import { listOpportunities, scope } from "@/lib/server/reports";
import { countUsersByStatus } from "@/lib/server/users";

export type StatTone = "forest" | "fresh" | "amber" | "neutral";
export type StatIcon = "file" | "clipboard" | "check" | "clock" | "truck" | "package" | "handshake" | "recycle" | "users";
export type Stat = { label: string; value: string; note: string; icon: StatIcon; tone: StatTone; href?: string };

function count(sql: string, params: (string | number)[]): number {
  return (getDb().prepare(sql).get(...params) as { c: number | null }).c ?? 0;
}

function fmt(n: number, digits = 0): string {
  return n.toLocaleString("ar-EG", { maximumFractionDigits: digits });
}

function startOfMonth(): string {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
}

export function overviewStats(user: SessionUser): Stat[] {
  const s = scope(user);
  const where = (extra: string) => `SELECT COUNT(*) AS c FROM reports r WHERE ${s.sql} AND ${extra}`;

  switch (user.role) {
    case "citizen": {
      const total = count(where("1 = 1"), s.params);
      return [
        {
          label: "بلاغات نشطة",
          value: fmt(count(where("r.status IN ('approved','matched','collecting')"), s.params)),
          note: "معتمدة وقيد المعالجة",
          icon: "file",
          tone: "forest",
          href: "/dashboard/reports",
        },
        { label: "إجمالي البلاغات", value: fmt(total), note: "منذ إنشاء الحساب", icon: "clipboard", tone: "neutral" },
        {
          label: "تم جمعها",
          value: fmt(count(where("r.status IN ('collected','closed')"), s.params)),
          note: "ضمن بلاغاتك",
          icon: "check",
          tone: "fresh",
          href: "/dashboard/reports?status=collected",
        },
        {
          label: "بانتظار المراجعة",
          value: fmt(count(where("r.status = 'pending'"), s.params)),
          note: "تراجعها جهة مختصة",
          icon: "clock",
          tone: "amber",
          href: "/dashboard/reports?status=pending",
        },
      ];
    }
    case "authority": {
      const measured = count(
        "SELECT SUM(quantity_kg) AS c FROM reports WHERE quantity_source = 'measured' AND status IN ('collected','closed')",
        [],
      );
      return [
        {
          label: "بانتظار المراجعة",
          value: fmt(count(where("r.status = 'pending'"), s.params)),
          note: "بلاغات مواطنين تحتاج قرارًا",
          icon: "clock",
          tone: "amber",
          href: "/dashboard/reports?status=pending",
        },
        {
          label: "جاهزة للجمع",
          value: fmt(count(where("r.status IN ('approved','matched')"), s.params)),
          note: "معتمدة ولم يبدأ جمعها",
          icon: "clipboard",
          tone: "forest",
          href: "/dashboard/collection",
        },
        {
          label: "قيد الجمع",
          value: fmt(count(where("r.status = 'collecting'"), s.params)),
          note: "مواقع يعمل عليها الفريق",
          icon: "truck",
          tone: "neutral",
          href: "/dashboard/collection",
        },
        {
          label: "كمية موثقة",
          value: fmt(measured / 1000, 2),
          note: "طن تم جمعه بقياس موثق",
          icon: "package",
          tone: "fresh",
        },
      ];
    }
    case "center": {
      const center = getCenterByUserId(user.id);
      if (!center) return [];
      const opportunities = listOpportunities(center).filter((o) => o.inRange).length;
      const monthKg = count(
        "SELECT SUM(quantity_kg) AS c FROM receipts WHERE center_id = ? AND created_at >= ?",
        [center.id, startOfMonth()],
      );
      return [
        {
          label: "فرص مطابقة",
          value: fmt(opportunities),
          note: `ضمن نطاق ${fmt(center.radiusKm)} كم`,
          icon: "handshake",
          tone: "fresh",
          href: "/dashboard/opportunities",
        },
        {
          label: "بانتظار الاستلام",
          value: fmt(
            count("SELECT COUNT(*) AS c FROM reports WHERE center_id = ? AND status IN ('matched','collecting','collected')", [
              center.id,
            ]),
          ),
          note: "مواد قبلها المركز",
          icon: "package",
          tone: "amber",
          href: "/dashboard/receipts",
        },
        { label: "مستلم هذا الشهر", value: fmt(monthKg / 1000, 2), note: "طن موثق", icon: "recycle", tone: "forest" },
        {
          label: "مواد مستهدفة",
          value: fmt(center.materials.length),
          note: center.materials.length ? "قابلة للتعديل من بيانات المركز" : "حدّد المواد التي يستقبلها المركز",
          icon: "check",
          tone: "neutral",
          href: "/dashboard/center-profile",
        },
      ];
    }
    case "admin": {
      const total = count("SELECT COUNT(*) AS c FROM reports", []);
      const closed = count("SELECT COUNT(*) AS c FROM reports WHERE status = 'closed'", []);
      return [
        { label: "إجمالي البلاغات", value: fmt(total), note: "بلاغات وتقارير ميدانية", icon: "clipboard", tone: "forest", href: "/dashboard/reports" },
        {
          label: "بانتظار المراجعة",
          value: fmt(count("SELECT COUNT(*) AS c FROM reports WHERE status = 'pending'", [])),
          note: "تحتاج قرارًا",
          icon: "clock",
          tone: "amber",
          href: "/dashboard/reports?status=pending",
        },
        {
          label: "حسابات بانتظار التفعيل",
          value: fmt(countUsersByStatus("pending")),
          note: "جهات ومراكز جديدة",
          icon: "users",
          tone: "neutral",
          href: "/dashboard/users?status=pending",
        },
        {
          label: "بلاغات مغلقة",
          value: total ? `${fmt(Math.round((closed / total) * 100))}%` : "—",
          note: "من إجمالي البلاغات",
          icon: "check",
          tone: "fresh",
        },
      ];
    }
  }
}

export type Breakdown = {
  byType: { type: WasteType; count: number; kg: number }[];
  byStatus: { status: ReportStatus; count: number }[];
  byArea: { area: string; count: number }[];
  daily: { date: string; count: number }[];
  byCenter: { name: string; kg: number }[];
  totals: { reports: number; kg: number; receivedKg: number };
};

export function breakdown(user: SessionUser, days = 30): Breakdown {
  const s = scope(user);
  const db = getDb();

  const typeRows = db
    .prepare(
      `SELECT r.waste_type AS type, COUNT(*) AS count, COALESCE(SUM(r.quantity_kg), 0) AS kg
       FROM reports r WHERE ${s.sql} GROUP BY r.waste_type`,
    )
    .all(...s.params) as { type: WasteType; count: number; kg: number }[];
  const byType = WASTE_TYPES.map(
    (type) => typeRows.find((r) => r.type === type) ?? { type, count: 0, kg: 0 },
  ).sort((a, b) => b.count - a.count);

  const byStatus = db
    .prepare(`SELECT r.status AS status, COUNT(*) AS count FROM reports r WHERE ${s.sql} GROUP BY r.status`)
    .all(...s.params) as { status: ReportStatus; count: number }[];

  const byArea = db
    .prepare(
      `SELECT CASE WHEN r.area = '' THEN 'غير محدد' ELSE r.area END AS area, COUNT(*) AS count
       FROM reports r WHERE ${s.sql} GROUP BY 1 ORDER BY count DESC LIMIT 8`,
    )
    .all(...s.params) as { area: string; count: number }[];

  const since = new Date(Date.now() - (days - 1) * 86_400_000);
  since.setHours(0, 0, 0, 0);
  const dailyRows = db
    .prepare(
      `SELECT substr(r.created_at, 1, 10) AS date, COUNT(*) AS count
       FROM reports r WHERE ${s.sql} AND r.created_at >= ? GROUP BY 1`,
    )
    .all(...s.params, since.toISOString()) as { date: string; count: number }[];
  const daily: { date: string; count: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since.getTime() + i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    daily.push({ date: key, count: dailyRows.find((r) => r.date === key)?.count ?? 0 });
  }

  let byCenter: { name: string; kg: number }[] = [];
  let receivedKg = 0;
  if (user.role === "center") {
    const center = getCenterByUserId(user.id);
    receivedKg = center ? count("SELECT SUM(quantity_kg) AS c FROM receipts WHERE center_id = ?", [center.id]) : 0;
  } else if (user.role !== "citizen") {
    byCenter = listCenters()
      .filter((c) => (c.receivedKg ?? 0) > 0)
      .map((c) => ({ name: c.name, kg: c.receivedKg ?? 0 }))
      .sort((a, b) => b.kg - a.kg);
    receivedKg = byCenter.reduce((sum, c) => sum + c.kg, 0);
  }

  return {
    byType,
    byStatus,
    byArea,
    daily,
    byCenter,
    totals: {
      reports: byType.reduce((sum, t) => sum + t.count, 0),
      kg: byType.reduce((sum, t) => sum + t.kg, 0),
      receivedKg,
    },
  };
}
