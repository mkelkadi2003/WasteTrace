import type { Role } from "@/lib/domain";
import type { PreviewIconKey } from "@/lib/preview-data";

export type NavItem = { href: string; label: string; icon: PreviewIconKey };

const overview: NavItem = { href: "/dashboard", label: "نظرة عامة", icon: "layout" };
const notifications: NavItem = { href: "/dashboard/notifications", label: "الإشعارات", icon: "bell" };
const profile: NavItem = { href: "/dashboard/profile", label: "الملف الشخصي", icon: "user" };

const byRole: Record<Role, NavItem[]> = {
  citizen: [
    overview,
    { href: "/dashboard/reports", label: "بلاغاتي", icon: "file" },
    { href: "/dashboard/reports/new", label: "بلاغ جديد", icon: "file-plus" },
    { href: "/dashboard/map", label: "خريطة بلاغاتي", icon: "map" },
    notifications,
    profile,
  ],
  authority: [
    overview,
    { href: "/dashboard/reports", label: "البلاغات والتقارير", icon: "clipboard" },
    { href: "/dashboard/reports/new", label: "تقرير ميداني جديد", icon: "clipboard-plus" },
    { href: "/dashboard/collection", label: "متابعة الجمع", icon: "truck" },
    { href: "/dashboard/map", label: "خريطة العمليات", icon: "map" },
    { href: "/dashboard/analytics", label: "تقارير الأداء", icon: "analytics" },
    notifications,
    profile,
  ],
  center: [
    overview,
    { href: "/dashboard/opportunities", label: "الفرص المطابقة", icon: "handshake" },
    { href: "/dashboard/receipts", label: "الاستلامات", icon: "package" },
    { href: "/dashboard/center-profile", label: "بيانات المركز", icon: "building" },
    { href: "/dashboard/map", label: "نطاق المركز", icon: "map" },
    { href: "/dashboard/analytics", label: "حركة المواد", icon: "analytics" },
    notifications,
    profile,
  ],
  admin: [
    overview,
    { href: "/dashboard/reports", label: "مراجعة البلاغات", icon: "shield" },
    { href: "/dashboard/users", label: "إدارة المستخدمين", icon: "users" },
    { href: "/dashboard/centers", label: "مراكز التدوير", icon: "recycle" },
    { href: "/dashboard/map", label: "الخريطة الكاملة", icon: "map" },
    { href: "/dashboard/analytics", label: "التحليلات", icon: "analytics" },
    notifications,
    profile,
  ],
};

export function navFor(role: Role, active: boolean): NavItem[] {
  if (!active) return [overview, notifications, profile];
  return byRole[role];
}

export const primaryActions: Record<Role, { href: string; label: string }> = {
  citizen: { href: "/dashboard/reports/new", label: "بلاغ جديد" },
  authority: { href: "/dashboard/reports/new", label: "تقرير ميداني" },
  center: { href: "/dashboard/opportunities", label: "الفرص المطابقة" },
  admin: { href: "/dashboard/reports?status=pending", label: "مراجعة البلاغات" },
};

/** The nav item for `pathname`: the longest matching prefix. */
export function activeNavItem(items: NavItem[], pathname: string): NavItem | undefined {
  return [...items]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)));
}
