import type { Metadata } from "next";
import { PasswordForm, ProfileForm } from "@/components/dashboard/AccountForms";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/Badge";
import { roleLabels, userStatusLabels } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "الملف الشخصي" };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="space-y-5">
      <PageHeader
        title="الملف الشخصي"
        description="بيانات حسابك وإعدادات الأمان."
        actions={
          <>
            <Badge tone="outline">{roleLabels[user.role]}</Badge>
            <Badge tone={user.status === "active" ? "fresh" : "amber"}>{userStatusLabels[user.status]}</Badge>
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="بيانات الحساب" description={`عضو منذ ${formatDate(user.createdAt)}`} bodyClassName="p-4 sm:p-5">
          <ProfileForm name={user.name} phone={user.phone} email={user.email} />
        </Card>
        <Card title="كلمة المرور" description="ستُسجَّل خارج حسابك على الأجهزة الأخرى بعد التغيير" bodyClassName="p-4 sm:p-5">
          <PasswordForm />
        </Card>
      </div>
    </div>
  );
}
