"use client";

import "leaflet/dist/leaflet.css";
import type { Circle, Map as LeafletMap, Marker } from "leaflet";
import { LocateFixed, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TILE_ATTRIBUTION, TILE_URL } from "@/components/dashboard/ReportsMap";
import { DEFAULT_CENTER } from "@/lib/domain";
import { cn } from "@/lib/utils";

type Point = { lat: number; lng: number };

const PIN_HTML =
  '<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#123b2a;border:3px solid #a3d977;box-shadow:0 6px 14px rgba(18,59,42,.4)"></div>';

/** Map input: click (or use the device location) to choose a point. Submits hidden `lat` / `lng` fields. */
export function LocationPicker({
  defaultValue,
  radiusKm,
  invalid,
  describedBy,
}: {
  defaultValue?: Point | null;
  radiusKm?: number;
  invalid?: boolean;
  describedBy?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const circleRef = useRef<Circle | null>(null);
  const radiusRef = useRef(radiusKm);
  const [point, setPoint] = useState<Point | null>(defaultValue ?? null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const initial = useRef(defaultValue ?? null);

  const placeRef = useRef<(p: Point, pan?: boolean) => void>(() => {});

  useEffect(() => {
    radiusRef.current = radiusKm;
  }, [radiusKm]);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;
      const start = initial.current ?? DEFAULT_CENTER;
      const map = L.map(ref.current, { scrollWheelZoom: true }).setView([start.lat, start.lng], initial.current ? 14 : 11);
      L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
      mapRef.current = map;

      placeRef.current = (p, pan = false) => {
        const latlng = L.latLng(p.lat, p.lng);
        if (!markerRef.current) {
          markerRef.current = L.marker(latlng, {
            draggable: true,
            icon: L.divIcon({ className: "", html: PIN_HTML, iconSize: [26, 26], iconAnchor: [13, 26] }),
          }).addTo(map);
          markerRef.current.on("dragend", () => {
            const ll = markerRef.current!.getLatLng();
            placeRef.current({ lat: ll.lat, lng: ll.lng });
          });
        } else {
          markerRef.current.setLatLng(latlng);
        }
        if (radiusRef.current) {
          if (!circleRef.current) {
            circleRef.current = L.circle(latlng, {
              radius: radiusRef.current * 1000,
              color: "#16865b",
              weight: 1,
              dashArray: "4 4",
              fillColor: "#a3d977",
              fillOpacity: 0.1,
              interactive: false,
            }).addTo(map);
          } else {
            circleRef.current.setLatLng(latlng);
          }
        }
        if (pan) map.setView(latlng, Math.max(map.getZoom(), 14));
        setPoint({ lat: Number(p.lat.toFixed(6)), lng: Number(p.lng.toFixed(6)) });
      };

      if (initial.current) placeRef.current(initial.current);
      map.on("click", (event) => placeRef.current({ lat: event.latlng.lat, lng: event.latlng.lng }));
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (circleRef.current && radiusKm) circleRef.current.setRadius(radiusKm * 1000);
  }, [radiusKm]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("المتصفح لا يدعم تحديد الموقع.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        placeRef.current({ lat: pos.coords.latitude, lng: pos.coords.longitude }, true);
      },
      () => {
        setLocating(false);
        setGeoError("تعذّر الوصول إلى موقعك. اسمح بالوصول للموقع أو حدّده يدويًا على الخريطة.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div>
      <div
        ref={ref}
        dir="ltr"
        aria-label="خريطة لاختيار الموقع"
        aria-describedby={describedBy}
        className={cn(
          "relative z-0 h-[280px] w-full overflow-hidden rounded-xl border bg-forest-50",
          invalid ? "border-red-300" : "border-forest/10",
        )}
      />
      <input type="hidden" name="lat" value={point?.lat ?? ""} />
      <input type="hidden" name="lng" value={point?.lng ?? ""} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[0.7rem] text-muted">
          <MapPin className="size-3.5 text-emerald-brand" />
          {point ? (
            <span dir="ltr" className="font-mono">
              {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
            </span>
          ) : (
            "اضغط على الخريطة لتحديد الموقع، ويمكنك سحب العلامة لتعديله."
          )}
        </p>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-forest-50 px-3 py-1.5 text-[0.7rem] font-bold text-forest transition-colors hover:bg-forest hover:text-white disabled:opacity-60"
        >
          <LocateFixed className="size-3.5" />
          {locating ? "جارٍ تحديد الموقع..." : "استخدم موقعي الحالي"}
        </button>
      </div>
      {geoError ? <p className="mt-1 text-[0.68rem] font-semibold text-amber-700">{geoError}</p> : null}
    </div>
  );
}
