import type { Metadata } from "next";
import { ReportForm } from "@/components/dashboard/ReportForm";
import { PageHeader } from "@/components/dashboard/ui";
import { requireRole } from "@/lib/server/auth";

export const metadata: Metadata = { title: "بلاغ جديد" };

export default async function NewReportPage() {
  const user = await requireRole("citizen", "authority");
  const field = user.role === "authority";
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={field ? "تقرير ميداني" : "بلاغ مواطن"}
        title={field ? "تقرير ميداني جديد" : "أبلغ عن مخلفات"}
        description={
          field
            ? "سجّل الموقع والنوع والكمية مع مصدر القياس. التقارير الميدانية تُعتمد مباشرة وتُعرض على مراكز التدوير المطابقة."
            : "صورة، موقع على الخريطة، ووصف بسيط. سيصل بلاغك إلى الجهة المختصة للمراجعة، ويمكنك متابعة حالته من «بلاغاتي»."
        }
      />
      <ReportForm field={field} />
    </div>
  );
}
