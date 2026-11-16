import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { displayPrice, type ProductCardData } from "@/lib/catalog";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "قیمت روز آهن آلات | استعلام قیمت پروفیل و ورق",
  description:
    "صفحهٔ قیمت آهن آگرین: قیمت‌های منتشرشده همراه با تاریخ به‌روزرسانی، واحد و منبع؛ و برای محصولات استعلامی، مسیر دریافت قیمت روز پروفیل، ورق، تیرآهن و میلگرد.",
  path: "/prices",
});

export default async function PricesPage() {
  const settings = await getSettings();
  const rows = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    take: 200,
    select: {
      id: true,
      slug: true,
      name: true,
      unitOfSale: true,
      priceMode: true,
      priceAmount: true,
      priceUnit: true,
      pricePublished: true,
      priceUpdatedAt: true,
      priceSource: true,
      category: { select: { name: true, slug: true, iconKey: true } },
      images: { select: { url: true, alt: true }, take: 1 },
      availability: true,
      dimensions: true,
      brand: true,
      standard: true,
      featured: true,
    },
  });

  const items = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    unitOfSale: row.unitOfSale,
    priceMode: row.priceMode,
    priceAmount: row.priceAmount == null ? null : String(row.priceAmount),
    priceUnit: row.priceUnit,
    pricePublished: row.pricePublished,
    priceUpdatedAt: row.priceUpdatedAt,
    category: row.category,
    image: row.images[0] ?? null,
    availability: row.availability,
    dimensions: row.dimensions,
    brand: row.brand,
    standard: row.standard,
    featured: row.featured,
  })) as (ProductCardData & { priceSource?: string | null })[];

  const published = items.filter(
    (item) => settings.pricesEnabled && item.priceMode === "FIXED" && item.pricePublished && item.priceAmount,
  );
  const quoteOnly = items.filter((item) => !published.some((p) => p.id === item.id));
  const lastUpdate = published
    .map((item) => item.priceUpdatedAt)
    .filter((date): date is Date => Boolean(date))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return (
    <>
      <PageHero
        eyebrow="قیمت"
        title="قیمت روز آهن آلات و مقاطع فولادی"
        description="قیمت آهن آلات روزانه و بر اساس کارخانه، مقدار سفارش، تاریخ و مقصد تحویل تغییر می‌کند. در این صفحه فقط قیمت‌هایی نمایش داده می‌شود که با تاریخ، واحد و منبع ثبت شده باشند."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "قیمت روز", href: "/prices" },
        ]}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card">
            <p className="text-2xs text-steel-400">آخرین به‌روزرسانی قیمت منتشرشده</p>
            <p className="mt-1 font-semibold text-ink-950">
              {lastUpdate ? formatJalali(lastUpdate, true) : "هنوز قیمتی منتشر نشده است"}
            </p>
          </div>
        }
      />

      <div className="container-page py-10">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs leading-7 text-amber-900">
          <p className="font-semibold">پیش از استناد به هر عدد، این نکته را بخوانید</p>
          <p className="mt-1">
            {settings.priceDisclaimer ??
              "قیمت‌های این صفحه، قیمت فروش قطعی نیستند. قیمت نهایی پس از تأیید مقدار، کارخانه، استاندارد و مقصد تحویل اعلام می‌شود. قیمت‌هایی که از بازهٔ مجاز قدیمی‌تر باشند به‌صراحت به‌عنوان «قیمت کهنه» علامت‌گذاری می‌شوند."}
          </p>
          {!settings.pricesEnabled ? (
            <p className="mt-2 font-medium">
              سامانهٔ قیمت روز در حال حاضر غیرفعال است؛ همهٔ محصولات از طریق استعلام قیمت‌گذاری می‌شوند.
            </p>
          ) : null}
        </div>

        <section className="mt-8" aria-labelledby="published-prices">
          <h2 id="published-prices" className="text-lg">
            قیمت‌های منتشرشده
          </h2>
          {published.length ? (
            <div className="mt-4 overflow-x-auto rounded-xl border border-steel-200">
              <table className="w-full min-w-[46rem] text-xs">
                <caption className="sr-only">جدول قیمت منتشرشدهٔ محصولات</caption>
                <thead className="bg-steel-50 text-steel-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start font-medium">محصول</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">گروه</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">قیمت</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">واحد</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">آخرین به‌روزرسانی</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">اقدام</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-100">
                  {published.map((item) => {
                    const price = displayPrice(item, settings);
                    return (
                      <tr key={item.id} className="hover:bg-steel-50/50">
                        <td className="px-4 py-3">
                          <Link href={`/products/${item.slug}`} className="font-medium text-ink-900 hover:text-ember-700">
                            {item.name}
                          </Link>
                          {item.dimensions ? <p className="mt-0.5 text-2xs text-steel-400">{item.dimensions}</p> : null}
                        </td>
                        <td className="px-4 py-3 text-steel-600">{item.category.name}</td>
                        <td className={`px-4 py-3 font-semibold ${price.kind === "stale" ? "text-amber-700" : "text-ink-900"}`}>
                          {price.text}
                          {price.kind === "stale" ? (
                            <span className="mt-0.5 block text-2xs font-normal text-amber-600">قیمت کهنه — استعلام کنید</span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-steel-600">{item.priceUnit ?? item.unitOfSale}</td>
                        <td className="px-4 py-3 text-steel-500">
                          {item.priceUpdatedAt ? formatJalali(item.priceUpdatedAt, true) : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/quote?product=${item.slug}`} className="text-2xs font-medium text-ember-700 hover:underline">
                            استعلام
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-steel-300 p-8 text-center">
              <p className="text-sm text-steel-600">
                در حال حاضر قیمت منتشرشده‌ای برای این محصولات ثبت نشده است.
              </p>
              <p className="mt-2 text-xs text-steel-500">
                قیمت روز آهن آلات با نوسان بازار تغییر می‌کند؛ برای دریافت قیمت دقیق، استعلام ثبت کنید یا با واحد
                فروش تماس بگیرید.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <ButtonLink href={PUBLIC_ROUTES.quote}>درخواست استعلام قیمت</ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.contact} variant="outline">
                  تماس با فروش
                </ButtonLink>
              </div>
            </div>
          )}
        </section>

        <section className="mt-10" aria-labelledby="quote-products">
          <div className="flex items-end justify-between border-b border-steel-200 pb-3">
            <div>
              <h2 id="quote-products" className="text-lg">
                محصولات استعلامی
              </h2>
              <p className="mt-1 text-xs text-steel-500">
                {formatNumber(quoteOnly.length)} محصول در این فهرست؛ قیمت پس از بررسی سفارش اعلام می‌شود.
              </p>
            </div>
            <Link href="/products" className="text-xs text-steel-500 hover:text-ember-700">
              کاتالوگ کامل
            </Link>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {quoteOnly.slice(0, 30).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-steel-200 px-4 py-3">
                <div className="min-w-0">
                  <Link href={`/products/${item.slug}`} className="block truncate text-xs font-medium text-ink-900 hover:text-ember-700">
                    {item.name}
                  </Link>
                  <p className="mt-0.5 truncate text-2xs text-steel-400">{item.category.name}</p>
                </div>
                <Link href={`/quote?product=${item.slug}`} className="shrink-0 rounded-lg bg-steel-100 px-2.5 py-1.5 text-2xs text-steel-700 hover:bg-ember-50 hover:text-ember-700">
                  استعلام
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 border-t border-steel-200 pt-8" aria-labelledby="price-method">
          <h2 id="price-method" className="text-lg">
            قیمت آهن آلات چگونه تعیین می‌شود؟
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "تاریخ استعلام", b: "قیمت فولاد در بازار روزانه تغییر می‌کند؛ قیمت دیروز، مبنای امروز نیست." },
              { t: "کارخانه و استاندارد", b: "محصول کارخانه‌های مختلف با استانداردهای متفاوت، قیمت متفاوتی دارد." },
              { t: "مقدار سفارش", b: "خرید یک شاخه با خرید چند تن، شرایط قیمتی و حمل متفاوتی دارد." },
              { t: "مقصد تحویل", b: "هزینهٔ حمل و روش بارگیری در قیمت نهایی اثر دارد." },
            ].map((item) => (
              <div key={item.t} className="rounded-xl border border-steel-200 p-4">
                <h3 className="text-sm font-semibold text-ink-950">{item.t}</h3>
                <p className="mt-1.5 text-xs leading-6 text-steel-600">{item.b}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
