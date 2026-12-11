import type { Metadata } from "next";
import Link from "next/link";
import { MapLegend, ReportsMap, type MapCenter } from "@/components/dashboard/ReportsMap";
import { Card, PageHeader, inputClass } from "@/components/dashboard/ui";
import { REPORT_STATUSES, WASTE_TYPES, isReportStatus, isWasteType, reportStatusMeta, wasteTypeLabels } from "@/lib/domain";
import { requireRole } from "@/lib/server/auth";
import { getCenterByUserId, listCenters } from "@/lib/server/centers";
import { listReports } from "@/lib/server/reports";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "الخريطة" };

export default async function MapPage({ searchParams }: { searchParams: Promise<{ status?: string; type?: string }> }) {
  const user = await requireRole();
  const params = await searchParams;
  const status = isReportStatus(params.status) ? params.status : undefined;
  const wasteType = isWasteType(params.type) ? params.type : undefined;

  const reports = listReports(user, { status, wasteType, limit: 2000 }).filter((r) => status || r.status !== "rejected");
  const center = user.role === "center" ? getCenterByUserId(user.id) : null;
  let centers: MapCenter[] = [];
  if (center) centers = [{ id: center.id, name: center.name, lat: center.lat, lng: center.lng, radiusKm: center.radiusKm }];
  else if (user.role !== "citizen") {
    centers = listCenters({ onlyVisible: true }).map((c) => ({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, radiusKm: c.radiusKm }));
  }

  const points = reports.map((r) => ({
    code: r.code,
    title: r.title,
    lat: r.lat,
    lng: r.lng,
    status: r.status,
    statusLabel: reportStatusMeta[r.status].label,
    area: r.area,
  }));
  const legend = REPORT_STATUSES.filter((s) => points.some((p) => p.status === s)).map((s) => ({
    status: s,
    label: reportStatusMeta[s].label,
  }));

  const title = { citizen: "خريطة بلاغاتي", authority: "خريطة العمليات", center: "نطاق المركز والفرص", admin: "الخريطة الكاملة" }[user.role];

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description={
          user.role === "center"
            ? "الدائرة المتقطعة تمثل نطاق خدمة المركز. النقاط هي الفرص المعتمدة والمواد المرتبطة بالمركز."
            : "اضغط على أي نقطة لعرض ملخص البلاغ وفتح تفاصيله."
        }
      />
      <Card bodyClassName="p-3">
        <form method="get" className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <select name="status" defaultValue={status ?? ""} aria-label="الحالة" className={cn(inputClass, "h-10 text-[0.78rem] sm:w-48")}>
            <option value="">كل الحالات النشطة</option>
            {REPORT_STATUSES.map((s) => (
              <option key={s} value={s}>{reportStatusMeta[s].label}</option>
            ))}
          </select>
          <select name="type" defaultValue={wasteType ?? ""} aria-label="نوع المخلفات" className={cn(inputClass, "h-10 text-[0.78rem] sm:w-48")}>
            <option value="">كل الأنواع</option>
            {WASTE_TYPES.map((t) => (
              <option key={t} value={t}>{wasteTypeLabels[t]}</option>
            ))}
          </select>
          <button type="submit" className="h-10 rounded-xl bg-forest px-4 text-[0.75rem] font-bold text-white hover:bg-forest-600">
            تطبيق
          </button>
          {status || wasteType ? (
            <Link href="/dashboard/map" className="text-center text-[0.7rem] font-bold text-muted hover:text-forest">مسح</Link>
          ) : null}
          <span className="text-[0.7rem] text-muted sm:mr-auto">{points.length} موقع</span>
        </form>
        <ReportsMap reports={points} centers={centers} showRadius={user.role === "center" || user.role === "admin"} className="h-[calc(100dvh-300px)] min-h-[420px]" />
        <div className="px-1 pt-3">
          <MapLegend statuses={legend} />
        </div>
      </Card>
    </div>
  );
}
