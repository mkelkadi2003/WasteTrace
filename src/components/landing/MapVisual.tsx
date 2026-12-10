import { Recycle, Trash2, Trees } from "lucide-react";
import { cn } from "@/lib/utils";

type MapPin = {
  top: string;
  left?: string;
  right?: string;
  tone: "waste" | "center" | "fresh";
  label: string;
};

const pins: MapPin[] = [
  { top: "22%", right: "28%", tone: "waste", label: "بلاغ بلاستيك" },
  { top: "54%", right: "53%", tone: "center", label: "مركز إعادة تدوير" },
  { top: "67%", right: "19%", tone: "fresh", label: "بلاغ تم جمعه" },
];

const pinStyles = {
  waste: "bg-forest text-white ring-white/80",
  center: "bg-fresh text-forest ring-white/80",
  fresh: "bg-emerald-brand text-white ring-white/80",
} as const;

const pinIcons = {
  waste: Trash2,
  center: Recycle,
  fresh: Trees,
} as const;

export function MapVisual({
  className,
  showLabels = false,
  compact = false,
}: {
  className?: string;
  showLabels?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[1.25rem] bg-[#e9f1e8]",
        compact ? "min-h-48" : "min-h-[300px]",
        className,
      )}
      role="img"
      aria-label="نموذج توضيحي لخريطة بلاغات المخلفات ومركز إعادة التدوير"
    >
      <svg
        viewBox="0 0 600 380"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="600" height="380" fill="#EAF2E8" />
        <path
          d="M-30 288C78 262 117 206 206 215c89 10 132 62 227 47 69-11 118-49 199-53v199H-30Z"
          fill="#DCEBDD"
        />
        <path
          d="M-20 88c98 8 155 49 237 39 92-11 147-64 231-56 60 6 96 30 172 26"
          stroke="#D6E6D6"
          strokeWidth="42"
          fill="none"
        />
        <g fill="#F9FBF8">
          <rect x="42" y="25" width="105" height="56" rx="13" />
          <rect x="175" y="18" width="74" height="78" rx="13" />
          <rect x="278" y="24" width="118" height="52" rx="13" />
          <rect x="430" y="18" width="62" height="90" rx="13" />
          <rect x="518" y="26" width="56" height="70" rx="13" />
          <rect x="43" y="133" width="78" height="76" rx="13" />
          <rect x="143" y="126" width="128" height="54" rx="13" />
          <rect x="300" y="112" width="74" height="80" rx="13" />
          <rect x="396" y="124" width="126" height="58" rx="13" />
          <rect x="58" y="246" width="106" height="62" rx="13" />
          <rect x="186" y="244" width="90" height="54" rx="13" />
          <rect x="299" y="234" width="92" height="77" rx="13" />
          <rect x="415" y="238" width="121" height="54" rx="13" />
          <rect x="50" y="331" width="150" height="35" rx="11" />
          <rect x="232" y="324" width="110" height="42" rx="11" />
          <rect x="366" y="315" width="138" height="51" rx="11" />
        </g>
        <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
          <path d="M-20 113C94 120 172 152 273 147s181-47 350-38" strokeWidth="23" />
          <path d="M29 7c25 82 20 167 6 247-7 44-14 82-4 132" strokeWidth="18" />
          <path d="M245 7c-9 75-3 140 11 202 13 59 13 111 0 175" strokeWidth="16" />
          <path d="M408 7c-5 66 14 128 28 183 12 50 11 112-4 196" strokeWidth="18" />
          <path d="M-20 226c92-13 136-25 212-14s145 51 228 41 125-29 200-27" strokeWidth="27" />
        </g>
        <g stroke="#B9D4BC" strokeWidth="1.4" strokeDasharray="4 8" fill="none" opacity=".75">
          <path d="M-20 113C94 120 172 152 273 147s181-47 350-38" />
          <path d="M-20 226c92-13 136-25 212-14s145 51 228 41 125-29 200-27" />
          <path d="M245 7c-9 75-3 140 11 202 13 59 13 111 0 175" />
        </g>
        <g fill="#8FBE93" opacity=".7">
          <circle cx="90" cy="228" r="3.5" />
          <circle cx="100" cy="234" r="3" />
          <circle cx="507" cy="204" r="3.5" />
          <circle cx="518" cy="197" r="2.8" />
          <circle cx="541" cy="209" r="2.5" />
          <circle cx="365" cy="102" r="3" />
          <circle cx="374" cy="94" r="2.4" />
        </g>
        <g fill="#123B2A" opacity=".23" fontFamily="Cairo Variable, sans-serif" fontSize="11" fontWeight="700">
          {showLabels ? (
            <>
              <text x="496" y="90">المنطقة الشمالية</text>
              <text x="203" y="211">المحور الأوسط</text>
              <text x="374" y="355">المنطقة الجنوبية</text>
            </>
          ) : null}
        </g>
      </svg>

      {pins.map((pin) => {
        const Icon = pinIcons[pin.tone];
        return (
          <span
            key={pin.label}
            className="absolute z-10 flex items-center gap-2"
            style={{ top: pin.top, left: pin.left, right: pin.right }}
          >
            <span className="relative flex size-9 items-center justify-center">
              {pin.tone === "center" ? (
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-fresh/50" />
              ) : null}
              <span
                className={cn(
                  "relative flex size-8 items-center justify-center rounded-full shadow-[0_6px_18px_-6px_rgba(18,59,42,0.7)] ring-4",
                  pinStyles[pin.tone],
                )}
                title={pin.label}
              >
                <Icon className="size-3.5" strokeWidth={2.6} />
              </span>
            </span>
            {showLabels ? (
              <span className="hidden rounded-lg bg-white/90 px-2 py-1 text-[0.6rem] font-bold text-forest shadow-sm backdrop-blur sm:block">
                {pin.label}
              </span>
            ) : null}
          </span>
        );
      })}

      <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 rounded-xl border border-white/70 bg-white/90 px-3 py-2 text-[0.6rem] font-semibold text-forest/65 shadow-sm backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-forest" /> بلاغ
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-fresh" /> مركز تدوير
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-brand" /> تم الجمع
        </span>
      </div>
    </div>
  );
}
