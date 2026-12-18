"use client";

import { Camera, Eye, FileCheck2, Loader2, Lock, Send, Sparkles, Trash2, UserCheck } from "lucide-react";
import { useActionState, useEffect, useRef, useState, startTransition, type FormEvent } from "react";
import { createReportAction } from "@/app/actions/reports";
import { LocationPicker, type Place } from "@/components/dashboard/LocationPicker";
import { Alert, Card, FieldError, inputClass, labelClass, textareaClass } from "@/components/dashboard/ui";
import { CAIRO_AREAS, WASTE_TYPES, wasteTypeLabels, type WasteType } from "@/lib/domain";
import { cn } from "@/lib/utils";
import { parseNumber } from "@/lib/validation";
import type { AiLabel, AiPrediction } from "@/lib/waste-classifier";

const MAX_BYTES = 4 * 1024 * 1024;
/** Below this the suggestion is shown but not applied. */
const CONFIDENT = 0.5;

const aiLabel = (label: AiLabel) => (label === "none" ? "لا توجد مخلفات واضحة" : wasteTypeLabels[label]);

type AiState =
  | { state: "idle" }
  | { state: "running"; firstLoad: boolean }
  | { state: "done"; prediction: AiPrediction; autoPicked: boolean }
  | { state: "failed" };

export function ReportForm({ field }: { field: boolean }) {
  const [state, formAction, pending] = useActionState(createReportAction, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [wasteType, setWasteType] = useState("");
  const [source, setSource] = useState<"estimate" | "measured">(field ? "measured" : "estimate");
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [ai, setAi] = useState<AiState>({ state: "idle" });
  const aiRun = useRef(0);
  const modelReady = useRef(false);

  const errors = { ...(state?.errors ?? {}), ...clientErrors };
  const values = state?.values ?? {};
  const [area, setArea] = useState(values.area ?? "");
  const [address, setAddress] = useState(values.address ?? "");

  // Every location the user picks fills the area and address; they can still edit both.
  const onPlace = (place: Place) => {
    if (place.area) setArea(place.area);
    setAddress(place.address);
    setClientErrors((e) => ({ ...e, area: "", location: "" }));
  };

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const selectedType = wasteType || values.wasteType || "";

  // Runs the experimental classifier on the device. If no type is chosen yet and the model is
  // confident, its suggestion is selected; the user can always change it.
  const analyze = async (file: File) => {
    const run = ++aiRun.current;
    setAi({ state: "running", firstLoad: !modelReady.current });
    try {
      const { classifyWaste } = await import("@/lib/waste-classifier");
      const prediction = await classifyWaste(file);
      modelReady.current = true;
      if (run !== aiRun.current) return;
      const top = prediction[0];
      const autoPick = !selectedType && top.label !== "none" && top.probability >= CONFIDENT;
      if (autoPick) {
        setWasteType(top.label);
        setClientErrors((e) => ({ ...e, wasteType: "" }));
      }
      setAi({ state: "done", prediction, autoPicked: autoPick });
    } catch (error) {
      console.error("waste classifier", error);
      if (run === aiRun.current) setAi({ state: "failed" });
    }
  };

  const onImage = (file: File | undefined) => {
    setClientErrors((e) => ({ ...e, image: "" }));
    aiRun.current++;
    setAi({ state: "idle" });
    if (!file) {
      setPreview(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setClientErrors((e) => ({ ...e, image: "استخدم صورة JPG أو PNG أو WEBP." }));
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      setClientErrors((e) => ({ ...e, image: "حجم الصورة يتجاوز 4 ميجابايت." }));
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
    void analyze(file);
  };

  const clearImage = () => {
    if (fileRef.current) fileRef.current.value = "";
    aiRun.current++;
    setAi({ state: "idle" });
    setPreview(null);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    if (String(data.get("title") ?? "").trim().length < 4) next.title = "اكتب عنوانًا واضحًا (4 أحرف على الأقل).";
    if (!data.get("wasteType")) next.wasteType = "اختر نوع المخلفات.";
    if (!data.get("lat")) next.location = "حدّد موقع المخلفات على الخريطة.";
    if (!String(data.get("area") ?? "").trim()) next.area = "اختر المنطقة أو الحي.";
    const qty = String(data.get("quantityKg") ?? "").trim();
    if (qty && !(parseNumber(qty)! > 0)) next.quantityKg = "أدخل كمية صحيحة بالكيلوجرام.";
    if (field && source === "measured") {
      if (!qty) next.quantityKg = "الكمية الموثقة مطلوبة.";
      if (String(data.get("measurementNote") ?? "").trim().length < 3) next.measurementNote = "حدّد مصدر القياس.";
    }
    setClientErrors(next);
    if (Object.keys(next).length) {
      document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    // Submitting manually keeps the form's values (React resets forms after a form `action`).
    startTransition(() => formAction(data));
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
      <div className="space-y-4">
        <Card title="تفاصيل المخلفات" bodyClassName="space-y-4 p-4 sm:p-5">
          <div>
            <label htmlFor="title" className={labelClass}>عنوان مختصر</label>
            <input
              id="title"
              name="title"
              defaultValue={values.title}
              maxLength={120}
              placeholder={field ? "مثال: نقطة تجميع ممتلئة — السوق" : "مثال: تراكم عبوات بلاستيكية بجوار الحديقة"}
              className={inputClass}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            <FieldError id="title-error" message={errors.title} />
          </div>

          <fieldset>
            <legend className={labelClass}>نوع المخلفات</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-invalid={Boolean(errors.wasteType)}>
              {WASTE_TYPES.map((type) => {
                const checked = selectedType === type;
                return (
                  <label
                    key={type}
                    className={cn(
                      "flex cursor-pointer items-center justify-center rounded-xl border px-2 py-2.5 text-center text-[0.75rem] font-bold transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-emerald-brand/20",
                      checked ? "border-forest bg-forest text-white" : "border-forest/10 bg-mist/50 text-forest hover:border-forest/25 hover:bg-white",
                    )}
                  >
                    <input
                      type="radio"
                      name="wasteType"
                      value={type}
                      checked={checked}
                      onChange={() => setWasteType(type)}
                      className="sr-only"
                    />
                    {wasteTypeLabels[type]}
                  </label>
                );
              })}
            </div>
            <FieldError message={errors.wasteType} />
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="quantityKg" className={labelClass}>
                الكمية بالكيلوجرام {field && source === "measured" ? "" : <span className="font-medium text-muted">(تقديرية، اختياري)</span>}
              </label>
              <input
                id="quantityKg"
                name="quantityKg"
                inputMode="decimal"
                dir="ltr"
                defaultValue={values.quantityKg}
                placeholder="مثال: 120"
                className={cn(inputClass, "text-right")}
                aria-invalid={Boolean(errors.quantityKg)}
              />
              <FieldError message={errors.quantityKg} />
            </div>
            {field ? (
              <fieldset>
                <legend className={labelClass}>مصدر الكمية</legend>
                <div className="grid h-11 grid-cols-2 gap-1 rounded-xl bg-mist p-1">
                  {(["measured", "estimate"] as const).map((s) => (
                    <label
                      key={s}
                      className={cn(
                        "flex cursor-pointer items-center justify-center rounded-lg text-[0.75rem] font-bold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-brand/30",
                        source === s ? "bg-white text-forest shadow-sm" : "text-forest/50",
                      )}
                    >
                      <input type="radio" name="quantitySource" value={s} checked={source === s} onChange={() => setSource(s)} className="sr-only" />
                      {s === "measured" ? "موثقة (قياس فعلي)" : "تقديرية"}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p className="self-end rounded-xl bg-forest-50 px-3 py-2.5 text-[0.68rem] leading-6 text-muted">
                لا نحدد الوزن من الصورة. أدخل تقديرك إن أمكن، وستوثّق الجهة المختصة الكمية الفعلية عند الجمع.
              </p>
            )}
          </div>

          {field && source === "measured" ? (
            <div>
              <label htmlFor="measurementNote" className={labelClass}>مصدر القياس</label>
              <input
                id="measurementNote"
                name="measurementNote"
                defaultValue={values.measurementNote}
                placeholder="مثال: ميزان سيارة الجمع رقم 4"
                className={inputClass}
                aria-invalid={Boolean(errors.measurementNote)}
              />
              <FieldError message={errors.measurementNote} />
            </div>
          ) : null}

          <div>
            <label htmlFor="description" className={labelClass}>
              وصف <span className="font-medium text-muted">(اختياري)</span>
            </label>
            <textarea
              id="description"
              name="description"
              defaultValue={values.description}
              maxLength={1500}
              placeholder="ما الذي تراه؟ منذ متى؟ هل يعيق المرور أو يمثل خطرًا؟"
              className={textareaClass}
            />
          </div>
        </Card>

        <Card title="الموقع" description="حدّد مكان المخلفات بدقة ليصل فريق الجمع إليه" bodyClassName="space-y-4 p-4 sm:p-5">
          <LocationPicker
            invalid={Boolean(errors.location)}
            describedBy={errors.location ? "location-error" : undefined}
            defaultValue={values.lat && values.lng ? { lat: Number(values.lat), lng: Number(values.lng) } : null}
            onPlace={onPlace}
          />
          <FieldError id="location-error" message={errors.location} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="area" className={labelClass}>المنطقة / الحي</label>
              <input
                id="area"
                name="area"
                list="areas"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="اختر أو اكتب"
                className={inputClass}
                aria-invalid={Boolean(errors.area)}
              />
              <datalist id="areas">
                {CAIRO_AREAS.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
              <FieldError message={errors.area} />
            </div>
            <div>
              <label htmlFor="address" className={labelClass}>
                علامة مميزة / عنوان <span className="font-medium text-muted">(اختياري)</span>
              </label>
              <input
                id="address"
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={200}
                placeholder="مثال: أمام بوابة المدرسة"
                className={inputClass}
              />
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Card title="صورة" description="اختياري — تساعد على المراجعة السريعة" bodyClassName="p-4 sm:p-5">
          {preview ? (
            <div className="relative overflow-hidden rounded-xl border border-forest/10">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
              <img src={preview} alt="معاينة الصورة المرفقة" className="h-56 w-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute end-2 top-2 flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-[0.68rem] font-bold text-red-700 shadow"
              >
                <Trash2 className="size-3.5" />
                إزالة
              </button>
            </div>
          ) : null}
          <label
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-forest/20 bg-mist/50 px-4 py-6 text-center transition-colors hover:border-emerald-brand/40 hover:bg-fresh-soft/40 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-emerald-brand/15",
              preview && "mt-3 py-3",
            )}
          >
            <Camera className="size-5 text-emerald-brand" />
            <span className="text-[0.75rem] font-bold text-forest">{preview ? "تغيير الصورة" : "التقط أو اختر صورة"}</span>
            <span className="text-[0.62rem] text-muted">JPG أو PNG أو WEBP · حتى 4 ميجابايت</span>
            <input
              ref={fileRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              className="sr-only"
              onChange={(e) => onImage(e.target.files?.[0])}
            />
          </label>
          <FieldError message={errors.image} />
          {ai.state === "done" ? (
            <>
              <input type="hidden" name="aiType" value={ai.prediction[0].label} />
              <input type="hidden" name="aiConfidence" value={ai.prediction[0].probability.toFixed(3)} />
            </>
          ) : null}
          <AiSuggestion
            ai={ai}
            selected={selectedType}
            onUse={(type) => {
              setWasteType(type);
              setClientErrors((e) => ({ ...e, wasteType: "" }));
            }}
          />
          <details className="group mt-3 rounded-xl bg-forest-50/70 px-3 py-2.5 text-[0.68rem] leading-6 text-forest/75">
            <summary className="cursor-pointer list-none font-extrabold text-forest marker:hidden">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-3.5 text-emerald-brand" />
                ماذا يحدث للصورة بعد رفعها؟
                <span className="text-forest/40 group-open:hidden">(اضغط للشرح)</span>
              </span>
            </summary>
            <ol className="mt-2 space-y-2">
              <li className="flex gap-2">
                <FileCheck2 className="mt-1 size-3.5 shrink-0 text-emerald-brand" />
                <span>
                  <b>فحص الملف:</b> يقرأ الخادم أول بايتات الملف نفسه (وليس اسمه أو امتداده) ليتأكد أنه صورة JPG أو PNG أو
                  WEBP حقيقية وأقل من 4 ميجابايت. أي ملف آخر يُرفض حتى لو غُيّر امتداده.
                </span>
              </li>
              <li className="flex gap-2">
                <Lock className="mt-1 size-3.5 shrink-0 text-emerald-brand" />
                <span>
                  <b>حفظ خاص:</b> تُحفظ باسم عشوائي، ولا تظهر إلا لك وللجهة المختصة والإدارة ومركز التدوير المرتبط بالبلاغ. لا
                  يوجد رابط عام لها.
                </span>
              </li>
              <li className="flex gap-2">
                <Sparkles className="mt-1 size-3.5 shrink-0 text-emerald-brand" />
                <span>
                  <b>اقتراح النوع (تجريبي):</b> نموذج ذكاء اصطناعي صغير يعمل <b>على جهازك أنت</b> يقارن الصورة بأوصاف
                  أنواع المخلفات ويقترح الأقرب مع نسبة الثقة. الصورة لا تُرسل لأي خدمة خارجية لهذا الغرض. الاقتراح
                  يظهر للجهة المختصة بجانب اختيارك، والوزن لا يُستنتج من الصورة.
                </span>
              </li>
              <li className="flex gap-2">
                <UserCheck className="mt-1 size-3.5 shrink-0 text-emerald-brand" />
                <span>
                  <b>مراجعة بشرية:</b> موظف الجهة المختصة يفتح الصورة ليتأكد من وجود المخلفات ونوعها قبل اعتماد
                  البلاغ. القرار النهائي له وليس للنموذج.
                </span>
              </li>
            </ol>
          </details>
        </Card>

        <Card bodyClassName="space-y-3 p-4 sm:p-5">
          {state?.message ? <Alert tone="danger">{state.message}</Alert> : null}
          {Object.values(errors).some(Boolean) && !state?.message ? (
            <Alert tone="warning">راجع الحقول المحددة قبل الإرسال.</Alert>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-forest text-[0.9rem] font-bold text-white shadow-[0_10px_26px_-14px_rgba(18,59,42,0.9)] transition-all hover:bg-forest-600 disabled:opacity-60"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {pending ? "جارٍ الإرسال..." : field ? "حفظ التقرير الميداني" : "إرسال البلاغ"}
          </button>
          <p className="text-center text-[0.64rem] leading-6 text-muted">
            {field
              ? "سيُعتمد التقرير مباشرة ويُرسل إشعار لمراكز التدوير المطابقة."
              : "سيظهر بلاغك بحالة «قيد المراجعة» حتى تعتمده جهة مختصة."}
          </p>
        </Card>
      </div>
    </form>
  );
}

function AiSuggestion({
  ai,
  selected,
  onUse,
}: {
  ai: AiState;
  selected: string;
  onUse: (type: WasteType) => void;
}) {
  if (ai.state === "idle") return null;

  if (ai.state === "running") {
    return (
      <p aria-live="polite" className="mt-3 flex items-start gap-2 rounded-xl bg-fresh-soft/50 px-3 py-2.5 text-[0.7rem] leading-6 text-forest">
        <Loader2 className="mt-1 size-3.5 shrink-0 animate-spin text-emerald-brand" />
        <span>
          جارٍ تحليل الصورة على جهازك...
          {ai.firstLoad ? <span className="block text-forest/55">أول مرة فقط: تحميل النموذج (حوالي 25 ميجابايت).</span> : null}
        </span>
      </p>
    );
  }

  if (ai.state === "failed") {
    return (
      <p aria-live="polite" className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5 text-[0.7rem] leading-6 text-amber-800">
        تعذّر تشغيل تحليل الصورة على هذا الجهاز. اختر نوع المخلفات بنفسك.
      </p>
    );
  }

  const top = ai.prediction[0];
  const confident = top.probability >= CONFIDENT;
  const differs = top.label !== "none" && selected !== top.label;

  return (
    <div aria-live="polite" className="mt-3 rounded-xl border border-emerald-brand/20 bg-fresh-soft/40 p-3">
      <p className="flex items-center gap-1.5 text-[0.72rem] font-extrabold text-forest">
        <Sparkles className="size-3.5 text-emerald-brand" />
        اقتراح الذكاء الاصطناعي
        <span className="rounded-full bg-amber-100 px-1.5 text-[0.58rem] font-bold text-amber-800">تجريبي</span>
      </p>
      <ul className="mt-2 space-y-1.5">
        {ai.prediction.slice(0, 3).map((p) => (
          <li key={p.label} className="text-[0.66rem] text-forest">
            <span className="flex justify-between gap-2">
              <span className="font-bold">{aiLabel(p.label)}</span>
              <span dir="ltr" className="font-mono text-forest/60">{Math.round(p.probability * 100)}%</span>
            </span>
            <span className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-white">
              <span
                className={cn("block h-full rounded-full", p === top ? "bg-emerald-brand" : "bg-forest/25")}
                style={{ width: `${Math.max(2, p.probability * 100)}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[0.66rem] leading-6 text-forest/70">
        {top.label === "none"
          ? "لا يبدو أن الصورة تحتوي مخلفات واضحة. تأكد أن الصورة للمكان الصحيح."
          : !confident
            ? "النموذج غير متأكد من هذه الصورة. اختر النوع الأقرب بنفسك."
            : ai.autoPicked
              ? `تم اختيار «${aiLabel(top.label)}» تلقائيًا. غيّره من «نوع المخلفات» إن كان خطأ.`
              : differs
                ? `اخترت نوعًا مختلفًا عن اقتراح النموذج. اختيارك هو المعتمد.`
                : "يتفق الاقتراح مع اختيارك."}
      </p>
      {differs && top.label !== "none" ? (
        <button
          type="button"
          onClick={() => onUse(top.label as WasteType)}
          className="mt-1.5 rounded-lg bg-white px-2.5 py-1 text-[0.66rem] font-bold text-forest shadow-sm hover:bg-forest hover:text-white"
        >
          استخدم «{aiLabel(top.label)}»
        </button>
      ) : null}
    </div>
  );
}
