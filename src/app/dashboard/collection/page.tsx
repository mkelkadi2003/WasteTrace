import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { formatKg, reportStatusMeta, wasteTypeLabels, type ReportStatus } from "@/lib/domain";
import { timeAgo } from "@/lib/format";
import { requireRole } from "@/lib/server/auth";
import { listReports } from "@/lib/server/reports";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "متابعة الجمع" };

const columns: { status: ReportStatus[]; title: string; hint: string; accent: string }[] = [
  { status: ["approved", "matched"], title: "جاهزة للجمع", hint: "معتمدة — ابدأ الجمع", accent: "bg-emerald-brand" },
  { status: ["collecting"], title: "قيد الجمع", hint: "أكّد الجمع وسجّل الكمية", accent: "bg-amber-brand" },
  { status: ["collected"], title: "تم الجمع", hint: "بانتظار استلام المركز أو الإغلاق", accent: "bg-fresh" },
];

export default async function CollectionPage() {
  const user = await requireRole("authority", "admin");
  const reports = listReports(user, { limit: 1000 });

  return (
    <div className="space-y-5">
      <PageHeader
        title="متابعة الجمع"
        description="لوحة تشغيل لفرق الجمع: افتح البلاغ لتحديث حالته وتسجيل الكمية الموثقة."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((column) => {
          const items = reports.filter((r) => column.status.includes(r.status));
          return (
            <Card
              key={column.title}
              title={
                <span className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", column.accent)} />
                  {column.title}
                  <span className="rounded-full bg-forest-50 px-2 font-mono text-[0.62rem] text-forest/50">{items.length}</span>
                </span>
              }
              description={column.hint}
              bodyClassName="max-h-[70dvh] space-y-2 overflow-y-auto bg-mist/40 p-3"
            >
              {items.length === 0 ? (
                <EmptyState icon="truck" title="لا توجد بلاغات" />
              ) : (
                items.map((r) => (
                  <Link
                    key={r.code}
                    href={`/dashboard/reports/${r.code}`}
                    className="block rounded-xl border border-forest/8 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-emerald-brand/25 hover:shadow-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono text-[0.62rem] font-bold text-muted">{r.code}</span>
                      <span className="text-[0.6rem] text-forest/35">{timeAgo(r.updatedAt)}</span>
                    </div>
                    <p className="mt-1 text-[0.78rem] font-bold leading-6 text-forest">{r.title}</p>
                    <p className="mt-1 text-[0.66rem] text-muted">
                      {wasteTypeLabels[r.wasteType]} · {formatKg(r.quantityKg)} · {r.area || "—"}
                    </p>
                    {r.centerName || r.status === "matched" ? (
                      <p className="mt-1.5 text-[0.64rem] font-bold text-emerald-brand">
                        {reportStatusMeta[r.status].label}{r.centerName ? ` · ${r.centerName}` : ""}
                      </p>
                    ) : null}
                  </Link>
                ))
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
