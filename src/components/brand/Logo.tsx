import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "dark" | "light";
  showTagline?: boolean;
  className?: string;
  markClassName?: string;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-forest shadow-[0_8px_20px_-10px_rgba(18,59,42,0.8)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="size-10" fill="none">
        <path
          d="M9 12.5 15 28l5-10.4L25 28l6-15.5"
          stroke="#A3D977"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="12.5" r="2.3" fill="#F5F8F4" />
        <circle cx="31" cy="12.5" r="2.3" fill="#16865B" stroke="#F5F8F4" strokeWidth="1.2" />
        <path
          d="M15.5 31.5h9"
          stroke="#F5F8F4"
          strokeOpacity=".35"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Logo({
  variant = "dark",
  showTagline = false,
  className,
  markClassName,
}: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-3", className)}
      aria-label="WasteTrace — الصفحة الرئيسية"
    >
      <LogoMark className={markClassName} />
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-[1.35rem] font-extrabold leading-none tracking-[-0.035em]",
            variant === "light" ? "text-white" : "text-forest",
          )}
          dir="ltr"
        >
          Waste
          <span className={variant === "light" ? "text-fresh" : "text-forest-500"}>Trace</span>
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-1 text-[0.68rem] font-semibold tracking-wide",
              variant === "light" ? "text-white/55" : "text-muted",
            )}
          >
            رصد · تحليل · تدوير
          </span>
        ) : null}
      </span>
    </Link>
  );
}
