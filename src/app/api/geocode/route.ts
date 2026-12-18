import { getCurrentUser } from "@/lib/server/auth";
import { reverseGeocode } from "@/lib/server/geocode";

// Signed-in users only, so the endpoint cannot be used as an open proxy to the geocoding service.
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });

  const params = new URL(request.url).searchParams;
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return Response.json({ error: "invalid coordinates" }, { status: 400 });
  }

  const place = await reverseGeocode(lat, lng);
  if (!place) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(place, { headers: { "Cache-Control": "private, max-age=86400" } });
}
