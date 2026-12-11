import { ArrowLeft, ImageIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import { PreviewIcon } from "@/components/preview/PreviewIcon";
import { eventLabels, formatKg, quantitySourceLabels, reportStatusMeta, wasteTypeLabels } from "@/lib/domain";
import { formatShortDate, timeAgo } from "@/lib/format";
import type { ActivityItem, Report } from "@/lib/server/reports";
import { cn } from "@/lib/utils";

type Row = Report & { extra?: ReactNode };

export function ReportList({
  reports,
  emptyTitle = "لا توجد بلاغات",
  emptyDescription,
  emptyAction,
  showReporter = false,
  extraHeader,
}: {
  reports: Row[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  showReporter?: boolean;
  extraHeader?: string;
}) {
  if (reports.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <>
      <ul className="divide-y divide-forest/6 md:hidden">
        {reports.map((report) => (
          <li key={report.code}>
            <Link href={`/dashboard/reports/${report.code}`} className="block p-4 transition-colors hover:bg-mist/50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-extrabold leading-6 text-forest">{report.title}</p>
                  <p className="mt-0.5 font-mono text-[0.65rem] text-muted" dir="ltr">
                    {report.code}
                  </p>
                  <p className="mt-1 text-[0.68rem] text-muted">
                    {wasteTypeLabels[report.wasteType]} · {report.area || "—"} · {formatShortDate(report.createdAt)}
                  </p>
                  {report.extra ? <div className="mt-1 text-[0.68rem] text-muted">{report.extra}</div> : null}
                </div>
                <StatusBadge status={report.status} className="shrink-0" />
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-right">
          <thead>
            <tr className="border-b border-forest/8 bg-mist/50 text-[0.65rem] font-bold text-muted">
              <th scope="col" className="px-4 py-3 sm:px-5">البلاغ</th>
              <th scope="col" className="px-4 py-3">النوع والكمية</th>
              <th scope="col" className="px-4 py-3">الموقع</th>
              {showReporter ? <th scope="col" className="px-4 py-3">المُبلِّغ</th> : null}
              {extraHeader ? <th scope="col" className="px-4 py-3">{extraHeader}</th> : null}
              <th scope="col" className="px-4 py-3">التاريخ</th>
              <th scope="col" className="px-4 py-3">الحالة</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">تفاصيل</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/6">
            {reports.map((report) => (
              <tr key={report.code} className="group transition-colors hover:bg-mist/40">
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-[0.58rem] font-bold",
                        report.kind === "field" ? "bg-forest text-fresh" : "bg-forest-50 text-forest/50",
                      )}
                    >
                      {report.kind === "field" ? "FR" : "WT"}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/reports/${report.code}`}
                        className="flex max-w-[240px] items-center gap-1 truncate text-[0.76rem] font-bold text-forest hover:text-emerald-brand"
                      >
                        <span className="truncate">{report.title}</span>
                        {report.image ? <ImageIcon className="size-3 shrink-0 text-forest/30" aria-label="مرفق صورة" /> : null}
                      </Link>
                      <p className="mt-0.5 font-mono text-[0.62rem] text-muted" dir="ltr">
                        {report.code}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[0.7rem] text-muted">
                  <p className="font-semibold text-forest/70">{wasteTypeLabels[report.wasteType]}</p>
                  <p className="mt-0.5">
                    {formatKg(report.quantityKg)}
                    {report.quantityKg != null ? ` · ${quantitySourceLabels[report.quantitySource]}` : ""}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-[0.7rem] text-muted">{report.area || "—"}</td>
                {showReporter ? (
                  <td className="px-4 py-3.5 text-[0.7rem] text-muted">{report.reporterName}</td>
                ) : null}
                {extraHeader ? <td className="px-4 py-3.5 text-[0.7rem] text-muted">{report.extra}</td> : null}
                <td className="px-4 py-3.5 text-[0.7rem] text-muted">{formatShortDate(report.createdAt)}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={report.status} />
                </td>
                <td className="px-4 py-3.5">
                  <Link
                    href={`/dashboard/reports/${report.code}`}
                    className="flex size-7 items-center justify-center rounded-lg text-forest/30 transition-colors hover:bg-forest-50 hover:text-forest"
                    aria-label={`تفاصيل البلاغ ${report.code}`}
                  >
                    <ArrowLeft className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const actionIcons: Record<string, Parameters<typeof PreviewIcon>[0]["name"]> = {
  created: "file-plus",
  approve: "check",
  reject: "shield",
  accept: "handshake",
  start_collection: "truck",
  mark_collected: "truck",
  receive: "package",
  close: "check",
  comment: "clipboard",
};

const toneClasses = {
  fresh: "bg-fresh-soft text-emerald-brand",
  amber: "bg-amber-50 text-amber-700",
  neutral: "bg-forest-50 text-forest-500",
  danger: "bg-red-50 text-red-700",
  forest: "bg-forest text-fresh",
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return <EmptyState icon="clock" title="لا يوجد نشاط بعد" description="ستظهر هنا آخر التحديثات على البلاغات." />;
  }
  return (
    <ul className="divide-y divide-forest/6 px-4 sm:px-5">
      {items.map((item) => {
        const tone = item.toStatus ? reportStatusMeta[item.toStatus].tone : "neutral";
        return (
          <li key={item.id}>
            <Link href={`/dashboard/reports/${item.reportCode}`} className="flex gap-3 py-3.5 hover:opacity-80">
              <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg", toneClasses[tone])}>
                <PreviewIcon name={actionIcons[item.action] ?? "file"} className="size-3" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.75rem] font-bold text-forest">{eventLabels[item.action] ?? item.action}</span>
                <span className="mt-0.5 block truncate text-[0.65rem] text-muted">
                  <span dir="ltr" className="font-mono">{item.reportCode}</span> · {item.reportTitle}
                  {item.actorName ? ` · ${item.actorName}` : ""}
                </span>
              </span>
              <span className="shrink-0 text-[0.58rem] text-forest/35">{timeAgo(item.createdAt)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
