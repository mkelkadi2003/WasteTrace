import type { RoleKey } from "@/lib/content";

export type PreviewRole = RoleKey;

export type PreviewIconKey =
  | "layout"
  | "file"
  | "file-plus"
  | "clipboard"
  | "clipboard-plus"
  | "truck"
  | "map"
  | "bell"
  | "user"
  | "shield"
  | "users"
  | "recycle"
  | "building"
  | "analytics"
  | "settings"
  | "package"
  | "handshake"
  | "sparkles"
  | "check"
  | "clock";

export type PreviewTone = "fresh" | "amber" | "neutral" | "danger" | "forest";

export type PreviewNavItem = {
  id: string;
  label: string;
  icon: PreviewIconKey;
};

export type PreviewReport = {
  id: string;
  title: string;
  location: string;
  date: string;
  status: string;
  tone: PreviewTone;
};

export type PreviewActivity = {
  title: string;
  meta: string;
  time: string;
  icon: PreviewIconKey;
  tone: PreviewTone;
};

export type PreviewStat = {
  label: string;
  value: string;
  note: string;
  icon: PreviewIconKey;
  tone: PreviewTone;
};

export type PreviewRoleData = {
  key: PreviewRole;
  label: string;
  user: { name: string; subtitle: string; initials: string };
  primaryAction: { label: string; target: string };
  reportsNavId: string;
  tableTitle: string;
  mapTitle: string;
  nav: PreviewNavItem[];
  stats: PreviewStat[];
  reports: PreviewReport[];
  activities: PreviewActivity[];
};

const overview: PreviewNavItem = { id: "overview", label: "نظرة عامة", icon: "layout" };

export const previewData: Record<PreviewRole, PreviewRoleData> = {
  citizen: {
    key: "citizen",
    label: "مواطن",
    user: { name: "سارة أحمد", subtitle: "حساب مواطن · القاهرة", initials: "س أ" },
    primaryAction: { label: "بلاغ جديد", target: "new-report" },
    reportsNavId: "reports",
    tableTitle: "أحدث بلاغاتي",
    mapTitle: "مواقع بلاغاتي",
    nav: [
      overview,
      { id: "reports", label: "بلاغاتي", icon: "file" },
      { id: "new-report", label: "بلاغ جديد", icon: "file-plus" },
      { id: "map", label: "خريطة بلاغاتي", icon: "map" },
      { id: "notifications", label: "الإشعارات", icon: "bell" },
      { id: "profile", label: "الملف الشخصي", icon: "user" },
    ],
    stats: [
      { label: "بلاغات نشطة", value: "3", note: "بلاغ واحد جديد هذا الأسبوع", icon: "file", tone: "forest" },
      { label: "إجمالي البلاغات", value: "12", note: "منذ إنشاء الحساب", icon: "clipboard", tone: "neutral" },
      { label: "تم جمعها", value: "5", note: "ضمن بلاغاتك السابقة", icon: "check", tone: "fresh" },
      { label: "بانتظار المراجعة", value: "1", note: "يحتاج متابعة دورية", icon: "clock", tone: "amber" },
    ],
    reports: [
      {
        id: "WT-2041",
        title: "تراكم عبوات بلاستيكية",
        location: "حي الزهور",
        date: "08 ديسمبر",
        status: "معتمد",
        tone: "fresh",
      },
      {
        id: "WT-2038",
        title: "ورق وكرتون بجوار المدرسة",
        location: "شارع النصر",
        date: "07 ديسمبر",
        status: "قيد المراجعة",
        tone: "amber",
      },
      {
        id: "WT-2015",
        title: "أكياس بلاستيك على الرصيف",
        location: "المعادي",
        date: "05 ديسمبر",
        status: "تم الجمع",
        tone: "forest",
      },
      {
        id: "WT-1988",
        title: "مخلفات عضوية",
        location: "وسط البلد",
        date: "01 ديسمبر",
        status: "مغلق",
        tone: "neutral",
      },
    ],
    activities: [
      {
        title: "تم اعتماد بلاغك",
        meta: "#WT-2041 · من قبل الجهة المختصة",
        time: "قبل ساعتين",
        icon: "check",
        tone: "fresh",
      },
      {
        title: "اقتراح تصنيف جديد",
        meta: "بلاستيك PET · نموذج تجريبي",
        time: "أمس",
        icon: "sparkles",
        tone: "amber",
      },
      {
        title: "تم جمع البلاغ",
        meta: "#WT-2015 · على بُعد 3.5 كم",
        time: "قبل 3 أيام",
        icon: "truck",
        tone: "forest",
      },
      {
        title: "إضافة صورة جديدة",
        meta: "مرفقة مع البلاغ #WT-1988",
        time: "قبل 5 أيام",
        icon: "file",
        tone: "neutral",
      },
    ],
  },
  authority: {
    key: "authority",
    label: "جهة مختصة",
    user: { name: "م. أحمد منصور", subtitle: "حساب جهة مختصة · قطاع الجمع", initials: "أ م" },
    primaryAction: { label: "تقرير ميداني", target: "new-field-report" },
    reportsNavId: "field-reports",
    tableTitle: "أحدث التقارير الميدانية",
    mapTitle: "خريطة مواقع العمل",
    nav: [
      overview,
      { id: "field-reports", label: "التقارير الميدانية", icon: "clipboard" },
      { id: "new-field-report", label: "تقرير ميداني جديد", icon: "clipboard-plus" },
      { id: "collection", label: "متابعة الجمع", icon: "truck" },
      { id: "map", label: "خريطة العمليات", icon: "map" },
      { id: "analytics", label: "تقارير الأداء", icon: "analytics" },
    ],
    stats: [
      { label: "تقارير اليوم", value: "8", note: "ضمن خطة العمل الميداني", icon: "clipboard", tone: "forest" },
      { label: "قيد الجمع", value: "3", note: "مواقع قيد المعالجة", icon: "truck", tone: "amber" },
      { label: "كمية موثقة", value: "14.2", note: "طن خلال فترة العرض", icon: "package", tone: "fresh" },
      { label: "بانتظار المراجعة", value: "5", note: "تقارير تحتاج تدقيقًا", icon: "clock", tone: "neutral" },
    ],
    reports: [
      {
        id: "FR-118",
        title: "تقرير ميداني — شارع 12",
        location: "المنطقة الشرقية",
        date: "اليوم",
        status: "قيد المعالجة",
        tone: "amber",
      },
      {
        id: "FR-117",
        title: "نقطة تجميع — السوق",
        location: "الحي الغربي",
        date: "اليوم",
        status: "تم الجمع",
        tone: "fresh",
      },
      {
        id: "FR-116",
        title: "تقرير ميداني — المدرسة",
        location: "المنطقة الجنوبية",
        date: "أمس",
        status: "بانتظار المراجعة",
        tone: "neutral",
      },
      {
        id: "FR-115",
        title: "مخلفات خضراء — الحدائق",
        location: "المحور الأوسط",
        date: "أمس",
        status: "مغلق",
        tone: "forest",
      },
    ],
    activities: [
      {
        title: "تم تحديث حالة جمع",
        meta: "FR-117 · الكمية الموثقة 1.8 طن",
        time: "قبل 45 دقيقة",
        icon: "truck",
        tone: "fresh",
      },
      {
        title: "تقرير ميداني جديد",
        meta: "FR-118 · أضاف م. أحمد منصور",
        time: "قبل ساعتين",
        icon: "clipboard",
        tone: "forest",
      },
      {
        title: "طلب تدقيق كمية",
        meta: "FR-116 · مصدر القياس غير مكتمل",
        time: "أمس",
        icon: "clock",
        tone: "amber",
      },
      {
        title: "اعتماد بلاغ مواطن",
        meta: "#WT-2041 · من قائمة المراجعة",
        time: "أمس",
        icon: "check",
        tone: "neutral",
      },
    ],
  },
  center: {
    key: "center",
    label: "مركز إعادة تدوير",
    user: { name: "مركز المسار الأخضر", subtitle: "حساب مركز · نطاق 8 كم", initials: "م خ" },
    primaryAction: { label: "استلام جديد", target: "receipts" },
    reportsNavId: "opportunities",
    tableTitle: "فرص مطابقة قريبة",
    mapTitle: "نطاق المركز والفرص",
    nav: [
      overview,
      { id: "opportunities", label: "الفرص المطابقة", icon: "handshake" },
      { id: "receipts", label: "الاستلامات", icon: "package" },
      { id: "center-profile", label: "بيانات المركز", icon: "building" },
      { id: "map", label: "نطاق المركز", icon: "map" },
      { id: "analytics", label: "حركة المواد", icon: "analytics" },
    ],
    stats: [
      { label: "فرص مطابقة", value: "5", note: "ضمن نطاق المركز", icon: "handshake", tone: "fresh" },
      { label: "استلامات اليوم", value: "2", note: "بانتظار تأكيد نهائي", icon: "package", tone: "amber" },
      { label: "كمية مستلمة", value: "1.25", note: "طن موثق هذا الشهر", icon: "recycle", tone: "forest" },
      { label: "مواد مستهدفة", value: "3", note: "بلاستيك، ورق، زجاج", icon: "check", tone: "neutral" },
    ],
    reports: [
      {
        id: "OPP-341",
        title: "بلاستيك PET — 850 كجم",
        location: "على بُعد 3.1 كم",
        date: "اليوم",
        status: "مطابقة عالية",
        tone: "fresh",
      },
      {
        id: "OPP-338",
        title: "كرتون مموج — 420 كجم",
        location: "على بُعد 5.4 كم",
        date: "اليوم",
        status: "قيد الجمع",
        tone: "amber",
      },
      {
        id: "OPP-336",
        title: "زجاج شفاف — 300 كجم",
        location: "على بُعد 6.0 كم",
        date: "أمس",
        status: "جديد",
        tone: "neutral",
      },
      {
        id: "OPP-330",
        title: "بلاستيك HDPE — 620 كجم",
        location: "على بُعد 7.2 كم",
        date: "أمس",
        status: "بانتظار القبول",
        tone: "forest",
      },
    ],
    activities: [
      {
        title: "تم تسجيل استلام",
        meta: "بلاستيك PET · 310 كجم",
        time: "قبل ساعة",
        icon: "package",
        tone: "fresh",
      },
      {
        title: "فرصة جديدة مطابقة",
        meta: "OPP-341 · بلاستيك PET",
        time: "قبل 3 ساعات",
        icon: "handshake",
        tone: "forest",
      },
      {
        title: "تحديث بيانات المركز",
        meta: "إضافة مادة HDPE للنطاق",
        time: "أمس",
        icon: "building",
        tone: "neutral",
      },
      {
        title: "بانتظار قياس موثق",
        meta: "OPP-336 · الكمية تقديرية",
        time: "أمس",
        icon: "clock",
        tone: "amber",
      },
    ],
  },
  admin: {
    key: "admin",
    label: "مدير النظام",
    user: { name: "مدير المنصة", subtitle: "صلاحيات كاملة · معاينة", initials: "WT" },
    primaryAction: { label: "مراجعة البلاغات", target: "review" },
    reportsNavId: "review",
    tableTitle: "أحدث البلاغات للمراجعة",
    mapTitle: "خريطة المنصة الكاملة",
    nav: [
      overview,
      { id: "review", label: "مراجعة البلاغات", icon: "shield" },
      { id: "users", label: "إدارة المستخدمين", icon: "users" },
      { id: "centers", label: "مراكز التدوير", icon: "recycle" },
      { id: "map", label: "الخريطة الكاملة", icon: "map" },
      { id: "analytics", label: "التحليلات", icon: "analytics" },
      { id: "settings", label: "إعدادات المنصة", icon: "settings" },
    ],
    stats: [
      { label: "إجمالي البلاغات", value: "1,248", note: "بيانات عرض تجريبية", icon: "clipboard", tone: "forest" },
      { label: "بانتظار المراجعة", value: "24", note: "تحتاج قرارًا", icon: "clock", tone: "amber" },
      { label: "مراكز نشطة", value: "18", note: "على مستوى المنصة", icon: "recycle", tone: "fresh" },
      { label: "بلاغات مغلقة", value: "72%", note: "من إجمالي العرض", icon: "check", tone: "neutral" },
    ],
    reports: [
      {
        id: "WT-2041",
        title: "بلاغ مواطن — بلاستيك",
        location: "حي الزهور",
        date: "اليوم",
        status: "جاهز للاعتماد",
        tone: "fresh",
      },
      {
        id: "FR-118",
        title: "تقرير ميداني — شارع 12",
        location: "المنطقة الشرقية",
        date: "اليوم",
        status: "بانتظار المراجعة",
        tone: "amber",
      },
      {
        id: "CTR-024",
        title: "طلب انضمام مركز تدوير",
        location: "المنطقة الجنوبية",
        date: "أمس",
        status: "قيد التحقق",
        tone: "neutral",
      },
      {
        id: "WT-2038",
        title: "بلاغ مواطن — ورق وكرتون",
        location: "شارع النصر",
        date: "أمس",
        status: "قيد المراجعة",
        tone: "forest",
      },
    ],
    activities: [
      {
        title: "تم اعتماد بلاغ",
        meta: "#WT-2041 · بواسطة مدير المنصة",
        time: "قبل 20 دقيقة",
        icon: "check",
        tone: "fresh",
      },
      {
        title: "طلب مراجعة تقرير",
        meta: "FR-118 · كمية موثقة",
        time: "قبل ساعتين",
        icon: "clipboard",
        tone: "forest",
      },
      {
        title: "تحديث مركز تدوير",
        meta: "مركز المسار الأخضر · نطاق 8 كم",
        time: "أمس",
        icon: "recycle",
        tone: "neutral",
      },
      {
        title: "تنبيه جودة بيانات",
        meta: "3 بلاغات بلا مصدر قياس موثق",
        time: "أمس",
        icon: "clock",
        tone: "amber",
      },
    ],
  },
};

export function normalizePreviewRole(value?: string | string[]): PreviewRole {
  const role = Array.isArray(value) ? value[0] : value;
  if (role === "authority" || role === "center" || role === "admin") return role;
  return "citizen";
}
