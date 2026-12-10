"use client";

import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Info,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PreviewIcon } from "@/components/preview/PreviewIcon";
import { PreviewOverview } from "@/components/preview/PreviewOverview";
import { PreviewSidebar } from "@/components/preview/PreviewSidebar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  normalizePreviewRole,
  previewData,
  type PreviewNavItem,
  type PreviewRole,
} from "@/lib/preview-data";

type PreviewWorkspaceProps = {
  initialRole: PreviewRole;
};

type Toast = { id: number; message: string } | null;

export function PreviewWorkspace({ initialRole }: PreviewWorkspaceProps) {
  const [role, setRole] = useState<PreviewRole>(normalizePreviewRole(initialRole));
  const [activeNav, setActiveNav] = useState("overview");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const data = previewData[role];
  const activeItem = data.nav.find((item) => item.id === activeNav) ?? data.nav[0];

  const showToast = (message: string) => {
    setToast({ id: Date.now(), message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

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

  const handleRoleChange = (nextRole: PreviewRole) => {
    setRole(nextRole);
    setActiveNav("overview");
    setQuery("");
    setMobileOpen(false);
    showToast(`تم تبديل المعاينة إلى مساحة ${previewData[nextRole].label}.`);
  };

  const handleNavigate = (id: string) => {
    setActiveNav(id);
    setMobileOpen(false);
  };

  return (
    <div dir="rtl" className="min-h-dvh bg-mist lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[272px] shrink-0 lg:block">
        <PreviewSidebar
          role={role}
          data={data}
          activeNav={activeNav}
          onRoleChange={handleRoleChange}
          onNavigate={handleNavigate}
        />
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
            id="mobile-preview-nav"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة لوحة التحكم"
            className="absolute inset-y-0 right-0 w-[286px] animate-rise shadow-2xl"
          >
            <PreviewSidebar
              mobile
              role={role}
              data={data}
              activeNav={activeNav}
              onRoleChange={handleRoleChange}
              onNavigate={handleNavigate}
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
              aria-controls="mobile-preview-nav"
            >
              <Menu className="size-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-[0.9rem] font-extrabold text-forest">
                  {activeItem.label}
                </h2>
                <ChevronDown className="hidden size-3 text-forest/20 sm:block" />
              </div>
              <p className="hidden text-[0.65rem] text-muted sm:block">
                WasteTrace / {data.label}
              </p>
            </div>

            <div className="mr-auto flex items-center gap-2">
              {activeNav === "overview" ? (
                <label className="relative hidden items-center md:flex">
                  <span className="sr-only">البحث في البلاغات المعروضة</span>
                  <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-forest/30" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="ابحث برقم البلاغ أو الموقع..."
                    className="h-9 w-[235px] rounded-xl border border-forest/10 bg-mist/60 pe-8 ps-9 text-[0.74rem] font-medium text-forest outline-none transition-all placeholder:text-forest/25 focus:w-[270px] focus:border-emerald-brand/35 focus:bg-white focus:ring-4 focus:ring-emerald-brand/8 xl:w-[285px]"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute end-2.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-md text-forest/30 hover:bg-forest/5 hover:text-forest"
                      aria-label="مسح البحث"
                    >
                      <X className="size-3" />
                    </button>
                  ) : null}
                </label>
              ) : null}

              <Badge tone="outline" className="hidden text-[0.6rem] xl:inline-flex">
                {data.label}
              </Badge>

              <button
                type="button"
                onClick={() => showToast("مركز الإشعارات سيتصل بسجل البلاغات في مرحلة لاحقة.")}
                className="relative flex size-9 items-center justify-center rounded-xl border border-transparent text-forest/45 transition-colors hover:border-forest/8 hover:bg-mist hover:text-forest"
                aria-label="الإشعارات"
              >
                <Bell className="size-4" />
                <span className="absolute end-2 top-2 size-1.5 rounded-full bg-amber-brand ring-2 ring-white" />
              </button>

              <button
                type="button"
                onClick={() => showToast("إدارة الملف الشخصي ستُضاف مع نظام المصادقة.")}
                className="flex items-center gap-2 rounded-xl border border-forest/8 bg-white py-1 pe-2 ps-1 transition-colors hover:bg-mist"
                aria-label={`حساب ${data.user.name}`}
              >
                <span className="flex size-7 items-center justify-center rounded-lg bg-forest text-[0.58rem] font-bold text-fresh">
                  {data.user.initials}
                </span>
                <span className="hidden text-[0.7rem] font-bold text-forest xl:block">
                  {data.user.name}
                </span>
              </button>

              <Button
                size="sm"
                className="hidden h-9 px-3.5 text-[0.74rem] sm:inline-flex"
                onClick={() => handleNavigate(data.primaryAction.target)}
              >
                <Plus className="size-3.5" />
                {data.primaryAction.label}
              </Button>
            </div>
          </div>

          {activeNav === "overview" ? (
            <div className="flex items-center gap-2 border-t border-forest/8 px-4 py-2 md:hidden">
              <label className="relative flex flex-1 items-center">
                <span className="sr-only">البحث في البلاغات المعروضة</span>
                <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-forest/30" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="ابحث برقم البلاغ أو الموقع..."
                  className="h-9 w-full rounded-xl border border-forest/10 bg-mist/60 pe-8 ps-9 text-[0.74rem] text-forest outline-none placeholder:text-forest/25 focus:border-emerald-brand/35 focus:bg-white"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute end-2.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-md text-forest/30"
                    aria-label="مسح البحث"
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </label>
              <Button
                size="sm"
                className="h-9 shrink-0 px-3 text-[0.72rem]"
                onClick={() => handleNavigate(data.primaryAction.target)}
              >
                <Plus className="size-3.5" />
                {data.primaryAction.label}
              </Button>
            </div>
          ) : null}
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1440px] p-4 sm:p-6">
          <div className="flex flex-col gap-2 rounded-xl border border-amber-brand/20 bg-amber-50/60 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 size-3.5 shrink-0 text-amber-brand" />
              <p className="text-[0.7rem] leading-6 text-forest/60">
                <strong className="font-extrabold text-forest">وضع المعاينة:</strong> هذه
                الشاشة تعرض الهيكل والتنقل فقط. جميع البيانات توضيحية، ولا توجد عمليات
                فعلية أو اتصال بقاعدة بيانات.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1 pe-5 text-[0.66rem] font-bold text-forest/45 transition-colors hover:text-forest"
            >
              العودة للموقع
              <ArrowLeft className="size-3" />
            </Link>
          </div>

          <div className="mt-4">
            {activeNav === "overview" ? (
              <PreviewOverview
                data={data}
                query={query}
                onNavigate={handleNavigate}
                onReportDetails={(id) =>
                  showToast(`تفاصيل البلاغ ${id} ستُبنى مع ربط البيانات الحقيقية.`)
                }
              />
            ) : (
              <PreviewPlaceholder
                data={data}
                item={activeItem}
                onBack={() => setActiveNav("overview")}
              />
            )}
          </div>
        </main>
      </div>

      {toast ? (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-[90] flex justify-center sm:bottom-6"
        >
          <div className="flex max-w-md animate-rise items-start gap-2.5 rounded-2xl border border-white/10 bg-forest-950 px-4 py-3 text-white shadow-2xl">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-fresh text-forest">
              <Info className="size-3" />
            </span>
            <p className="text-[0.72rem] font-medium leading-6 text-white/75">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ms-2 mt-0.5 text-white/30 transition-colors hover:text-white"
              aria-label="إغلاق التنبيه"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PreviewPlaceholder({
  data,
  item,
  onBack,
}: {
  data: (typeof previewData)[PreviewRole];
  item: PreviewNavItem;
  onBack: () => void;
}) {
  return (
    <div className="animate-fade">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[0.7rem] font-bold text-emerald-brand">شاشة قادمة</span>
            <span className="h-px w-6 bg-forest/15" />
            <span className="text-[0.68rem] text-muted">{data.label}</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold text-forest">{item.label}</h1>
          <p className="mt-1 max-w-xl text-[0.8rem] leading-7 text-muted">
            ثبّتنا موقع هذه الشاشة في التنقل والهيكل المتجاوب. الوظائف الفعلية تُضاف مع
            قاعدة البيانات والصلاحيات، دون أزرار أو بيانات وهمية.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onBack}>
          <LayoutDashboard className="size-3.5" />
          العودة للنظرة العامة
        </Button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-2xl border border-forest/8 bg-white p-5">
          <div className="flex items-center justify-between border-b border-forest/8 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-forest text-fresh">
                <PreviewIcon name={item.icon} className="size-4" />
              </span>
              <div>
                <p className="text-[0.82rem] font-extrabold text-forest">{item.label}</p>
                <p className="text-[0.62rem] text-muted">هيكل أولي — بدون بيانات حقيقية</p>
              </div>
            </div>
            <Badge tone="amber" className="text-[0.6rem]">
              قيد التطوير
            </Badge>
          </div>

          <div className="mt-5 space-y-3">
            <div className="h-10 w-1/3 rounded-lg bg-forest/[0.04]" />
            <div className="h-3 w-2/3 rounded-full bg-forest/[0.04]" />
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="h-24 rounded-xl border border-dashed border-forest/10 bg-mist/50"
                />
              ))}
            </div>
            <div className="rounded-xl border border-dashed border-forest/10 bg-mist/40 p-4">
              <div className="space-y-3">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="size-7 rounded-lg bg-forest/[0.05]" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-2 w-2/3 rounded-full bg-forest/[0.05]" />
                      <div className="h-2 w-1/3 rounded-full bg-forest/[0.03]" />
                    </div>
                    <span className="h-5 w-16 rounded-full bg-forest/[0.04]" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-fresh-soft/60 px-3.5 py-3">
            <p className="flex items-start gap-2 text-[0.68rem] leading-6 text-forest/60">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-brand" />
              في النسخة النهائية، لن يصل إلى هذه الشاشة إلا الدور المصرح له بعد التحقق من
              الصلاحيات على الخادم.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-forest/8 bg-white p-4">
            <h2 className="text-[0.82rem] font-extrabold text-forest">ما هو جاهز الآن؟</h2>
            <ul className="mt-3 space-y-3">
              {[
                "موقع الشاشة داخل قائمة الدور",
                "هيكل متجاوب للجوال والكمبيوتر",
                "مسار تنقل واضح بين الشاشات",
                "حالات فراغ ورسائل شفافية",
              ].map((text) => (
                <li key={text} className="flex items-start gap-2 text-[0.7rem] leading-6 text-muted">
                  <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-fresh-soft text-forest">
                    <span className="size-1.5 rounded-full bg-emerald-brand" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-forest/8 bg-forest p-4 text-white">
            <p className="text-[0.7rem] font-bold text-fresh">الخطوة التالية</p>
            <p className="mt-2 text-[0.72rem] leading-7 text-white/50">
              ربط قاعدة البيانات، المصادقة، وحفظ البلاغات والصلاحيات على الخادم ضمن
              المراحل التالية.
            </p>
            <Link
              href="/register"
              className="mt-3 inline-flex items-center gap-1 text-[0.7rem] font-bold text-white hover:text-fresh"
            >
              استعرض واجهة الحساب
              <ArrowLeft className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
