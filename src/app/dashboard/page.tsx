import { ArrowLeft, Clock3, Map as MapIcon, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ActivityFeed, ReportList } from "@/components/dashboard/ReportList";
import { MapLegend, ReportsMap, type MapCenter } from "@/components/dashboard/ReportsMap";
import { Alert, Card, PageHeader, StatGrid } from "@/components/dashboard/ui";
import { reportStatusMeta, roleLabels, type ReportStatus } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { overviewStats } from "@/lib/server/analytics";
import { requireUser } from "@/lib/server/auth";
import { getCenterByUserId, listCenters } from "@/lib/server/centers";
import { listReports, recentActivity } from "@/lib/server/reports";

export default async function DashboardPage() {
  const user = await requireUser();

  if (user.status !== "active") {
    return (
      <div className="mx-auto max-w-2xl space-y-5 py-6">
        <PageHeader eyebrow={roleLabels[user.role]} title={`أهلًا، ${user.name}`} />
        <Card bodyClassName="p-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Clock3 className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-extrabold text-forest">حسابك بانتظار التفعيل</h2>
          <p className="mx-auto mt-2 max-w-md text-[0.8rem] leading-7 text-muted">
            حسابات {user.role === "center" ? "مراكز إعادة التدوير" : "الجهات المختصة"} تُراجع من إدارة المنصة قبل
            تفعيلها، لأنها تتعامل مع بلاغات الآخرين. سيصلك إشعار فور التفعيل.
          </p>
          <p className="mt-4 text-[0.7rem] text-muted">تاريخ التسجيل: {formatDate(user.createdAt)}</p>
          <Link
            href="/dashboard/profile"
            className="mt-5 inline-flex items-center gap-1 text-[0.75rem] font-extrabold text-forest hover:text-emerald-brand"
          >
            مراجعة بيانات الحساب
            <ArrowLeft className="size-3.5" />
          </Link>
        </Card>
      </div>
    );
  }

  const stats = overviewStats(user);
  const reports = listReports(user, { limit: 200 });
  const activity = recentActivity(user, 6);
  const center = user.role === "center" ? getCenterByUserId(user.id) : null;

  let centers: MapCenter[] = [];
  if (center) centers = [{ id: center.id, name: center.name, lat: center.lat, lng: center.lng, radiusKm: center.radiusKm }];
  else if (user.role !== "citizen") {
    centers = listCenters({ onlyVisible: true }).map((c) => ({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, radiusKm: c.radiusKm }));
  }
  const mapReports = reports
    .filter((r) => r.status !== "rejected")
    .map((r) => ({
      code: r.code,
      title: r.title,
      lat: r.lat,
      lng: r.lng,
      status: r.status,
      statusLabel: reportStatusMeta[r.status].label,
      area: r.area,
    }));
  const legend = (["pending", "approved", "matched", "collecting", "collected", "closed"] as ReportStatus[])
    .filter((status) => mapReports.some((r) => r.status === status))
    .map((status) => ({ status, label: reportStatusMeta[status].label }));

  const tableTitle = {
    citizen: "أحدث بلاغاتي",
    authority: "أحدث البلاغات والتقارير",
    center: "فرص وبلاغات مرتبطة بالمركز",
    admin: "أحدث البلاغات",
  }[user.role];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`مساحة ${roleLabels[user.role]}`}
        title={`أهلًا، ${user.name}`}
        description={center ? `${center.name} · نطاق ${center.radiusKm} كم` : user.email}
      />

      {center && !center.verified ? (
        <Alert tone="warning" title="المركز غير موثّق بعد">
          لن تتمكن من قبول الفرص حتى توثّق إدارة المنصة بيانات المركز.
        </Alert>
      ) : null}
      {center && center.materials.length === 0 ? (
        <Alert tone="warning" title="حدّد المواد التي يستقبلها المركز">
          لا تظهر فرص مطابقة قبل تحديد المواد والموقع.{" "}
          <Link href="/dashboard/center-profile" className="font-bold underline underline-offset-4">
            تحديث بيانات المركز
          </Link>
        </Alert>
      ) : null}

      <StatGrid stats={stats} />

      <div className="grid gap-4 xl:grid-cols-[1.55fr_.85fr]">
        <Card
          title={
            <span className="flex items-center gap-2">
              <MapIcon className="size-4 text-emerald-brand" />
              {user.role === "citizen" ? "مواقع بلاغاتي" : user.role === "center" ? "نطاق المركز والفرص" : "خريطة البلاغات"}
            </span>
          }
          description={`${mapReports.length} موقع على الخريطة`}
          action={
            <Link href="/dashboard/map" className="inline-flex items-center gap-1 text-[0.7rem] font-extrabold text-forest hover:text-emerald-brand">
              فتح الخريطة
              <ArrowLeft className="size-3.5" />
            </Link>
          }
          bodyClassName="p-3"
        >
          <ReportsMap reports={mapReports} centers={centers} showRadius={user.role === "center"} className="h-[300px]" />
          <div className="px-1 pt-3">
            <MapLegend statuses={legend} />
          </div>
        </Card>

        <Card
          title="آخر النشاطات"
          description="سجل تغييرات البلاغات بالمستخدم والوقت"
          action={
            <span className="flex size-7 items-center justify-center rounded-lg bg-fresh-soft text-forest">
              <ShieldCheck className="size-3.5" />
            </span>
          }
        >
          <ActivityFeed items={activity} />
        </Card>
      </div>

      <Card
        title={tableTitle}
        description={`${Math.min(reports.length, 6)} من ${reports.length}`}
        action={
          <Link
            href={user.role === "center" ? "/dashboard/opportunities" : "/dashboard/reports"}
            className="inline-flex items-center gap-1 text-[0.7rem] font-extrabold text-forest hover:text-emerald-brand"
          >
            عرض الكل
            <ArrowLeft className="size-3.5" />
          </Link>
        }
      >
        <ReportList
          reports={reports.slice(0, 6)}
          showReporter={user.role === "admin" || user.role === "authority"}
          emptyTitle={user.role === "citizen" ? "لم تسجّل أي بلاغ بعد" : "لا توجد بلاغات بعد"}
          emptyDescription={user.role === "citizen" ? "صورة وموقع ووصف بسيط — وبلاغك يصل إلى الجهة المختصة." : undefined}
          emptyAction={
            user.role === "citizen" ? (
              <Link href="/dashboard/reports/new" className="text-[0.75rem] font-extrabold text-emerald-brand">
                سجّل أول بلاغ
              </Link>
            ) : undefined
          }
        />
      </Card>
    </div>
  );
}
