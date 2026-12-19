"use client";

import { useState } from "react";
import { formatMoney, formatNumber } from "@/lib/format";
import { addVat, VAT_PERCENT } from "@/lib/vat";

/**
 * نمایش قیمت پایه (بدون مالیات ارزش افزوده) همراه با کلید روشن/خاموش مالیات ۱۰٪.
 */
export function VatPriceToggle({
  amount,
  currency,
  unit,
  updatedAtText,
  className = "",
}: {
  amount: number;
  currency: string;
  unit?: string | null;
  updatedAtText?: string | null;
  className?: string;
}) {
  const [withVat, setWithVat] = useState(false);
  const net = Math.round(amount);
  const gross = addVat(net);
  const shown = withVat ? gross : net;
  const unitSuffix = unit ? ` / ${unit}` : "";

  return (
    <div className={className} data-testid="vat-price-toggle">
      <p className="text-2xs text-steel-500">
        {withVat
          ? `قیمت با مالیات ارزش افزوده (${formatNumber(VAT_PERCENT)}٪)`
          : "قیمت بدون مالیات ارزش افزوده"}
      </p>
      <p className="mt-1 text-xl font-bold text-ink-950 tabular-nums" data-testid="vat-price-value">
        {formatMoney(shown, currency)}
        {unitSuffix}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={withVat}
          aria-label={`نمایش قیمت با مالیات ارزش افزوده ${formatNumber(VAT_PERCENT)} درصد`}
          onClick={() => setWithVat((value) => !value)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24382F] ${
            withVat ? "border-[#24382F] bg-[#24382F]" : "border-steel-300 bg-steel-200"
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-0.5 h-[1.1rem] w-[1.1rem] rounded-full bg-white shadow transition-all ${
              withVat ? "start-0.5" : "end-0.5"
            }`}
          />
        </button>
        <span className="text-2xs font-medium text-ink-900">
          محاسبه با مالیات {formatNumber(VAT_PERCENT)}٪ {withVat ? "(روشن)" : "(خاموش)"}
        </span>
      </div>
      <p className="mt-1.5 text-[0.7rem] text-steel-500 tabular-nums">
        بدون مالیات: {formatMoney(net, currency)} · با مالیات {formatNumber(VAT_PERCENT)}٪: {formatMoney(gross, currency)}
      </p>
      {updatedAtText ? (
        <p className="mt-1 text-2xs text-steel-500">آخرین به‌روزرسانی قیمت: {updatedAtText}</p>
      ) : null}
    </div>
  );
}
