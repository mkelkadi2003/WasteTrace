"use client";

import { ArrowLeft, LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "#problem", label: "المشكلة" },
  { href: "#how-it-works", label: "كيف تعمل" },
  { href: "#stakeholders", label: "المستخدمون" },
  { href: "#impact", label: "الأثر" },
  { href: "#faq", label: "الأسئلة" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled
          ? "border-forest/10 bg-mist/90 shadow-[0_10px_30px_-28px_rgba(18,59,42,0.6)] backdrop-blur-xl"
          : "border-transparent bg-mist/70 backdrop-blur-md",
      )}
    >
      <div className="container-shell flex h-[4.75rem] items-center justify-between gap-5">
        <Logo showTagline />

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-[0.87rem] font-semibold text-forest/70 transition-colors hover:bg-white/60 hover:text-forest"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <ButtonLink href="/login" variant="ghost" size="sm">
            <LogIn className="size-4" />
            تسجيل الدخول
          </ButtonLink>
          <ButtonLink href="/register" size="sm">
            ابدأ الآن
            <ArrowLeft className="size-4" />
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-xl border border-forest/10 bg-white text-forest lg:hidden"
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          className="fixed inset-x-0 top-[4.75rem] z-50 h-[calc(100dvh-4.75rem)] overflow-y-auto border-t border-forest/10 bg-mist px-5 pb-10 pt-5 lg:hidden"
        >
          <nav aria-label="التنقل على الجوال" className="flex flex-col gap-1">
            {navItems.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-4 text-lg font-bold text-forest transition-colors hover:bg-white"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                {item.label}
                <ArrowLeft className="size-4 text-forest/35" />
              </a>
            ))}
          </nav>

          <div className="mt-6 grid gap-2.5">
            <ButtonLink href="/register" size="lg" onClick={() => setOpen(false)}>
              أنشئ حسابك
              <ArrowLeft className="size-4" />
            </ButtonLink>
            <ButtonLink
              href="/login"
              variant="secondary"
              size="lg"
              onClick={() => setOpen(false)}
            >
              <LogIn className="size-4" />
              تسجيل الدخول
            </ButtonLink>
          </div>

          <Link
            href="/preview"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-forest/20 bg-white/50 px-4 py-3.5 text-sm font-bold text-forest/70"
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard className="size-4" />
            استعراض تصميم لوحة التحكم
          </Link>
          <p className="mt-4 text-center text-[0.7rem] leading-6 text-muted">
            واجهة المرحلة الأولى — بيانات العرض تجريبية
          </p>
        </div>
      ) : null}
    </header>
  );
}
