import { Bell, CheckCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/account";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { timeAgo } from "@/lib/format";
import { requireUser } from "@/lib/server/auth";
import { listNotifications } from "@/lib/server/notifications";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "الإشعارات" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const items = listNotifications(user.id);
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="الإشعارات"
        description={unread ? `${unread} إشعار غير مقروء` : "لا توجد إشعارات جديدة"}
        actions={
          unread ? (
            <form action={markAllNotificationsReadAction}>
              <button type="submit" className="inline-flex h-9 items-center gap-2 rounded-[14px] border border-forest/15 bg-white px-3.5 text-[0.75rem] font-bold text-forest hover:bg-forest-50">
                <CheckCheck className="size-3.5" />
                تعليم الكل كمقروء
              </button>
            </form>
          ) : null
        }
      />
      <Card>
        {items.length === 0 ? (
          <EmptyState icon="bell" title="لا توجد إشعارات" description="ستصلك إشعارات عند تغيّر حالة البلاغات المرتبطة بك." />
        ) : (
          <ul className="divide-y divide-forest/6">
            {items.map((n) => (
              <li key={n.id} className={cn("flex items-start gap-3 px-4 py-3.5 sm:px-5", !n.read && "bg-fresh-soft/30")}>
                <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg", n.read ? "bg-forest-50 text-forest/40" : "bg-forest text-fresh")}>
                  <Bell className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8rem] font-bold text-forest">
                    {n.link ? (
                      <Link href={n.link} className="hover:text-emerald-brand">{n.title}</Link>
                    ) : (
                      n.title
                    )}
                  </p>
                  {n.body ? <p className="mt-0.5 text-[0.7rem] leading-6 text-muted">{n.body}</p> : null}
                  <p className="mt-1 text-[0.6rem] text-forest/35">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read ? (
                  <form action={markNotificationReadAction}>
                    <input type="hidden" name="id" value={n.id} />
                    <button type="submit" className="rounded-lg px-2 py-1 text-[0.64rem] font-bold text-forest/50 hover:bg-white hover:text-forest">
                      تعليم كمقروء
                    </button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
