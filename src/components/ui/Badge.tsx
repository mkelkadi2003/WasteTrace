import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "fresh" | "forest" | "amber" | "neutral" | "outline" | "danger";

const tones: Record<BadgeTone, string> = {
  fresh: "bg-fresh-soft text-forest-700 ring-1 ring-forest-600/10",
  forest: "bg-forest text-white",
  amber: "bg-amber-50 text-amber-800 ring-1 ring-amber-600/15",
  neutral: "bg-white/70 text-muted ring-1 ring-forest/10",
  outline: "bg-transparent text-forest ring-1 ring-forest/15",
  danger: "bg-red-50 text-red-700 ring-1 ring-red-600/10",
};

export function Badge({
  children,
  tone = "fresh",
  className,
  dot = false,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[0.7rem] font-bold leading-5",
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current opacity-75" /> : null}
      {children}
    </span>
  );
}
