import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { LandingPriceTable } from "@/components/site/LandingPriceTable";
import { PriceTrendChart } from "@/components/site/PriceTrendChart";
import { JsonLd } from "@/components/ui/JsonLd";
import { getCategories } from "@/lib/catalog";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { getLandingPriceTable, groupPriceTitle, jalaliDay } from "@/lib/landing-prices";
import { getReferencePriceHistory } from "@/lib/price-history";
import { buildMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { paramToSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

/** بیشترین ردیف جدول قیمت هر گروه؛ همهٔ سایزهای قیمت‌دار یک گروه در این سقف جا می‌شوند. */
const GROUP_PRICE_ROWS = 200;

async function loadGroup(param: string) {
  const slug = paramToSlug(param);
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);
  if (!category) return null;
  const settings = await getSettings();
  const table = await getLandingPriceTable(
    { productSlugs: [], categorySlugs: [category.slug], limit: GROUP_PRICE_ROWS },
    settings,
  ).catch(() => null);
  return { category, settings, table };
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const group = await loadGroup((await params).category);
  if (!group) return { title: "صفحه یافت نشد", robots: { index: false, follow: false } };
  const { category, table } = group;
  const latest = table?.latestUpdatedAt ?? null;
  const count = table?.rows.length ?? 0;
  return buildMetadata({
    title: groupPriceTitle(category.name, latest),
    description: latest
      ? `جدول قیمت روز ${category.name} به تاریخ ${jalaliDay(latest)}: ${count.toLocaleString("fa-IR")} سایز و ضخامت با نرخ به‌روز، واحد فروش و زمان اعتبار؛ استعلام سریع برای مقدار و مقصد شما.`
      : `قیمت روز ${category.name} در آهن آگرین: نرخ این گروه پس از به‌روزرسانی ربات قیمت همراه با تاریخ منتشر می‌شود؛ تا آن زمان از فرم استعلام استفاده کنید.`,
    path: `${PUBLIC_ROUTES.prices}/${category.slug}`,
    keywords: [`قیمت ${category.name}`, `قیمت ${category.name} امروز`, `قیمت روز ${category.name}`],
    // بدون نرخ فعال، صفحهٔ کم‌محتوا ایندکس نمی‌شود تا با صفحهٔ دسته‌بندی رقابت نکند.
    noindex: !table,
  });
}

export default async function GroupPricePage({ params }: { params: Promise<{ category: string }> }) {
  const group = await loadGroup((await params).category);
  if (!group) notFound();
  const { category, settings, table } = group;
  const latest = table?.latestUpdatedAt ?? null;
  const title = groupPriceTitle(category.name, latest);
  const categoryHref = `${PUBLIC_ROUTES.products}/category/${category.slug}`;
  const quoteHref = `${PUBLIC_ROUTES.quote}?category=${encodeURIComponent(category.slug)}`;
  const history = settings.pricesEnabled ? await getReferencePriceHistory([category.slug]).catch(() => null) : null;
  const otherGroups = (await getCategories()).filter((item) => item.slug !== category.slug);

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "قیمت روز", href: PUBLIC_ROUTES.prices },
    { name: category.name, href: `${PUBLIC_ROUTES.prices}/${category.slug}` },
  ];

  return (
    <>
      <PageHero
        eyebrow="قیمت روز گروه"
        title={title}
        description={
          table
            ? `نرخ‌های فعال ${category.name} با تاریخ و ساعت آخرین به‌روزرسانی. قیمت‌ها بدون مالیات بر ارزش افزوده و برای بازار تهران است؛ قیمت قطعی پس از تأیید مقدار، کارخانه و مقصد تحویل اعلام می‌شود.`
            : `در حال حاضر نرخ معتبر و تاریخ‌دار برای ${category.name} منتشر نشده است. قیمت روز را از فرم استعلام دریافت کنید.`
        }
        breadcrumbs={breadcrumbs}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card">
            <p className="text-2xs text-steel-400">آخرین به‌روزرسانی</p>
            <p className="mt-1 font-semibold text-ink-950">{table?.updatedAtText ?? "بر اساس استعلام"}</p>
          </div>
        }
      />

      <div className="container-page py-10">
        {table ? (
          <LandingPriceTable table={table} quoteHref={quoteHref} />
        ) : (
          <div className="rounded-xl border border-steel-200 bg-white p-6 text-sm leading-7 text-ink-950">
            <p>برای {category.name} امروز نرخ فعال منتشر نشده است.</p>
            <Link href={quoteHref} className="mt-3 inline-block font-semibold text-[#2D4831] hover:underline">
              درخواست استعلام قیمت {category.name}
            </Link>
          </div>
        )}

        {history ? (
          <div className="mt-8">
            <PriceTrendChart title={`نمودار روند قیمت ${category.name}`} series={history} quoteHref={quoteHref} />
          </div>
        ) : null}

        <section className="mt-10 border-t border-[#CFD2C8] pt-8" aria-labelledby="group-links">
          <h2 id="group-links" className="text-base font-bold text-[#111412]">
            مشخصات و خرید {category.name}
          </h2>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <Link href={categoryHref} className="font-semibold text-[#2D4831] hover:underline">
              همهٔ محصولات {category.name}
            </Link>
            <span className="text-[#858B87]">·</span>
            <Link href={quoteHref} className="font-semibold text-[#2D4831] hover:underline">
              استعلام قیمت برای مقدار و مقصد شما
            </Link>
            <span className="text-[#858B87]">·</span>
            <Link href={PUBLIC_ROUTES.prices} className="font-semibold text-[#2D4831] hover:underline">
              قیمت روز همهٔ آهن آلات
            </Link>
          </div>
        </section>

        {otherGroups.length ? (
          <section className="mt-8" aria-labelledby="other-groups">
            <h2 id="other-groups" className="text-base font-bold text-[#111412]">
              قیمت روز گروه‌های دیگر
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {otherGroups.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`${PUBLIC_ROUTES.prices}/${item.slug}`}
                    className="inline-block rounded-full border border-[#CFD2C8] bg-[#F7F7F3] px-3 py-1.5 text-xs font-medium text-[#2D4831] hover:bg-white"
                  >
                    قیمت {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <JsonLd
        id="group-price-schema"
        data={collectionPageJsonLd({
          name: title,
          description: `قیمت روز ${category.name} در آهن آگرین`,
          path: `${PUBLIC_ROUTES.prices}/${category.slug}`,
          items: (table?.rows ?? []).map((row) => ({ name: row.title, href: `${PUBLIC_ROUTES.products}/${row.productSlug}` })),
        })}
      />
    </>
  );
}
