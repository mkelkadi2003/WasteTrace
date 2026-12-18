import { CAIRO_AREAS } from "@/lib/domain";

export type Place = { area: string; address: string; label: string };

type NominatimResult = {
  name?: string;
  display_name?: string;
  address?: Record<string, string>;
};

const ENDPOINT = "https://nominatim.openstreetmap.org/reverse";
// Nominatim's usage policy asks for an identifying User-Agent and at most one request per second.
const USER_AGENT = "WasteTrace/0.1 (waste reporting platform; reverse geocoding)";
const MIN_INTERVAL_MS = 1100;
const CACHE_LIMIT = 2000;

const cache = new Map<string, Place>();
let queue: Promise<unknown> = Promise.resolve();
let lastCall = 0;

/** Runs `fn` after the previous call, at least MIN_INTERVAL_MS after it started. */
function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastCall + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastCall = Date.now();
    return fn();
  });
  queue = run.catch(() => undefined);
  return run;
}

/** Strips the police-district prefixes OSM uses in Cairo ("قسم", "أول", "ثان"). */
function cleanDistrict(value: string): string {
  return value.replace(/^(قسم|مركز)\s+/, "").replace(/^(أول|اول|ثان|ثاني|ثالث)\s+/, "").trim();
}

function toPlace(result: NominatimResult): Place {
  const a = result.address ?? {};
  const display = result.display_name ?? "";

  // Prefer the platform's own list of areas so reports group cleanly in analytics.
  const known = CAIRO_AREAS.find((area) => display.includes(area));
  const district = a.suburb || a.neighbourhood || a.quarter || a.city_district || a.city || a.town || a.village || "";
  const area = known ?? cleanDistrict(district);

  const street = [a.road, a.house_number].filter(Boolean).join(" ");
  const landmark = result.name || a.amenity || a.building || a.shop || "";
  // For a road, OSM's name is the road itself: avoid "طريق النصر، طريق النصر".
  const parts = landmark && landmark !== a.road ? [landmark, street] : [street];
  const address = parts.filter(Boolean).join("، ") || a.neighbourhood || a.suburb || "";

  const label = display.split(",").slice(0, 3).map((s) => s.trim()).join("، ");
  return { area: area.slice(0, 80), address: address.slice(0, 200), label: label.slice(0, 200) };
}

/** The area and street address at a point, or null when the lookup fails. Results are cached. */
export async function reverseGeocode(lat: number, lng: number): Promise<Place | null> {
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`; // ~11 m: nearby clicks reuse one lookup
  const hit = cache.get(key);
  if (hit) return hit;

  try {
    const place = await throttled(async () => {
      const url = `${ENDPOINT}?format=jsonv2&zoom=18&accept-language=ar&lat=${lat}&lon=${lng}`;
      const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(6000) });
      if (!res.ok) return null;
      const json = (await res.json()) as NominatimResult & { error?: string };
      return json.error ? null : toPlace(json);
    });
    if (place) {
      if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!);
      cache.set(key, place);
    }
    return place;
  } catch {
    return null;
  }
}
