import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { MarketReportView, reportSummary } from "@/components/site/MarketReportView";
import { JsonLd } from "@/components/ui/JsonLd";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { getMarketReport, getReportDays, parseReportSlug, type MarketReport } from "@/lib/market-report";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

function reportTitle(report: MarketReport): string {
  const moves: string[] = [];
  if (report.up.length) moves.push(`${formatNumber(report.up.length)} کالا گران`);
  if (report.down.length) moves.push(`${formatNumber(report.down.length)} کالا ارزان`);
  return `قیمت آهن امروز ${report.dateLabel}${moves.length ? `؛ ${moves.join("، ")}` : ""}`;
}

async function load(param: string) {
  const day = parseReportSlug(decodeURIComponent(param));
  if (day === null) return null;
  const report = await getMarketReport(day);
  return report;
}

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }): Promise<Metadata> {
  const report = await load((await params).date);
  if (!report) return { title: "گزارش یافت نشد", robots: { index: false, follow: false } };
  return buildMetadata({
    title: reportTitle(report),
    description: truncate(reportSummary(report), 160),
    path: `${PUBLIC_ROUTES.prices}/report/${report.slug}`,
    type: "article",
    publishedTime: report.firstAt.toISOString(),
    modifiedTime: report.updatedAt.toISOString(),
    keywords: ["قیمت آهن امروز", `قیمت آهن ${report.dateLabel}`, "گزارش بازار آهن", "قیمت روز آهن آلات"],
  });
}

export default async function MarketReportPage({ params }: { params: Promise<{ date: string }> }) {
  const report = await load((await params).date);
  if (!report) notFound();
  const days = await getReportDays();
  const index = days.findIndex((item) => item.day === report.day);
  const nextSlug = index > 0 ? days[index - 1].slug : null;
  const previousSlug = index >= 0 && index < days.length - 1 ? days[index + 1].slug : null;
  const title = reportTitle(report);
  const path = `${PUBLIC_ROUTES.prices}/report/${report.slug}`;

  return (
    <>
      <PageHero
        eyebrow="گزارش روزانهٔ بازار آهن"
        title={title}
        description={`نرخ ثبت‌شدهٔ ${formatNumber(report.rows.length)} کالا در ${report.dateLabel} با مقایسه نسبت به آخرین قیمت قبلی؛ همراه با بیشترین افزایش و کاهش قیمت روز.`}
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "قیمت روز", href: PUBLIC_ROUTES.prices },
          { name: "گزارش بازار", href: `${PUBLIC_ROUTES.prices}/report` },
          { name: report.dateLabel, href: path },
        ]}
        stat={{ label: "آخرین به‌روزرسانی", value: formatJalali(report.updatedAt, true) }}
      />
      <div className="container-page py-10">
        <MarketReportView report={report} previousSlug={previousSlug} nextSlug={nextSlug} />
      </div>
      <JsonLd
        id="market-report-schema"
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: title,
          description: truncate(reportSummary(report), 300),
          url: absoluteUrl(path),
          mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
          datePublished: report.firstAt.toISOString(),
          dateModified: report.updatedAt.toISOString(),
          image: [absoluteUrl("/opengraph-image")],
          author: { "@type": "Organization", name: "آهن آگرین" },
          publisher: { "@id": `${absoluteUrl("/")}#organization` },
          inLanguage: "fa-IR",
          articleSection: "قیمت روز آهن",
        }}
      />
    </>
  );
}
