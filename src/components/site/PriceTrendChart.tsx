"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TrendingUp, Calendar, Info } from "lucide-react";
import { splitPriceGaps, type PriceHistorySeries } from "@/lib/price-series";
import { formatNumber } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";

type RangeKey = "7d" | "30d" | "90d";

const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: "7d", label: "۷ روز اخیر", days: 7 },
  { key: "30d", label: "۳۰ روز اخیر", days: 30 },
  { key: "90d", label: "۹۰ روز اخیر", days: 90 },
];

export function PriceTrendChart({
  title,
  series,
  currencyLabel = "تومان",
  quoteHref = PUBLIC_ROUTES.quote,
  ctaLabel = "دریافت نرخ روز محصول ←",
}: {
  title: string;
  series: PriceHistorySeries | null;
  currencyLabel?: string;
  quoteHref?: string;
  ctaLabel?: string;
}) {
  const [range, setRange] = useState<RangeKey>("30d");

  const days = RANGES.find((r) => r.key === range)?.days ?? 30;
  const lastDay = series?.throughDay ?? 0;
  const firstDay = lastDay - days + 1;
  const filteredPoints = useMemo(
    () => series?.points.filter((p) => p.day >= firstDay && p.day <= lastDay) ?? [],
    [series, firstDay, lastDay],
  );

  // بدون دادهٔ تاریخی واقعی، هیچ نمودار ساختگی تولید نمی‌شود
  if (!series?.points.length) {
    return (
      <section
        aria-labelledby="price-trend-heading"
        className="mt-10 rounded-xl border border-steel-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="price-trend-heading" className="flex items-center gap-2 text-base font-bold text-ink-950">
            <TrendingUp className="h-4 w-4 text-[#24382F]" />
            {title}
          </h2>
          <span className="font-mono text-[0.68rem] text-steel-500">VERIFIED PRICE ARCHIVE</span>
        </div>
        <div className="mt-3 flex items-start gap-3 rounded-lg border border-steel-200 bg-[#F0F0E9] p-4 text-xs leading-6 text-[#343B36]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#24382F]" />
          <div>
            <p className="font-semibold text-[#111412]">
              برای رسم نمودار، دادهٔ تاریخی منتشرشده‌ای در بازهٔ اخیر در دسترس نیست.
            </p>
            <p className="mt-1">
              به‌محض انتشار و بایگانی نرخ‌های روز در سامانه، روند نوسانات قیمت با تاریخ و واحد دقیق در همین بخش نمایش
              داده می‌شود. برای دریافت نرخ لحظه‌ای امروز از طریق فرم استعلام اقدام کنید.
            </p>
            <Link
              href={quoteHref}
              className="mt-2.5 inline-block font-bold text-[#2D4831] underline hover:text-[#111412]"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const amounts = filteredPoints.map((p) => p.amount);
  const minAmount = amounts.length ? Math.min(...amounts) : 0;
  const maxAmount = amounts.length ? Math.max(...amounts) : 0;
  const span = maxAmount - minAmount || Math.max(1, maxAmount * 0.1);
  const latest = filteredPoints[filteredPoints.length - 1];
  const first = filteredPoints[0];
  const deltaPct = first && latest && filteredPoints.length >= 2
    ? ((latest.amount - first.amount) / first.amount) * 100 : null;

  const width = 640;
  const height = 200;
  const padX = 20;
  const padY = 20;

  const x = (day: number) => padX + ((day - firstDay) / (days - 1)) * (width - padX * 2);
  const y = (amount: number) => height - padY - ((amount - minAmount) / span) * (height - padY * 2);
  const segments = splitPriceGaps(filteredPoints);

  return (
    <section
      aria-labelledby="price-trend-heading"
      className="mt-10 rounded-xl border border-steel-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="price-trend-heading" className="flex items-center gap-2 text-base font-bold text-ink-950">
            <TrendingUp className="h-4 w-4 text-[#24382F]" />
            {title}
          </h2>
          <p className="mt-1 text-xs text-steel-500">
            محصول مرجع: {series.label} · واحد مبنا: {currencyLabel} / {series.unit}
          </p>
          <p className="mt-1 text-xs text-steel-500">
            این نمودار نرخ‌های بایگانی‌شدهٔ همین محصول با یک منبع ثبت‌شده را نشان می‌دهد، نه قیمت فروش امروز. مالیات و محل تحویل جداگانه ثبت نشده‌اند. فاصله‌ها یعنی در آن روز نرخی برای این سری ثبت نشده است.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="انتخاب بازه زمانی نمودار">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              aria-pressed={range === r.key}
              onClick={() => setRange(r.key)}
              className={`rounded border px-2.5 py-1 text-[0.72rem] font-medium transition-colors ${
                range === r.key
                  ? "border-[#24382F] bg-[#24382F] text-white"
                  : "border-steel-300 bg-white text-steel-600 hover:border-ink-700"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {latest && first ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-[#F0F0E9] p-3 text-xs sm:grid-cols-4">
            <div>
              <span className="text-[0.68rem] text-steel-500">آخرین نرخ بازه</span>
              <p className="mt-0.5 font-bold text-ink-950 tabular-nums">
                {formatNumber(latest.amount)} {currencyLabel}
              </p>
            </div>
            <div>
              <span className="text-[0.68rem] text-steel-500">تاریخ آخرین داده</span>
              <p className="mt-0.5 flex items-center gap-1 font-medium text-ink-900">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {latest.dateLabel}
              </p>
            </div>
            <div>
              <span className="text-[0.68rem] text-steel-500">کمترین / بیشترین بازه</span>
              <p className="mt-0.5 font-medium text-ink-900 tabular-nums">
                {formatNumber(minAmount)} – {formatNumber(maxAmount)}
              </p>
            </div>
            <div>
              <span className="text-[0.68rem] text-steel-500">تغییر بازه</span>
              <p className="mt-0.5 font-bold text-[#24382F] tabular-nums" dir="ltr">
                {deltaPct === null ? "—" : `${deltaPct >= 0 ? "+" : ""}${deltaPct.toFixed(1)}%`}
              </p>
            </div>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-steel-100 bg-[#FAFBF7] p-3" dir="ltr">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label={title}>
              {[padY, height / 2, height - padY].map((line) => (
                <line key={line} x1={padX} y1={line} x2={width - padX} y2={line} stroke="#CFD2C8" strokeDasharray="4 4" />
              ))}
              {segments.filter((segment) => segment.length >= 2).map((segment) => (
                <polyline key={segment[0].id} fill="none" stroke="#24382F" strokeWidth="2.5"
                  points={segment.map((point) => `${x(point.day)},${y(point.amount)}`).join(" ")} />
              ))}
              {filteredPoints.map((point) => (
                <circle key={point.id} cx={x(point.day)} cy={y(point.amount)} r="4" fill="#9BBE72" stroke="#111412" strokeWidth="1.5">
                  <title>{`${point.dateLabel}: ${formatNumber(point.amount)} ${currencyLabel}`}</title>
                </circle>
              ))}
            </svg>
          </div>
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer font-semibold">نرخ‌های ثبت‌شده در این بازه</summary>
            <ul className="mt-2 grid gap-1.5">
              {[...filteredPoints].reverse().map((point) => (
                <li className="flex flex-wrap justify-between gap-2" key={point.id}>
                  <span>{point.dateLabel}</span><span>{formatNumber(point.amount)} {currencyLabel}</span>
                </li>
              ))}
            </ul>
          </details>
        </>
      ) : (
        <p className="mt-4 rounded-lg bg-[#F0F0E9] p-3 text-xs text-[#343B36]">
          در این بازه نرخ ثبت‌شده‌ای وجود ندارد. بازهٔ دیگری انتخاب کنید.
        </p>
      )}

    </section>
  );
}
