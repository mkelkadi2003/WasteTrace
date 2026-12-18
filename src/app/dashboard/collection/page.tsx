import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { formatKg, reportStatusMeta, wasteTypeLabels, type ReportStatus } from "@/lib/domain";
import { timeAgo } from "@/lib/format";
import { requireRole } from "@/lib/server/auth";
import { listReports, type Report } from "@/lib/server/reports";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "متابعة الجمع" };

const columns: { status: ReportStatus[]; title: string; hint: string; accent: string }[] = [
  { status: ["approved", "matched"], title: "جاهزة للجمع", hint: "معتمدة — ابدأ الجمع", accent: "bg-emerald-brand" },
  { status: ["collecting"], title: "قيد الجمع", hint: "أكّد الجمع وسجّل الكمية", accent: "bg-amber-brand" },
  { status: ["collected"], title: "تم الجمع", hint: "بانتظار استلام المركز أو الإغلاق", accent: "bg-fresh" },
];

const steps = [
  {
    title: "اعتماد البلاغ",
    body: "بلاغات المواطنين تُعتمد أولًا من «البلاغات». التقارير الميدانية تُعتمد تلقائيًا. بعدها تظهر هنا في «جاهزة للجمع».",
  },
  {
    title: "بدء الجمع",
    body: "عند تحرك الفريق للموقع افتح البلاغ واضغط «بدء الجمع». لا يلزم انتظار مركز تدوير، لكن إن قبله مركز فسيظهر اسمه.",
  },
  {
    title: "تأكيد الجمع بالوزن",
    body: "بعد رفع المخلفات أدخل الوزن الفعلي من ميزان السيارة ومصدر القياس، ثم «تأكيد الجمع». هذا الرقم يصبح الكمية الموثقة.",
  },
  {
    title: "التسليم والإغلاق",
    body: "إن كان هناك مركز مرتبط فهو يسجّل الوزن المستلم ويُغلق البلاغ. إن لم يوجد مركز، تغلقه الجهة بنفسها بزر «إغلاق البلاغ».",
  },
];

/** What the collection team should do next with a report, and who does it. */
function nextStep(r: Report): { text: string; waiting?: boolean } {
  switch (r.status) {
    case "approved":
      return { text: "التالي: افتح البلاغ واضغط «بدء الجمع» عند تحرك الفريق." };
    case "matched":
      return { text: `مركز «${r.centerName}» قبل الاستلام. التالي: «بدء الجمع».` };
    case "collecting":
      return { text: "التالي: أدخل الوزن الفعلي ومصدر القياس ثم «تأكيد الجمع»." };
    case "collected":
      return r.centerId
        ? { text: `بانتظار «${r.centerName}» لتسجيل الوزن المستلم وإغلاق البلاغ.`, waiting: true }
        : { text: "لا يوجد مركز مرتبط. التالي: «إغلاق البلاغ» بعد التخلص من المخلفات." };
    default:
      return { text: "" };
  }
}

export default async function CollectionPage() {
  const user = await requireRole("authority", "admin");
  const reports = listReports(user, { limit: 1000 });

  return (
    <div className="space-y-5">
      <PageHeader
        title="متابعة الجمع"
        description="كل بطاقة بلاغ تتحرك من اليمين لليسار حتى تُغلق. اضغط على البطاقة لفتح البلاغ وتنفيذ الخطوة المكتوبة عليها."
      />
      <Card title="كيف تعمل متابعة الجمع؟" bodyClassName="p-4 sm:p-5">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="relative rounded-xl border border-forest/8 bg-mist/40 p-3">
              <span className="flex items-center gap-2 text-[0.76rem] font-extrabold text-forest">
                <span className="flex size-6 items-center justify-center rounded-full bg-forest font-mono text-[0.68rem] text-white">
                  {(i + 1).toLocaleString("ar-EG")}
                </span>
                {step.title}
              </span>
              <p className="mt-1.5 text-[0.68rem] leading-6 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Card>
      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((column) => {
          const items = reports.filter((r) => column.status.includes(r.status));
          return (
            <Card
              key={column.title}
              title={
                <span className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", column.accent)} />
                  {column.title}
                  <span className="rounded-full bg-forest-50 px-2 font-mono text-[0.62rem] text-forest/50">{items.length}</span>
                </span>
              }
              description={column.hint}
              bodyClassName="max-h-[70dvh] space-y-2 overflow-y-auto bg-mist/40 p-3"
            >
              {items.length === 0 ? (
                <EmptyState icon="truck" title="لا توجد بلاغات" />
              ) : (
                items.map((r) => (
                  <Link
                    key={r.code}
                    href={`/dashboard/reports/${r.code}`}
                    className="block rounded-xl border border-forest/8 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-emerald-brand/25 hover:shadow-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono text-[0.62rem] font-bold text-muted">{r.code}</span>
                      <span className="text-[0.6rem] text-forest/35">{timeAgo(r.updatedAt)}</span>
                    </div>
                    <p className="mt-1 text-[0.78rem] font-bold leading-6 text-forest">{r.title}</p>
                    <p className="mt-1 text-[0.66rem] text-muted">
                      {wasteTypeLabels[r.wasteType]} · {formatKg(r.quantityKg)} · {r.area || "—"}
                    </p>
                    <p className="mt-1.5 text-[0.62rem] font-bold text-forest/45">
                      {reportStatusMeta[r.status].label}
                      {r.centerName ? ` · ${r.centerName}` : " · بدون مركز تدوير بعد"}
                    </p>
                    <p
                      className={cn(
                        "mt-2 rounded-lg px-2 py-1.5 text-[0.64rem] font-bold leading-5",
                        nextStep(r).waiting ? "bg-mist text-forest/55" : "bg-fresh-soft/70 text-forest",
                      )}
                    >
                      {nextStep(r).text}
                    </p>
                  </Link>
                ))
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
