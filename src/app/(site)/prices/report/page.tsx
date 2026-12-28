import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { reportSummary } from "@/components/site/MarketReportView";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali } from "@/lib/format";
import { getMarketReport, getReportDays } from "@/lib/market-report";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const days = await getReportDays();
  const latest = days[0];
  return buildMetadata({
    title: latest ? `گزارش روزانهٔ بازار آهن | آخرین گزارش ${latest.dateLabel}` : "گزارش روزانهٔ بازار آهن",
    description:
      "گزارش هر روز بازار آهن در آهن آگرین: قیمت ثبت‌شدهٔ ورق، پروفیل، تیرآهن، میلگرد و لوله، بیشترین افزایش و کاهش قیمت و مقایسه با روز قبل.",
    path: `${PUBLIC_ROUTES.prices}/report`,
    keywords: ["گزارش بازار آهن", "قیمت آهن امروز", "تغییرات قیمت آهن"],
  });
}

export default async function MarketReportIndexPage() {
  const days = await getReportDays();
  const latest = days[0] ? await getMarketReport(days[0].day) : null;
  const reportBase = `${PUBLIC_ROUTES.prices}/report`;

  return (
    <>
      <PageHero
        eyebrow="گزارش روزانهٔ بازار آهن"
        title="گزارش روزانهٔ بازار آهن"
        description="هر روز با به‌روزرسانی ربات قیمت، گزارش آن روز با قیمت‌های ثبت‌شده و تغییرات نسبت به روز قبل منتشر می‌شود."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "قیمت روز", href: PUBLIC_ROUTES.prices },
          { name: "گزارش بازار", href: reportBase },
        ]}
        stat={{ label: "آخرین به‌روزرسانی", value: latest ? formatJalali(latest.updatedAt, true) : "—" }}
      />
      <div className="container-page space-y-10 py-10">
        {latest ? (
          <section aria-labelledby="latest-report">
            <h2 id="latest-report" className="mb-4 text-xl font-bold text-[#15181C]">
              <Link href={`${reportBase}/${latest.slug}`} className="hover:text-[#C2410C]">
                گزارش {latest.dateLabel}
              </Link>
            </h2>
            <p className="rounded-xl border border-[#CDD1D6] bg-white p-5 text-sm leading-8 text-[#15181C]">{reportSummary(latest)}</p>
            <Link href={`${reportBase}/${latest.slug}`} className="mt-3 inline-block text-sm font-semibold text-[#C2410C] hover:underline">
              مشاهدهٔ جدول کامل قیمت‌های {latest.dateLabel}
            </Link>
          </section>
        ) : (
          <p className="text-sm text-[#5B6470]">هنوز گزارشی منتشر نشده است.</p>
        )}
        {days.length > 1 ? (
          <section aria-labelledby="report-archive">
            <h2 id="report-archive" className="mb-3 text-lg font-bold text-[#15181C]">بایگانی گزارش‌ها</h2>
            <ul className="flex flex-wrap gap-2">
              {days.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`${reportBase}/${item.slug}`}
                    className="inline-block rounded-full border border-[#CDD1D6] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C]"
                  >
                    قیمت آهن {item.dateLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
