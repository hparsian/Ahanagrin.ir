"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { loginAction, type LoginState } from "@/app/actions/auth";
import { FieldLabel, FieldError } from "@/components/ui/Field";
import { SubmitButton } from "@/components/admin/ui";

const initial: LoginState = {};

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initial);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <FieldLabel htmlFor="email">ایمیل سازمانی</FieldLabel>
        <div className="relative mt-1">
          <Mail
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858D97]"
            aria-hidden="true"
          />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="username"
            dir="ltr"
            className="w-full rounded-lg border border-[#CDD1D6] bg-white py-2.5 pe-3 ps-9 text-start text-sm text-[#15181C] placeholder:text-[#858D97] transition-colors focus:border-[#1E2228] focus:outline-none focus:ring-2 focus:ring-[#F26B1D]/30"
            placeholder="admin@example.com"
          />
        </div>
        <FieldError message={state.fields?.email} />
      </div>

      <div>
        <FieldLabel htmlFor="password">گذرواژه</FieldLabel>
        <div className="relative mt-1">
          <Lock
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858D97]"
            aria-hidden="true"
          />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            dir="ltr"
            className="w-full rounded-lg border border-[#CDD1D6] bg-white py-2.5 pe-10 ps-9 text-start text-sm text-[#15181C] placeholder:text-[#858D97] transition-colors focus:border-[#1E2228] focus:outline-none focus:ring-2 focus:ring-[#F26B1D]/30"
            placeholder="••••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "پنهان‌کردن گذرواژه" : "نمایش گذرواژه"}
            className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#5B6470] hover:bg-[#FFFFFF] hover:text-[#15181C]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
        <FieldError message={state.fields?.password} />
      </div>

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-6 text-red-800"
        >
          <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <SubmitButton className="w-full py-2.5 text-xs">ورود به پنل مدیریت</SubmitButton>

      <p className="text-2xs leading-6 text-[#5B6470]">
        دسترسی فقط برای کاربران مجاز است. همهٔ تلاش‌های ورود در گزارش رویدادها ثبت می‌شود.
      </p>
    </form>
  );
}
