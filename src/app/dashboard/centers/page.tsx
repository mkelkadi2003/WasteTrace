import type { Metadata } from "next";
import { setCenterVerifiedAction } from "@/app/actions/account";
import { ReportsMap } from "@/components/dashboard/ReportsMap";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/Badge";
import { formatKg, userStatusLabels, wasteTypeLabels, type UserStatus } from "@/lib/domain";
import { requireRole } from "@/lib/server/auth";
import { listCenters } from "@/lib/server/centers";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "مراكز التدوير" };

export default async function CentersPage() {
  await requireRole("admin");
  const centers = listCenters();

  return (
    <div className="space-y-5">
      <PageHeader
        title="مراكز التدوير"
        description="المراكز الموثّقة فقط تظهر في المطابقة وتستقبل إشعارات الفرص."
      />
      <Card bodyClassName="p-3">
        <ReportsMap
          reports={[]}
          centers={centers.map((c) => ({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, radiusKm: c.radiusKm }))}
          className="h-[300px]"
        />
      </Card>
      <Card title="كل المراكز" description={`${centers.length} مركز · ${centers.filter((c) => c.verified).length} موثّق`}>
        {centers.length === 0 ? (
          <EmptyState icon="recycle" title="لا توجد مراكز مسجلة" />
        ) : (
          <ul className="divide-y divide-forest/6">
            {centers.map((c) => (
              <li key={c.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.82rem] font-extrabold text-forest">{c.name}</p>
                    <Badge tone={c.verified ? "fresh" : "amber"} className="text-[0.58rem]">{c.verified ? "موثّق" : "غير موثّق"}</Badge>
                    {c.ownerStatus && c.ownerStatus !== "active" ? (
                      <Badge tone="neutral" className="text-[0.58rem]">الحساب: {userStatusLabels[c.ownerStatus as UserStatus]}</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[0.68rem] text-muted">
                    {c.address || "بدون عنوان"} · نطاق {c.radiusKm} كم · <span dir="ltr">{c.ownerEmail}</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {c.materials.length ? (
                      c.materials.map((m) => (
                        <span key={m} className="rounded-full bg-forest-50 px-2 py-0.5 text-[0.6rem] font-bold text-forest/60">{wasteTypeLabels[m]}</span>
                      ))
                    ) : (
                      <span className="text-[0.62rem] text-amber-700">لم تُحدد المواد بعد</span>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-[0.68rem] text-muted">
                  <span>مستلم: <strong className="text-forest">{formatKg(c.receivedKg ?? 0)}</strong></span>
                  <span>نشط: <strong className="text-forest">{c.activeCount}</strong></span>
                  <form action={setCenterVerifiedAction}>
                    <input type="hidden" name="centerId" value={c.id} />
                    <input type="hidden" name="verified" value={c.verified ? "0" : "1"} />
                    <button
                      type="submit"
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-[0.68rem] font-bold transition-colors",
                        c.verified ? "text-red-700 hover:bg-red-50" : "bg-forest text-white hover:bg-forest-600",
                      )}
                    >
                      {c.verified ? "إلغاء التوثيق" : "توثيق"}
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
