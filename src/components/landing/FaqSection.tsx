import { ArrowUpLeft, MessageCircleQuestion, Plus } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faqs } from "@/lib/content";

export function FaqSection() {
  return (
    <section id="faq" className="bg-white py-20 lg:py-28">
      <div className="container-shell">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="الأسئلة الشائعة"
              title={
                <>
                  أسئلة واضحة،
                  <br />
                  <span className="text-gradient">قبل أن تبدأ.</span>
                </>
              }
              description="نفضّل الشفافية على الوعود: هذه إجابات مباشرة عن البيانات والصلاحيات وحدود الذكاء الاصطناعي."
            />

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-forest/8 bg-mist p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-forest ring-1 ring-forest/5">
                <MessageCircleQuestion className="size-4" />
              </span>
              <div>
                <p className="text-[0.75rem] font-extrabold text-forest">لديك سؤال آخر؟</p>
                <p className="mt-1 text-[0.65rem] leading-6 text-muted">
                  نضيف أسئلة لجنة التحكيم والمستخدمين خلال مراحل التطوير.
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-forest/8 border-y border-forest/8">
            {faqs.map((faq, index) => (
              <details key={faq.question} className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-mono text-[0.6rem] font-bold text-forest/25" dir="ltr">
                    0{index + 1}
                  </span>
                  <span className="flex-1 text-[0.88rem] font-extrabold leading-7 text-forest transition-colors group-hover:text-emerald-brand">
                    {faq.question}
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-forest/10 bg-white text-forest transition-all duration-300 group-open:rotate-45 group-open:border-forest group-open:bg-forest group-open:text-white">
                    <Plus className="size-3.5" />
                  </span>
                </summary>
                <div className="pb-6 pe-10 ps-9 text-[0.78rem] leading-7 text-muted">
                  {faq.answer}
                </div>
              </details>
            ))}

            <div className="flex items-center justify-between py-4 text-[0.62rem] font-semibold text-muted">
              <span>هل تجد إجابة ناقصة؟</span>
              <span className="inline-flex items-center gap-1 text-forest/50">
                ستُحدّث الأسئلة مع كل مرحلة
                <ArrowUpLeft className="size-3" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
