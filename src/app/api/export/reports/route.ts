import { quantitySourceLabels, reportKindLabels, reportStatusMeta, wasteTypeLabels } from "@/lib/domain";
import { getCurrentUser } from "@/lib/server/auth";
import { listReports } from "@/lib/server/reports";

function cell(value: string | number | null): string {
  const text = value == null ? "" : String(value);
  // Quote every cell and neutralise spreadsheet formulas.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.status !== "active") return new Response("Unauthorized", { status: 401 });
  if (user.role !== "admin" && user.role !== "authority") return new Response("Forbidden", { status: 403 });

  const header = [
    "رقم البلاغ",
    "النوع",
    "العنوان",
    "نوع المخلفات",
    "الكمية (كجم)",
    "مصدر الكمية",
    "مصدر القياس",
    "المنطقة",
    "العنوان التفصيلي",
    "خط العرض",
    "خط الطول",
    "الحالة",
    "المُبلِّغ",
    "مركز التدوير",
    "تاريخ الإنشاء",
    "آخر تحديث",
  ];
  const rows = listReports(user, { limit: 100_000 }).map((r) => [
    r.code,
    reportKindLabels[r.kind],
    r.title,
    wasteTypeLabels[r.wasteType],
    r.quantityKg,
    quantitySourceLabels[r.quantitySource],
    r.measurementNote,
    r.area,
    r.address,
    r.lat,
    r.lng,
    reportStatusMeta[r.status].label,
    r.reporterName,
    r.centerName,
    r.createdAt,
    r.updatedAt,
  ]);
  // BOM so Excel opens the Arabic text as UTF-8.
  const csv = "﻿" + [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wastetrace-reports-${date}.csv"`,
    },
  });
}
