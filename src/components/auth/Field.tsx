import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  icon: LucideIcon;
  error?: string;
  optional?: boolean;
  endAdornment?: ReactNode;
  wrapperClassName?: string;
};

export function Field({
  label,
  icon: Icon,
  error,
  optional,
  endAdornment,
  wrapperClassName,
  id,
  ...props
}: FieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <div className={wrapperClassName}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={fieldId} className="text-[0.8rem] font-bold text-forest">
          {label}
          {optional ? <span className="mr-1 font-medium text-muted">(اختياري)</span> : null}
        </label>
      </div>
      <div className="relative">
        <Icon
          className={cn(
            "pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2",
            error ? "text-red-400" : "text-forest/30",
          )}
          aria-hidden="true"
        />
        <input
          id={fieldId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "h-12 w-full rounded-xl border bg-mist/60 pe-4 ps-10 text-[0.9rem] font-medium text-forest outline-none transition-all placeholder:text-forest/25 focus:border-emerald-brand/45 focus:bg-white focus:ring-4 focus:ring-emerald-brand/8",
            endAdornment && "pe-11",
            error ? "border-red-300 bg-red-50/30" : "border-forest/10",
          )}
          {...props}
        />
        {endAdornment ? (
          <div className="absolute end-2 top-1/2 -translate-y-1/2">{endAdornment}</div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-[0.7rem] font-semibold text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
