import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "start" | "center" | "between";
  tone?: "dark" | "light";
  className?: string;
  titleClassName?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  tone = "dark",
  className,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        align === "between" && "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "flex flex-col items-center")}>
        <span className={cn("eyebrow", tone === "light" && "text-fresh")}>{eyebrow}</span>
        <h2
          className={cn(
            "mt-3 text-[1.85rem] leading-[1.35] sm:text-4xl lg:text-[2.7rem] lg:leading-[1.3]",
            tone === "light" ? "text-white" : "text-forest",
            titleClassName,
          )}
        >
          {title}
        </h2>
      </div>
      {description ? (
        <p
          className={cn(
            "max-w-xl text-[0.95rem] leading-8 md:pt-4",
            tone === "light" ? "text-white/65" : "text-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
