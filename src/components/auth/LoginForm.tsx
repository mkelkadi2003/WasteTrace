"use client";

import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { DemoNotice, FormNotice } from "@/components/auth/DemoNotice";
import { Field } from "@/components/auth/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

type Values = { email: string; password: string };
type Errors = Partial<Record<keyof Values, string>>;
type Notice = { tone: "success" | "info"; title: string; message: string } | null;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function LoginForm() {
  const [values, setValues] = useState<Values>({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const setValue = (key: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next: Errors = {};
    if (!values.email.trim()) next.email = "أدخل البريد الإلكتروني.";
    else if (!emailPattern.test(values.email.trim())) next.email = "صيغة البريد الإلكتروني غير صحيحة.";
    if (!values.password) next.password = "أدخل كلمة المرور.";
    else if (values.password.length < 8) next.password = "كلمة المرور تتكون من 8 أحرف على الأقل.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    if (!validate()) return;

    setNotice({
      tone: "success",
      title: "تم التحقق من الحقول بنجاح",
      message:
        "لم يتم تسجيل الدخول لأن نظام الحسابات لم يُربط بعد. هذه واجهة المرحلة الأولى، والمصادقة الحقيقية ستُضاف في المرحلة الثانية.",
    });
  };

  return (
    <div className="animate-rise rounded-[2rem] border border-forest/8 bg-white p-6 shadow-[0_30px_80px_-60px_rgba(18,59,42,0.55)] sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <Badge tone="fresh" dot>
          تسجيل الدخول
        </Badge>
        <span className="font-mono text-[0.58rem] font-bold tracking-widest text-forest/25" dir="ltr">
          01 / 02
        </span>
      </div>

      <h1 className="mt-5 text-[1.9rem] font-extrabold leading-[1.35] text-forest sm:text-[2.25rem]">
        مرحبًا بعودتك.
      </h1>
      <p className="mt-2 text-[0.9rem] leading-7 text-muted">
        ادخل إلى مساحتك لمتابعة البلاغات والتقارير والاستلامات.
      </p>

      <div className="mt-5">
        <DemoNotice />
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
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

        <Field
          label="كلمة المرور"
          icon={LockKeyhole}
          type={showPassword ? "text" : "password"}
          name="password"
          dir="ltr"
          autoComplete="current-password"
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

        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-[0.78rem] font-semibold text-forest/65">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="size-4 rounded border-forest/20 accent-forest"
            />
            تذكرني
          </label>
          <button
            type="button"
            onClick={() =>
              setNotice({
                tone: "info",
                title: "استعادة كلمة المرور",
                message:
                  "ستتوفر استعادة الحساب مع نظام المصادقة في المرحلة الثانية. لا تُرسل أي بيانات حقيقية في هذه الواجهة التجريبية.",
              })
            }
            className="text-[0.76rem] font-bold text-forest/55 underline-offset-4 transition-colors hover:text-forest hover:underline"
          >
            نسيت كلمة المرور؟
          </button>
        </div>

        {notice ? (
          <FormNotice tone={notice.tone} title={notice.title}>
            {notice.message}
          </FormNotice>
        ) : null}

        <Button type="submit" size="lg" className="w-full">
          تسجيل الدخول
          <ArrowLeft className="size-4" />
        </Button>
      </form>

      <div className="mt-5 flex items-center gap-2 border-t border-forest/8 pt-4 text-[0.68rem] leading-6 text-muted">
        <ShieldCheck className="size-4 shrink-0 text-emerald-brand" />
        التحقق من الصلاحيات يتم على الخادم عند تفعيل المصادقة، وليس في الواجهة فقط.
      </div>

      <p className="mt-4 text-center text-[0.8rem] text-muted">
        ليس لديك حساب؟{" "}
        <Link href="/register" className="font-extrabold text-forest hover:text-emerald-brand">
          أنشئ حسابًا جديدًا
        </Link>
      </p>
    </div>
  );
}
