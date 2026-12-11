"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { DEFAULT_CENTER, type ReportStatus } from "@/lib/domain";
import { cn } from "@/lib/utils";

export type MapReport = {
  code: string;
  title: string;
  lat: number;
  lng: number;
  status: ReportStatus;
  statusLabel: string;
  area: string;
};

export type MapCenter = { id: number; name: string; lat: number; lng: number; radiusKm: number };

export const statusColors: Record<ReportStatus, string> = {
  pending: "#c58a2c",
  approved: "#16865b",
  rejected: "#dc2626",
  matched: "#123b2a",
  collecting: "#e0a64a",
  collected: "#7cc04f",
  closed: "#9bc7ae",
};

export const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export function ReportsMap({
  reports,
  centers = [],
  className,
  showRadius = true,
}: {
  reports: MapReport[];
  centers?: MapCenter[];
  className?: string;
  showRadius?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  // Rebuild the map only when the data actually changes.
  const dataKey = useMemo(() => JSON.stringify({ reports, centers, showRadius }), [reports, centers, showRadius]);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let cancelled = false;
    const { reports: rs, centers: cs, showRadius: radius } = JSON.parse(dataKey) as {
      reports: MapReport[];
      centers: MapCenter[];
      showRadius: boolean;
    };

    import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false });
      L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
      const bounds = L.latLngBounds([]);

      for (const c of cs) {
        if (radius) {
          L.circle([c.lat, c.lng], {
            radius: c.radiusKm * 1000,
            color: "#16865b",
            weight: 1,
            dashArray: "4 4",
            fillColor: "#a3d977",
            fillOpacity: 0.08,
            interactive: false,
          }).addTo(map);
        }
        const popup = document.createElement("div");
        popup.dir = "rtl";
        const name = document.createElement("strong");
        name.textContent = c.name;
        const meta = document.createElement("div");
        meta.textContent = `مركز تدوير · نطاق ${c.radiusKm} كم`;
        meta.style.color = "#5d7268";
        popup.append(name, meta);
        L.marker([c.lat, c.lng], {
          icon: L.divIcon({
            className: "",
            html: '<div style="width:22px;height:22px;border-radius:7px;background:#a3d977;border:3px solid #123b2a;box-shadow:0 4px 10px rgba(18,59,42,.35)"></div>',
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          }),
        })
          .bindPopup(popup)
          .addTo(map);
        bounds.extend([c.lat, c.lng]);
      }

      for (const r of rs) {
        // Build popup with DOM nodes so user-entered text is never parsed as HTML.
        const popup = document.createElement("div");
        popup.dir = "rtl";
        popup.style.minWidth = "160px";
        const code = document.createElement("div");
        code.textContent = r.code;
        code.style.cssText = "font-family:monospace;font-size:11px;color:#5d7268";
        const title = document.createElement("strong");
        title.textContent = r.title;
        const meta = document.createElement("div");
        meta.textContent = `${r.statusLabel}${r.area ? ` · ${r.area}` : ""}`;
        meta.style.color = "#5d7268";
        const link = document.createElement("a");
        link.href = `/dashboard/reports/${r.code}`;
        link.textContent = "عرض التفاصيل ←";
        link.style.cssText = "display:inline-block;margin-top:6px;font-weight:700;color:#16865b";
        link.addEventListener("click", (event) => {
          event.preventDefault();
          router.push(`/dashboard/reports/${r.code}`);
        });
        popup.append(code, title, meta, link);

        L.circleMarker([r.lat, r.lng], {
          radius: 8,
          color: "#ffffff",
          weight: 2,
          fillColor: statusColors[r.status],
          fillOpacity: 1,
        })
          .bindPopup(popup)
          .addTo(map);
        bounds.extend([r.lat, r.lng]);
      }

      if (bounds.isValid()) map.fitBounds(bounds.pad(0.15), { maxZoom: 14 });
      else map.setView([DEFAULT_CENTER.lat, DEFAULT_CENTER.lng], 11);
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [dataKey, router]);

  return (
    <div
      ref={ref}
      dir="ltr"
      role="region"
      aria-label="خريطة البلاغات"
      className={cn("relative z-0 h-[320px] w-full overflow-hidden rounded-xl bg-forest-50", className)}
    />
  );
}

export function MapLegend({ statuses }: { statuses: { status: ReportStatus; label: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.64rem] font-semibold text-muted">
      {statuses.map((s) => (
        <span key={s.status} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ backgroundColor: statusColors[s.status] }} />
          {s.label}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-[3px] border-2 border-forest bg-fresh" />
        مركز تدوير
      </span>
    </div>
  );
}
