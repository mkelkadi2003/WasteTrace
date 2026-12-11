import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/server/auth";
import { DEMO_PASSWORD, demoAccounts, demoEnabled } from "@/lib/server/seed";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "ادخل إلى مساحة WasteTrace لمتابعة البلاغات والتقارير والاستلامات.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { next } = await searchParams;
  const showDemo = demoEnabled() && process.env.WT_HIDE_DEMO_LOGINS !== "true";

  return (
    <AuthShell mode="login">
      <LoginForm
        next={typeof next === "string" ? next : ""}
        demoAccounts={
          showDemo
            ? demoAccounts
                // The admin password may be overridden, so only advertise it when it is the demo one.
                .filter((a) => a.role !== "admin" || (!process.env.WT_ADMIN_PASSWORD && !process.env.WT_ADMIN_EMAIL))
                .map((a) => ({ email: a.email, label: a.label, password: DEMO_PASSWORD }))
            : []
        }
      />
    </AuthShell>
  );
}
