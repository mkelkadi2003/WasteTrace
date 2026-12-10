import {
  ArrowLeft,
  Check,
  ClipboardCheck,
  MapPinned,
  Recycle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  mode: "login" | "register";
  children: ReactNode;
};

const copy = {
  login: {
    eyebrow: "مرحبًا بعودتك",
    title: "كل بلاغ يبدأ بحساب موثوق.",
    description:
      "ادخل إلى مساحتك لمتابعة بلاغاتك أو تقاريرك أو استلامات مركزك — بصلاحيات مصممة لكل دور.",
    benefits: [
      "مساحة عمل مختلفة لكل نوع مستخدم",
      "متابعة سجل البلاغ وتغيّرات حالته",
      "صلاحيات واضحة تُطبّق على الخادم",
    ],
    asideTitle: "مسار البلاغ",
  },
  register: {
    eyebrow: "انضم إلى المنصة",
    title: "كن جزءًا من خريطة لا تُضيع الأثر.",
    description:
      "سجّل كمواطن أو جهة مختصة أو مركز إعادة تدوير، وابدأ في تحويل ما تراه في الميدان إلى بيانات قابلة للمتابعة.",
    benefits: [
      "حساب واحد مرتبط بدورك في المنصة",
      "بلاغ برقم وموقع وسجل تغييرات",
      "بيانات موحّدة بين الجهات والمراكز",
    ],
    asideTitle: "أدوار المنصة",
  },
} as const;

const roles = [
  { icon: UserRound, label: "مواطن" },
  { icon: ClipboardCheck, label: "جهة مختصة" },
  { icon: Recycle, label: "مركز تدوير" },
];

export function AuthShell({ mode, children }: AuthShellProps) {
  const content = copy[mode];
  const switchHref = mode === "login" ? "/register" : "/login";
  const switchLabel = mode === "login" ? "إنشاء حساب جديد" : "تسجيل الدخول";

  return (
    <div className="relative min-h-dvh overflow-hidden bg-mist">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="pointer-events-none absolute -right-32 -top-40 size-[500px] rounded-full bg-fresh/20 blur-[100px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 size-[420px] rounded-full bg-emerald-brand/10 blur-[100px]" />

      <header className="container-shell relative flex h-20 items-center justify-between gap-4">
        <Logo showTagline />
        <div className="flex items-center gap-3">
          <span className="hidden text-[0.8rem] font-medium text-muted sm:block">
            {mode === "login" ? "ليس لديك حساب؟" : "لديك حساب بالفعل؟"}
          </span>
          <Link
            href={switchHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-forest/12 bg-white px-4 text-[0.8rem] font-bold text-forest transition-colors hover:border-emerald-brand/25 hover:bg-forest-50"
          >
            {switchLabel}
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="container-shell relative grid min-h-[calc(100dvh-5rem)] items-center gap-8 pb-10 pt-2 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 lg:pb-14 lg:pt-0"
      >
        <section className="order-1 mx-auto w-full max-w-[540px] lg:order-1 lg:mx-0">
          {children}
        </section>

        <aside className="relative order-2 hidden min-h-[620px] overflow-hidden rounded-[2.25rem] bg-forest p-8 text-white shadow-soft lg:order-2 lg:flex lg:flex-col xl:p-10">
          <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-20" />
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-emerald-brand/30 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-fresh/10 blur-[90px]" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 size-[370px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.07]" />

          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[0.7rem] font-bold text-fresh">
              <span className="size-1.5 rounded-full bg-fresh" />
              {content.eyebrow}
            </span>
            <span className="text-[0.65rem] font-semibold text-white/30">المرحلة الأولى</span>
          </div>

          <div className="relative mt-10">
            <h2 className="max-w-md text-[2rem] font-extrabold leading-[1.35] xl:text-[2.35rem]">
              {content.title}
            </h2>
            <p className="mt-4 max-w-sm text-[0.9rem] leading-8 text-white/50">
              {content.description}
            </p>

            <ul className="mt-8 space-y-3.5">
              {content.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-fresh text-forest">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span className="text-[0.86rem] font-semibold leading-7 text-white/65">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-auto pt-10">
            {mode === "login" ? (
              <div className="rounded-2xl border border-white/10 bg-forest-950/45 p-4 backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="text-[0.7rem] font-bold text-white/55">{content.asideTitle}</span>
                  <Badge tone="outline" className="border-white/10 bg-white/5 text-[0.6rem] text-white/40">
                    توضيحي
                  </Badge>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  {[
                    { label: "بلاغ", icon: MapPinned, done: true },
                    { label: "مراجعة", icon: ShieldCheck, done: true },
                    { label: "جمع", icon: ClipboardCheck, done: false },
                    { label: "استلام", icon: Recycle, done: false },
                  ].map((step, index) => (
                    <div key={step.label} className="flex flex-1 items-center gap-1">
                      <div className="flex flex-col items-center gap-1.5">
                        <span
                          className={cn(
                            "flex size-8 items-center justify-center rounded-xl border",
                            step.done
                              ? "border-fresh/25 bg-fresh text-forest"
                              : "border-white/10 bg-white/5 text-white/30",
                          )}
                        >
                          <step.icon className="size-3.5" />
                        </span>
                        <span className="text-[0.58rem] font-semibold text-white/40">{step.label}</span>
                      </div>
                      {index < 3 ? (
                        <span
                          className={cn(
                            "mb-4 h-px flex-1",
                            step.done ? "bg-fresh/30" : "bg-white/10",
                          )}
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-forest-950/45 p-4 backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="text-[0.7rem] font-bold text-white/55">{content.asideTitle}</span>
                  <span className="text-[0.6rem] font-semibold text-white/30">3 أنواع حساب</span>
                </div>
                <div className="mt-3.5 grid grid-cols-3 gap-2">
                  {roles.map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center gap-2 rounded-xl border border-white/8 bg-white/[0.04] px-2 py-3 text-center"
                    >
                      <Icon className="size-4 text-fresh" />
                      <span className="text-[0.65rem] font-semibold text-white/55">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4 text-[0.66rem] leading-6 text-white/30">
              <ShieldCheck className="mt-1 size-3.5 shrink-0 text-fresh/60" />
              واجهة أولية للمرحلة الأولى. المصادقة الحقيقية وحماية الجلسات تُنفذ في المرحلة
              الثانية.
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
