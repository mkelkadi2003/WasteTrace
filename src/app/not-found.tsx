import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      dir="rtl"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-mist px-5 text-center"
    >
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-50 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-fresh/20 blur-3xl" />

      <div className="relative">
        <p className="font-display text-[7rem] font-extrabold leading-none text-forest/10">404</p>
        <h1 className="-mt-6 text-3xl font-extrabold text-forest">الصفحة غير موجودة</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          ربما تغيّر الرابط أو أن هذه الصفحة ستُضاف في مرحلة لاحقة من تطوير المنصة.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-[14px] bg-forest px-6 text-sm font-bold text-white transition-colors hover:bg-emerald-brand"
        >
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  );
}
