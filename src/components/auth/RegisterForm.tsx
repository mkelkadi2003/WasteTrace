"use client";

import {
  ArrowLeft,
  Check,
  ClipboardCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  Recycle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { DemoNotice, FormNotice } from "@/components/auth/DemoNotice";
import { Field } from "@/components/auth/Field";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type SignupRole = "citizen" | "authority" | "center";
type Values = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};
type Errors = Partial<Record<keyof Values | "terms", string>>;
type Notice = { tone: "success" | "info"; title: string; message: string } | null;

const roles: {
  key: SignupRole;
  label: string;
  description: string;
  icon: typeof UserRound;
}[] = [
  { key: "citizen", label: "مواطن", description: "أبلغ وتابع", icon: UserRound },
  { key: "authority", label: "جهة مختصة", description: "تحقق وجمع", icon: ClipboardCheck },
  { key: "center", label: "مركز تدوير", description: "استلام وتدوير", icon: Recycle },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^[+\d][\d\s-]{7,18}$/;

function passwordChecks(password: string) {
  return [password.length >= 8, password.length >= 12, /\d/.test(password), /[^A-Za-z0-9\s]/.test(password)];
}

export function RegisterForm() {
  const [role, setRole] = useState<SignupRole>("citizen");
  const [values, setValues] = useState<Values>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [terms, setTerms] = useState(false);

  const checks = passwordChecks(values.password);
  const score = checks.filter(Boolean).length;
  const strengthLabel = ["ضعيفة", "ضعيفة", "متوسطة", "جيدة", "قوية"][score];

  const setValue = (key: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next: Errors = {};
    if (!values.fullName.trim()) next.fullName = "أدخل الاسم الكامل.";
    else if (values.fullName.trim().length < 3) next.fullName = "الاسم قصير جدًا.";

    if (!values.email.trim()) next.email = "أدخل البريد الإلكتروني.";
    else if (!emailPattern.test(values.email.trim())) next.email = "صيغة البريد غير صحيحة.";

    if (values.phone.trim() && !phonePattern.test(values.phone.trim())) {
      next.phone = "أدخل رقم هاتف صحيحًا أو اتركه فارغًا.";
    }

    if (!values.password) next.password = "أدخل كلمة المرور.";
    else if (values.password.length < 8) next.password = "كلمة المرور تتكون من 8 أحرف على الأقل.";
    else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
      next.password = "استخدم حرفًا واحدًا ورقمًا على الأقل.";
    }

    if (!values.confirmPassword) next.confirmPassword = "أعد إدخال كلمة المرور.";
    else if (values.confirmPassword !== values.password) next.confirmPassword = "كلمتا المرور غير متطابقتين.";

    if (!terms) next.terms = "يجب الموافقة على الاستخدام قبل إنشاء الحساب.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    if (!validate()) return;

    const selectedRole = roles.find((item) => item.key === role)?.label;
    setNotice({
      tone: "success",
      title: "تم التحقق من بيانات الحساب",
      message: `الدور المختار: ${selectedRole}. لم يُنشأ الحساب بعد لأن قاعدة البيانات والمصادقة تُنفذان في المرحلة الثانية.`,
    });
  };

  return (
    <div className="animate-rise rounded-[2rem] border border-forest/8 bg-white p-6 shadow-[0_30px_80px_-60px_rgba(18,59,42,0.55)] sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <Badge tone="fresh" dot>
          حساب جديد
        </Badge>
        <span className="font-mono text-[0.58rem] font-bold tracking-widest text-forest/25" dir="ltr">
          02 / 02
        </span>
      </div>

      <h1 className="mt-5 text-[1.9rem] font-extrabold leading-[1.35] text-forest sm:text-[2.25rem]">
        أنشئ حسابك.
      </h1>
      <p className="mt-2 text-[0.9rem] leading-7 text-muted">
        اختر دورك، ثم أدخل بياناتك الأساسية للانضمام إلى المنصة.
      </p>

      <div className="mt-5">
        <DemoNotice />
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <fieldset>
          <legend className="mb-2 text-[0.8rem] font-bold text-forest">نوع الحساب</legend>
          <div className="grid grid-cols-3 gap-2">
            {roles.map(({ key, label, description, icon: Icon }) => {
              const selected = key === role;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRole(key)}
                  className={cn(
                    "relative flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-all duration-200",
                    selected
                      ? "border-forest bg-forest text-white shadow-[0_10px_24px_-20px_rgba(18,59,42,0.8)]"
                      : "border-forest/10 bg-mist/50 text-forest hover:border-forest/25 hover:bg-white",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg",
                      selected ? "bg-white/10 text-fresh" : "bg-white text-forest/50",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="text-[0.78rem] font-extrabold leading-5">{label}</span>
                  <span
                    className={cn(
                      "text-[0.64rem] font-medium",
                      selected ? "text-white/45" : "text-muted",
                    )}
                  >
                    {description}
                  </span>
                  {selected ? (
                    <span className="absolute end-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-fresh text-forest">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[0.65rem] leading-6 text-muted">
            حساب مدير النظام يُدار من فريق المنصة فقط ولا يُنشأ من هذه الصفحة.
          </p>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="الاسم الكامل"
            icon={UserRound}
            name="fullName"
            autoComplete="name"
            placeholder="مثال: سارة أحمد"
            value={values.fullName}
            onChange={(event) => setValue("fullName", event.target.value)}
            error={errors.fullName}
          />
          <Field
            label="رقم الهاتف"
            icon={Phone}
            type="tel"
            name="phone"
            dir="ltr"
            autoComplete="tel"
            placeholder="+20 1X XXX XXXX"
            value={values.phone}
            onChange={(event) => setValue("phone", event.target.value)}
            error={errors.phone}
            optional
          />
        </div>

        <Field
          label="البريد الإلكتروني"
          icon={Mail}
          type="email"
          name="email"
          dir="ltr"
          autoComplete="email"
          placeholder="name@example.com"
          value={values.email}
          onChange={(event) => setValue("email", event.target.value)}
          error={errors.email}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Field
              label="كلمة المرور"
              icon={LockKeyhole}
              type={showPassword ? "text" : "password"}
              name="password"
              dir="ltr"
              autoComplete="new-password"
              placeholder="••••••••"
              value={values.password}
              onChange={(event) => setValue("password", event.target.value)}
              error={errors.password}
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="flex size-8 items-center justify-center rounded-lg text-forest/35 transition-colors hover:bg-forest/5 hover:text-forest"
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              }
            />
            {values.password ? (
              <div className="-mt-0.5">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className={cn(
                        "h-1 flex-1 rounded-full transition-colors",
                        index < score
                          ? score <= 1
                            ? "bg-red-400"
                            : score === 2
                              ? "bg-amber-400"
                              : "bg-emerald-brand"
                          : "bg-forest/10",
                      )}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[0.65rem] font-semibold text-muted">
                  قوة كلمة المرور: <span className="text-forest/70">{strengthLabel}</span>
                </p>
              </div>
            ) : null}
          </div>

          <Field
            label="تأكيد كلمة المرور"
            icon={LockKeyhole}
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            dir="ltr"
            autoComplete="new-password"
            placeholder="••••••••"
            value={values.confirmPassword}
            onChange={(event) => setValue("confirmPassword", event.target.value)}
            error={errors.confirmPassword}
            endAdornment={
              <button
                type="button"
                onClick={() => setShowConfirm((current) => !current)}
                className="flex size-8 items-center justify-center rounded-lg text-forest/35 transition-colors hover:bg-forest/5 hover:text-forest"
                aria-label={showConfirm ? "إخفاء تأكيد كلمة المرور" : "إظهار تأكيد كلمة المرور"}
              >
                {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
          />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-forest/8 bg-mist/40 px-3.5 py-3">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => {
                setTerms(event.target.checked);
                if (errors.terms) setErrors((current) => ({ ...current, terms: undefined }));
              }}
              className="mt-0.5 size-4 shrink-0 rounded border-forest/20 accent-forest"
            />
            <span className="text-[0.72rem] leading-6 text-forest/60">
              أوافق على استخدام بياناتي لتشغيل المنصة ومتابعة البلاغات، وأفهم أن هذه واجهة
              تجريبية في المرحلة الأولى.
            </span>
          </label>
          {errors.terms ? (
            <p className="mt-1.5 text-[0.62rem] font-semibold text-red-600">{errors.terms}</p>
          ) : null}
        </div>

        {notice ? (
          <FormNotice tone={notice.tone} title={notice.title}>
            {notice.message}
          </FormNotice>
        ) : null}

        <Button type="submit" size="lg" className="w-full">
          إنشاء الحساب
          <ArrowLeft className="size-4" />
        </Button>
      </form>

      <div className="mt-5 flex items-start gap-2 border-t border-forest/8 pt-4 text-[0.68rem] leading-6 text-muted">
        <ShieldCheck className="mt-1 size-4 shrink-0 text-emerald-brand" />
        لن تُرسل البيانات إلى أي خادم في هذه المرحلة، ولن تُحفظ في متصفحك.
      </div>

      <p className="mt-4 text-center text-[0.8rem] text-muted">
        لديك حساب بالفعل؟{" "}
        <Link href="/login" className="font-extrabold text-forest hover:text-emerald-brand">
          سجّل الدخول
        </Link>
      </p>
    </div>
  );
}
