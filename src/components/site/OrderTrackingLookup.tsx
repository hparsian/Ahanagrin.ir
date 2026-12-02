"use client";

import { useActionState } from "react";
import { Clock, Search } from "lucide-react";
import { lookupInquiryAction, type LookupFormState } from "@/app/actions/inquiry";
import { INQUIRY_STATUS_STYLE } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { FieldError, FieldLabel, Hint, inputClass } from "@/components/ui/Field";

const initialState: LookupFormState = { status: "idle" };

export function OrderTrackingLookup() {
  const [state, formAction, pending] = useActionState(lookupInquiryAction, initialState);
  const errors = state.errors ?? {};

  return (
    <section
      aria-labelledby="tracking-lookup-heading"
      className="surface p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="tracking-lookup-heading" className="text-lg sm:text-xl">
            بررسی آنی وضعیت استعلام
          </h2>
          <p className="mt-1 text-xs leading-6 text-steel-600">
            با وارد کردن کد پیگیری و شمارهٔ تماس ثبت‌شده، وضعیت فعلی درخواست خود را مشاهده کنید.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CFD2C8] bg-[#F0F0E9] px-2.5 py-1 text-2xs font-semibold text-[#24382F]">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          رهگیری آنلاین
        </span>
      </div>

      <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-12" noValidate>
        <div className="sm:col-span-5">
          <FieldLabel htmlFor="lookup-code">کد پیگیری</FieldLabel>
          <input
            id="lookup-code"
            name="trackingCode"
            required
            dir="ltr"
            placeholder="AG-XXXXXX"
            className={`${inputClass} font-mono uppercase text-start`}
            aria-invalid={Boolean(errors.trackingCode)}
          />
          <FieldError message={errors.trackingCode} />
        </div>

        <div className="sm:col-span-5">
          <FieldLabel htmlFor="lookup-phone">شمارهٔ تماس ثبت‌شده</FieldLabel>
          <input
            id="lookup-phone"
            name="phone"
            required
            inputMode="tel"
            dir="ltr"
            placeholder="09121234567"
            className={`${inputClass} text-start`}
            aria-invalid={Boolean(errors.phone)}
          />
          <FieldError message={errors.phone} />
        </div>

        <div className="flex items-end sm:col-span-2">
          <Button type="submit" size="md" disabled={pending} className="w-full">
            {pending ? "بررسی…" : "استعلام وضعیت"}
          </Button>
        </div>
      </form>
      <Hint>برای حفظ حریم خصوصی، تطابق هر دو مورد (کد پیگیری و شمارهٔ تماس) بررسی می‌شود.</Hint>

      {(state.status === "error" || state.status === "not_found") && state.message ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900"
        >
          {state.message}
        </p>
      ) : null}

      {state.status === "found" && state.result ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-xl border border-[#CFD2C8] bg-[#F7F7F3] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFD2C8] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-[#111412]" dir="ltr">
                {state.result.trackingCode}
              </span>
              <span className="text-2xs text-steel-500">· {state.result.typeLabel}</span>
            </div>
            <span
              className={`inline-flex rounded-md px-2.5 py-1 text-2xs font-semibold ring-1 ring-inset ${
                INQUIRY_STATUS_STYLE[state.result.status]
              }`}
            >
              {state.result.statusLabel}
            </span>
          </div>

          <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
            {state.result.productName ? (
              <div>
                <dt className="text-2xs text-steel-500">محصول</dt>
                <dd className="mt-0.5 font-semibold text-ink-900">{state.result.productName}</dd>
              </div>
            ) : null}
            {state.result.specsText ? (
              <div>
                <dt className="text-2xs text-steel-500">مشخصات</dt>
                <dd className="mt-0.5 text-ink-900">{state.result.specsText}</dd>
              </div>
            ) : null}
            {state.result.quantity ? (
              <div>
                <dt className="text-2xs text-steel-500">مقدار</dt>
                <dd className="mt-0.5 tabular-nums text-ink-900">
                  {formatNumber(state.result.quantity)} {state.result.unit ?? ""}
                </dd>
              </div>
            ) : null}
            {state.result.city ? (
              <div>
                <dt className="text-2xs text-steel-500">مقصد تحویل</dt>
                <dd className="mt-0.5 text-ink-900">{state.result.city}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-2xs text-steel-500">زمان ثبت</dt>
              <dd className="mt-0.5 tabular-nums text-ink-900">{state.result.createdAtText}</dd>
            </div>
            <div>
              <dt className="text-2xs text-steel-500">آخرین به‌روزرسانی</dt>
              <dd className="mt-0.5 tabular-nums text-ink-900">{state.result.updatedAtText}</dd>
            </div>
          </dl>

          {state.result.events.length ? (
            <div className="mt-4 border-t border-[#CFD2C8] pt-3">
              <p className="flex items-center gap-1.5 text-2xs font-semibold text-[#343B36]">
                <Clock className="h-3.5 w-3.5 text-[#2D4831]" aria-hidden="true" />
                روند پیگیری پرونده
              </p>
              <ul className="mt-2 space-y-1.5 text-2xs text-steel-600">
                {state.result.events.map((ev) => (
                  <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-ink-900">{ev.statusLabel}</span>
                    <span className="tabular-nums text-steel-500">{ev.createdAtText}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
