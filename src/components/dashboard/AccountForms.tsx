"use client";

import { Loader2, Save } from "lucide-react";
import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { changePasswordAction, updateCenterAction, updateProfileAction } from "@/app/actions/account";
import { LocationPicker } from "@/components/dashboard/LocationPicker";
import { Alert, FieldError, inputClass, labelClass } from "@/components/dashboard/ui";
import { RECYCLABLE_TYPES, wasteTypeLabels, type WasteType } from "@/lib/domain";
import { cn } from "@/lib/utils";

/** Submit handler that keeps typed values on validation errors (a form `action` would reset the form). */
export function keepValues(action: (data: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
}

function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-[0.78rem] font-bold text-white transition-colors hover:bg-forest-600 disabled:opacity-60"
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
      {children}
    </button>
  );
}

export function ProfileForm({ name, phone, email }: { name: string; phone: string | null; email: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, null);
  return (
    <form onSubmit={keepValues(action)} className="space-y-4">
      <div>
        <label htmlFor="profile-email" className={labelClass}>البريد الإلكتروني</label>
        <input id="profile-email" value={email} readOnly dir="ltr" className={cn(inputClass, "text-right opacity-70")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className={labelClass}>الاسم</label>
          <input id="profile-name" name="name" defaultValue={name} className={inputClass} aria-invalid={Boolean(state?.errors?.name)} />
          <FieldError message={state?.errors?.name} />
        </div>
        <div>
          <label htmlFor="profile-phone" className={labelClass}>
            رقم الهاتف <span className="font-medium text-muted">(اختياري)</span>
          </label>
          <input
            id="profile-phone"
            name="phone"
            type="tel"
            dir="ltr"
            defaultValue={phone ?? ""}
            className={cn(inputClass, "text-right")}
            aria-invalid={Boolean(state?.errors?.phone)}
          />
          <FieldError message={state?.errors?.phone} />
        </div>
      </div>
      {state?.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <SubmitButton pending={pending}>حفظ البيانات</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  const field = (name: string, label: string, autoComplete: string) => (
    <div>
      <label htmlFor={`pw-${name}`} className={labelClass}>{label}</label>
      <input
        id={`pw-${name}`}
        name={name}
        type="password"
        dir="ltr"
        autoComplete={autoComplete}
        className={inputClass}
        aria-invalid={Boolean(state?.errors?.[name])}
      />
      <FieldError message={state?.errors?.[name]} />
    </div>
  );
  // A plain form action here: clearing the password fields after submit is what we want.
  return (
    <form action={action} className="space-y-4">
      {field("currentPassword", "كلمة المرور الحالية", "current-password")}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("newPassword", "كلمة المرور الجديدة", "new-password")}
        {field("confirmPassword", "تأكيد كلمة المرور", "new-password")}
      </div>
      {state?.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <SubmitButton pending={pending}>تغيير كلمة المرور</SubmitButton>
    </form>
  );
}

export function CenterProfileForm({
  center,
}: {
  center: { name: string; address: string; radiusKm: number; lat: number; lng: number; materials: WasteType[] };
}) {
  const [state, action, pending] = useActionState(updateCenterAction, null);
  const [radius, setRadius] = useState(center.radiusKm);
  const [address, setAddress] = useState(center.address);
  return (
    <form onSubmit={keepValues(action)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="center-name" className={labelClass}>اسم المركز</label>
          <input id="center-name" name="name" defaultValue={center.name} className={inputClass} aria-invalid={Boolean(state?.errors?.name)} />
          <FieldError message={state?.errors?.name} />
        </div>
        <div>
          <label htmlFor="center-address" className={labelClass}>العنوان</label>
          <input
            id="center-address"
            name="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            maxLength={200}
            className={inputClass}
          />
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>المواد التي يستقبلها المركز</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {RECYCLABLE_TYPES.map((type) => (
            <label
              key={type}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-forest/10 bg-mist/50 px-3 py-2.5 text-[0.75rem] font-bold text-forest transition-colors has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-white"
            >
              <input type="checkbox" name="materials" value={type} defaultChecked={center.materials.includes(type)} className="size-4 accent-fresh" />
              {wasteTypeLabels[type]}
            </label>
          ))}
        </div>
        <FieldError message={state?.errors?.materials} />
      </fieldset>

      <div>
        <label htmlFor="center-radius" className={labelClass}>
          نطاق الخدمة: <span className="text-emerald-brand">{radius} كم</span>
        </label>
        <input
          id="center-radius"
          name="radiusKm"
          type="range"
          min={1}
          max={50}
          step={1}
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
          className="w-full accent-forest"
        />
        <FieldError message={state?.errors?.radiusKm} />
      </div>

      <div>
        <p className={labelClass}>موقع المركز</p>
        <LocationPicker defaultValue={{ lat: center.lat, lng: center.lng }} radiusKm={radius}
          invalid={Boolean(state?.errors?.location)}
          onPlace={(place) => setAddress([place.address, place.area].filter(Boolean).join("، ") || place.label)}
        />
        <FieldError message={state?.errors?.location} />
      </div>

      {state?.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <SubmitButton pending={pending}>حفظ بيانات المركز</SubmitButton>
    </form>
  );
}
