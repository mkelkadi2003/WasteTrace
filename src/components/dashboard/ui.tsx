import { ArrowLeft, CheckCircle2, Info, TrendingUp, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { PreviewIcon } from "@/components/preview/PreviewIcon";
import { Badge } from "@/components/ui/Badge";
import { reportStatusMeta, type ReportStatus, type Tone } from "@/lib/domain";
import type { PreviewIconKey } from "@/lib/preview-data";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-11 w-full rounded-xl border border-forest/10 bg-mist/60 px-3.5 text-[0.85rem] font-medium text-forest outline-none transition-all placeholder:text-forest/25 focus:border-emerald-brand/45 focus:bg-white focus:ring-4 focus:ring-emerald-brand/8 aria-[invalid=true]:border-red-300 aria-[invalid=true]:bg-red-50/30";

export const textareaClass = cn(inputClass, "h-auto min-h-[96px] py-3 leading-7");

export const labelClass = "mb-1.5 block text-[0.8rem] font-bold text-forest";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow ? <p className="text-[0.7rem] font-bold text-emerald-brand">{eyebrow}</p> : null}
        <h1 className="mt-1 text-2xl font-extrabold leading-tight text-forest sm:text-[1.7rem]">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-[0.8rem] leading-7 text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-forest/8 bg-white", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-forest/8 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2 className="text-[0.9rem] font-extrabold text-forest">{title}</h2>
            {description ? <p className="mt-0.5 text-[0.65rem] text-muted">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

const statTones: Record<string, string> = {
  forest: "bg-forest text-fresh",
  fresh: "bg-fresh-soft text-forest-700",
  amber: "bg-amber-50 text-amber-700",
  neutral: "bg-forest-50 text-forest-600",
};

export function StatGrid({
  stats,
}: {
  stats: { label: string; value: string; note: string; icon: PreviewIconKey; tone: string; href?: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map((stat) => {
        const body = (
          <>
            <div className="flex items-start justify-between gap-3">
              <span className={cn("flex size-8 items-center justify-center rounded-xl", statTones[stat.tone])}>
                <PreviewIcon name={stat.icon} className="size-3.5" />
              </span>
              {stat.href ? (
                <ArrowLeft className="size-3.5 text-forest/20 transition-colors group-hover:text-emerald-brand" />
              ) : (
                <TrendingUp className="size-3.5 text-forest/15" />
              )}
            </div>
            <p className="mt-4 font-display text-[1.7rem] font-extrabold leading-none text-forest">{stat.value}</p>
            <p className="mt-1.5 text-[0.8rem] font-bold text-forest/70">{stat.label}</p>
            <p className="mt-1 truncate text-[0.65rem] text-muted">{stat.note}</p>
          </>
        );
        const className =
          "group block rounded-2xl border border-forest/8 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-brand/20 hover:shadow-card";
        return stat.href ? (
          <Link key={stat.label} href={stat.href} className={className}>
            {body}
          </Link>
        ) : (
          <div key={stat.label} className={className}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

export function StatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  const meta = reportStatusMeta[status];
  return (
    <Badge tone={meta.tone} className={cn("text-[0.62rem]", className)}>
      {meta.label}
    </Badge>
  );
}

export function EmptyState({
  icon = "file",
  title,
  description,
  action,
}: {
  icon?: PreviewIconKey;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-forest-50 text-forest/40">
        <PreviewIcon name={icon} className="size-5" />
      </span>
      <p className="mt-3 text-[0.85rem] font-extrabold text-forest">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-[0.72rem] leading-6 text-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "success" | "warning" | "danger";
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const styles = {
    info: "border-forest/10 bg-forest-50 text-forest",
    success: "border-emerald-brand/20 bg-fresh-soft text-forest",
    warning: "border-amber-brand/20 bg-amber-50/70 text-forest",
    danger: "border-red-200 bg-red-50 text-red-800",
  }[tone];
  const Icon = tone === "success" ? CheckCircle2 : tone === "info" ? Info : TriangleAlert;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-xl border px-3.5 py-3", styles, className)}
    >
      <Icon
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "danger" ? "text-red-600" : tone === "warning" ? "text-amber-brand" : "text-emerald-brand",
        )}
      />
      <div className="min-w-0 text-[0.74rem] leading-6">
        {title ? <p className="font-extrabold">{title}</p> : null}
        {children ? <div className={cn(title && "opacity-75")}>{children}</div> : null}
      </div>
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[0.7rem] font-semibold text-red-600">
      {message}
    </p>
  );
}

export const toneDot: Record<Tone, string> = {
  fresh: "bg-emerald-brand",
  amber: "bg-amber-brand",
  neutral: "bg-forest-300",
  danger: "bg-red-500",
  forest: "bg-forest",
};
