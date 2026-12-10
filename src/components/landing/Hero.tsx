import {
  ArrowLeft,
  ClipboardList,
  FileClock,
  MapPinned,
  Recycle,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { OperationsPreview } from "@/components/landing/OperationsPreview";
import { ButtonLink } from "@/components/ui/Button";
import { roleContent } from "@/lib/content";

const roleIcons = [UserRound, ClipboardList, Recycle, ShieldCheck];

const trustPoints = [
  { icon: FileClock, label: "لكل بلاغ رقم وسجل" },
  { icon: MapPinned, label: "موقع موحّد على الخريطة" },
  { icon: ShieldCheck, label: "صلاحيات لكل دور" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-14 pt-8 sm:pt-12 lg:pb-20 lg:pt-16">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_12%_10%,rgba(163,217,119,0.3),transparent_42%),radial-gradient(ellipse_at_92%_6%,rgba(22,134,91,0.13),transparent_38%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] dot-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="pointer-events-none absolute -right-32 top-40 -z-10 size-[420px] rounded-full border border-forest/8" />
      <div className="pointer-events-none absolute -right-20 top-52 -z-10 size-[300px] rounded-full border border-forest/8" />

      <div className="container-shell">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_.98fr] lg:gap-10">
          <div className="animate-rise">
            <div className="inline-flex items-center gap-2 rounded-full border border-forest/10 bg-white/75 py-1.5 pe-3 ps-1.5 text-[0.7rem] font-bold text-forest/70 shadow-[0_4px_16px_-12px_rgba(18,59,42,0.4)] backdrop-blur">
              <span className="flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-[0.61rem] font-bold text-fresh">
                <Sparkles className="size-3" />
                المرحلة الأولى
              </span>
              منصة موحّدة لبيانات المخلفات
            </div>

            <h1 className="mt-5 max-w-[42rem] text-[2.6rem] font-extrabold leading-[1.23] text-forest sm:text-[3.5rem] lg:text-[4.05rem] lg:leading-[1.18]">
              من المخلفات
              <br className="hidden sm:block" /> المبعثرة إلى{" "}
              <span className="relative inline-block text-gradient">
                بيانات
                <svg
                  viewBox="0 0 220 14"
                  className="absolute -bottom-1.5 right-0 h-3 w-full text-fresh/70"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 9c54-7 118-8 212-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              تُعاد للدورة.
            </h1>

            <p className="mt-6 max-w-[37rem] text-[0.98rem] leading-8 text-muted sm:text-[1.05rem] sm:leading-9">
              WasteTrace تربط بلاغات المواطنين، تقارير الجهات المختصة، وشبكة مراكز إعادة
              التدوير في مسار واحد — لتعرف <strong className="font-bold text-forest">ماذا</strong>،{" "}
              <strong className="font-bold text-forest">أين</strong>، و
              <strong className="font-bold text-forest">كم</strong>، ثم تتابع كل خطوة حتى
              الإغلاق.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/register" size="lg" className="group">
                أنشئ حسابك الآن
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              </ButtonLink>
              <ButtonLink href="/preview" variant="secondary" size="lg" className="group">
                <MapPinned className="size-4 text-emerald-brand" />
                استعرض لوحة التحكم
              </ButtonLink>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
              {trustPoints.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 text-[0.74rem] font-semibold text-forest/60"
                >
                  <Icon className="size-3.5 text-emerald-brand" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="relative animate-rise [animation-delay:160ms] lg:pe-2">
            <OperationsPreview />
          </div>
        </div>
      </div>

      <div className="container-shell mt-20 lg:mt-24">
        <div className="overflow-hidden rounded-2xl border border-forest/8 bg-white/55 backdrop-blur">
          <div className="flex flex-col divide-y divide-forest/8 sm:grid sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-[.6fr_1fr]">
            <div className="flex items-center gap-3 px-5 py-4">
              <span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-muted">
                مسار واحد
              </span>
              <span className="h-px flex-1 bg-forest/10" />
              <span className="text-[0.72rem] font-bold text-forest">أربعة أدوار</span>
            </div>
            <div className="grid grid-cols-2 divide-x divide-forest/8 sm:grid-cols-4">
              {roleContent.map((role, index) => {
                const Icon = roleIcons[index];
                return (
                  <a
                    key={role.key}
                    href="#stakeholders"
                    className="group flex items-center gap-2.5 px-4 py-4 transition-colors hover:bg-fresh-soft/60"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest-600 transition-colors group-hover:bg-white">
                      <Icon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-[0.7rem] font-extrabold text-forest">
                        {role.shortLabel}
                      </span>
                      <span className="block text-[0.55rem] font-medium text-muted">
                        0{index + 1}
                      </span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
