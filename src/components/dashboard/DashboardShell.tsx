"use client";

import { Bell, Home, LogOut, Menu, Plus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/brand/Logo";
import { PreviewIcon } from "@/components/preview/PreviewIcon";
import { roleLabels, type Role } from "@/lib/domain";
import { activeNavItem, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type ShellUser = { name: string; email: string; role: Role; initials: string; active: boolean };

type DashboardShellProps = {
  user: ShellUser;
  nav: NavItem[];
  unread: number;
  primaryAction: { href: string; label: string } | null;
  children: ReactNode;
};

export function DashboardShell({ user, nav, unread, primaryAction, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const active = activeNavItem(nav, pathname) ?? (pathname === "/dashboard" ? nav[0] : undefined);

  // Close the mobile menu after navigating.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div dir="rtl" className="min-h-dvh bg-mist lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[272px] shrink-0 lg:block">
        <Sidebar user={user} nav={nav} activeHref={active?.href} unread={unread} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 animate-fade bg-forest-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="إغلاق القائمة الجانبية"
          />
          <div
            id="mobile-dashboard-nav"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة لوحة التحكم"
            className="absolute inset-y-0 right-0 w-[286px] animate-rise shadow-2xl"
          >
            <Sidebar
              user={user}
              nav={nav}
              activeHref={active?.href}
              unread={unread}
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 border-b border-forest/8 bg-white/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-forest/10 bg-white text-forest lg:hidden"
              aria-label="فتح قائمة لوحة التحكم"
              aria-expanded={mobileOpen}
              aria-controls="mobile-dashboard-nav"
            >
              <Menu className="size-4" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-[0.9rem] font-extrabold text-forest">
                {/^\/dashboard\/reports\/(?!new$)[^/]+$/.test(pathname) ? "تفاصيل البلاغ" : active?.label ?? "لوحة التحكم"}
              </p>
              <p className="hidden text-[0.65rem] text-muted sm:block">WasteTrace / {roleLabels[user.role]}</p>
            </div>

            <div className="mr-auto flex items-center gap-2">
              <Link
                href="/dashboard/notifications"
                className="relative flex size-9 items-center justify-center rounded-xl border border-transparent text-forest/45 transition-colors hover:border-forest/8 hover:bg-mist hover:text-forest"
                aria-label={unread ? `الإشعارات (${unread} غير مقروءة)` : "الإشعارات"}
              >
                <Bell className="size-4" />
                {unread ? (
                  <span className="absolute -end-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-amber-brand px-1 text-[0.55rem] font-bold leading-4 text-white ring-2 ring-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>

              <Link
                href="/dashboard/profile"
                className="flex items-center gap-2 rounded-xl border border-forest/8 bg-white py-1 pe-2 ps-1 transition-colors hover:bg-mist"
                aria-label={`حساب ${user.name}`}
              >
                <span className="flex size-7 items-center justify-center rounded-lg bg-forest text-[0.58rem] font-bold text-fresh">
                  {user.initials}
                </span>
                <span className="hidden max-w-[140px] truncate text-[0.7rem] font-bold text-forest xl:block">
                  {user.name}
                </span>
              </Link>

              {primaryAction ? (
                <Link
                  href={primaryAction.href}
                  className="hidden h-9 items-center gap-2 rounded-[14px] bg-forest px-3.5 text-[0.74rem] font-bold text-white shadow-[0_10px_26px_-14px_rgba(18,59,42,0.9)] transition-all hover:-translate-y-0.5 hover:bg-forest-600 sm:inline-flex"
                >
                  <Plus className="size-3.5" />
                  {primaryAction.label}
                </Link>
              ) : null}
            </div>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1440px] p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  user,
  nav,
  activeHref,
  unread,
  onClose,
}: {
  user: ShellUser;
  nav: NavItem[];
  activeHref?: string;
  unread: number;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-forest-950 text-white">
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-white/8 px-5">
        <Logo variant="light" showTagline />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="إغلاق القائمة"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <div className="shrink-0 px-4 pt-5">
        <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.05] p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-fresh text-[0.62rem] font-extrabold text-forest">
            {user.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[0.8rem] font-bold text-white">{user.name}</p>
            <p className="truncate text-[0.62rem] text-white/40">
              {roleLabels[user.role]}
              {user.active ? "" : " · بانتظار التفعيل"}
            </p>
          </div>
        </div>
      </div>

      <nav aria-label="التنقل الجانبي" className="no-scrollbar flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[0.62rem] font-bold tracking-wider text-white/25">مساحة العمل</p>
        <ul className="space-y-1">
          {nav.map((item) => {
            const selected = item.href === activeHref;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={selected ? "page" : undefined}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-[0.82rem] font-semibold transition-all duration-200",
                    selected
                      ? "bg-fresh text-forest shadow-[0_10px_24px_-18px_rgba(163,217,119,0.7)]"
                      : "text-white/55 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                      selected ? "bg-white/20 text-forest" : "bg-white/[0.04] text-white/40 group-hover:text-fresh",
                    )}
                  >
                    <PreviewIcon name={item.icon} className="size-3.5" />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.href === "/dashboard/notifications" && unread ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[0.6rem] font-bold",
                        selected ? "bg-forest text-fresh" : "bg-amber-brand text-white",
                      )}
                    >
                      {unread}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 space-y-1 border-t border-white/8 p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[0.72rem] font-semibold text-white/40 transition-colors hover:bg-white/5 hover:text-white/75"
        >
          <Home className="size-3.5" />
          العودة إلى الموقع
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-[0.72rem] font-semibold text-white/40 transition-colors hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut className="size-3.5" />
            تسجيل الخروج
          </button>
        </form>
      </div>
    </div>
  );
}
