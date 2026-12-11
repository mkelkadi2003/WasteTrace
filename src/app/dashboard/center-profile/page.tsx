import type { Metadata } from "next";
import { CenterProfileForm } from "@/components/dashboard/AccountForms";
import { Alert, Card, PageHeader } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/Badge";
import { requireRole } from "@/lib/server/auth";
import { getCenterByUserId } from "@/lib/server/centers";

export const metadata: Metadata = { title: "بيانات المركز" };

export default async function CenterProfilePage() {
  const user = await requireRole("center");
  const center = getCenterByUserId(user.id);
  if (!center) return <Alert tone="danger">لا يوجد ملف مركز مرتبط بهذا الحساب.</Alert>;

  return (
    <div className="space-y-5">
      <PageHeader
        title="بيانات المركز"
        description="المواد والموقع ونطاق الخدمة تحدد البلاغات التي تُعرض على المركز كفرص مطابقة."
        actions={<Badge tone={center.verified ? "fresh" : "amber"} dot>{center.verified ? "مركز موثّق" : "بانتظار التوثيق"}</Badge>}
      />
      <Card bodyClassName="p-4 sm:p-5">
        <CenterProfileForm
          center={{
            name: center.name,
            address: center.address,
            radiusKm: center.radiusKm,
            lat: center.lat,
            lng: center.lng,
            materials: center.materials,
          }}
        />
      </Card>
    </div>
  );
}
