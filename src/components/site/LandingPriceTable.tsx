import Link from "next/link";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { jalaliDay, type LandingPriceTable as LandingPriceTableData } from "@/lib/landing-prices";

type Props = {
  table: LandingPriceTableData;
  quoteHref: string;
  sheets?: boolean;
};

/** جدول نرخ فعال روز برای صفحه‌های فرود؛ فقط وقتی نرخ معتبر وجود دارد رندر می‌شود. */
export function LandingPriceTable({ table, quoteHref, sheets }: Props) {
  return (
    <section
      id="today-prices"
      aria-labelledby="today-prices-heading"
      className="card mb-6 min-w-0 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="today-prices-heading" className="text-lg font-bold text-ink-950">
          نرخ‌های فعال امروز{table.latestUpdatedAt ? ` ${jalaliDay(table.latestUpdatedAt)}` : ""}
        </h2>
        {table.updatedAtText ? (
          <p className="text-2xs text-steel-500">به‌روزرسانی: {table.updatedAtText}</p>
        ) : null}
      </div>
      <div className="mt-4 overflow-x-auto rounded-md border border-[#CDD1D6]">
        <table className="data-table min-w-[28rem]">
          <thead>
            <tr>
              <th scope="col">محصول</th>
              <th scope="col">نرخ (بدون مالیات)</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.key}>
                <td className="leading-6">
                  <Link
                    href={`${PUBLIC_ROUTES.products}/${row.productSlug}`}
                    className="font-semibold text-ink-950 hover:underline"
                  >
                    {row.title}
                  </Link>
                  {row.subtitle ? <span className="block text-2xs text-steel-500">{row.subtitle}</span> : null}
                </td>
                <td className="data-price whitespace-nowrap">{row.priceText}
                  {sheets && row.sheetEstimate && <span className="block text-xs">هر برگ حدود {row.sheetEstimate}</span>}
                  {sheets && row.updatedAt && <span className="block text-2xs text-steel-500">{jalaliDay(row.updatedAt)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-2xs leading-6 text-steel-500">
        نرخ‌ها قیمت فروش قطعی نیستند و پس از پایان اعتبار به‌صورت خودکار حذف می‌شوند. قیمت نهایی پس از تأیید مقدار و مقصد تحویل اعلام می‌شود.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link href={quoteHref} className="btn btn-primary min-h-9 px-3.5 py-2 text-xs">استعلام قیمت همین سفارش</Link>
        <Link href={PUBLIC_ROUTES.prices} className="btn btn-secondary min-h-9 px-3.5 py-2 text-xs">همهٔ نرخ‌های روز</Link>
      </div>
    </section>
  );
}
