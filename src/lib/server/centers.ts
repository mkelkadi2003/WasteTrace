import { isWasteType, type WasteType } from "@/lib/domain";
import { getDb } from "@/lib/server/db";

export type Center = {
  id: number;
  userId: number;
  name: string;
  materials: WasteType[];
  radiusKm: number;
  lat: number;
  lng: number;
  address: string;
  verified: boolean;
  createdAt: string;
  ownerEmail?: string;
  ownerStatus?: string;
  receivedKg?: number;
  activeCount?: number;
};

type Row = {
  id: number;
  user_id: number;
  name: string;
  materials: string;
  radius_km: number;
  lat: number;
  lng: number;
  address: string;
  verified: number;
  created_at: string;
  owner_email?: string;
  owner_status?: string;
  received_kg?: number | null;
  active_count?: number | null;
};

export function parseMaterials(value: string): WasteType[] {
  return value.split(",").filter(isWasteType);
}

function toCenter(r: Row): Center {
  return {
    id: r.id,
    userId: r.user_id,
    name: r.name,
    materials: parseMaterials(r.materials),
    radiusKm: r.radius_km,
    lat: r.lat,
    lng: r.lng,
    address: r.address,
    verified: r.verified === 1,
    createdAt: r.created_at,
    ownerEmail: r.owner_email,
    ownerStatus: r.owner_status,
    receivedKg: r.received_kg ?? 0,
    activeCount: r.active_count ?? 0,
  };
}

export function getCenterByUserId(userId: number): Center | null {
  const row = getDb().prepare("SELECT * FROM centers WHERE user_id = ?").get(userId) as Row | undefined;
  return row ? toCenter(row) : null;
}

export function getCenterById(id: number): Center | null {
  const row = getDb().prepare("SELECT * FROM centers WHERE id = ?").get(id) as Row | undefined;
  return row ? toCenter(row) : null;
}

export function listCenters(options: { onlyVisible?: boolean } = {}): Center[] {
  const rows = getDb()
    .prepare(
      `SELECT c.*, u.email AS owner_email, u.status AS owner_status,
         (SELECT COALESCE(SUM(quantity_kg), 0) FROM receipts r WHERE r.center_id = c.id) AS received_kg,
         (SELECT COUNT(*) FROM reports p WHERE p.center_id = c.id AND p.status IN ('matched','collecting','collected')) AS active_count
       FROM centers c JOIN users u ON u.id = c.user_id
       ${options.onlyVisible ? "WHERE c.verified = 1 AND u.status = 'active'" : ""}
       ORDER BY c.verified DESC, c.name`,
    )
    .all() as Row[];
  return rows.map(toCenter);
}

export function createCenterForUser(userId: number, name: string, lat: number, lng: number) {
  getDb()
    .prepare("INSERT INTO centers (user_id, name, lat, lng) VALUES (?, ?, ?, ?)")
    .run(userId, name, lat, lng);
}

export function updateCenter(
  userId: number,
  input: { name: string; materials: WasteType[]; radiusKm: number; lat: number; lng: number; address: string },
) {
  getDb()
    .prepare(
      "UPDATE centers SET name = ?, materials = ?, radius_km = ?, lat = ?, lng = ?, address = ? WHERE user_id = ?",
    )
    .run(input.name, input.materials.join(","), input.radiusKm, input.lat, input.lng, input.address, userId);
}

export function setCenterVerified(centerId: number, verified: boolean) {
  getDb().prepare("UPDATE centers SET verified = ? WHERE id = ?").run(verified ? 1 : 0, centerId);
}
