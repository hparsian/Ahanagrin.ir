"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { TrendingUp, Calendar } from "lucide-react";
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
  quoteHref = PUBLIC_ROUTES.quote,
  ctaLabel = "دریافت نرخ روز محصول ←",
}: {
  title: string;
  series: PriceHistorySeries | null;
  quoteHref?: string;
  ctaLabel?: string;
}) {
  const [range, setRange] = useState<RangeKey>("30d");
  const headingId = useId();

  const days = RANGES.find((r) => r.key === range)?.days ?? 30;
  const lastDay = series?.throughDay ?? 0;
  const firstDay = lastDay - days + 1;
  const filteredPoints = useMemo(
    () => series?.points.filter((p) => p.day >= firstDay && p.day <= lastDay) ?? [],
    [series, firstDay, lastDay],
  );

  // No chart or fabricated trace when the archive cannot substantiate it.
  if (!series || series.points.length < 2) return null;
  const currencyLabel = series.currencyLabel;

  const amounts = filteredPoints.map((p) => p.amount);
  const minAmount = amounts.length ? Math.min(...amounts) : 0;
  const maxAmount = amounts.length ? Math.max(...amounts) : 0;
  // Pad the value axis to at least ±2% of the price so a tiny move (e.g. 0.4%) is not drawn as a cliff.
  const minSpan = Math.max(1, maxAmount * 0.04);
  const rawSpan = maxAmount - minAmount;
  const span = Math.max(rawSpan, minSpan);
  const axisMin = minAmount - (span - rawSpan) / 2;
  const latest = filteredPoints[filteredPoints.length - 1];
  const first = filteredPoints[0];
  const deltaPct = first && latest && filteredPoints.length >= 2
    ? ((latest.amount - first.amount) / first.amount) * 100 : null;

  const width = 640;
  const height = 200;
  const padLeft = 64;
  const padRight = 20;
  const padTop = 16;
  const padBottom = 28;

  // Scale the time axis to the days that actually have data, so a short history fills the chart
  // instead of being squeezed against the right edge of a 30/90-day frame.
  const domainStart = filteredPoints.length ? Math.min(firstDay + days - 1, filteredPoints[0].day) : firstDay;
  const domainDays = Math.max(1, lastDay - domainStart);
  const x = (day: number) =>
    filteredPoints.length < 2
      ? (padLeft + width - padRight) / 2
      : padLeft + ((day - domainStart) / domainDays) * (width - padLeft - padRight);
  const y = (amount: number) => height - padBottom - ((amount - axisMin) / span) * (height - padTop - padBottom);
  const segments = splitPriceGaps(filteredPoints);

  return (
    <section
      aria-labelledby={headingId}
      className="card mt-10 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id={headingId} className="flex items-center gap-2 text-base font-bold text-ink-950">
            <TrendingUp className="h-4 w-4 text-[#F26B1D]" />
            {title}
          </h2>
          <p className="mt-1 break-words text-xs text-steel-500">
            محصول مرجع: {series.label} · واحد مبنا: {currencyLabel} / {series.unit}
          </p>
          <p className="mt-1 [overflow-wrap:anywhere] text-xs text-steel-500">منبع ثبت‌شده: {series.source}</p>
          <p className="mt-1 text-xs text-steel-500">
            نرخ‌های فروش ثبت‌شده برای همین محصول‌اند، نه قیمت امروز. مالیات و محل تحویل جداگانه نمایش داده نمی‌شوند. فاصله یعنی برای آن روز در این سری نرخ ثبت نشده است.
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
                  ? "border-[#15181C] bg-[#15181C] text-white"
                  : "border-steel-300 bg-white text-steel-600 hover:border-[#15181C]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {latest && first ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-[#E6E7E8] bg-[#F4F4F2] p-3 text-xs sm:grid-cols-4">
            <div>
              <span className="text-[0.68rem] text-steel-500">آخرین نرخ بازه</span>
              <p className="mt-0.5 font-bold text-[#C2410C] tabular-nums">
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
              <p className="mt-0.5 font-bold text-[#15181C] tabular-nums" dir="ltr">
                {deltaPct === null ? "—" : `${deltaPct >= 0 ? "+" : ""}${deltaPct.toFixed(1)}%`}
              </p>
            </div>
          </div>
          {filteredPoints.length === 1 ? (
            <p className="mt-3 text-xs text-steel-600">فقط یک نرخ در این بازه ثبت شده است؛ روند قابل محاسبه نیست.</p>
          ) : null}
          <div className="mt-4 overflow-hidden rounded-md border border-[#2A2F36] bg-[#15181C] p-3" dir="ltr">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label={title}>
              {[axisMin + span, axisMin + span / 2, axisMin].map((value) => (
                <g key={value}>
                  <line x1={padLeft} y1={y(value)} x2={width - padRight} y2={y(value)} stroke="#353B43" strokeDasharray="4 4" />
                  <text x={padLeft - 8} y={y(value) + 4} textAnchor="end" fontSize="11" fill="#858D97">
                    {formatNumber(Math.round(value / 100) * 100)}
                  </text>
                </g>
              ))}
              {filteredPoints.length >= 2 ? (
                <>
                  <text x={padLeft} y={height - 8} textAnchor="start" fontSize="11" fill="#858D97">{first.dateLabel}</text>
                  <text x={width - padRight} y={height - 8} textAnchor="end" fontSize="11" fill="#858D97">{latest.dateLabel}</text>
                </>
              ) : null}
              {segments.filter((segment) => segment.length >= 2).map((segment) => (
                <polygon key={`area-${segment[0].id}`} fill="#F26B1D" fillOpacity="0.1" stroke="none"
                  points={[
                    `${x(segment[0].day)},${height - padBottom}`,
                    ...segment.map((point) => `${x(point.day)},${y(point.amount)}`),
                    `${x(segment[segment.length - 1].day)},${height - padBottom}`,
                  ].join(" ")} />
              ))}
              {segments.filter((segment) => segment.length >= 2).map((segment) => (
                <polyline key={segment[0].id} fill="none" stroke="#F26B1D" strokeWidth="2.5" strokeLinejoin="round"
                  points={segment.map((point) => `${x(point.day)},${y(point.amount)}`).join(" ")} />
              ))}
              {filteredPoints.map((point) => (
                <circle key={point.id} cx={x(point.day)} cy={y(point.amount)} r="4" fill="#15181C" stroke="#FF8A3D" strokeWidth="2">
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
        <p className="mt-4 rounded-md border border-[#E6E7E8] bg-[#F4F4F2] p-3 text-xs text-[#353B43]">
          در این بازه نرخ ثبت‌شده‌ای وجود ندارد. بازهٔ دیگری انتخاب کنید.
        </p>
      )}
      <Link
        href={quoteHref}
        rel={quoteHref.includes("?") ? "nofollow" : undefined}
        className="btn btn-primary mt-4 min-h-9 px-3.5 py-2 text-xs"
      >
        {ctaLabel}
      </Link>
    </section>
  );
}
