import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { initials } from "@/lib/format";
import { navFor, primaryActions } from "@/lib/navigation";
import { requireUser } from "@/lib/server/auth";
import { unreadCount } from "@/lib/server/notifications";

export const metadata: Metadata = {
  title: { default: "لوحة التحكم", template: "%s | WasteTrace" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const active = user.status === "active";

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, role: user.role, initials: initials(user.name), active }}
      nav={navFor(user.role, active)}
      unread={unreadCount(user.id)}
      primaryAction={active ? primaryActions[user.role] : null}
    >
      {children}
    </DashboardShell>
  );
}
