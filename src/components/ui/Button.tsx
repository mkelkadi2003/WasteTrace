import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "light" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] font-bold transition-all duration-300 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-white shadow-[0_10px_26px_-14px_rgba(18,59,42,0.9)] hover:-translate-y-0.5 hover:bg-forest-600 hover:shadow-[0_16px_34px_-16px_rgba(18,59,42,0.85)] active:translate-y-0",
  secondary:
    "border border-forest/15 bg-white text-forest shadow-[0_6px_18px_-14px_rgba(18,59,42,0.45)] hover:-translate-y-0.5 hover:border-emerald-brand/30 hover:bg-forest-50 active:translate-y-0",
  ghost: "text-forest hover:bg-forest/6",
  light:
    "bg-white text-forest shadow-[0_10px_26px_-16px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:bg-fresh-soft active:translate-y-0",
  danger:
    "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-60",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[0.8rem]",
  md: "h-11 px-5 text-sm",
  lg: "h-[3.25rem] px-6 text-[0.95rem]",
  icon: "size-10 rounded-xl",
};

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...props
}: SharedProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: SharedProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </Link>
  );
}

export { base as buttonBase, variants as buttonVariants, sizes as buttonSizes };
