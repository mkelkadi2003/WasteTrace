import {
  ArrowLeft,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Map,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { MapVisual } from "@/components/landing/MapVisual";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { wasteTypes } from "@/lib/content";

const auditEvents = [
  { time: "09:02", label: "بلاغ جديد من مواطن", active: true },
  { time: "09:18", label: "قيد المراجعة", active: true },
  { time: "10:05", label: "اعتماد الجهة المختصة", active: true },
  { time: "12:40", label: "تم الجمع — بانتظار الاستلام", active: false },
];

export function Capabilities() {
  return (
    <section id="capabilities" className="relative overflow-hidden bg-white py-20 lg:py-28">
      <div className="container-shell">
        <SectionHeading
          eyebrow="قدرات المنصة"
          title={
            <>
              ليست خريطة فقط،
              <br className="hidden sm:block" /> بل{" "}
              <span className="text-gradient">ذاكرة للمخلفات.</span>
            </>
          }
          description="الموقع يقول أين، والتصنيف يقول ماذا، والسجل يقول ماذا حدث. معًا تصبح البيانات قابلة للقرار."
          align="between"
        />

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          <div className="group relative overflow-hidden rounded-[2rem] border border-forest/8 bg-mist p-5 sm:p-7 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-forest text-fresh">
                    <Map className="size-4" />
                  </span>
                  <h3 className="text-lg font-extrabold text-forest">خريطة العمليات</h3>
                </div>
                <p className="mt-2 max-w-md text-[0.85rem] leading-7 text-muted">
                  بلاغات وتقارير ومراكز على طبقة واحدة، مع رموز مختلفة لكل نوع ووصول
                  لتفاصيل الموقع.
                </p>
              </div>
              <Badge tone="outline">معاينة بصرية</Badge>
            </div>

            <div className="relative mt-5">
              <MapVisual className="min-h-[255px] sm:min-h-[285px]" showLabels />
              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 text-[0.62rem] font-bold text-forest shadow-sm backdrop-blur">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-brand" />
                نموذج خريطة توضيحي
              </div>
            </div>

            <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-[0.72rem] font-medium leading-6 text-muted">
                رموز للمواد، نقاط للجمع، ومراكز تدوير — في سياق جغرافي واحد.
              </p>
              <Link
                href="/preview"
                className="group/link inline-flex items-center gap-1.5 text-[0.76rem] font-extrabold text-forest transition-colors hover:text-emerald-brand"
              >
                افتح المعاينة
                <ArrowLeft className="size-3.5 transition-transform group-hover/link:-translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-forest p-5 text-white shadow-soft sm:p-7 lg:col-span-5">
            <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-20" />
            <div className="pointer-events-none absolute -left-16 -top-16 size-64 rounded-full bg-fresh/15 blur-3xl" />

            <div className="relative flex h-full flex-col">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-fresh text-forest">
                    <BrainCircuit className="size-4" />
                  </span>
                  <h3 className="text-lg font-extrabold text-white">تصنيف مبدئي للصور</h3>
                </div>
                <Badge tone="amber" className="text-[0.6rem]">
                  نموذج تجريبي
                </Badge>
              </div>

              <p className="mt-3 max-w-sm text-[0.85rem] leading-7 text-white/50">
                يقترح النظام نوع المخلفات من الصورة بنموذج ذكاء اصطناعي صغير يعمل على جهاز
                المستخدم نفسه. الاقتراح ليس قرارًا نهائيًا، ولا يقدّر الوزن مطلقًا.
              </p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-forest-900/60 p-4">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(163,217,119,0.25),transparent_55%)]" />
                    <ScanLine className="relative size-6 text-fresh" />
                    <span className="absolute inset-x-2 top-2 h-px bg-fresh/70" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.68rem] font-semibold text-white/45">
                        عينة صورة توضيحية
                      </span>
                      <Sparkles className="size-3 text-fresh" />
                    </div>
                    <p className="mt-1 text-[0.9rem] font-extrabold text-white">
                      بلاستيك PET
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full w-[78%] rounded-full bg-fresh" />
                      </div>
                      <span className="text-[0.62rem] font-bold text-fresh">78% تجريبي</span>
                    </div>
                  </div>
                </div>
                <p className="mt-3 border-t border-white/8 pt-3 text-[0.65rem] leading-6 text-white/35">
                  مثال توضيحي. النموذج الفعلي (MobileCLIP) يعمل داخل نموذج البلاغ في المتصفح، ولا
                  تُرسل الصورة لأي خدمة خارجية لتحليلها.
                </p>
              </div>

              <div className="mt-4 space-y-2">
                {[
                  { label: "يقترح نوعًا مبدئيًا فقط", icon: CheckCircle2 },
                  { label: "يوضح أن النتيجة تجريبية", icon: ShieldCheck },
                  { label: "لا يستنتج الكمية أو الوزن من الصورة", icon: ScanLine },
                ].map(({ label, icon: Icon }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.04] px-3 py-2 text-[0.68rem] font-semibold text-white/55"
                  >
                    <Icon className="size-3.5 shrink-0 text-fresh/80" />
                    {label}
                  </div>
                ))}
              </div>

              <div className="mt-auto flex items-center gap-2 pt-5 text-[0.68rem] font-semibold text-white/45">
                <ShieldCheck className="size-3.5 text-fresh" />
                يبقى القرار النهائي للمستخدم والجهة المختصة
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-forest/8 bg-white p-5 sm:p-7 lg:col-span-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-fresh-soft text-forest">
                    <Clock3 className="size-4" />
                  </span>
                  <h3 className="text-lg font-extrabold text-forest">سجل البلاغ</h3>
                </div>
                <p className="mt-2 text-[0.85rem] leading-7 text-muted">
                  من أنشأ البلاغ؟ من عدّل الكمية؟ ومتى تغيّرت الحالة؟
                </p>
              </div>
              <Badge tone="neutral">توضيحي</Badge>
            </div>

            <div className="mt-5 rounded-2xl border border-forest/8 bg-mist p-4">
              <div className="flex items-center justify-between border-b border-forest/8 pb-3">
                <span className="text-[0.68rem] font-bold text-forest">#WT-2041</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[0.6rem] font-bold text-muted ring-1 ring-forest/5">
                  بلاستيك PET
                </span>
              </div>
              <div className="mt-3 space-y-3">
                {auditEvents.map((event, index) => (
                  <div key={event.label} className="relative flex items-start gap-3">
                    {index < auditEvents.length - 1 ? (
                      <span className="absolute right-[5px] top-4 h-[calc(100%+0.2rem)] w-px bg-forest/10" />
                    ) : null}
                    <span
                      className={`relative z-10 mt-1.5 size-2.5 shrink-0 rounded-full ring-4 ring-mist ${
                        event.active ? "bg-emerald-brand" : "bg-forest/20"
                      }`}
                    />
                    <div className="flex flex-1 items-center justify-between gap-2">
                      <span className="text-[0.72rem] font-semibold text-forest/75">{event.label}</span>
                      <span className="font-mono text-[0.62rem] text-muted" dir="ltr">
                        {event.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-fresh-soft/60 px-3 py-2.5 text-[0.68rem] font-semibold text-forest/65">
              <CheckCircle2 className="size-3.5 text-emerald-brand" />
              كل تغيير سيُربط بالمستخدم والوقت والسبب
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-forest/8 bg-[#EEF5EA] p-5 sm:p-7 lg:col-span-7">
            <div className="pointer-events-none absolute -bottom-16 -left-10 size-56 rounded-full bg-fresh/25 blur-3xl" />
            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-white text-forest">
                    <ScanLine className="size-4" />
                  </span>
                  <h3 className="text-lg font-extrabold text-forest">قراءة الأنماط</h3>
                </div>
                <p className="mt-2 max-w-md text-[0.85rem] leading-7 text-muted">
                  أين يتكرر النوع نفسه؟ وأي المناطق تحتاج أولوية جمع؟ أسئلة يجيب عنها
                  تحليل موحّد.
                </p>
              </div>
              <Badge tone="amber" className="text-[0.6rem]">
                بيانات تجريبية
              </Badge>
            </div>

            <div className="relative mt-6 grid gap-2.5 sm:grid-cols-2">
              {wasteTypes.map((type) => (
                <div
                  key={type.label}
                  className="rounded-xl border border-white/70 bg-white/70 px-3 py-2.5 backdrop-blur"
                >
                  <div className="flex items-center justify-between text-[0.68rem] font-semibold">
                    <span className="text-forest/70">{type.label}</span>
                    <span className="font-mono text-muted" dir="ltr">
                      {type.value}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-forest/8">
                    <div
                      className={`h-full rounded-full ${type.color}`}
                      style={{ width: `${type.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="relative mt-4 text-[0.64rem] leading-6 text-muted">
              توزيع توضيحي لاختبار العرض فقط — ستُبنى لوحة التحليلات الفعلية على بيانات
              قاعدة البيانات.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
