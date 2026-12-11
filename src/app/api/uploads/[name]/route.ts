import { getCurrentUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { getReport } from "@/lib/server/reports";
import { readImage } from "@/lib/server/uploads";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  // Only serve an image to someone who can see the report it belongs to.
  const owner = getDb().prepare("SELECT code FROM reports WHERE image = ?").get(name) as { code: string } | undefined;
  if (!owner || !getReport(user, owner.code)) return new Response("Not found", { status: 404 });

  const image = await readImage(name);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
