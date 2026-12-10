import { FlaskConical, Info, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export function DemoNotice() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-brand/20 bg-amber-50/70 px-3.5 py-3">
      <Info className="mt-0.5 size-4 shrink-0 text-amber-brand" />
      <div className="min-w-0">
        <p className="text-[0.76rem] font-extrabold leading-5 text-forest">
          واجهة أولية — المصادقة غير مفعّلة بعد
        </p>
        <p className="mt-1 text-[0.7rem] leading-6 text-forest/60">
          يمكنك تجربة التحقق من الحقول. ربط الحساب وحماية الجلسات يُنفّذ في المرحلة الثانية.{" "}
          <Link
            href="/preview"
            className="inline-flex items-center gap-1 whitespace-nowrap font-bold text-forest underline underline-offset-4"
          >
            <LayoutDashboard className="size-3" />
            استعرض الواجهة
          </Link>
        </p>
      </div>
    </div>
  );
}

export function FormNotice({
  tone,
  title,
  children,
}: {
  tone: "success" | "info";
  title: string;
  children: React.ReactNode;
}) {
  const success = tone === "success";

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${
        success
          ? "border-emerald-brand/20 bg-fresh-soft text-forest"
          : "border-forest/10 bg-forest-50 text-forest"
      }`}
    >
      {success ? (
        <FlaskConical className="mt-0.5 size-4 shrink-0 text-emerald-brand" />
      ) : (
        <Info className="mt-0.5 size-4 shrink-0 text-emerald-brand" />
      )}
      <div>
        <p className="text-[0.72rem] font-extrabold leading-5">{title}</p>
        <div className="mt-1 text-[0.7rem] leading-6 text-forest/60">{children}</div>
      </div>
    </div>
  );
}
