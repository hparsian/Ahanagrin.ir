"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/actions/auth";
import { inputClass, FieldLabel, FieldError } from "@/components/ui/Field";
import { SubmitButton } from "@/components/admin/ui";

const initial: LoginState = {};

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initial);

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <FieldLabel htmlFor="email">ایمیل</FieldLabel>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          dir="ltr"
          className={`${inputClass} text-start`}
          placeholder="admin@example.com"
        />
        <FieldError message={state.fields?.email} />
      </div>
      <div>
        <FieldLabel htmlFor="password">گذرواژه</FieldLabel>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          dir="ltr"
          className={`${inputClass} text-start`}
          placeholder="••••••••••"
        />
        <FieldError message={state.fields?.password} />
      </div>
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs leading-6 text-red-700">
          {state.error}
        </p>
      ) : null}
      <SubmitButton className="w-full py-2.5">ورود به پنل مدیریت</SubmitButton>
      <p className="text-2xs leading-6 text-steel-500">
        دسترسی فقط برای کاربران مجاز است. همهٔ تلاش‌های ورود ثبت می‌شود.
      </p>
    </form>
  );
}
