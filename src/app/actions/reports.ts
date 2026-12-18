"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  REPORT_ACTIONS,
  isWasteType,
  reportActionMeta,
  type QuantitySource,
  type ReportAction,
} from "@/lib/domain";
import { AuthError, assertRole } from "@/lib/server/auth";
import { WorkflowError, addComment, applyReportAction, createReport } from "@/lib/server/reports";
import { UploadError, saveImage } from "@/lib/server/uploads";
import { parseNumber, str, type FormState } from "@/lib/validation";

function failure(error: unknown): FormState {
  if (error instanceof AuthError || error instanceof WorkflowError || error instanceof UploadError) {
    return { message: error.message };
  }
  console.error(error);
  return { message: "حدث خطأ غير متوقع. حاول مرة أخرى." };
}

export async function createReportAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let code: string;
  try {
    const user = await assertRole("citizen", "authority");

    const title = str(formData, "title", 120);
    const description = str(formData, "description", 1500);
    const wasteType = str(formData, "wasteType", 30);
    const quantityRaw = str(formData, "quantityKg", 20);
    const quantityKg = parseNumber(quantityRaw);
    const quantitySource = (str(formData, "quantitySource", 20) === "measured" ? "measured" : "estimate") as QuantitySource;
    const measurementNote = str(formData, "measurementNote", 200);
    const lat = parseNumber(str(formData, "lat", 30));
    const lng = parseNumber(str(formData, "lng", 30));
    const area = str(formData, "area", 80);
    const address = str(formData, "address", 200);
    const values = { title, description, wasteType, quantityKg: quantityRaw, quantitySource, measurementNote, area, address, lat: str(formData, "lat"), lng: str(formData, "lng") };

    const errors: Record<string, string> = {};
    if (title.length < 4) errors.title = "اكتب عنوانًا واضحًا (4 أحرف على الأقل).";
    if (!isWasteType(wasteType)) errors.wasteType = "اختر نوع المخلفات.";
    if (quantityRaw && (quantityKg == null || quantityKg <= 0 || quantityKg > 1_000_000)) {
      errors.quantityKg = "أدخل كمية صحيحة بالكيلوجرام.";
    }
    if (user.role === "authority" && quantitySource === "measured") {
      if (quantityKg == null) errors.quantityKg = "الكمية الموثقة مطلوبة.";
      if (measurementNote.length < 3) errors.measurementNote = "حدّد مصدر القياس (مثل: ميزان سيارة الجمع).";
    }
    if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      errors.location = "حدّد موقع المخلفات على الخريطة.";
    }
    if (!area) errors.area = "اختر المنطقة أو الحي.";
    if (Object.keys(errors).length) return { errors, values };

    let image: string | null = null;
    const file = formData.get("image");
    if (file instanceof File && file.size > 0) image = await saveImage(file);

    // Suggestion from the experimental classifier in the browser. It is informational only.
    const aiRaw = str(formData, "aiType", 30);
    const aiType = aiRaw === "none" || isWasteType(aiRaw) ? aiRaw : null;
    const aiConfidence = parseNumber(str(formData, "aiConfidence", 10));

    code = createReport(user, {
      title,
      description,
      wasteType: wasteType as never,
      quantityKg,
      quantitySource,
      measurementNote,
      lat: lat!,
      lng: lng!,
      area,
      address,
      image,
      aiType,
      aiConfidence: aiType && aiConfidence != null && aiConfidence >= 0 && aiConfidence <= 1 ? aiConfidence : null,
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/reports/${code}?created=1`);
}

export async function reportAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const user = await assertRole();
    const code = str(formData, "code", 30);
    const action = str(formData, "action", 30) as ReportAction;
    if (!(REPORT_ACTIONS as readonly string[]).includes(action)) return { message: "إجراء غير معروف." };

    const quantityRaw = str(formData, "quantityKg", 20);
    const quantityKg = parseNumber(quantityRaw);
    if (quantityRaw && (quantityKg == null || quantityKg <= 0 || quantityKg > 1_000_000)) {
      return { errors: { quantityKg: "أدخل كمية صحيحة بالكيلوجرام." } };
    }
    applyReportAction(user, code, action, {
      note: str(formData, "note", 500),
      quantityKg,
      measurementNote: str(formData, "measurementNote", 200),
    });
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: `تم: ${reportActionMeta[action].label}.` };
  } catch (error) {
    return failure(error);
  }
}

export async function commentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const user = await assertRole();
    const note = str(formData, "note", 500);
    if (note.length < 2) return { errors: { note: "اكتب الملاحظة أولًا." } };
    addComment(user, str(formData, "code", 30), note);
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: "تمت إضافة الملاحظة." };
  } catch (error) {
    return failure(error);
  }
}
