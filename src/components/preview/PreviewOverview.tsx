import {
  ArrowLeft,
  Map,
  MoreHorizontal,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { MapVisual } from "@/components/landing/MapVisual";
import { PreviewIcon } from "@/components/preview/PreviewIcon";
import { Badge } from "@/components/ui/Badge";
import type { PreviewRoleData, PreviewTone } from "@/lib/preview-data";
import { cn } from "@/lib/utils";

const statTones: Record<PreviewTone, string> = {
  forest: "bg-forest text-fresh",
  fresh: "bg-fresh-soft text-forest-700",
  amber: "bg-amber-50 text-amber-700",
  neutral: "bg-forest-50 text-forest-600",
  danger: "bg-red-50 text-red-700",
};

const activityTones: Record<PreviewTone, string> = {
  forest: "bg-forest text-fresh",
  fresh: "bg-fresh-soft text-emerald-brand",
  amber: "bg-amber-50 text-amber-700",
  neutral: "bg-forest-50 text-forest-500",
  danger: "bg-red-50 text-red-700",
};

type PreviewOverviewProps = {
  data: PreviewRoleData;
  query: string;
  onNavigate: (id: string) => void;
  onReportDetails: (id: string) => void;
};

export function PreviewOverview({
  data,
  query,
  onNavigate,
  onReportDetails,
}: PreviewOverviewProps) {
  const normalizedQuery = query.trim().toLowerCase();
  const visibleReports = normalizedQuery
    ? data.reports.filter((report) =>
        [report.id, report.title, report.location, report.status]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : data.reports;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[0.7rem] font-bold text-emerald-brand">مساحة {data.label}</span>
            <span className="h-px w-6 bg-forest/15" />
            <span className="text-[0.68rem] font-medium text-muted">عرض توضيحي</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold leading-tight text-forest sm:text-[1.8rem]">
            أهلًا، {data.user.name}
          </h1>
          <p className="mt-1 text-[0.82rem] text-muted">{data.user.subtitle}</p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-forest/8 bg-white px-3 py-2">
          <span className="size-1.5 rounded-full bg-emerald-brand" />
          <span className="text-[0.68rem] font-semibold text-forest/55">بيئة عرض تجريبية</span>
          <span className="font-mono text-[0.55rem] text-forest/25" dir="ltr">
            DEMO
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="group rounded-2xl border border-forest/8 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-brand/20 hover:shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-xl",
                  statTones[stat.tone],
                )}
              >
                <PreviewIcon name={stat.icon} className="size-3.5" />
              </span>
              <TrendingUp className="size-3.5 text-forest/15" />
            </div>
            <div className="mt-4 flex items-end gap-1.5">
              <span className="font-display text-[1.7rem] font-extrabold leading-none text-forest">
                {stat.value}
              </span>
            </div>
            <p className="mt-1.5 text-[0.8rem] font-bold text-forest/70">{stat.label}</p>
            <p className="mt-1 truncate text-[0.65rem] text-muted">{stat.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_.85fr]">
        <div className="overflow-hidden rounded-2xl border border-forest/8 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-forest/8 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-forest-50 text-forest">
                <Map className="size-3.5" />
              </span>
              <div>
                <h2 className="text-[0.9rem] font-extrabold text-forest">{data.mapTitle}</h2>
                <p className="text-[0.62rem] text-muted">مواقع توضيحية على خريطة غير جغرافية</p>
              </div>
            </div>
            <Badge tone="neutral" className="text-[0.6rem]">
              معاينة
            </Badge>
          </div>

          <div className="p-3">
            <MapVisual compact className="min-h-[250px] sm:min-h-[270px]" />
          </div>

          <div className="flex flex-col gap-2 border-t border-forest/8 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-[0.64rem] font-semibold text-muted">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-forest" /> بلاغ
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-fresh" /> مركز تدوير
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-brand" /> تم الجمع
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("map")}
              className="inline-flex items-center gap-1 text-[0.7rem] font-extrabold text-forest transition-colors hover:text-emerald-brand"
            >
              فتح الخريطة
              <ArrowLeft className="size-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-forest/8 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-forest/8 px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="text-[0.9rem] font-extrabold text-forest">آخر النشاطات</h2>
              <p className="text-[0.62rem] text-muted">أحداث توضيحية على سجل العرض</p>
            </div>
            <span className="flex size-7 items-center justify-center rounded-lg bg-fresh-soft text-forest">
              <ShieldCheck className="size-3.5" />
            </span>
          </div>

          <div className="divide-y divide-forest/6 px-4 sm:px-5">
            {data.activities.map((activity) => (
              <div key={`${activity.title}-${activity.time}`} className="flex gap-3 py-3.5">
                <span
                  className={cn(
                    "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
                    activityTones[activity.tone],
                  )}
                >
                  <PreviewIcon name={activity.icon} className="size-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.75rem] font-bold text-forest">{activity.title}</p>
                  <p className="mt-0.5 truncate text-[0.65rem] text-muted">{activity.meta}</p>
                </div>
                <span className="shrink-0 text-[0.58rem] text-forest/30">{activity.time}</span>
              </div>
            ))}
          </div>

          <div className="px-4 pb-3 sm:px-5">
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-forest/10 bg-mist/60 px-3 py-2.5">
              <ShieldCheck className="size-3.5 text-emerald-brand" />
              <p className="text-[0.62rem] leading-5 text-muted">
                كل تغيير في النسخة النهائية سيُسجَّل بالمستخدم والوقت.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-forest/8 bg-white">
        <div className="flex flex-col gap-2 border-b border-forest/8 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[0.9rem] font-extrabold text-forest">{data.tableTitle}</h2>
              <span className="rounded-full bg-forest-50 px-2 py-0.5 font-mono text-[0.6rem] font-bold text-forest/45">
                {visibleReports.length}/{data.reports.length}
              </span>
            </div>
            <p className="mt-1 text-[0.64rem] text-muted">
              {normalizedQuery
                ? `نتائج البحث عن «${query.trim()}» — بيانات توضيحية`
                : "بيانات توضيحية لاختبار عرض الجدول"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(data.reportsNavId)}
            className="inline-flex w-fit items-center gap-1 text-[0.7rem] font-extrabold text-forest transition-colors hover:text-emerald-brand"
          >
            عرض الكل
            <ArrowLeft className="size-3.5" />
          </button>
        </div>

        {visibleReports.length > 0 ? (
          <>
            <div className="divide-y divide-forest/6 md:hidden">
              {visibleReports.map((report) => (
                <div key={report.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-forest-50 font-mono text-[0.58rem] font-bold text-forest/50">
                        {report.id.split("-")[0]}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.82rem] font-extrabold leading-6 text-forest">
                          {report.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[0.65rem] text-muted" dir="ltr">
                          {report.id}
                        </p>
                        <p className="mt-1 text-[0.68rem] text-muted">
                          {report.location} · {report.date}
                        </p>
                      </div>
                    </div>
                    <Badge tone={report.tone} className="shrink-0 text-[0.62rem]">
                      {report.status}
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReportDetails(report.id)}
                    className="mt-3 inline-flex items-center gap-1 rounded-lg bg-forest-50 px-2.5 py-1.5 text-[0.66rem] font-bold text-forest transition-colors hover:bg-forest hover:text-white"
                  >
                    عرض التفاصيل
                    <ArrowLeft className="size-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[620px] text-right">
                <caption className="sr-only">أحدث البلاغات في بيئة العرض</caption>
                <thead>
                  <tr className="border-b border-forest/8 bg-mist/50 text-[0.65rem] font-bold text-muted">
                    <th scope="col" className="px-4 py-3 font-bold sm:px-5">
                      البلاغ
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      الموقع
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      التاريخ
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      الحالة
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      <span className="sr-only">إجراءات</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/6">
                  {visibleReports.map((report) => (
                    <tr key={report.id} className="group transition-colors hover:bg-mist/40">
                      <td className="px-4 py-3.5 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-forest-50 font-mono text-[0.58rem] font-bold text-forest/50">
                            {report.id.split("-")[0]}
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-[0.76rem] font-bold text-forest">
                              {report.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[0.62rem] text-muted" dir="ltr">
                              {report.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[0.7rem] text-muted">{report.location}</td>
                      <td className="px-4 py-3.5 text-[0.7rem] text-muted">{report.date}</td>
                      <td className="px-4 py-3.5">
                        <Badge tone={report.tone} className="text-[0.6rem]">
                          {report.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => onReportDetails(report.id)}
                          className="flex size-7 items-center justify-center rounded-lg text-forest/30 transition-colors hover:bg-forest-50 hover:text-forest"
                          aria-label={`تفاصيل البلاغ ${report.id}`}
                        >
                          <MoreHorizontal className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-forest-50 text-forest/40">
              <Search className="size-5" />
            </span>
            <p className="mt-3 text-[0.85rem] font-extrabold text-forest">لا توجد نتائج مطابقة</p>
            <p className="mt-1 max-w-xs text-[0.7rem] leading-6 text-muted">
              جرّب البحث برقم البلاغ أو الموقع ضمن البيانات التوضيحية.
            </p>
          </div>
        )}
      </div>

      <p className="pb-1 text-center text-[0.62rem] text-muted/70">
        جميع الأسماء والأرقام والحالات في هذه الشاشة بيانات توضيحية، وليست سجلات حقيقية.
      </p>
    </div>
  );
}
