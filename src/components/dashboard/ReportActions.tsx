"use client";

import { Loader2, MessageSquarePlus } from "lucide-react";
import { useActionState, useState } from "react";
import { commentAction, reportAction } from "@/app/actions/reports";
import { Alert, Card, FieldError, inputClass, labelClass, textareaClass } from "@/components/dashboard/ui";
import { reportActionMeta, type ReportAction } from "@/lib/domain";
import { cn } from "@/lib/utils";

const actionStyles: Partial<Record<ReportAction, string>> = {
  reject: "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
};

const actionHints: Partial<Record<ReportAction, string>> = {
  approve: "يصبح البلاغ متاحًا لفرق الجمع ومراكز التدوير المطابقة.",
  reject: "سبب الرفض يظهر للمُبلِّغ في سجل البلاغ.",
  accept: "يُحجز البلاغ لمركزك وتُبلَّغ الجهة المختصة لتنسيق الجمع.",
  start_collection: "استخدمه عند تحرك فريق الجمع إلى الموقع. يتحول البلاغ إلى «قيد الجمع» ويُبلَّغ المُبلِّغ والمركز المرتبط.",
  mark_collected: "بعد رفع المخلفات: أدخل الوزن من ميزان سيارة الجمع ومصدره، فيصبح هو الكمية الموثقة للبلاغ. إن تركته فارغًا تبقى الكمية التقديرية.",
  receive: "سجّل الكمية المستلمة فعليًا في المركز، ثم يُغلق البلاغ.",
  close: "عندما لا يوجد مركز تدوير مرتبط (مثل المخلفات العضوية أو مخلفات البناء): أغلق البلاغ بعد التخلص من المخلفات.",
};

export function ReportActions({ code, actions }: { code: string; actions: ReportAction[] }) {
  const [state, formAction, pending] = useActionState(reportAction, null);
  const [selected, setSelected] = useState<ReportAction | null>(actions.length === 1 ? actions[0] : null);
  const current = selected && actions.includes(selected) ? selected : null;

  // Stays mounted after the last available action, so its confirmation is still shown.
  if (actions.length === 0) {
    return state?.message ? (
      <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert>
    ) : null;
  }

  const needsNote = current === "reject";
  const needsQuantity = current === "receive" || current === "mark_collected";

  return (
    <Card title="الإجراءات المتاحة" description="تُسجَّل كل خطوة باسمك ووقتها" bodyClassName="space-y-3 p-4 sm:p-5">
      {state?.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => setSelected(action)}
            aria-pressed={current === action}
            className={cn(
              "rounded-xl px-3 py-2 text-[0.74rem] font-bold transition-all",
              current === action
                ? "bg-forest text-white ring-2 ring-forest ring-offset-2"
                : actionStyles[action] ?? "border border-forest/15 bg-white text-forest hover:bg-forest-50",
            )}
          >
            {reportActionMeta[action].label}
          </button>
        ))}
      </div>

      {current ? (
        <form action={formAction} className="space-y-3 rounded-xl border border-forest/8 bg-mist/50 p-3">
          <input type="hidden" name="code" value={code} />
          <input type="hidden" name="action" value={current} />
          {actionHints[current] ? <p className="text-[0.68rem] leading-6 text-muted">{actionHints[current]}</p> : null}

          {needsQuantity ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="action-qty" className={labelClass}>
                  {current === "receive" ? "الكمية المستلمة (كجم)" : "الكمية الموثقة (كجم)"}
                  {current === "mark_collected" ? <span className="font-medium text-muted"> (اختياري)</span> : null}
                </label>
                <input
                  id="action-qty"
                  name="quantityKg"
                  inputMode="decimal"
                  dir="ltr"
                  required={current === "receive"}
                  className={cn(inputClass, "bg-white text-right")}
                  aria-invalid={Boolean(state?.errors?.quantityKg)}
                />
                <FieldError message={state?.errors?.quantityKg} />
              </div>
              {current === "mark_collected" ? (
                <div>
                  <label htmlFor="action-source" className={labelClass}>مصدر القياس</label>
                  <input id="action-source" name="measurementNote" placeholder="ميزان سيارة الجمع" className={cn(inputClass, "bg-white")} />
                </div>
              ) : null}
            </div>
          ) : null}

          <div>
            <label htmlFor="action-note" className={labelClass}>
              {needsNote ? "سبب الرفض" : "ملاحظة"}
              {needsNote ? null : <span className="font-medium text-muted"> (اختياري)</span>}
            </label>
            <textarea
              id="action-note"
              name="note"
              required={needsNote}
              minLength={needsNote ? 5 : undefined}
              maxLength={500}
              className={cn(textareaClass, "min-h-[72px] bg-white")}
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className={cn(
              "flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[0.8rem] font-bold text-white transition-colors disabled:opacity-60",
              current === "reject" ? "bg-red-600 hover:bg-red-700" : "bg-forest hover:bg-forest-600",
            )}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            تأكيد: {reportActionMeta[current].label}
          </button>
        </form>
      ) : (
        <p className="text-[0.68rem] text-muted">اختر الإجراء المناسب لحالة البلاغ.</p>
      )}
    </Card>
  );
}

export function CommentForm({ code }: { code: string }) {
  const [state, formAction, pending] = useActionState(commentAction, null);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="code" value={code} />
      <label htmlFor="comment" className="sr-only">إضافة ملاحظة</label>
      <textarea id="comment" name="note" maxLength={500} placeholder="أضف ملاحظة إلى سجل البلاغ..." className={cn(textareaClass, "min-h-[72px]")} />
      <FieldError message={state?.errors?.note} />
      {state?.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-9 items-center gap-2 rounded-xl border border-forest/15 bg-white px-3.5 text-[0.74rem] font-bold text-forest hover:bg-forest-50 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <MessageSquarePlus className="size-3.5" />}
        إضافة ملاحظة
      </button>
    </form>
  );
}
