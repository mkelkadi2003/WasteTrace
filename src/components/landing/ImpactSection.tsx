import {
  CheckCircle2,
  FileText,
  Info,
  Recycle,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { demoMetrics } from "@/lib/content";

const metricIcons = [FileText, Scale, Recycle, CheckCircle2];

const sources = [
  { label: "بلاغات المواطنين", value: 64, color: "#16865B" },
  { label: "تقارير الجهات المختصة", value: 36, color: "#A3D977" },
];

export function ImpactSection() {
  return (
    <section id="impact" className="relative overflow-hidden bg-mist py-20 lg:py-28">
      <div className="pointer-events-none absolute -left-32 top-1/3 size-[420px] rounded-full bg-fresh/15 blur-[100px]" />
      <div className="container-shell relative">
        <SectionHeading
          eyebrow="الأثر"
          title={
            <>
              أثر يبدأ ببيانات
              <br className="hidden sm:block" />{" "}
              <span className="text-gradient">يمكن الوثوق بها.</span>
            </>
          }
          description="من عدد البلاغات إلى الكميات المسجلة ومصادرها: مؤشرات تجعل التقدم مرئيًا، دون خلط بين التقدير والقياس."
          align="between"
        />

        <div className="mt-10 flex items-center gap-2">
          <Badge tone="amber" dot>
            بيانات تجريبية توضيحية
          </Badge>
          <span className="text-[0.65rem] font-medium text-muted">
            ليست إحصاءات رسمية عن مصر
          </span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {demoMetrics.map((metric, index) => {
              const Icon = metricIcons[index];
              return (
                <div
                  key={metric.label}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-forest/8 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-brand/20 hover:shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-forest-50 text-forest-600 transition-colors group-hover:bg-forest group-hover:text-fresh">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-[0.6rem] font-bold text-muted/50">تجريبي</span>
                  </div>
                  <div className="mt-5 flex items-end gap-1.5">
                    <span className="font-display text-[2rem] font-extrabold leading-none text-forest">
                      {metric.value}
                    </span>
                    <span className="pb-0.5 text-[0.72rem] font-bold text-muted">
                      {metric.suffix}
                    </span>
                  </div>
                  <p className="mt-2 text-[0.82rem] font-bold text-forest/75">{metric.label}</p>
                  <p className="mt-1 text-[0.64rem] leading-5 text-muted">{metric.note}</p>

                  <div className="mt-auto flex items-center gap-2.5 pt-5">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-forest/8">
                      <div
                        className="h-full rounded-full bg-emerald-brand/55"
                        style={{ width: `${[78, 62, 48, 72][index]}%` }}
                      />
                    </div>
                    <span className="text-[0.52rem] font-semibold text-forest/30">عرض</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] bg-forest p-6 text-white shadow-soft">
            <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-20" />
            <div className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full bg-emerald-brand/25 blur-3xl" />

            <div className="relative flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold">مصادر البلاغات</h3>
                <p className="mt-1 text-[0.6rem] text-white/40">توزيع توضيحي</p>
              </div>
              <ShieldCheck className="size-4 text-fresh/70" />
            </div>

            <div className="relative mt-7 flex items-center justify-center">
              <div
                className="relative size-40 rounded-full p-6 shadow-inner"
                style={{
                  background:
                    "conic-gradient(#16865B 0 64%, #A3D977 64% 100%)",
                }}
                role="img"
                aria-label="رسم توضيحي: 64 بالمئة بلاغات مواطنين و36 بالمئة تقارير جهات مختصة"
              >
                <div className="flex size-full flex-col items-center justify-center rounded-full bg-forest">
                  <span className="font-display text-3xl font-extrabold">100%</span>
                  <span className="mt-1 text-[0.52rem] text-white/40">من البيانات التجريبية</span>
                </div>
              </div>
            </div>

            <div className="relative mt-7 space-y-2.5">
              {sources.map((source) => (
                <div
                  key={source.label}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5"
                >
                  <span className="flex items-center gap-2 text-[0.62rem] font-semibold text-white/65">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: source.color }}
                    />
                    {source.label}
                  </span>
                  <span className="font-mono text-[0.62rem] font-bold text-white" dir="ltr">
                    {source.value}%
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5">
                <span className="flex items-center gap-2 text-[0.62rem] font-semibold text-white/65">
                  <span className="size-2 rounded-full bg-white/20" />
                  عينة توضيحية
                </span>
                <span className="font-mono text-[0.55rem] text-white/35" dir="ltr">
                  DEMO
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-amber-brand/20 bg-amber-50/70 px-4 py-3.5 sm:flex-row sm:items-center">
          <Info className="size-4 shrink-0 text-amber-brand" />
          <p className="text-[0.72rem] leading-6 text-forest/65">
            <strong className="font-extrabold text-forest">تنبيه الشفافية:</strong> جميع
            القيم في هذه الصفحة بيانات عرض تجريبية لاختبار التصميم، ولا تمثل إحصاءات
            رسمية عن مصر أو أي جهة حكومية.
          </p>
        </div>
      </div>
    </section>
  );
}
