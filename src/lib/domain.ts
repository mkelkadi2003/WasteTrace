// Shared domain definitions — safe to import from both server and client code.

export const ROLES = ["citizen", "authority", "center", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const SIGNUP_ROLES = ["citizen", "authority", "center"] as const;
export type SignupRole = (typeof SIGNUP_ROLES)[number];

export const roleLabels: Record<Role, string> = {
  citizen: "مواطن",
  authority: "جهة مختصة",
  center: "مركز إعادة تدوير",
  admin: "مدير النظام",
};

export const USER_STATUSES = ["active", "pending", "suspended"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const userStatusLabels: Record<UserStatus, string> = {
  active: "نشط",
  pending: "بانتظار التفعيل",
  suspended: "موقوف",
};

export const WASTE_TYPES = [
  "plastic",
  "organic",
  "paper",
  "glass",
  "metal",
  "electronic",
  "construction",
  "other",
] as const;
export type WasteType = (typeof WASTE_TYPES)[number];

export const wasteTypeLabels: Record<WasteType, string> = {
  plastic: "بلاستيك",
  organic: "عضوي",
  paper: "ورق وكرتون",
  glass: "زجاج",
  metal: "معادن",
  electronic: "إلكترونيات",
  construction: "مخلفات بناء",
  other: "أخرى",
};

/** Materials a recycling center can accept (organic/construction/other are not recyclable here). */
export const RECYCLABLE_TYPES: WasteType[] = ["plastic", "paper", "glass", "metal", "electronic"];

export const REPORT_KINDS = ["citizen", "field"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export const reportKindLabels: Record<ReportKind, string> = {
  citizen: "بلاغ مواطن",
  field: "تقرير ميداني",
};

export const REPORT_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "matched",
  "collecting",
  "collected",
  "closed",
] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type Tone = "fresh" | "amber" | "neutral" | "danger" | "forest";

export const reportStatusMeta: Record<ReportStatus, { label: string; tone: Tone; description: string }> = {
  pending: { label: "قيد المراجعة", tone: "amber", description: "بانتظار اعتماد جهة مختصة أو مدير النظام" },
  approved: { label: "معتمد", tone: "fresh", description: "تم التحقق من البلاغ وهو متاح للمطابقة والجمع" },
  rejected: { label: "مرفوض", tone: "danger", description: "لم يُعتمد البلاغ — راجع سبب الرفض" },
  matched: { label: "مطابق لمركز", tone: "forest", description: "قبل مركز إعادة تدوير استلام المواد" },
  collecting: { label: "قيد الجمع", tone: "amber", description: "فريق الجمع يعمل على الموقع" },
  collected: { label: "تم الجمع", tone: "fresh", description: "تم جمع المخلفات من الموقع" },
  closed: { label: "مغلق", tone: "neutral", description: "اكتمل مسار البلاغ" },
};

export const QUANTITY_SOURCES = ["estimate", "measured"] as const;
export type QuantitySource = (typeof QUANTITY_SOURCES)[number];

export const quantitySourceLabels: Record<QuantitySource, string> = {
  estimate: "تقديرية",
  measured: "موثقة",
};

export const REPORT_ACTIONS = [
  "approve",
  "reject",
  "accept",
  "start_collection",
  "mark_collected",
  "receive",
  "close",
] as const;
export type ReportAction = (typeof REPORT_ACTIONS)[number];

export const reportActionMeta: Record<
  ReportAction,
  { label: string; from: ReportStatus[]; to: ReportStatus; roles: Role[] }
> = {
  approve: { label: "اعتماد البلاغ", from: ["pending"], to: "approved", roles: ["authority", "admin"] },
  reject: { label: "رفض البلاغ", from: ["pending"], to: "rejected", roles: ["authority", "admin"] },
  accept: { label: "قبول الاستلام", from: ["approved"], to: "matched", roles: ["center"] },
  start_collection: {
    label: "بدء الجمع",
    from: ["approved", "matched"],
    to: "collecting",
    roles: ["authority", "admin"],
  },
  mark_collected: { label: "تأكيد الجمع", from: ["collecting"], to: "collected", roles: ["authority", "admin"] },
  receive: {
    label: "تسجيل الاستلام",
    from: ["matched", "collecting", "collected"],
    to: "closed",
    roles: ["center"],
  },
  close: { label: "إغلاق البلاغ", from: ["collected"], to: "closed", roles: ["authority", "admin"] },
};

/** Event types recorded in a report's timeline. */
export const eventLabels: Record<string, string> = {
  created: "تم إنشاء البلاغ",
  approve: "تم اعتماد البلاغ",
  reject: "تم رفض البلاغ",
  accept: "قبل مركز إعادة التدوير الاستلام",
  start_collection: "بدأ الجمع",
  mark_collected: "تم الجمع",
  receive: "تم تسجيل الاستلام في المركز",
  close: "تم إغلاق البلاغ",
  comment: "ملاحظة",
};

export const CAIRO_AREAS = [
  "مدينة نصر",
  "مصر الجديدة",
  "المعادي",
  "وسط البلد",
  "الزمالك",
  "شبرا",
  "حلوان",
  "المقطم",
  "التجمع الخامس",
  "الدقي",
  "المهندسين",
  "إمبابة",
  "الهرم",
  "العباسية",
  "عين شمس",
];

/** Default map centre (Cairo). */
export const DEFAULT_CENTER = { lat: 30.0444, lng: 31.2357 };

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isWasteType(value: unknown): value is WasteType {
  return typeof value === "string" && (WASTE_TYPES as readonly string[]).includes(value);
}

export function isReportStatus(value: unknown): value is ReportStatus {
  return typeof value === "string" && (REPORT_STATUSES as readonly string[]).includes(value);
}

export function formatKg(kg: number | null | undefined): string {
  if (kg == null) return "—";
  if (kg >= 1000) return `${(kg / 1000).toLocaleString("ar-EG", { maximumFractionDigits: 2 })} طن`;
  return `${Math.round(kg).toLocaleString("ar-EG")} كجم`;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
