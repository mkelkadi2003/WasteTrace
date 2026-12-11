import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/server/db";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const signatures: { ext: string; mime: string; test: (b: Buffer) => boolean }[] = [
  { ext: "jpg", mime: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    ext: "png",
    mime: "image/png",
    test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    ext: "webp",
    mime: "image/webp",
    test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP",
  },
];

export class UploadError extends Error {}

/** Validates an uploaded image by its bytes (not its claimed type) and stores it. Returns the stored file name. */
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError("حجم الصورة يتجاوز 4 ميجابايت.");
  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = signatures.find((s) => s.test(buffer));
  if (!kind) throw new UploadError("الصيغة غير مدعومة. استخدم صورة JPG أو PNG أو WEBP.");
  const name = `${randomUUID()}.${kind.ext}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), buffer);
  return name;
}

const NAME_PATTERN = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

export async function readImage(name: string): Promise<{ data: Buffer; mime: string } | null> {
  if (!NAME_PATTERN.test(name)) return null;
  try {
    const data = await readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name));
    const mime = signatures.find((s) => name.endsWith(`.${s.ext}`))?.mime ?? "application/octet-stream";
    return { data, mime };
  } catch {
    return null;
  }
}
