import Link from "next/link";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";
import type { MarketReport, ReportRow } from "@/lib/market-report";

function changeText(row: ReportRow): string {
  if (row.change === null) return "جدید";
  if (row.change === 0) return "بدون تغییر";
  const sign = row.change > 0 ? "+" : "−";
  const percent = row.changePercent !== null ? ` (${sign}${formatNumber(Math.abs(row.changePercent), 1)}٪)` : "";
  return `${sign}${formatNumber(Math.abs(row.change))}${percent}`;
}

function changeClass(row: ReportRow): string {
  if (!row.change) return "text-[#5B6470]";
  return row.change > 0 ? "text-[#B42318]" : "text-[#067647]";
}

function RowsTable({ rows, caption }: { rows: ReportRow[]; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#CDD1D6] bg-white">
      <table className="w-full min-w-[560px] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-[#F4F4F2] text-right text-xs text-[#5B6470]">
          <tr>
            <th scope="col" className="px-3 py-2.5 font-semibold">کالا</th>
            <th scope="col" className="px-3 py-2.5 font-semibold">قیمت امروز (تومان)</th>
            <th scope="col" className="px-3 py-2.5 font-semibold">قیمت قبلی</th>
            <th scope="col" className="px-3 py-2.5 font-semibold">تغییر</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-t border-[#E4E6E9]">
              <td className="px-3 py-2.5">
                <Link href={`${PUBLIC_ROUTES.products}/${row.productSlug}`} className="font-medium text-[#15181C] hover:text-[#C2410C]">
                  {row.title}
                </Link>
                <span className="mr-1 text-xs text-[#858D97]">/ {row.unit}</span>
              </td>
              <td className="px-3 py-2.5 font-bold text-[#15181C]">{formatNumber(row.amount)}</td>
              <td className="px-3 py-2.5 text-[#5B6470]">{row.previous !== null ? formatNumber(row.previous) : "—"}</td>
              <td className={`px-3 py-2.5 font-semibold ${changeClass(row)}`}>{changeText(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** متن خبری خلاصهٔ روز؛ فقط از اعداد خود گزارش ساخته می‌شود. */
export function reportSummary(report: MarketReport): string {
  const parts = [
    `در گزارش بازار آهن ${report.dateLabel}، نرخ ${formatNumber(report.rows.length)} کالا در آهن آگرین به‌روزرسانی شد`,
  ];
  const changes: string[] = [];
  if (report.up.length) changes.push(`${formatNumber(report.up.length)} کالا گران‌تر`);
  if (report.down.length) changes.push(`${formatNumber(report.down.length)} کالا ارزان‌تر`);
  if (report.unchangedCount) changes.push(`${formatNumber(report.unchangedCount)} کالا بدون تغییر`);
  if (changes.length) parts.push(`؛ نسبت به آخرین نرخ قبلی ${changes.join("، ")} بود`);
  let text = `${parts.join("")}.`;
  const topUp = report.up[0];
  const topDown = report.down[0];
  if (topUp?.changePercent) text += ` بیشترین افزایش مربوط به ${topUp.title} با ${formatNumber(topUp.changePercent, 1)}٪ بود.`;
  if (topDown?.changePercent) text += ` بیشترین کاهش را ${topDown.title} با ${formatNumber(Math.abs(topDown.changePercent), 1)}٪ داشت.`;
  return text;
}

export function MarketReportView({
  report,
  previousSlug,
  nextSlug,
}: {
  report: MarketReport;
  previousSlug: string | null;
  nextSlug: string | null;
}) {
  const groups = new Map<string, { slug: string; rows: ReportRow[] }>();
  for (const row of report.rows) {
    const group = groups.get(row.categoryName) ?? { slug: row.categorySlug, rows: [] };
    group.rows.push(row);
    groups.set(row.categoryName, group);
  }
  const reportBase = `${PUBLIC_ROUTES.prices}/report`;

  return (
    <div className="space-y-10">
      <section className="rounded-xl border border-[#CDD1D6] bg-white p-5 text-sm leading-8 text-[#15181C]">
        <p>{reportSummary(report)}</p>
        <p className="mt-2 text-xs text-[#5B6470]">
          آخرین به‌روزرسانی: {formatJalali(report.updatedAt, true)} · قیمت‌ها بدون ارزش افزوده و برای بازار تهران است؛ قیمت
          قطعی پس از تأیید مقدار، کارخانه و مقصد اعلام می‌شود.
        </p>
      </section>

      {report.up.length ? (
        <section aria-labelledby="report-up">
          <h2 id="report-up" className="mb-3 text-lg font-bold text-[#15181C]">بیشترین افزایش قیمت امروز</h2>
          <RowsTable rows={report.up.slice(0, 10)} caption="بیشترین افزایش قیمت" />
        </section>
      ) : null}

      {report.down.length ? (
        <section aria-labelledby="report-down">
          <h2 id="report-down" className="mb-3 text-lg font-bold text-[#15181C]">بیشترین کاهش قیمت امروز</h2>
          <RowsTable rows={report.down.slice(0, 10)} caption="بیشترین کاهش قیمت" />
        </section>
      ) : null}

      {[...groups.entries()].map(([name, group]) => (
        <section key={name} aria-labelledby={`report-${group.slug}`}>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id={`report-${group.slug}`} className="text-lg font-bold text-[#15181C]">قیمت {name} در {report.dateLabel}</h2>
            <Link href={`${PUBLIC_ROUTES.prices}/${group.slug}`} className="text-xs font-semibold text-[#C2410C] hover:underline">
              قیمت لحظه‌ای {name}
            </Link>
          </div>
          <RowsTable rows={group.rows} caption={`قیمت ${name}`} />
        </section>
      ))}

      <nav className="flex flex-wrap justify-between gap-3 border-t border-[#CDD1D6] pt-6 text-sm" aria-label="گزارش‌های دیگر">
        {previousSlug ? (
          <Link href={`${reportBase}/${previousSlug}`} className="font-semibold text-[#C2410C] hover:underline">
            → گزارش روز قبل
          </Link>
        ) : <span />}
        <Link href={reportBase} className="font-semibold text-[#C2410C] hover:underline">بایگانی گزارش‌های بازار</Link>
        {nextSlug ? (
          <Link href={`${reportBase}/${nextSlug}`} className="font-semibold text-[#C2410C] hover:underline">
            گزارش روز بعد ←
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
