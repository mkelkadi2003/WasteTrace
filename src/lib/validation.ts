// Validation shared by client forms and Server Actions.

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const phonePattern = /^[+\d][\d\s-]{7,18}$/;

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
} | null;

export function str(formData: FormData, key: string, max = 2000): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function passwordProblem(password: string): string | null {
  if (!password) return "أدخل كلمة المرور.";
  if (password.length < 8) return "كلمة المرور تتكون من 8 أحرف على الأقل.";
  if (password.length > 128) return "كلمة المرور طويلة جدًا.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "استخدم حرفًا واحدًا ورقمًا على الأقل.";
  return null;
}

export function parseNumber(value: string): number | null {
  if (!value) return null;
  // Accept Arabic-Indic digits too.
  const normalized = value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}
