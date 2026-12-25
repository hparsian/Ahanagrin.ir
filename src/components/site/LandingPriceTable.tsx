import Link from "next/link";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { jalaliDay, type LandingPriceTable as LandingPriceTableData } from "@/lib/landing-prices";

type Props = {
  table: LandingPriceTableData;
  quoteHref: string;
};

/** جدول نرخ فعال روز برای صفحه‌های فرود؛ فقط وقتی نرخ معتبر وجود دارد رندر می‌شود. */
export function LandingPriceTable({ table, quoteHref }: Props) {
  return (
    <section
      id="today-prices"
      aria-labelledby="today-prices-heading"
      className="mb-6 min-w-0 rounded-xl border border-steel-200 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="today-prices-heading" className="text-lg font-bold text-ink-950">
          نرخ‌های فعال امروز{table.latestUpdatedAt ? ` ${jalaliDay(table.latestUpdatedAt)}` : ""}
        </h2>
        {table.updatedAtText ? (
          <p className="text-2xs text-steel-500">به‌روزرسانی: {table.updatedAtText}</p>
        ) : null}
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-sm">
          <thead>
            <tr className="border-b border-steel-200 text-right text-xs text-steel-500">
              <th scope="col" className="py-2 pe-3 font-semibold">محصول</th>
              <th scope="col" className="py-2 font-semibold">نرخ (بدون مالیات)</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.key} className="border-b border-steel-100 last:border-0">
                <td className="py-2 pe-3 leading-6">
                  <Link
                    href={`${PUBLIC_ROUTES.products}/${row.productSlug}`}
                    className="font-semibold text-ink-950 hover:underline"
                  >
                    {row.title}
                  </Link>
                  {row.subtitle ? <span className="block text-2xs text-steel-500">{row.subtitle}</span> : null}
                </td>
                <td className="whitespace-nowrap py-2 font-bold text-ink-950">{row.priceText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-2xs leading-6 text-steel-500">
        نرخ‌ها قیمت فروش قطعی نیستند و پس از پایان اعتبار به‌صورت خودکار حذف می‌شوند. قیمت نهایی پس از تأیید مقدار و مقصد تحویل اعلام می‌شود.
      </p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
        <Link href={quoteHref} className="text-[#2D4831] underline underline-offset-4">استعلام قیمت همین سفارش</Link>
        <Link href={PUBLIC_ROUTES.prices} className="text-[#2D4831] underline underline-offset-4">همهٔ نرخ‌های روز</Link>
      </div>
    </section>
  );
}
