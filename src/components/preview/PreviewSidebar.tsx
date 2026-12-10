import { ArrowUpRight, ChevronDown, Home, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { PreviewIcon } from "@/components/preview/PreviewIcon";
import type { PreviewRole, PreviewRoleData } from "@/lib/preview-data";
import { previewData } from "@/lib/preview-data";
import { cn } from "@/lib/utils";

type PreviewSidebarProps = {
  role: PreviewRole;
  data: PreviewRoleData;
  activeNav: string;
  onRoleChange: (role: PreviewRole) => void;
  onNavigate: (id: string) => void;
  onClose?: () => void;
  mobile?: boolean;
};

export function PreviewSidebar({
  role,
  data,
  activeNav,
  onRoleChange,
  onNavigate,
  onClose,
  mobile = false,
}: PreviewSidebarProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-forest-950 text-white">
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-white/8 px-5">
        <Logo variant="light" showTagline />
        {mobile ? (
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="إغلاق القائمة"
          >
            <X className="size-4" />
          </button>
        ) : (
          <span className="rounded-full border border-fresh/20 bg-fresh/10 px-2 py-0.5 text-[0.6rem] font-bold text-fresh">
            معاينة
          </span>
        )}
      </div>

      <div className="shrink-0 px-4 pt-5">
        <label
          htmlFor={`preview-role-${mobile ? "mobile" : "desktop"}`}
          className="mb-2 flex items-center justify-between text-[0.7rem] font-bold text-white/35"
        >
          <span>الدور في المعاينة</span>
          <span className="font-mono text-[0.58rem] text-white/20" dir="ltr">
            ROLE
          </span>
        </label>
        <div className="relative">
          <select
            id={`preview-role-${mobile ? "mobile" : "desktop"}`}
            value={role}
            onChange={(event) => onRoleChange(event.target.value as PreviewRole)}
            className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-white/[0.06] pe-9 ps-3 text-[0.82rem] font-bold text-white outline-none transition-colors hover:border-white/20 focus:border-fresh/50"
          >
            {Object.values(previewData).map((item) => (
              <option key={item.key} value={item.key} className="bg-forest-950 text-white">
                {item.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-3.5 -translate-y-1/2 text-white/35" />
        </div>
        <div className="mt-2 flex items-center justify-between text-[0.6rem] text-white/25">
          <span>تبديل الأدوار متاح للعرض فقط</span>
          <span>{data.nav.length} شاشات</span>
        </div>
      </div>

      <nav aria-label="التنقل الجانبي" className="flex-1 overflow-y-auto px-3 py-5 no-scrollbar">
        <p className="px-3 pb-2 text-[0.62rem] font-bold tracking-wider text-white/25">
          مساحة العمل
        </p>
        <ul className="space-y-1">
          {data.nav.map((item) => {
            const selected = activeNav === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={selected ? "page" : undefined}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-[0.82rem] font-semibold transition-all duration-200",
                    selected
                      ? "bg-fresh text-forest shadow-[0_10px_24px_-18px_rgba(163,217,119,0.7)]"
                      : "text-white/50 hover:bg-white/[0.06] hover:text-white",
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
                  {selected ? <span className="size-1.5 rounded-full bg-forest/50" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-white/8 p-3">
        <div className="rounded-xl border border-white/8 bg-white/[0.04] p-3">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-lg bg-fresh/10 text-fresh">
              <Sparkles className="size-3" />
            </span>
            <p className="text-[0.7rem] font-bold text-white/70">وضع المعاينة</p>
          </div>
          <p className="mt-2 text-[0.62rem] leading-6 text-white/30">
            بيانات توضيحية لاختبار الهيكل والتنقل. لا توجد عمليات فعلية أو اتصال بقاعدة
            بيانات في هذه المرحلة.
          </p>
        </div>
        <Link
          href="/"
          className="mt-2 flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.7rem] font-semibold text-white/35 transition-colors hover:bg-white/5 hover:text-white/70"
        >
          <span className="flex items-center gap-2">
            <Home className="size-3.5" />
            العودة إلى الموقع
          </span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
