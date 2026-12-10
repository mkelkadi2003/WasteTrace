import {
  Camera,
  ClipboardCheck,
  Network,
  PackageCheck,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { howItWorks } from "@/lib/content";

const stepIcons = [Camera, ClipboardCheck, Network, PackageCheck];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-forest py-20 text-white lg:py-28"
    >
      <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-20" />
      <div className="pointer-events-none absolute -right-40 top-0 size-[500px] rounded-full bg-emerald-brand/20 blur-[110px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 size-[420px] rounded-full bg-fresh/10 blur-[100px]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-fresh/30 to-transparent" />

      <div className="container-shell relative">
        <SectionHeading
          eyebrow="كيف تعمل"
          title={
            <>
              من صورة على الجوال،
              <br className="hidden sm:block" /> إلى{" "}
              <span className="text-fresh">مادة تعود للدورة.</span>
            </>
          }
          description="مسار واضح من أربع خطوات، يحتفظ بكل بياناته وسجل تغييراته: من لحظة الرصد حتى الاستلام والإغلاق."
          align="between"
          tone="light"
        />

        <div className="relative mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="absolute inset-x-[9%] top-[2.5rem] hidden border-t border-dashed border-white/15 lg:block" />
          {howItWorks.map((step, index) => {
            const Icon = stepIcons[index];
            return (
              <div
                key={step.number}
                className="group relative flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.045] p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-fresh/25 hover:bg-white/[0.075]"
              >
                <div className="flex items-start justify-between">
                  <span className="relative z-10 flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-forest-900 text-fresh shadow-[0_10px_24px_-18px_rgba(0,0,0,0.8)] transition-colors group-hover:border-fresh/30 group-hover:bg-fresh group-hover:text-forest">
                    <Icon className="size-5" strokeWidth={1.9} />
                  </span>
                  <span className="font-display text-4xl font-extrabold leading-none text-white/[0.08]">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-extrabold text-white">{step.title}</h3>
                <p className="mt-2.5 flex-1 text-[0.78rem] leading-7 text-white/55">
                  {step.description}
                </p>
                <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[0.6rem] font-semibold text-fresh/85">
                  <span className="size-1 rounded-full bg-fresh" />
                  {step.tag}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-fresh-soft text-forest">
              <ScrollText className="size-4.5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">كل خطوة تُسجَّل، وكل تغيير له أثر.</p>
              <p className="mt-1 text-[0.72rem] leading-6 text-white/45">
                مصدر البلاغ، الكمية ومصدر قياسها، وحالة الجمع والاستلام — كلها ضمن سجل البلاغ.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-[0.62rem] font-semibold text-white/60">
              <ShieldCheck className="size-3.5 text-fresh" />
              موثّق المصدر
            </span>
            <ButtonLink href="/preview" variant="light" size="sm" className="hidden sm:inline-flex">
              شاهد الواجهة
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
