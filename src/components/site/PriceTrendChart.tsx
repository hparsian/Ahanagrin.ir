"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TrendingUp, Calendar, Info } from "lucide-react";
import type { PriceHistoryPoint } from "@/lib/price-history";
import { formatNumber } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";

type RangeKey = "7d" | "30d" | "90d" | "all";

const RANGES: { key: RangeKey; label: string; days: number | null }[] = [
  { key: "7d", label: "۷ روز اخیر", days: 7 },
  { key: "30d", label: "۳۰ روز اخیر", days: 30 },
  { key: "90d", label: "۹۰ روز اخیر", days: 90 },
  { key: "all", label: "همهٔ داده‌ها", days: null },
];

export function PriceTrendChart({
  title,
  points,
  currencyLabel = "تومان",
  quoteHref = PUBLIC_ROUTES.quote,
  ctaLabel = "دریافت نرخ روز محصول ←",
}: {
  title: string;
  points: PriceHistoryPoint[];
  currencyLabel?: string;
  quoteHref?: string;
  ctaLabel?: string;
}) {
  const [range, setRange] = useState<RangeKey>("30d");

  const filteredPoints = useMemo(() => {
    const cfg = RANGES.find((r) => r.key === range);
    if (!cfg?.days || !points.length) return points;
    const latestMs = Math.max(...points.map((p) => new Date(p.effectiveAtIso).getTime()));
    const cutoff = latestMs - cfg.days * 86_400_000;
    const subset = points.filter((p) => new Date(p.effectiveAtIso).getTime() >= cutoff);
    return subset.length ? subset : points;
  }, [points, range]);

  // بدون دادهٔ تاریخی واقعی، هیچ نمودار ساختگی تولید نمی‌شود
  if (!points.length) {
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
              در حال حاضر نرخ‌های این گروه به‌صورت استعلامی اعلام می‌شوند و دادهٔ تاریخی منتشرشده برای رسم نمودار ثبت
              نشده است.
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
  const minAmount = Math.min(...amounts);
  const maxAmount = Math.max(...amounts);
  const span = maxAmount - minAmount || Math.max(1, maxAmount * 0.1);
  const latest = filteredPoints[filteredPoints.length - 1];
  const first = filteredPoints[0];
  const deltaPct = first.amount > 0 ? ((latest.amount - first.amount) / first.amount) * 100 : 0;

  const width = 640;
  const height = 200;
  const padX = 20;
  const padY = 20;

  const coords = filteredPoints.map((pt, idx) => {
    const x =
      filteredPoints.length === 1
        ? width / 2
        : padX + (idx / (filteredPoints.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (pt.amount - minAmount) / span) * (height - padY * 2);
    return { x, y, pt };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");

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
            واحد مبنا: {currencyLabel} / {latest.unit}
            {latest.source ? ` · منبع: ${latest.source}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="انتخاب بازه زمانی نمودار">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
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

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-[#F0F0E9] p-3 text-xs sm:grid-cols-4">
        <div>
          <span className="text-[0.68rem] text-steel-500">آخرین نرخ ثبت‌شده</span>
          <p className="mt-0.5 font-bold text-ink-950 tabular-nums">
            {formatNumber(latest.amount)} {currencyLabel}
          </p>
        </div>
        <div>
          <span className="text-[0.68rem] text-steel-500">تاریخ آخرین داده</span>
          <p className="mt-0.5 flex items-center gap-1 font-medium text-ink-900">
            <Calendar className="h-3 w-3 text-steel-500" />
            {latest.effectiveAtLabel}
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
            {deltaPct >= 0 ? `+${deltaPct.toFixed(1)}%` : `${deltaPct.toFixed(1)}%`}
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-steel-100 bg-[#FAFBF7] p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label={title}>
          <line x1={padX} y1={padY} x2={width - padX} y2={padY} stroke="#CFD2C8" strokeDasharray="4 4" />
          <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} stroke="#CFD2C8" strokeDasharray="4 4" />
          <line
            x1={padX}
            y1={height - padY}
            x2={width - padX}
            y2={height - padY}
            stroke="#CFD2C8"
            strokeDasharray="4 4"
          />
          {coords.length >= 2 ? (
            <polyline fill="none" stroke="#24382F" strokeWidth="2.5" points={polylinePoints} />
          ) : null}
          {coords.map(({ x, y, pt }) => (
            <circle key={pt.id} cx={x} cy={y} r="4" fill="#9BBE72" stroke="#111412" strokeWidth="1.5">
              <title>{`${pt.effectiveAtLabel}: ${formatNumber(pt.amount)} ${currencyLabel} (${pt.productName})`}</title>
            </circle>
          ))}
        </svg>
        <div className="mt-2 flex justify-between text-[0.68rem] text-steel-500">
          <span>{first.effectiveAtLabel}</span>
          <span>{latest.effectiveAtLabel}</span>
        </div>
      </div>
    </section>
  );
}
