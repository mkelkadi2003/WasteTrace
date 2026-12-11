import type { Metadata } from "next";
import Link from "next/link";
import { ReportList } from "@/components/dashboard/ReportList";
import { Alert, Card, EmptyState, PageHeader, StatGrid } from "@/components/dashboard/ui";
import { formatKg, wasteTypeLabels } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/server/auth";
import { getCenterByUserId } from "@/lib/server/centers";
import { listReceipts, listReports } from "@/lib/server/reports";

export const metadata: Metadata = { title: "الاستلامات" };

export default async function ReceiptsPage() {
  const user = await requireRole("center");
  const center = getCenterByUserId(user.id);
  if (!center) return <Alert tone="danger">لا يوجد ملف مركز مرتبط بهذا الحساب.</Alert>;

  const receipts = listReceipts(center.id);
  const awaiting = listReports(user, { assignedOnly: true }).filter((r) =>
    ["matched", "collecting", "collected"].includes(r.status),
  );
  const totalKg = receipts.reduce((sum, r) => sum + r.quantityKg, 0);

  return (
    <div className="space-y-5">
      <PageHeader title="الاستلامات" description="المواد التي قبلها المركز، وسجل الكميات المستلمة فعليًا." />
      <StatGrid
        stats={[
          { label: "بانتظار الاستلام", value: String(awaiting.length), note: "مواد قبلها المركز", icon: "package", tone: "amber" },
          { label: "عمليات استلام", value: String(receipts.length), note: "منذ انضمام المركز", icon: "check", tone: "fresh" },
          { label: "إجمالي المستلم", value: formatKg(totalKg), note: "كمية موثقة", icon: "recycle", tone: "forest" },
          {
            label: "آخر استلام",
            value: receipts[0] ? formatDate(receipts[0].createdAt) : "—",
            note: receipts[0]?.reportCode ?? "لا يوجد بعد",
            icon: "clock",
            tone: "neutral",
          },
        ]}
      />

      <Card title="بانتظار الاستلام" description="افتح البلاغ واختر «تسجيل الاستلام» عند وصول المواد للمركز">
        <ReportList
          reports={awaiting}
          emptyTitle="لا توجد مواد بانتظار الاستلام"
          emptyDescription="اقبل فرصًا من صفحة الفرص المطابقة لتظهر هنا."
          emptyAction={<Link href="/dashboard/opportunities" className="text-[0.75rem] font-extrabold text-emerald-brand">استعرض الفرص</Link>}
        />
      </Card>

      <Card title="سجل الاستلام" description={`${receipts.length} عملية`}>
        {receipts.length === 0 ? (
          <EmptyState icon="package" title="لم يُسجَّل أي استلام بعد" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-right">
              <thead>
                <tr className="border-b border-forest/8 bg-mist/50 text-[0.65rem] font-bold text-muted">
                  <th scope="col" className="px-4 py-3 sm:px-5">البلاغ</th>
                  <th scope="col" className="px-4 py-3">المادة</th>
                  <th scope="col" className="px-4 py-3">الكمية المستلمة</th>
                  <th scope="col" className="px-4 py-3">ملاحظة</th>
                  <th scope="col" className="px-4 py-3">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/6 text-[0.72rem]">
                {receipts.map((r) => (
                  <tr key={r.id} className="hover:bg-mist/40">
                    <td className="px-4 py-3 sm:px-5">
                      <Link href={`/dashboard/reports/${r.reportCode}`} className="font-bold text-forest hover:text-emerald-brand">
                        {r.reportTitle}
                      </Link>
                      <p dir="ltr" className="text-right font-mono text-[0.62rem] text-muted">{r.reportCode}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{wasteTypeLabels[r.wasteType]}</td>
                    <td className="px-4 py-3 font-bold text-forest">{formatKg(r.quantityKg)}</td>
                    <td className="px-4 py-3 text-muted">{r.note || "—"}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
