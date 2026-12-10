import { Check, ChevronLeft, MapPinned, Sparkles, TrendingUp } from "lucide-react";
import { MapVisual } from "@/components/landing/MapVisual";
import { Badge } from "@/components/ui/Badge";

const summary = [
  { label: "بلاغات نشطة", value: "24", tone: "text-forest" },
  { label: "قيد المعالجة", value: "08", tone: "text-emerald-brand" },
  { label: "تم جمعها", value: "16", tone: "text-forest/60" },
];

export function OperationsPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[590px] lg:max-w-none">
      <div className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(163,217,119,0.38),transparent_55%),radial-gradient(circle_at_80%_70%,rgba(22,134,91,0.18),transparent_55%)] blur-2xl" />
      <div className="pointer-events-none absolute -right-8 -top-8 -z-10 size-40 rounded-full border border-forest/10" />
      <div className="pointer-events-none absolute -bottom-10 left-10 -z-10 size-24 rounded-full border border-forest/10" />

      <div className="relative rounded-[2rem] border border-white bg-white/80 p-2.5 shadow-lift backdrop-blur-xl sm:p-3">
        <div className="overflow-hidden rounded-[1.55rem] border border-forest/8 bg-[#F9FBF8]">
          <div className="flex items-center justify-between gap-3 border-b border-forest/8 bg-white px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-[10px] bg-forest text-fresh">
                <MapPinned className="size-4" strokeWidth={2.4} />
              </span>
              <div>
                <p className="text-[0.78rem] font-extrabold leading-5 text-forest">
                  مركز العمليات
                </p>
                <p className="flex items-center gap-1.5 text-[0.58rem] font-semibold text-muted">
                  <span className="size-1.5 rounded-full bg-emerald-brand" />
                  نموذج توضيحي مباشر
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center -space-x-2 sm:flex">
                {["س", "م", "ن"].map((letter, index) => (
                  <span
                    key={letter}
                    className="flex size-6 items-center justify-center rounded-full border-2 border-white bg-forest-100 text-[0.55rem] font-bold text-forest"
                    style={{ zIndex: 3 - index }}
                  >
                    {letter}
                  </span>
                ))}
              </div>
              <Badge tone="outline" className="text-[0.58rem]">
                معاينة
              </Badge>
            </div>
          </div>

          <div className="grid gap-3 p-3 sm:grid-cols-[1fr_126px] sm:p-4">
            <MapVisual className="min-h-[235px] sm:min-h-[274px]" />

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-1">
              <div className="rounded-2xl border border-forest/8 bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[0.6rem] font-bold text-muted">بلاغات اليوم</span>
                  <TrendingUp className="size-3.5 text-emerald-brand" />
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-forest">12</p>
                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-forest-100">
                  <div className="h-full w-[68%] rounded-full bg-emerald-brand" />
                </div>
                <p className="mt-1.5 text-[0.55rem] font-semibold text-muted">
                  8 قيد المتابعة
                </p>
              </div>

              <div className="rounded-2xl border border-forest/8 bg-forest p-3 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[0.6rem] font-bold text-white/60">مراكز مطابقة</span>
                  <span className="size-1.5 rounded-full bg-fresh" />
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold">06</p>
                <p className="mt-2.5 flex items-center gap-1 text-[0.55rem] font-semibold text-fresh">
                  عرض الفرص
                  <ChevronLeft className="size-3" />
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-forest/8 border-t border-forest/8 bg-white">
            {summary.map((item) => (
              <div key={item.label} className="px-2 py-3 text-center">
                <p className={`font-display text-base font-extrabold ${item.tone}`}>
                  {item.value}
                </p>
                <p className="mt-0.5 text-[0.55rem] font-semibold text-muted">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -right-2 -top-5 z-20 w-[180px] rounded-2xl border border-white/80 bg-white/95 p-3 shadow-soft backdrop-blur sm:-right-6 sm:-top-7 sm:w-[205px]">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-fresh-soft text-forest">
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          <div>
            <p className="text-[0.67rem] font-extrabold text-forest">تم اعتماد البلاغ</p>
            <p className="mt-0.5 text-[0.57rem] leading-4 text-muted" dir="ltr">
              WT-2041 · بلاستيك PET
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-7 -left-2 z-20 hidden w-[195px] rounded-2xl border border-white/80 bg-white/95 p-3 shadow-soft backdrop-blur sm:block">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-forest text-fresh">
            <Sparkles className="size-3.5" />
          </span>
          <p className="text-[0.67rem] font-extrabold text-forest">اقتراح تصنيف</p>
          <span className="mr-auto rounded-full bg-amber-50 px-1.5 py-0.5 text-[0.47rem] font-bold text-amber-700">
            تجريبي
          </span>
        </div>
        <p className="mt-2 text-[0.58rem] leading-4 text-muted">
          بلاستيك PET — ثقة النموذج التجريبي 78%
        </p>
      </div>
    </div>
  );
}
