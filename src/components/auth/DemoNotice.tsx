"use client";

import { FlaskConical, Info, KeyRound, TriangleAlert } from "lucide-react";

export type DemoAccount = { email: string; label: string; password: string };

/** Demo logins (only passed in when demo data is seeded). Clicking one fills the form. */
export function DemoAccounts({
  accounts,
  onPick,
}: {
  accounts: DemoAccount[];
  onPick: (email: string, password: string) => void;
}) {
  return (
    <div className="rounded-xl border border-amber-brand/20 bg-amber-50/70 px-3.5 py-3">
      <p className="flex items-center gap-2 text-[0.76rem] font-extrabold text-forest">
        <KeyRound className="size-4 text-amber-brand" />
        حسابات تجريبية
      </p>
      <p className="mt-1 text-[0.68rem] leading-6 text-forest/60">
        اختر دورًا لتعبئة بيانات الدخول. كلمة المرور لكل الحسابات:{" "}
        <span dir="ltr" className="font-mono font-bold text-forest">{accounts[0]?.password}</span>
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {accounts.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => onPick(account.email, account.password)}
            className="rounded-lg border border-forest/10 bg-white px-2 py-1.5 text-start transition-colors hover:border-forest/30"
          >
            <span className="block text-[0.7rem] font-bold text-forest">{account.label}</span>
            <span dir="ltr" className="block truncate text-right font-mono text-[0.58rem] text-muted">{account.email}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FormNotice({
  tone,
  title,
  children,
}: {
  tone: "success" | "info" | "error";
  title: string;
  children: React.ReactNode;
}) {
  const styles = {
    success: "border-emerald-brand/20 bg-fresh-soft text-forest",
    info: "border-forest/10 bg-forest-50 text-forest",
    error: "border-red-200 bg-red-50 text-red-800",
  }[tone];
  const Icon = tone === "success" ? FlaskConical : tone === "error" ? TriangleAlert : Info;

  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${styles}`}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${tone === "error" ? "text-red-600" : "text-emerald-brand"}`} />
      <div>
        <p className="text-[0.72rem] font-extrabold leading-5">{title}</p>
        <div className="mt-1 text-[0.7rem] leading-6 opacity-75">{children}</div>
      </div>
    </div>
  );
}
