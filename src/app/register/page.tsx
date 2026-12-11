import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "إنشاء حساب",
  description: "أنشئ حسابًا على WasteTrace كمواطن أو جهة مختصة أو مركز إعادة تدوير.",
};

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell mode="register">
      <RegisterForm />
    </AuthShell>
  );
}
