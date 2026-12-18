"use server";

import { revalidatePath } from "next/cache";
import { USER_STATUSES, WASTE_TYPES, type UserStatus, type WasteType } from "@/lib/domain";
import { AuthError, assertRole, renewSession } from "@/lib/server/auth";
import { getCenterById, getCenterByUserId, setCenterVerified, updateCenter } from "@/lib/server/centers";
import { markAllRead, markRead, notify } from "@/lib/server/notifications";
import { checkPassword, getUserById, setPassword, setUserStatus, updateProfile } from "@/lib/server/users";
import { parseNumber, passwordProblem, phonePattern, str, type FormState } from "@/lib/validation";

function failure(error: unknown): FormState {
  if (error instanceof AuthError) return { message: error.message };
  console.error(error);
  return { message: "حدث خطأ غير متوقع. حاول مرة أخرى." };
}

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const user = await assertRole();
    const name = str(formData, "name", 120);
    const phone = str(formData, "phone", 30);
    const errors: Record<string, string> = {};
    if (name.length < 3) errors.name = "الاسم قصير جدًا.";
    if (phone && !phonePattern.test(phone)) errors.phone = "أدخل رقم هاتف صحيحًا أو اتركه فارغًا.";
    if (Object.keys(errors).length) return { errors };
    updateProfile(user.id, name, phone || null);
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: "تم حفظ بيانات الحساب." };
  } catch (error) {
    return failure(error);
  }
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const user = await assertRole();
    const current = (formData.get("currentPassword") as string | null) ?? "";
    const next = (formData.get("newPassword") as string | null) ?? "";
    const confirm = (formData.get("confirmPassword") as string | null) ?? "";
    const errors: Record<string, string> = {};
    if (!checkPassword(user.id, current)) errors.currentPassword = "كلمة المرور الحالية غير صحيحة.";
    const problem = passwordProblem(next);
    if (problem) errors.newPassword = problem;
    if (confirm !== next) errors.confirmPassword = "كلمتا المرور غير متطابقتين.";
    if (Object.keys(errors).length) return { errors };
    setPassword(user.id, next);
    await renewSession(user.id);
    return { ok: true, message: "تم تغيير كلمة المرور وتسجيل الخروج من الأجهزة الأخرى." };
  } catch (error) {
    return failure(error);
  }
}

export async function updateCenterAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const user = await assertRole("center");
    const center = getCenterByUserId(user.id);
    if (!center) return { message: "لا يوجد ملف مركز مرتبط بهذا الحساب." };

    const name = str(formData, "name", 120);
    const address = str(formData, "address", 200);
    const radiusKm = parseNumber(str(formData, "radiusKm", 10));
    const lat = parseNumber(str(formData, "lat", 30));
    const lng = parseNumber(str(formData, "lng", 30));
    const materials = formData
      .getAll("materials")
      .filter((m): m is WasteType => typeof m === "string" && (WASTE_TYPES as readonly string[]).includes(m));

    const errors: Record<string, string> = {};
    if (name.length < 3) errors.name = "اسم المركز قصير جدًا.";
    if (radiusKm == null || radiusKm < 1 || radiusKm > 100) errors.radiusKm = "النطاق بين 1 و100 كم.";
    if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      errors.location = "حدّد موقع المركز على الخريطة.";
    }
    if (materials.length === 0) errors.materials = "اختر مادة واحدة على الأقل.";
    if (Object.keys(errors).length) return { errors };

    updateCenter(user.id, { name, address, radiusKm: radiusKm!, lat: lat!, lng: lng!, materials });
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: "تم حفظ بيانات المركز." };
  } catch (error) {
    return failure(error);
  }
}

export async function markNotificationReadAction(formData: FormData) {
  const user = await assertRole();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) markRead(user.id, id);
  revalidatePath("/dashboard", "layout");
}

export async function markAllNotificationsReadAction() {
  const user = await assertRole();
  markAllRead(user.id);
  revalidatePath("/dashboard", "layout");
}

export async function setUserStatusAction(formData: FormData) {
  const admin = await assertRole("admin");
  const id = Number(formData.get("userId"));
  const status = str(formData, "status", 20) as UserStatus;
  if (!Number.isInteger(id) || !USER_STATUSES.includes(status) || id === admin.id) return;
  const target = getUserById(id);
  if (!target || target.role === "admin") return;

  setUserStatus(id, status);
  // A suspended user is signed out on their next request: getCurrentUser rejects suspended accounts.
  if (status === "active") {
    notify(id, "تم تفعيل حسابك", "يمكنك الآن استخدام جميع أدوات مساحتك في WasteTrace.", "/dashboard");
    // Activating a center account also verifies its center so it can receive matches.
    if (target.role === "center") {
      const center = getCenterByUserId(id);
      if (center && !center.verified) setCenterVerified(center.id, true);
    }
  }
  revalidatePath("/dashboard", "layout");
}

export async function setCenterVerifiedAction(formData: FormData) {
  await assertRole("admin");
  const id = Number(formData.get("centerId"));
  const verified = formData.get("verified") === "1";
  const center = Number.isInteger(id) ? getCenterById(id) : null;
  if (!center) return;
  setCenterVerified(center.id, verified);
  notify(
    center.userId,
    verified ? "تم توثيق المركز" : "تم إلغاء توثيق المركز",
    verified ? "سيظهر مركزك في المطابقة مع البلاغات." : "لن تصلك فرص مطابقة حتى يُعاد التوثيق.",
    "/dashboard/center-profile",
  );
  revalidatePath("/dashboard", "layout");
}
