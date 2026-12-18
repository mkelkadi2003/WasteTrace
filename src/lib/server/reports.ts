import {
  haversineKm,
  reportActionMeta,
  reportStatusMeta,
  wasteTypeLabels,
  type QuantitySource,
  type ReportAction,
  type ReportKind,
  type ReportStatus,
  type WasteType,
} from "@/lib/domain";
import type { SessionUser } from "@/lib/server/auth";
import { getCenterById, getCenterByUserId, listCenters, type Center } from "@/lib/server/centers";
import { getDb, nowIso, transaction } from "@/lib/server/db";
import { notify, notifyRole } from "@/lib/server/notifications";

export type Report = {
  id: number;
  code: string;
  kind: ReportKind;
  title: string;
  description: string;
  wasteType: WasteType;
  quantityKg: number | null;
  quantitySource: QuantitySource;
  measurementNote: string;
  lat: number;
  lng: number;
  area: string;
  address: string;
  image: string | null;
  /** The in-browser classifier's suggestion for the photo ("none": no waste seen), if it ran. */
  aiType: WasteType | "none" | null;
  aiConfidence: number | null;
  status: ReportStatus;
  reporterId: number;
  reporterName: string;
  centerId: number | null;
  centerName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ReportEvent = {
  id: number;
  action: string;
  fromStatus: ReportStatus | null;
  toStatus: ReportStatus | null;
  note: string;
  actorName: string | null;
  actorRole: string | null;
  createdAt: string;
};

export type ActivityItem = ReportEvent & { reportCode: string; reportTitle: string };

type Row = {
  id: number;
  code: string;
  kind: ReportKind;
  title: string;
  description: string;
  waste_type: WasteType;
  quantity_kg: number | null;
  quantity_source: QuantitySource;
  measurement_note: string;
  lat: number;
  lng: number;
  area: string;
  address: string;
  image: string | null;
  ai_type: WasteType | "none" | null;
  ai_confidence: number | null;
  status: ReportStatus;
  reporter_id: number;
  reporter_name: string;
  center_id: number | null;
  center_name: string | null;
  created_at: string;
  updated_at: string;
};

const SELECT = `
  SELECT r.*, u.name AS reporter_name, c.name AS center_name
  FROM reports r
  JOIN users u ON u.id = r.reporter_id
  LEFT JOIN centers c ON c.id = r.center_id`;

function toReport(r: Row): Report {
  return {
    id: r.id,
    code: r.code,
    kind: r.kind,
    title: r.title,
    description: r.description,
    wasteType: r.waste_type,
    quantityKg: r.quantity_kg,
    quantitySource: r.quantity_source,
    measurementNote: r.measurement_note,
    lat: r.lat,
    lng: r.lng,
    area: r.area,
    address: r.address,
    image: r.image,
    aiType: r.ai_type,
    aiConfidence: r.ai_confidence,
    status: r.status,
    reporterId: r.reporter_id,
    reporterName: r.reporter_name,
    centerId: r.center_id,
    centerName: r.center_name,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** SQL condition limiting reports to what `user` may see. */
export function scope(user: SessionUser): { sql: string; params: (string | number)[] } {
  // Anyone can register as an authority or center; until an admin activates the account it sees no reports.
  if (user.status !== "active") return { sql: "0 = 1", params: [] };
  switch (user.role) {
    case "admin":
    case "authority":
      return { sql: "1 = 1", params: [] };
    case "citizen":
      return { sql: "r.reporter_id = ?", params: [user.id] };
    case "center": {
      const center = getCenterByUserId(user.id);
      if (!center) return { sql: "0 = 1", params: [] };
      const materials = center.materials.length ? center.materials : ["__none__"];
      return {
        sql: `(r.center_id = ? OR (r.status = 'approved' AND r.center_id IS NULL AND r.waste_type IN (${materials
          .map(() => "?")
          .join(",")})))`,
        params: [center.id, ...materials],
      };
    }
  }
}

export type ReportFilter = {
  status?: ReportStatus;
  wasteType?: WasteType;
  kind?: ReportKind;
  q?: string;
  limit?: number;
  assignedOnly?: boolean;
};

export function listReports(user: SessionUser, filter: ReportFilter = {}): Report[] {
  const s = scope(user);
  const where = [s.sql];
  const params: (string | number)[] = [...s.params];
  if (filter.status) {
    where.push("r.status = ?");
    params.push(filter.status);
  }
  if (filter.wasteType) {
    where.push("r.waste_type = ?");
    params.push(filter.wasteType);
  }
  if (filter.kind) {
    where.push("r.kind = ?");
    params.push(filter.kind);
  }
  if (filter.assignedOnly && user.role === "center") {
    const center = getCenterByUserId(user.id);
    where.push("r.center_id = ?");
    params.push(center?.id ?? -1);
  }
  if (filter.q) {
    where.push("(r.code LIKE ? OR r.title LIKE ? OR r.area LIKE ? OR r.address LIKE ?)");
    const like = `%${filter.q}%`;
    params.push(like, like, like, like);
  }
  params.push(filter.limit ?? 500);
  const rows = getDb()
    .prepare(`${SELECT} WHERE ${where.join(" AND ")} ORDER BY r.created_at DESC LIMIT ?`)
    .all(...params) as Row[];
  return rows.map(toReport);
}

export function getReport(user: SessionUser, code: string): Report | null {
  const s = scope(user);
  const row = getDb()
    .prepare(`${SELECT} WHERE r.code = ? AND ${s.sql}`)
    .get(code, ...s.params) as Row | undefined;
  return row ? toReport(row) : null;
}

export function getReportEvents(reportId: number): ReportEvent[] {
  const rows = getDb()
    .prepare(
      `SELECT e.id, e.action, e.from_status, e.to_status, e.note, e.created_at, u.name AS actor_name, u.role AS actor_role
       FROM report_events e LEFT JOIN users u ON u.id = e.actor_id
       WHERE e.report_id = ? ORDER BY e.created_at ASC, e.id ASC`,
    )
    .all(reportId) as {
    id: number;
    action: string;
    from_status: ReportStatus | null;
    to_status: ReportStatus | null;
    note: string;
    created_at: string;
    actor_name: string | null;
    actor_role: string | null;
  }[];
  return rows.map((e) => ({
    id: e.id,
    action: e.action,
    fromStatus: e.from_status,
    toStatus: e.to_status,
    note: e.note,
    actorName: e.actor_name,
    actorRole: e.actor_role,
    createdAt: e.created_at,
  }));
}

export function recentActivity(user: SessionUser, limit = 6): ActivityItem[] {
  const s = scope(user);
  const rows = getDb()
    .prepare(
      `SELECT e.id, e.action, e.from_status, e.to_status, e.note, e.created_at,
         a.name AS actor_name, a.role AS actor_role, r.code AS report_code, r.title AS report_title
       FROM report_events e
       JOIN reports r ON r.id = e.report_id
       LEFT JOIN users a ON a.id = e.actor_id
       WHERE ${s.sql}
       ORDER BY e.created_at DESC, e.id DESC LIMIT ?`,
    )
    .all(...s.params, limit) as {
    id: number;
    action: string;
    from_status: ReportStatus | null;
    to_status: ReportStatus | null;
    note: string;
    created_at: string;
    actor_name: string | null;
    actor_role: string | null;
    report_code: string;
    report_title: string;
  }[];
  return rows.map((e) => ({
    id: e.id,
    action: e.action,
    fromStatus: e.from_status,
    toStatus: e.to_status,
    note: e.note,
    actorName: e.actor_name,
    actorRole: e.actor_role,
    createdAt: e.created_at,
    reportCode: e.report_code,
    reportTitle: e.report_title,
  }));
}

export type NewReportInput = {
  title: string;
  description: string;
  wasteType: WasteType;
  quantityKg: number | null;
  quantitySource: QuantitySource;
  measurementNote: string;
  lat: number;
  lng: number;
  area: string;
  address: string;
  image: string | null;
  aiType: WasteType | "none" | null;
  aiConfidence: number | null;
};

export function createReport(user: SessionUser, input: NewReportInput): string {
  const kind: ReportKind = user.role === "citizen" ? "citizen" : "field";
  // Field reports are filed by a verified authority, so they start approved.
  const status: ReportStatus = kind === "field" ? "approved" : "pending";
  // Citizens can only give estimates; a measured quantity needs an authority.
  const quantitySource: QuantitySource = kind === "citizen" ? "estimate" : input.quantitySource;

  const code = transaction((db) => {
    const now = nowIso();
    const result = db
      .prepare(
        `INSERT INTO reports (kind, title, description, waste_type, quantity_kg, quantity_source, measurement_note,
          lat, lng, area, address, image, ai_type, ai_confidence, status, reporter_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        kind,
        input.title,
        input.description,
        input.wasteType,
        input.quantityKg,
        quantitySource,
        quantitySource === "measured" ? input.measurementNote : "",
        input.lat,
        input.lng,
        input.area,
        input.address,
        input.image,
        input.image ? input.aiType : null,
        input.image ? input.aiConfidence : null,
        status,
        user.id,
        now,
        now,
      );
    const id = Number(result.lastInsertRowid);
    const reportCode = `${kind === "field" ? "FR" : "WT"}-${2000 + id}`;
    db.prepare("UPDATE reports SET code = ? WHERE id = ?").run(reportCode, id);
    db.prepare(
      "INSERT INTO report_events (report_id, actor_id, action, to_status, created_at) VALUES (?, ?, 'created', ?, ?)",
    ).run(id, user.id, status, now);

    const link = `/dashboard/reports/${reportCode}`;
    if (kind === "citizen") {
      notifyRole("authority", "بلاغ جديد بانتظار المراجعة", `${reportCode} · ${input.title}`, link);
      notifyRole("admin", "بلاغ جديد بانتظار المراجعة", `${reportCode} · ${input.title}`, link);
    } else {
      notifyMatchingCenters({ ...input, code: reportCode });
    }
    return reportCode;
  });
  return code;
}

/** Centers that accept this material and whose service radius covers the location. */
export function matchingCenters(report: { wasteType: WasteType; lat: number; lng: number }): (Center & {
  distanceKm: number;
})[] {
  return listCenters({ onlyVisible: true })
    .filter((c) => c.materials.includes(report.wasteType))
    .map((c) => ({ ...c, distanceKm: haversineKm(c, report) }))
    .filter((c) => c.distanceKm <= c.radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

function notifyMatchingCenters(report: { code: string; title: string; wasteType: WasteType; lat: number; lng: number }) {
  for (const center of matchingCenters(report)) {
    notify(
      center.userId,
      "فرصة جديدة مطابقة",
      `${report.code} · ${wasteTypeLabels[report.wasteType]} على بُعد ${center.distanceKm.toFixed(1)} كم`,
      `/dashboard/reports/${report.code}`,
    );
  }
}

export type Opportunity = Report & { distanceKm: number; inRange: boolean };

/** Approved, unassigned reports of a material the center accepts, nearest first. */
export function listOpportunities(center: Center): Opportunity[] {
  if (center.materials.length === 0) return [];
  const rows = getDb()
    .prepare(
      `${SELECT} WHERE r.status = 'approved' AND r.center_id IS NULL
       AND r.waste_type IN (${center.materials.map(() => "?").join(",")})
       ORDER BY r.created_at DESC`,
    )
    .all(...center.materials) as Row[];
  return rows
    .map(toReport)
    .map((r) => {
      const distanceKm = haversineKm(center, r);
      return { ...r, distanceKm, inRange: distanceKm <= center.radiusKm };
    })
    .sort((a, b) => Number(b.inRange) - Number(a.inRange) || a.distanceKm - b.distanceKm);
}

/** Actions `user` may take on `report` right now. */
export function availableActions(user: SessionUser, report: Report): ReportAction[] {
  if (user.status !== "active") return [];
  const center = user.role === "center" ? getCenterByUserId(user.id) : null;
  return (Object.keys(reportActionMeta) as ReportAction[]).filter((action) => {
    const meta = reportActionMeta[action];
    if (!meta.roles.includes(user.role) || !meta.from.includes(report.status)) return false;
    if (action === "accept") {
      return Boolean(center?.verified && report.centerId == null && center.materials.includes(report.wasteType));
    }
    if (action === "receive") return Boolean(center && report.centerId === center.id);
    return true;
  });
}

export class WorkflowError extends Error {}

export function applyReportAction(
  user: SessionUser,
  code: string,
  action: ReportAction,
  options: { note?: string; quantityKg?: number | null; measurementNote?: string } = {},
): Report {
  return transaction((db) => {
    const report = getReport(user, code);
    if (!report) throw new WorkflowError("البلاغ غير موجود أو لا تملك صلاحية الوصول إليه.");
    if (!availableActions(user, report).includes(action)) {
      throw new WorkflowError("لا يمكن تنفيذ هذا الإجراء على البلاغ في حالته الحالية.");
    }
    const meta = reportActionMeta[action];
    const note = options.note?.trim() ?? "";
    if (action === "reject" && note.length < 5) throw new WorkflowError("اكتب سبب الرفض (5 أحرف على الأقل).");

    const now = nowIso();
    const center = user.role === "center" ? getCenterByUserId(user.id) : null;

    if (action === "accept" && center) {
      db.prepare("UPDATE reports SET center_id = ? WHERE id = ?").run(center.id, report.id);
    }
    if (action === "mark_collected" && options.quantityKg != null) {
      db.prepare(
        "UPDATE reports SET quantity_kg = ?, quantity_source = 'measured', measurement_note = ? WHERE id = ?",
      ).run(options.quantityKg, options.measurementNote?.trim() || "قياس فريق الجمع", report.id);
    }
    if (action === "receive" && center) {
      if (options.quantityKg == null || options.quantityKg <= 0) {
        throw new WorkflowError("أدخل الكمية المستلمة فعليًا بالكيلوجرام.");
      }
      db.prepare(
        "INSERT INTO receipts (report_id, center_id, quantity_kg, measured, note, created_by, created_at) VALUES (?, ?, ?, 1, ?, ?, ?)",
      ).run(report.id, center.id, options.quantityKg, note, user.id, now);
    }

    db.prepare("UPDATE reports SET status = ?, updated_at = ? WHERE id = ?").run(meta.to, now, report.id);
    db.prepare(
      "INSERT INTO report_events (report_id, actor_id, action, from_status, to_status, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(report.id, user.id, action, report.status, meta.to, note, now);

    const link = `/dashboard/reports/${report.code}`;
    const statusLabel = reportStatusMeta[meta.to].label;
    if (report.reporterId !== user.id) {
      notify(report.reporterId, `تحديث على ${report.code}: ${statusLabel}`, note || report.title, link);
    }
    if (action === "approve") notifyMatchingCenters(report);
    if (action === "accept") {
      notifyRole("authority", "مركز قبل استلام مواد", `${center?.name ?? "مركز"} · ${report.code}`, link);
    }
    if ((action === "start_collection" || action === "mark_collected") && report.centerId) {
      const assigned = getCenterById(report.centerId);
      if (assigned) notify(assigned.userId, `تحديث على ${report.code}: ${statusLabel}`, report.title, link);
    }

    return getReport(user, code)!;
  });
}

export function addComment(user: SessionUser, code: string, note: string) {
  const report = getReport(user, code);
  if (!report) throw new WorkflowError("البلاغ غير موجود أو لا تملك صلاحية الوصول إليه.");
  getDb()
    .prepare("INSERT INTO report_events (report_id, actor_id, action, note) VALUES (?, ?, 'comment', ?)")
    .run(report.id, user.id, note);
  if (report.reporterId !== user.id) {
    notify(report.reporterId, `ملاحظة جديدة على ${report.code}`, note, `/dashboard/reports/${report.code}`);
  }
}

export type Receipt = {
  id: number;
  reportCode: string;
  reportTitle: string;
  wasteType: WasteType;
  quantityKg: number;
  note: string;
  createdAt: string;
};

export function listReceipts(centerId: number): Receipt[] {
  const rows = getDb()
    .prepare(
      `SELECT rc.id, rc.quantity_kg, rc.note, rc.created_at, r.code, r.title, r.waste_type
       FROM receipts rc JOIN reports r ON r.id = rc.report_id
       WHERE rc.center_id = ? ORDER BY rc.created_at DESC`,
    )
    .all(centerId) as {
    id: number;
    quantity_kg: number;
    note: string;
    created_at: string;
    code: string;
    title: string;
    waste_type: WasteType;
  }[];
  return rows.map((r) => ({
    id: r.id,
    reportCode: r.code,
    reportTitle: r.title,
    wasteType: r.waste_type,
    quantityKg: r.quantity_kg,
    note: r.note,
    createdAt: r.created_at,
  }));
}
