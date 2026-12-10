import {
  ArrowLeft,
  Link2Off,
  MapPinOff,
  Recycle,
  Ruler,
  UserRound,
  Building2,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const disconnected = [
  { icon: UserRound, label: "مواطن" },
  { icon: Building2, label: "جهة مختصة" },
  { icon: Recycle, label: "مركز تدوير" },
];

const frictionPoints = [
  {
    number: "01",
    icon: MapPinOff,
    title: "لا نعرف أين تتكرر المشكلة",
    body: "بلاغات متفرقة بلا طبقة جغرافية موحدة تجعل من الصعب معرفة النقاط الساخنة وترتيب تدخلات الجمع.",
  },
  {
    number: "02",
    icon: Ruler,
    title: "الكمية بلا مصدر واضح",
    body: "اختلاط التقدير بالقياس الموثّق يضعف الثقة في الأرقام ويجعل مقارنة المناطق والكميات غير دقيقة.",
  },
  {
    number: "03",
    icon: Recycle,
    title: "فرص التدوير لا تجد المواد",
    body: "المواد القابلة لإعادة التدوير تبقى ضمن المخلفات العامة لأن المراكز لا ترى ما يظهر في الميدان.",
  },
];

export function ProblemSection() {
  return (
    <section id="problem" className="relative bg-white py-20 lg:py-28">
      <div className="container-shell">
        <SectionHeading
          eyebrow="المشكلة"
          title={
            <>
              المشكلة ليست في المخلفات،
              <br /> بل في <span className="text-gradient">انفصال بياناتها.</span>
            </>
          }
          description="كل طرف يملك جزءًا من الحقيقة: المواطن يرى المكان، الجهة ترى الجمع، والمركز يرى المادة. لكن دون بيانات موحّدة، يبقى القرار ناقصًا."
          align="between"
        />

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-[2rem] bg-forest p-6 text-white shadow-soft sm:p-8 lg:col-span-7">
            <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-25" />
            <div className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full bg-emerald-brand/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 right-0 size-80 rounded-full bg-fresh/10 blur-3xl" />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.65rem] font-bold text-fresh">
                <Link2Off className="size-3.5" />
                الواقع الحالي
              </span>
              <h3 className="mt-5 max-w-md text-2xl font-extrabold leading-[1.45] sm:text-[1.9rem]">
                كل طرف يرى جزءًا من الصورة،
                <br />
                ولا أحد يرى <span className="text-fresh">المسار كاملًا.</span>
              </h3>
              <p className="mt-3 max-w-lg text-[0.85rem] leading-7 text-white/55">
                تنتقل المخلفات بين أربعة أطراف، لكن تنتقل معها بيانات ناقصة. النتيجة:
                قرارات متأخرة، موارد مهدورة، وثقة أقل.
              </p>

              <div className="relative mt-9">
                <div className="absolute inset-x-[14%] top-[1.55rem] border-t border-dashed border-white/20" />
                <div className="relative grid grid-cols-3 gap-2">
                  {disconnected.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex flex-col items-center text-center">
                      <span className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] text-fresh shadow-inner">
                        <Icon className="size-5" />
                      </span>
                      <span className="mt-2.5 text-[0.67rem] font-bold text-white/70">
                        {label}
                      </span>
                    </div>
                  ))}
                  <span className="absolute left-1/2 top-[1.45rem] flex size-6 -translate-x-1/2 items-center justify-center rounded-full border border-white/20 bg-forest-900">
                    <span className="size-1.5 rounded-full bg-white/40" />
                  </span>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {["بلاغ بلا سياق", "كمية بلا مصدر", "جمع بلا توثيق", "مادة بلا وجهة"].map(
                  (label) => (
                    <div
                      key={label}
                      className="rounded-xl border border-white/8 bg-white/[0.04] px-2.5 py-2.5 text-center text-[0.6rem] font-semibold text-white/50"
                    >
                      {label}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {frictionPoints.map(({ number, icon: Icon, title, body }, index) => (
              <div
                key={number}
                className="group flex gap-4 rounded-2xl border border-forest/8 bg-mist p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-brand/20 hover:bg-fresh-soft/40 hover:shadow-card"
              >
                <div className="flex flex-col items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-forest-600 shadow-sm ring-1 ring-forest/5 transition-colors group-hover:bg-forest group-hover:text-fresh">
                    <Icon className="size-4.5" />
                  </span>
                  <span className="text-[0.55rem] font-bold tracking-widest text-forest/25">
                    {number}
                  </span>
                </div>
                <div>
                  <h3 className="text-[0.95rem] font-extrabold leading-6 text-forest">{title}</h3>
                  <p className="mt-1.5 text-[0.75rem] leading-6 text-muted">{body}</p>
                </div>
                {index === 2 ? (
                  <ArrowLeft className="mt-1 hidden size-4 shrink-0 text-forest/20 lg:block" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
