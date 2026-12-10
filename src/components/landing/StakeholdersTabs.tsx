"use client";

import {
  ArrowLeft,
  Check,
  ClipboardList,
  Gauge,
  Recycle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { roleContent, type RoleKey } from "@/lib/content";
import { cn } from "@/lib/utils";

const roleIcons = {
  citizen: UserRound,
  authority: ClipboardList,
  center: Recycle,
  admin: ShieldCheck,
} as const;

const accentStyles = {
  forest: {
    icon: "bg-forest text-fresh",
    soft: "bg-forest-50 text-forest-700",
    line: "bg-forest",
  },
  emerald: {
    icon: "bg-emerald-brand text-white",
    soft: "bg-emerald-brand/10 text-emerald-brand",
    line: "bg-emerald-brand",
  },
  fresh: {
    icon: "bg-fresh text-forest",
    soft: "bg-fresh-soft text-forest-700",
    line: "bg-fresh",
  },
  clay: {
    icon: "bg-clay text-white",
    soft: "bg-clay/10 text-clay",
    line: "bg-clay",
  },
} as const;

export function StakeholdersTabs() {
  const [active, setActive] = useState<RoleKey>("citizen");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const role = roleContent.find((item) => item.key === active) ?? roleContent[0];
  const styles = accentStyles[role.accent];
  const ActiveIcon = roleIcons[role.key];

  const moveFocus = (index: number) => {
    const wrapped = (index + roleContent.length) % roleContent.length;
    setActive(roleContent[wrapped].key);
    tabRefs.current[wrapped]?.focus();
  };

  return (
    <section id="stakeholders" className="relative overflow-hidden bg-mist py-20 lg:py-28">
      <div className="pointer-events-none absolute -left-24 top-20 size-80 rounded-full bg-fresh/15 blur-3xl" />
      <div className="container-shell relative">
        <SectionHeading
          eyebrow="المستخدمون"
          title={
            <>
              أربع وجهات نظر،
              <br className="hidden sm:block" />{" "}
              <span className="text-gradient">ومنصة واحدة.</span>
            </>
          }
          description="لكل دور واجهته وصلاحياته ومساره داخل البلاغ. جرّب التبديل بين الأدوار لرؤية الفرق."
          align="between"
        />

        <div
          role="tablist"
          aria-label="أنواع مستخدمي منصة WasteTrace"
          className="mt-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-forest/8 bg-white/60 p-1.5 backdrop-blur sm:grid-cols-4"
        >
          {roleContent.map((item, index) => {
            const Icon = roleIcons[item.key];
            const selected = item.key === active;
            return (
              <button
                key={item.key}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`role-tab-${item.key}`}
                aria-selected={selected}
                aria-controls={`role-panel-${item.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(item.key)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    moveFocus(index + 1);
                  }
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    moveFocus(index - 1);
                  }
                  if (event.key === "Home") {
                    event.preventDefault();
                    moveFocus(0);
                  }
                  if (event.key === "End") {
                    event.preventDefault();
                    moveFocus(roleContent.length - 1);
                  }
                }}
                className={cn(
                  "flex items-center justify-center gap-2.5 rounded-xl px-3 py-3 text-[0.8rem] font-bold transition-all duration-300",
                  selected
                    ? "bg-forest text-white shadow-[0_10px_24px_-18px_rgba(18,59,42,0.8)]"
                    : "text-forest/55 hover:bg-white hover:text-forest",
                )}
              >
                <Icon className={cn("size-4", selected ? "text-fresh" : "text-forest/40")} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          key={role.key}
          role="tabpanel"
          id={`role-panel-${role.key}`}
          aria-labelledby={`role-tab-${role.key}`}
          className="mt-5 grid animate-fade gap-5 lg:grid-cols-[0.9fr_1.1fr]"
        >
          <div className="flex flex-col justify-between rounded-[1.75rem] border border-forest/8 bg-white p-6 shadow-[0_18px_50px_-45px_rgba(18,59,42,0.5)] sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-2xl shadow-sm",
                    styles.icon,
                  )}
                >
                  <ActiveIcon className="size-5" />
                </span>
                <span className="font-display text-5xl font-extrabold leading-none text-forest/[0.05]">
                  0{roleContent.findIndex((item) => item.key === role.key) + 1}
                </span>
              </div>

              <p className={cn("mt-6 w-fit rounded-full px-2.5 py-1 text-[0.62rem] font-bold", styles.soft)}>
                {role.label}
              </p>
              <h3 className="mt-3 text-[1.55rem] font-extrabold leading-[1.45] text-forest sm:text-[1.75rem]">
                {role.headline}
              </h3>
              <p className="mt-3 text-[0.83rem] leading-7 text-muted">{role.description}</p>

              <ul className="mt-6 space-y-3">
                {role.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-fresh-soft text-forest">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="text-[0.79rem] font-semibold leading-6 text-forest/75">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-col items-start gap-3 border-t border-forest/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <ButtonLink href={`/preview?role=${role.key}`} size="sm" className="group">
                شاهد واجهة {role.shortLabel}
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              </ButtonLink>
              <span className="text-[0.6rem] font-medium text-muted">نموذج تفاعلي للمرحلة الأولى</span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] border border-forest/8 bg-forest p-4 shadow-soft sm:p-5">
            <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-20" />
            <div className="pointer-events-none absolute -left-20 -top-16 size-64 rounded-full bg-fresh/10 blur-3xl" />

            <div className="relative flex items-center justify-between px-1 pb-4">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-white/10 text-fresh">
                  <ActiveIcon className="size-3.5" />
                </span>
                <div>
                  <p className="text-[0.62rem] font-bold text-white">معاينة الواجهة</p>
                  <p className="text-[0.52rem] text-white/35">بيانات توضيحية</p>
                </div>
              </div>
              <Badge tone="outline" className="border-white/10 bg-white/5 text-white/50 text-[0.52rem]">
                {role.label}
              </Badge>
            </div>

            <div className="relative rounded-[1.2rem] border border-white/10 bg-[#F8FAF7] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[0.95rem] font-extrabold text-forest">{role.preview.title}</h3>
                  <p className="mt-0.5 text-[0.62rem] text-muted">{role.preview.subtitle}</p>
                </div>
                <span className="flex size-8 items-center justify-center rounded-lg bg-white text-forest/40 ring-1 ring-forest/8">
                  <Gauge className="size-3.5" />
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { label: "نشط", value: "24" },
                  { label: "مكتمل", value: "16" },
                  { label: "اليوم", value: "08" },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-xl bg-white p-2.5 ring-1 ring-forest/5">
                    <p className="font-display text-base font-extrabold text-forest">{metric.value}</p>
                    <p className="mt-0.5 text-[0.52rem] font-semibold text-muted">{metric.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 divide-y divide-forest/6 rounded-xl border border-forest/7 bg-white">
                {role.preview.rows.map((row) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[0.67rem] font-bold text-forest">{row.title}</p>
                      <p className="mt-0.5 truncate text-[0.55rem] text-muted">{row.meta}</p>
                    </div>
                    <Badge
                      tone={row.tone}
                      className="shrink-0 px-2 py-0.5 text-[0.5rem] leading-4"
                    >
                      {row.status}
                    </Badge>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-forest/12 bg-forest/[0.025] px-3 py-2.5">
                <span className="text-[0.55rem] font-medium text-muted">
                  التصميم النهائي يراعي صلاحيات كل دور على الخادم
                </span>
                <ShieldCheck className="size-3.5 shrink-0 text-emerald-brand" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
