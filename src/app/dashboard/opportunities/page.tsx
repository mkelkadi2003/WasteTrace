import type { Metadata } from "next";
import Link from "next/link";
import { ReportList } from "@/components/dashboard/ReportList";
import { Alert, Card, PageHeader } from "@/components/dashboard/ui";
import { wasteTypeLabels } from "@/lib/domain";
import { requireRole } from "@/lib/server/auth";
import { getCenterByUserId } from "@/lib/server/centers";
import { listOpportunities } from "@/lib/server/reports";

export const metadata: Metadata = { title: "الفرص المطابقة" };

export default async function OpportunitiesPage() {
  const user = await requireRole("center");
  const center = getCenterByUserId(user.id);
  if (!center) return <Alert tone="danger">لا يوجد ملف مركز مرتبط بهذا الحساب.</Alert>;

  const all = listOpportunities(center);
  const inRange = all.filter((o) => o.inRange);
  const outOfRange = all.filter((o) => !o.inRange);
  const withDistance = (list: typeof all) =>
    list.map((o) => ({
      ...o,
      extra: (
        <span className={o.distanceKm <= center.radiusKm / 2 ? "font-bold text-emerald-brand" : undefined}>
          {o.distanceKm.toFixed(1)} كم{o.distanceKm <= center.radiusKm / 2 ? " · مطابقة عالية" : ""}
        </span>
      ),
    }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="الفرص المطابقة"
        description={
          center.materials.length
            ? `بلاغات معتمدة من نوع: ${center.materials.map((m) => wasteTypeLabels[m]).join("، ")} — مرتبة حسب المسافة من المركز.`
            : "حدّد المواد التي يستقبلها المركز لعرض الفرص المطابقة."
        }
      />
      {!center.verified ? (
        <Alert tone="warning" title="المركز غير موثّق">يمكنك استعراض الفرص، لكن قبولها يتطلب توثيق المركز من إدارة المنصة.</Alert>
      ) : null}
      {center.materials.length === 0 ? (
        <Alert tone="warning">
          <Link href="/dashboard/center-profile" className="font-bold underline underline-offset-4">حدّد المواد والموقع من بيانات المركز</Link>
        </Alert>
      ) : null}

      <Card title={`ضمن نطاق ${center.radiusKm} كم`} description={`${inRange.length} فرصة`}>
        <ReportList
          reports={withDistance(inRange)}
          extraHeader="المسافة"
          emptyTitle="لا توجد فرص ضمن النطاق حاليًا"
          emptyDescription="ستصلك إشعارات عند اعتماد بلاغات جديدة مطابقة لمواد المركز."
        />
      </Card>

      {outOfRange.length > 0 ? (
        <Card title="خارج النطاق" description="بلاغات مطابقة للمواد لكنها أبعد من نطاق الخدمة">
          <ReportList reports={withDistance(outOfRange)} extraHeader="المسافة" />
        </Card>
      ) : null}
    </div>
  );
}
