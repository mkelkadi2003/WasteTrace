"use server";

import { redirect } from "next/navigation";
import { DEFAULT_CENTER, SIGNUP_ROLES, type SignupRole } from "@/lib/domain";
import { createSession, destroySession } from "@/lib/server/auth";
import { createCenterForUser } from "@/lib/server/centers";
import { transaction } from "@/lib/server/db";
import { notifyRole } from "@/lib/server/notifications";
import { DUMMY_HASH, verifyPassword } from "@/lib/server/password";
import { emailExists, findUserByEmail, insertUser } from "@/lib/server/users";
import { emailPattern, passwordProblem, phonePattern, str, type FormState } from "@/lib/validation";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; until: number }>();

function safeNext(value: string): string {
  return value.startsWith("/dashboard") && !value.startsWith("//") ? value : "/dashboard";
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email", 200).toLowerCase();
  const password = (formData.get("password") as string | null) ?? "";
  const remember = formData.get("remember") === "on";
  const values = { email };

  const errors: Record<string, string> = {};
  if (!email) errors.email = "أدخل البريد الإلكتروني.";
  else if (!emailPattern.test(email)) errors.email = "صيغة البريد الإلكتروني غير صحيحة.";
  if (!password) errors.password = "أدخل كلمة المرور.";
  if (Object.keys(errors).length) return { errors, values };

  const lock = attempts.get(email);
  if (lock && lock.count >= MAX_ATTEMPTS && lock.until > Date.now()) {
    return { message: "محاولات كثيرة غير صحيحة. حاول مرة أخرى بعد 10 دقائق.", values };
  }

  const user = findUserByEmail(email);
  const valid = verifyPassword(password, user?.password_hash ?? DUMMY_HASH) && Boolean(user);
  if (!user || !valid) {
    // Keep the lockout table bounded: drop expired entries before it can grow without limit.
    if (attempts.size > 10_000) {
      const now = Date.now();
      for (const [key, entry] of attempts) if (entry.until <= now) attempts.delete(key);
      if (attempts.size > 10_000) attempts.clear();
    }
    const current = lock && lock.until > Date.now() ? lock.count : 0;
    attempts.set(email, { count: current + 1, until: Date.now() + LOCK_MS });
    return { message: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", values };
  }
  if (user.status === "suspended") {
    return { message: "تم إيقاف هذا الحساب. تواصل مع إدارة المنصة.", values };
  }

  attempts.delete(email);
  await createSession(user.id, remember);
  redirect(safeNext(str(formData, "next", 200)));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const role = str(formData, "role", 20) as SignupRole;
  const fullName = str(formData, "fullName", 120);
  const email = str(formData, "email", 200).toLowerCase();
  const phone = str(formData, "phone", 30);
  const password = (formData.get("password") as string | null) ?? "";
  const confirmPassword = (formData.get("confirmPassword") as string | null) ?? "";
  const values = { role, fullName, email, phone };

  const errors: Record<string, string> = {};
  if (!SIGNUP_ROLES.includes(role)) errors.role = "اختر نوع الحساب.";
  if (fullName.length < 3) errors.fullName = fullName ? "الاسم قصير جدًا." : "أدخل الاسم الكامل.";
  if (!email) errors.email = "أدخل البريد الإلكتروني.";
  else if (!emailPattern.test(email)) errors.email = "صيغة البريد غير صحيحة.";
  if (phone && !phonePattern.test(phone)) errors.phone = "أدخل رقم هاتف صحيحًا أو اتركه فارغًا.";
  const pwProblem = passwordProblem(password);
  if (pwProblem) errors.password = pwProblem;
  if (confirmPassword !== password) errors.confirmPassword = "كلمتا المرور غير متطابقتين.";
  if (formData.get("terms") !== "on") errors.terms = "يجب الموافقة على الاستخدام قبل إنشاء الحساب.";
  if (Object.keys(errors).length) return { errors, values };

  if (emailExists(email)) {
    return { errors: { email: "يوجد حساب مسجل بهذا البريد الإلكتروني." }, values };
  }

  // Authorities and recycling centers act on other people's reports, so an admin verifies them first.
  const status = role === "citizen" ? "active" : "pending";
  const userId = transaction(() => {
    const id = insertUser({ name: fullName, email, phone: phone || null, password, role, status });
    if (role === "center") createCenterForUser(id, fullName, DEFAULT_CENTER.lat, DEFAULT_CENTER.lng);
    if (status === "pending") {
      notifyRole(
        "admin",
        role === "center" ? "طلب انضمام مركز تدوير" : "طلب انضمام جهة مختصة",
        `${fullName} · ${email}`,
        "/dashboard/users?status=pending",
      );
    }
    return id;
  });

  await createSession(userId, true);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
