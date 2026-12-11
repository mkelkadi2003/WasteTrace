import { Download } from "lucide-react";
import type { Metadata } from "next";
import { Card, EmptyState, PageHeader, StatGrid } from "@/components/dashboard/ui";
import { formatKg, reportStatusMeta, wasteTypeLabels } from "@/lib/domain";
import { formatShortDate } from "@/lib/format";
import { breakdown } from "@/lib/server/analytics";
import { requireRole } from "@/lib/server/auth";

export const metadata: Metadata = { title: "التحليلات" };

/** Horizontal magnitude bars: one hue, value labelled directly, text in text ink. */
function BarList({ rows, format = (v: number) => v.toLocaleString("ar-EG") }: { rows: { label: string; value: number }[]; format?: (v: number) => string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  const visible = rows.filter((r) => r.value > 0);
  if (visible.length === 0) return <EmptyState icon="analytics" title="لا توجد بيانات بعد" />;
  return (
    <ul className="space-y-3 p-4 sm:p-5">
      {visible.map((row) => (
        <li key={row.label} title={`${row.label}: ${format(row.value)}`}>
          <div className="flex items-baseline justify-between gap-3 text-[0.72rem]">
            <span className="font-bold text-forest">{row.label}</span>
            <span className="font-mono font-bold text-forest/70">{format(row.value)}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-forest/[0.05]">
            <div className="h-2 rounded-full bg-emerald-brand" style={{ width: `${Math.max((row.value / max) * 100, 2)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function AnalyticsPage() {
  const user = await requireRole("authority", "center", "admin");
  const data = breakdown(user, 30);
  const maxDaily = Math.max(...data.daily.map((d) => d.count), 1);
  const last30 = data.daily.reduce((sum, d) => sum + d.count, 0);
  const staff = user.role !== "center";

  return (
    <div className="space-y-5">
      <PageHeader
        title={user.role === "center" ? "حركة المواد" : user.role === "authority" ? "تقارير الأداء" : "التحليلات"}
        description="مؤشرات محسوبة مباشرة من البلاغات المسجلة في المنصة."
        actions={
          staff ? (
            <a
              href="/api/export/reports"
              className="inline-flex h-9 items-center gap-2 rounded-[14px] border border-forest/15 bg-white px-3.5 text-[0.75rem] font-bold text-forest hover:bg-forest-50"
            >
              <Download className="size-3.5" />
              تصدير البيانات CSV
            </a>
          ) : null
        }
      />

      <StatGrid
        stats={[
          { label: "إجمالي البلاغات", value: data.totals.reports.toLocaleString("ar-EG"), note: user.role === "center" ? "مرتبطة بالمركز أو مطابقة له" : "كل البلاغات المتاحة لك", icon: "clipboard", tone: "forest" },
          { label: "آخر 30 يومًا", value: last30.toLocaleString("ar-EG"), note: "بلاغات جديدة", icon: "clock", tone: "neutral" },
          { label: "الكمية المسجلة", value: formatKg(data.totals.kg), note: "تقديرية وموثقة", icon: "package", tone: "amber" },
          { label: "مستلم في المراكز", value: formatKg(data.totals.receivedKg), note: "كميات موثقة عند الاستلام", icon: "recycle", tone: "fresh" },
        ]}
      />

      <Card title="البلاغات الجديدة يوميًا" description="آخر 30 يومًا — مرّر المؤشر على العمود لعرض القيمة">
        <div className="p-4 sm:p-5">
          <div className="relative flex h-40 items-end gap-[2px] border-b border-forest/10" role="img" aria-label={`البلاغات اليومية خلال 30 يومًا، الإجمالي ${last30}`}>
            {data.daily.map((d) => (
              <div key={d.date} className="group relative flex h-full flex-1 items-end">
                <div
                  className="w-full rounded-t-[4px] bg-emerald-brand transition-colors group-hover:bg-forest"
                  style={{ height: d.count ? `${(d.count / maxDaily) * 100}%` : "0" }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-forest-950 px-2 py-1 text-[0.62rem] font-bold text-white shadow-lg group-hover:block">
                  {formatShortDate(d.date)}: {d.count}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[0.6rem] text-muted">
            <span>{formatShortDate(data.daily[0].date)}</span>
            <span>أعلى يوم: {Math.max(...data.daily.map((d) => d.count), 0)} بلاغ</span>
            <span>{formatShortDate(data.daily[data.daily.length - 1].date)}</span>
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer text-[0.68rem] font-bold text-forest/60 hover:text-forest">عرض كجدول</summary>
            <table className="mt-2 w-full text-right text-[0.68rem]">
              <thead>
                <tr className="text-muted"><th className="py-1">اليوم</th><th className="py-1">بلاغات</th></tr>
              </thead>
              <tbody>
                {data.daily.filter((d) => d.count > 0).map((d) => (
                  <tr key={d.date} className="border-t border-forest/6"><td className="py-1">{formatShortDate(d.date)}</td><td className="py-1 font-mono">{d.count}</td></tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="البلاغات حسب نوع المخلفات" description="عدد البلاغات">
          <BarList rows={data.byType.map((t) => ({ label: wasteTypeLabels[t.type], value: t.count }))} />
        </Card>
        <Card title="الكمية حسب نوع المخلفات" description="مجموع الكميات المسجلة">
          <BarList rows={[...data.byType].sort((a, b) => b.kg - a.kg).map((t) => ({ label: wasteTypeLabels[t.type], value: t.kg }))} format={formatKg} />
        </Card>
        <Card title="البلاغات حسب الحالة" description="أين تقف البلاغات في المسار">
          <BarList rows={[...data.byStatus].sort((a, b) => b.count - a.count).map((s) => ({ label: reportStatusMeta[s.status].label, value: s.count }))} />
        </Card>
        {staff ? (
          <Card title="أكثر المناطق بلاغًا" description="أعلى 8 مناطق">
            <BarList rows={data.byArea.map((a) => ({ label: a.area, value: a.count }))} />
          </Card>
        ) : null}
        {staff ? (
          <Card title="الكميات المستلمة حسب المركز" description="قياسات موثقة عند الاستلام" className="lg:col-span-2">
            <BarList rows={data.byCenter.map((c) => ({ label: c.name, value: c.kg }))} format={formatKg} />
          </Card>
        ) : null}
      </div>
    </div>
  );
}
