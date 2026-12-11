import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { setUserStatusAction } from "@/app/actions/account";
import { Card, EmptyState, PageHeader, inputClass } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/Badge";
import { ROLES, USER_STATUSES, isRole, roleLabels, userStatusLabels, type UserStatus } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/server/auth";
import { listUsers } from "@/lib/server/users";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "إدارة المستخدمين" };

const statusTone: Record<UserStatus, "fresh" | "amber" | "danger"> = { active: "fresh", pending: "amber", suspended: "danger" };

function StatusButton({ userId, status, label, danger }: { userId: number; status: UserStatus; label: string; danger?: boolean }) {
  return (
    <form action={setUserStatusAction}>
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        className={cn(
          "rounded-lg px-2.5 py-1.5 text-[0.66rem] font-bold transition-colors",
          danger ? "text-red-700 hover:bg-red-50" : "bg-forest text-white hover:bg-forest-600",
        )}
      >
        {label}
      </button>
    </form>
  );
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; role?: string; status?: string }> }) {
  const admin = await requireRole("admin");
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const role = isRole(params.role) ? params.role : undefined;
  const status = (USER_STATUSES as readonly string[]).includes(params.status ?? "") ? (params.status as UserStatus) : undefined;
  const users = listUsers({ q, role, status });

  return (
    <div className="space-y-5">
      <PageHeader
        title="إدارة المستخدمين"
        description="فعّل حسابات الجهات المختصة ومراكز التدوير بعد التحقق منها، أو أوقف الحسابات المخالفة."
      />
      <Card>
        <form method="get" className="flex flex-col gap-2 border-b border-forest/8 p-3 sm:flex-row sm:items-center sm:p-4">
          <label className="relative flex-1">
            <span className="sr-only">بحث</span>
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-forest/30" />
            <input name="q" defaultValue={q} placeholder="ابحث بالاسم أو البريد..." className={cn(inputClass, "h-10 ps-9 text-[0.78rem]")} />
          </label>
          <select name="role" defaultValue={role ?? ""} aria-label="الدور" className={cn(inputClass, "h-10 text-[0.78rem] sm:w-44")}>
            <option value="">كل الأدوار</option>
            {ROLES.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
          </select>
          <select name="status" defaultValue={status ?? ""} aria-label="الحالة" className={cn(inputClass, "h-10 text-[0.78rem] sm:w-44")}>
            <option value="">كل الحالات</option>
            {USER_STATUSES.map((s) => <option key={s} value={s}>{userStatusLabels[s]}</option>)}
          </select>
          <button type="submit" className="h-10 rounded-xl bg-forest px-4 text-[0.75rem] font-bold text-white hover:bg-forest-600">تطبيق</button>
          {q || role || status ? <Link href="/dashboard/users" className="text-center text-[0.7rem] font-bold text-muted hover:text-forest">مسح</Link> : null}
        </form>

        {users.length === 0 ? (
          <EmptyState icon="users" title="لا يوجد مستخدمون مطابقون" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right">
              <thead>
                <tr className="border-b border-forest/8 bg-mist/50 text-[0.65rem] font-bold text-muted">
                  <th scope="col" className="px-4 py-3 sm:px-5">المستخدم</th>
                  <th scope="col" className="px-4 py-3">الدور</th>
                  <th scope="col" className="px-4 py-3">البلاغات</th>
                  <th scope="col" className="px-4 py-3">تاريخ التسجيل</th>
                  <th scope="col" className="px-4 py-3">الحالة</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">إجراءات</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/6 text-[0.72rem]">
                {users.map((u) => (
                  <tr key={u.id} className={cn("hover:bg-mist/40", u.status === "pending" && "bg-amber-50/40")}>
                    <td className="px-4 py-3 sm:px-5">
                      <p className="font-bold text-forest">{u.name}</p>
                      <p dir="ltr" className="text-right text-[0.64rem] text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{roleLabels[u.role]}</td>
                    <td className="px-4 py-3 text-muted">{u.reportCount}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone[u.status]} className="text-[0.6rem]">{userStatusLabels[u.status]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.id === admin.id || u.role === "admin" ? (
                        <span className="text-[0.64rem] text-muted">—</span>
                      ) : (
                        <div className="flex justify-end gap-1">
                          {u.status === "pending" ? <StatusButton userId={u.id} status="active" label="تفعيل" /> : null}
                          {u.status === "suspended" ? <StatusButton userId={u.id} status="active" label="إعادة تفعيل" /> : null}
                          {u.status !== "suspended" ? <StatusButton userId={u.id} status="suspended" label={u.status === "pending" ? "رفض" : "إيقاف"} danger /> : null}
                        </div>
                      )}
                    </td>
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
