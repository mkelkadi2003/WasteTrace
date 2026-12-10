import { ArrowUpLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

const platformLinks = [
  { label: "كيف تعمل المنصة", href: "/#how-it-works" },
  { label: "أنواع المستخدمين", href: "/#stakeholders" },
  { label: "الأثر والتحليلات", href: "/#impact" },
  { label: "الأسئلة الشائعة", href: "/#faq" },
];

const accessLinks = [
  { label: "تسجيل الدخول", href: "/login" },
  { label: "إنشاء حساب", href: "/register" },
  { label: "معاينة لوحة التحكم", href: "/preview" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-forest-950 pb-8 pt-16 text-white">
      <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-20" />
      <div className="pointer-events-none absolute -left-20 top-0 size-80 rounded-full bg-emerald-brand/10 blur-3xl" />

      <div className="container-shell relative">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-[1.3fr_.7fr_.7fr]">
          <div className="max-w-sm">
            <Logo variant="light" showTagline />
            <p className="mt-5 text-sm leading-7 text-white/55">
              منصة تربط بلاغات المخلفات بالجهات المختصة ومراكز إعادة التدوير، وتحوّل كل
              بلاغ إلى بيانات قابلة للمتابعة والقياس.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[0.7rem] font-semibold text-white/60">
              <Sparkles className="size-3.5 text-fresh" />
              المرحلة الأولى — الأساس البصري والتنقل
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">المنصة</h3>
            <ul className="mt-5 space-y-3.5">
              {platformLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.83rem] text-white/50 transition-colors hover:text-fresh"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">الوصول</h3>
            <ul className="mt-5 space-y-3.5">
              {accessLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-[0.83rem] text-white/50 transition-colors hover:text-fresh"
                  >
                    {link.label}
                    <ArrowUpLeft className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-7 text-[0.7rem] leading-6 text-white/35 md:flex-row md:items-center md:justify-between">
          <p>© 2026 WasteTrace. مشروع ابتكار تقني.</p>
          <p className="max-w-xl md:text-left">
            جميع الأرقام والبيانات المعروضة في هذه الصفحة توضيحية وتجريبية، ولا تمثل
            إحصاءات رسمية.
          </p>
        </div>
      </div>
    </footer>
  );
}
