import { ArrowRight, CalendarDays, MapPin, Recycle, Scale, Sparkles, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentForm, ReportActions } from "@/components/dashboard/ReportActions";
import { ReportsMap } from "@/components/dashboard/ReportsMap";
import { Alert, Card, StatusBadge } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/Badge";
import {
  eventLabels,
  formatKg,
  haversineKm,
  quantitySourceLabels,
  reportKindLabels,
  reportStatusMeta,
  roleLabels,
  isRole,
  wasteTypeLabels,
  type ReportStatus,
} from "@/lib/domain";
import { formatDate, formatDateTime } from "@/lib/format";
import { requireUser } from "@/lib/server/auth";
import { getCenterByUserId } from "@/lib/server/centers";
import { availableActions, getReport, getReportEvents, matchingCenters } from "@/lib/server/reports";
import { cn } from "@/lib/utils";

type Params = Promise<{ code: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { code } = await params;
  return { title: `البلاغ ${decodeURIComponent(code)}` };
}

const FLOW: ReportStatus[] = ["pending", "approved", "matched", "collecting", "collected", "closed"];

export default async function ReportDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await requireUser();
  const { code } = await params;
  const { created } = await searchParams;
  const report = getReport(user, decodeURIComponent(code));
  if (!report) notFound();

  const events = getReportEvents(report.id);
  const actions = availableActions(user, report);
  const staff = user.role === "admin" || user.role === "authority";
  const center = user.role === "center" ? getCenterByUserId(user.id) : null;
  const matches = staff && ["approved", "pending"].includes(report.status) && !report.centerId ? matchingCenters(report) : [];
  const meta = reportStatusMeta[report.status];
  const rejection = report.status === "rejected" ? events.findLast((e) => e.action === "reject") : undefined;

  const flow = report.kind === "field" ? FLOW.slice(1) : FLOW;
  const reached = flow.indexOf(report.status);

  const facts = [
    { icon: Recycle, label: "نوع المخلفات", value: wasteTypeLabels[report.wasteType] },
    {
      icon: Scale,
      label: "الكمية",
      value:
        report.quantityKg != null
          ? `${formatKg(report.quantityKg)} · ${quantitySourceLabels[report.quantitySource]}${report.measurementNote ? ` (${report.measurementNote})` : ""}`
          : "غير محددة",
    },
    { icon: MapPin, label: "الموقع", value: [report.area, report.address].filter(Boolean).join(" — ") || "—" },
    { icon: UserRound, label: "المُبلِّغ", value: `${report.reporterName} · ${reportKindLabels[report.kind]}` },
    { icon: CalendarDays, label: "تاريخ التسجيل", value: formatDate(report.createdAt) },
  ];

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/reports"
        className="inline-flex items-center gap-1 text-[0.72rem] font-bold text-forest/50 hover:text-forest"
      >
        <ArrowRight className="size-3.5" />
        كل البلاغات
      </Link>

      {created ? (
        <Alert tone="success" title={report.kind === "field" ? "تم حفظ التقرير الميداني" : "تم إرسال بلاغك"}>
          رقم المتابعة <span dir="ltr" className="font-mono font-bold">{report.code}</span>. سيصلك إشعار عند كل تغيير في
          حالته.
        </Alert>
      ) : null}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span dir="ltr" className="font-mono text-[0.75rem] font-bold text-muted">{report.code}</span>
            <Badge tone={report.kind === "field" ? "forest" : "outline"} className="text-[0.6rem]">
              {reportKindLabels[report.kind]}
            </Badge>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight text-forest sm:text-[1.7rem]">{report.title}</h1>
          <p className="mt-1 text-[0.78rem] text-muted">{meta.description}</p>
        </div>
        <StatusBadge status={report.status} className="px-3.5 py-1.5 text-[0.75rem]" />
      </div>

      {report.status !== "rejected" ? (
        <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${flow.length}, minmax(0, 1fr))` }} aria-label="مراحل البلاغ">
          {flow.map((status, index) => {
            const done = index <= reached;
            return (
              <li key={status} aria-current={index === reached ? "step" : undefined}>
                <span className={cn("block h-1.5 rounded-full", done ? "bg-emerald-brand" : "bg-forest/10")} />
                <span className={cn("mt-1.5 block truncate text-[0.6rem] font-bold sm:text-[0.66rem]", done ? "text-forest" : "text-forest/30")}>
                  {reportStatusMeta[status].label}
                </span>
              </li>
            );
          })}
        </ol>
      ) : rejection ? (
        <Alert tone="danger" title="سبب الرفض">{rejection.note}</Alert>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.35fr_.9fr]">
        <div className="space-y-4">
          <Card title="بيانات البلاغ" bodyClassName="p-4 sm:p-5">
            <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
              {report.image ? (
                <div className="space-y-2">
                  <a href={`/api/uploads/${report.image}`} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-forest/8">
                    {/* eslint-disable-next-line @next/next/no-img-element -- authenticated upload route */}
                    <img src={`/api/uploads/${report.image}`} alt={`صورة البلاغ ${report.code}`} className="h-56 w-full object-cover" />
                  </a>
                  {report.aiType ? (
                    <p className="flex items-start gap-1.5 rounded-lg bg-fresh-soft/50 px-2.5 py-2 text-[0.68rem] leading-5 text-forest">
                      <Sparkles className="mt-0.5 size-3.5 shrink-0 text-emerald-brand" />
                      <span>
                        <b>اقتراح الذكاء الاصطناعي (تجريبي):</b>{" "}
                        {report.aiType === "none" ? "لا توجد مخلفات واضحة" : wasteTypeLabels[report.aiType]}
                        {report.aiConfidence != null ? ` · ${Math.round(report.aiConfidence * 100)}%` : ""}
                        <span className={cn("block font-bold", report.aiType === report.wasteType ? "text-emerald-brand" : "text-amber-700")}>
                          {report.aiType === report.wasteType
                            ? "يطابق النوع الذي اختاره المُبلِّغ"
                            : "يختلف عن النوع الذي اختاره المُبلِّغ. راجع الصورة"}
                        </span>
                      </span>
                    </p>
                  ) : null}
                </div>
              ) : null}
              <dl className={cn("space-y-3", !report.image && "md:col-span-2 md:grid md:grid-cols-2 md:gap-3 md:space-y-0")}>
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest/60">
                      <Icon className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.64rem] font-bold text-muted">{label}</dt>
                      <dd className="text-[0.8rem] font-semibold leading-6 text-forest">{value}</dd>
                    </div>
                  </div>
                ))}
                {report.centerName ? (
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-fresh-soft text-forest">
                      <Recycle className="size-3.5" />
                    </span>
                    <div>
                      <dt className="text-[0.64rem] font-bold text-muted">مركز التدوير</dt>
                      <dd className="text-[0.8rem] font-semibold text-forest">{report.centerName}</dd>
                    </div>
                  </div>
                ) : null}
              </dl>
            </div>
            {report.description ? (
              <p className="mt-4 whitespace-pre-line rounded-xl bg-mist/60 p-3.5 text-[0.8rem] leading-7 text-forest/80">
                {report.description}
              </p>
            ) : null}
          </Card>

          <Card
            title="الموقع على الخريطة"
            description={center ? `على بُعد ${haversineKm(center, report).toFixed(1)} كم من ${center.name}` : undefined}
            action={
              <a
                href={`https://www.openstreetmap.org/?mlat=${report.lat}&mlon=${report.lng}#map=17/${report.lat}/${report.lng}`}
                target="_blank"
                rel="noreferrer"
                className="text-[0.68rem] font-bold text-forest hover:text-emerald-brand"
              >
                فتح في خريطة خارجية
              </a>
            }
            bodyClassName="p-3"
          >
            <ReportsMap
              className="h-[260px]"
              reports={[
                { code: report.code, title: report.title, lat: report.lat, lng: report.lng, status: report.status, statusLabel: meta.label, area: report.area },
              ]}
              centers={
                center
                  ? [{ id: center.id, name: center.name, lat: center.lat, lng: center.lng, radiusKm: center.radiusKm }]
                  : matches.map((c) => ({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, radiusKm: c.radiusKm }))
              }
              showRadius={false}
            />
          </Card>

          {staff && matches.length > 0 ? (
            <Card title="مراكز تدوير مطابقة" description="تستقبل هذه المادة ويغطي نطاقها موقع البلاغ">
              <ul className="divide-y divide-forest/6">
                {matches.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                    <div className="min-w-0">
                      <p className="truncate text-[0.78rem] font-bold text-forest">{c.name}</p>
                      <p className="text-[0.65rem] text-muted">{c.address || "—"}</p>
                    </div>
                    <span className="shrink-0 text-[0.7rem] font-bold text-emerald-brand">{c.distanceKm.toFixed(1)} كم</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4">
          {user.status === "active" ? <ReportActions code={report.code} actions={actions} /> : null}

          <Card title="سجل البلاغ" description={`${events.length} حدث`} bodyClassName="p-4 sm:p-5">
            <ol className="relative space-y-4 border-s border-forest/10 ps-5">
              {events.map((event) => {
                const tone = event.toStatus ? reportStatusMeta[event.toStatus].tone : "neutral";
                return (
                  <li key={event.id} className="relative">
                    <span
                      className={cn(
                        "absolute -start-[1.65rem] top-1 size-3 rounded-full ring-4 ring-white",
                        tone === "danger" ? "bg-red-500" : tone === "amber" ? "bg-amber-brand" : event.action === "comment" ? "bg-forest-300" : "bg-emerald-brand",
                      )}
                    />
                    <p className="text-[0.76rem] font-bold text-forest">
                      {eventLabels[event.action] ?? event.action}
                      {event.toStatus && event.action !== "comment" ? (
                        <span className="font-medium text-muted"> ← {reportStatusMeta[event.toStatus].label}</span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-[0.64rem] text-muted">
                      {event.actorName ?? "النظام"}
                      {event.actorRole && isRole(event.actorRole) ? ` · ${roleLabels[event.actorRole]}` : ""} ·{" "}
                      {formatDateTime(event.createdAt)}
                    </p>
                    {event.note ? (
                      <p className="mt-1.5 whitespace-pre-line rounded-lg bg-mist/70 px-3 py-2 text-[0.72rem] leading-6 text-forest/75">
                        {event.note}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            {user.status === "active" ? (
              <div className="mt-5 border-t border-forest/8 pt-4">
                <CommentForm code={report.code} />
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}
