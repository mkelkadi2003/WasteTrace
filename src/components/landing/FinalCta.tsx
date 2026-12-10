import { ArrowLeft, LayoutDashboard, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section className="bg-white pb-20 lg:pb-28">
      <div className="container-shell">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-forest px-6 py-12 text-white shadow-soft sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-25" />
          <div className="pointer-events-none absolute -left-28 -top-32 size-[420px] rounded-full bg-emerald-brand/25 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 right-1/3 size-80 rounded-full bg-fresh/10 blur-3xl" />
          <div className="pointer-events-none absolute left-10 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="relative flex size-48 items-center justify-center rounded-full border border-white/10">
              <div className="absolute inset-6 rounded-full border border-dashed border-white/10" />
              <div className="absolute inset-14 rounded-full border border-white/10" />
              <LogoMark className="size-16 rounded-2xl bg-white/10 shadow-none" />
              <span className="absolute -right-1 top-8 flex size-3 rounded-full bg-fresh" />
              <span className="absolute bottom-9 left-4 size-2 rounded-full bg-fresh/50" />
            </div>
          </div>

          <div className="relative max-w-2xl lg:pr-64">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[0.65rem] font-bold text-fresh">
              <Sparkles className="size-3.5" />
              ابدأ رحلة البيانات
            </span>
            <h2 className="mt-5 text-[2rem] font-extrabold leading-[1.35] sm:text-[2.6rem] lg:text-[2.9rem]">
              المخلفات ليست نهاية الخط.
              <br />
              <span className="text-fresh">اجعلها بداية بيانات.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[0.85rem] leading-7 text-white/55">
              انضم إلى WasteTrace، وساهم في بناء أول خريطة موحّدة تربط البلاغ بالجهة
              المسؤولة، ثم بفرصة إعادة التدوير.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/register" variant="light" size="lg" className="group">
                أنشئ حسابك
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              </ButtonLink>
              <ButtonLink
                href="/preview"
                size="lg"
                className="border border-white/15 bg-white/5 text-white shadow-none hover:bg-white/10"
              >
                <LayoutDashboard className="size-4 text-fresh" />
                استعرض لوحة التحكم
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
