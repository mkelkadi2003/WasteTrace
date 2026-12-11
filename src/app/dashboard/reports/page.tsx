import { Download, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ReportList } from "@/components/dashboard/ReportList";
import { Card, PageHeader, inputClass } from "@/components/dashboard/ui";
import {
  REPORT_STATUSES,
  WASTE_TYPES,
  isReportStatus,
  isWasteType,
  reportKindLabels,
  reportStatusMeta,
  wasteTypeLabels,
  type ReportKind,
} from "@/lib/domain";
import { requireRole } from "@/lib/server/auth";
import { listReports } from "@/lib/server/reports";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "البلاغات" };

type SearchParams = Promise<{ q?: string; status?: string; type?: string; kind?: string }>;

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireRole();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const status = isReportStatus(params.status) ? params.status : undefined;
  const wasteType = isWasteType(params.type) ? params.type : undefined;
  const kind = params.kind === "citizen" || params.kind === "field" ? (params.kind as ReportKind) : undefined;
  const staff = user.role === "admin" || user.role === "authority";

  const all = listReports(user, { q, wasteType, kind });
  const reports = status ? all.filter((r) => r.status === status) : all;
  const counts = Object.fromEntries(REPORT_STATUSES.map((s) => [s, all.filter((r) => r.status === s).length]));

  const href = (next: Record<string, string | undefined>) => {
    const merged = { q: q || undefined, status, type: wasteType, kind, ...next };
    const query = new URLSearchParams(Object.entries(merged).filter(([, v]) => v) as [string, string][]);
    const s = query.toString();
    return `/dashboard/reports${s ? `?${s}` : ""}`;
  };

  const title = { citizen: "بلاغاتي", authority: "البلاغات والتقارير", center: "البلاغات المرتبطة بالمركز", admin: "مراجعة البلاغات" }[user.role];

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description={
          user.role === "citizen"
            ? "كل بلاغاتك وحالتها الحالية. اضغط على أي بلاغ لمتابعة سجل التغييرات."
            : "ابحث وصفِّ البلاغات حسب الحالة والنوع، ثم افتح البلاغ لاتخاذ الإجراء المناسب."
        }
        actions={
          <>
            {staff ? (
              <a
                href="/api/export/reports"
                className="inline-flex h-9 items-center gap-2 rounded-[14px] border border-forest/15 bg-white px-3.5 text-[0.75rem] font-bold text-forest hover:bg-forest-50"
              >
                <Download className="size-3.5" />
                تصدير CSV
              </a>
            ) : null}
            {user.role === "citizen" || user.role === "authority" ? (
              <Link
                href="/dashboard/reports/new"
                className="inline-flex h-9 items-center gap-2 rounded-[14px] bg-forest px-3.5 text-[0.75rem] font-bold text-white hover:bg-forest-600"
              >
                <Plus className="size-3.5" />
                {user.role === "citizen" ? "بلاغ جديد" : "تقرير ميداني"}
              </Link>
            ) : null}
          </>
        }
      />

      <nav aria-label="تصفية حسب الحالة" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <Link
          href={href({ status: undefined })}
          aria-current={!status ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-[0.7rem] font-bold transition-colors",
            !status ? "bg-forest text-white" : "bg-white text-forest/60 ring-1 ring-forest/10 hover:text-forest",
          )}
        >
          الكل <span className="opacity-60">({all.length})</span>
        </Link>
        {REPORT_STATUSES.filter((s) => counts[s] > 0 || s === status).map((s) => (
          <Link
            key={s}
            href={href({ status: s })}
            aria-current={status === s ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-[0.7rem] font-bold transition-colors",
              status === s ? "bg-forest text-white" : "bg-white text-forest/60 ring-1 ring-forest/10 hover:text-forest",
            )}
          >
            {reportStatusMeta[s].label} <span className="opacity-60">({counts[s]})</span>
          </Link>
        ))}
      </nav>

      <Card>
        <form method="get" className="flex flex-col gap-2 border-b border-forest/8 p-3 sm:flex-row sm:items-center sm:p-4">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label className="relative flex-1">
            <span className="sr-only">بحث</span>
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-forest/30" />
            <input name="q" defaultValue={q} placeholder="ابحث برقم البلاغ أو العنوان أو المنطقة..." className={cn(inputClass, "h-10 ps-9 text-[0.78rem]")} />
          </label>
          <select name="type" defaultValue={wasteType ?? ""} aria-label="نوع المخلفات" className={cn(inputClass, "h-10 text-[0.78rem] sm:w-40")}>
            <option value="">كل الأنواع</option>
            {WASTE_TYPES.map((t) => (
              <option key={t} value={t}>{wasteTypeLabels[t]}</option>
            ))}
          </select>
          {staff ? (
            <select name="kind" defaultValue={kind ?? ""} aria-label="مصدر البلاغ" className={cn(inputClass, "h-10 text-[0.78rem] sm:w-40")}>
              <option value="">كل المصادر</option>
              <option value="citizen">{reportKindLabels.citizen}</option>
              <option value="field">{reportKindLabels.field}</option>
            </select>
          ) : null}
          <button type="submit" className="h-10 shrink-0 rounded-xl bg-forest px-4 text-[0.75rem] font-bold text-white hover:bg-forest-600">
            تطبيق
          </button>
          {q || wasteType || kind ? (
            <Link href={href({ q: undefined, type: undefined, kind: undefined })} className="shrink-0 text-center text-[0.7rem] font-bold text-muted hover:text-forest">
              مسح
            </Link>
          ) : null}
        </form>
        <ReportList
          reports={reports}
          showReporter={staff}
          emptyTitle={q || status || wasteType || kind ? "لا توجد نتائج مطابقة" : "لا توجد بلاغات بعد"}
          emptyDescription={q || status || wasteType || kind ? "جرّب تغيير معايير البحث أو التصفية." : undefined}
        />
      </Card>
    </div>
  );
}
