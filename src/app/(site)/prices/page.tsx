import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { breadcrumbJsonLd, buildMetadata, collectionPageJsonLd } from "@/lib/seo";
import { displayPrice, getCategories, type ProductCardData } from "@/lib/catalog";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFacet = Boolean(params.category || params.q);
  return buildMetadata({
    title: "قیمت روز آهن آلات | استعلام قیمت پروفیل و ورق",
    description:
      "صفحهٔ قیمت آهن آگرین: قیمت‌های منتشرشده همراه با تاریخ به‌روزرسانی، واحد و منبع؛ و برای محصولات استعلامی، مسیر دریافت قیمت روز پروفیل، ورق، تیرآهن و میلگرد.",
    path: "/prices",
    noindex: hasFacet,
  });
}

type PublishedRow = {
  id: string;
  productSlug: string;
  variantSku?: string;
  title: string;
  subtitle?: string | null;
  categoryName: string;
  categorySlug: string;
  priceText: string;
  unit: string;
  source?: string | null;
  updatedAt: Date | null;
};

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const categoryFilter = (params.category ?? "").trim() || undefined;

  const [settings, categories, rows] = await Promise.all([
    getSettings(),
    getCategories(),
    prisma.product.findMany({
      where: {
        isActive: true,
        ...(categoryFilter ? { category: { slug: categoryFilter, isActive: true } } : {}),
      },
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
        priceExpiresAt: true,
        priceSource: true,
        category: { select: { id: true, name: true, slug: true, iconKey: true } },
        images: { select: { url: true, alt: true }, take: 1 },
        availability: true,
        dimensions: true,
        brand: true,
        standard: true,
        featured: true,
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          select: {
            id: true,
            sku: true,
            displayTitle: true,
            dimensions: true,
            manufacturer: true,
            unitOfSale: true,
            priceMode: true,
            priceAmount: true,
            priceUnit: true,
            pricePublished: true,
            priceUpdatedAt: true,
            priceExpiresAt: true,
            priceSource: true,
          },
        },
        _count: { select: { variants: { where: { isActive: true } } } },
      },
    }),
  ]);

  const qLower = q.toLowerCase();
  const matchesTerm = (text: (string | null | undefined)[]) =>
    !qLower || text.some((part) => (part ?? "").toLowerCase().includes(qLower));

  const publishedRows: PublishedRow[] = [];
  const quoteProducts: ProductCardData[] = [];

  for (const row of rows) {
    const baseProduct: ProductCardData = {
      id: row.id,
      slug: row.slug,
      name: row.name,
      brand: row.brand,
      standard: row.standard,
      dimensions: row.dimensions,
      unitOfSale: row.unitOfSale,
      availability: row.availability,
      priceMode: row.priceMode,
      priceAmount: row.priceAmount == null ? null : String(row.priceAmount),
      priceUnit: row.priceUnit,
      pricePublished: row.pricePublished,
      priceUpdatedAt: row.priceUpdatedAt,
      priceExpiresAt: row.priceExpiresAt ?? null,
      category: row.category,
      image: row.images[0] ?? null,
      featured: row.featured,
      variantCount: row._count?.variants ?? row.variants.length,
    };

    let productHasPublishedVariant = false;

    for (const v of row.variants) {
      const vp = displayPrice(
        {
          priceMode: v.priceMode,
          pricePublished: v.pricePublished,
          priceAmount: v.priceAmount == null ? null : String(v.priceAmount),
          priceUpdatedAt: v.priceUpdatedAt,
          priceExpiresAt: v.priceExpiresAt ?? null,
          priceUnit: v.priceUnit,
        },
        settings,
      );
      if (vp.kind === "price") {
        productHasPublishedVariant = true;
        if (matchesTerm([row.name, v.displayTitle, v.sku, v.dimensions, v.manufacturer, row.category.name])) {
          publishedRows.push({
            id: v.id,
            productSlug: row.slug,
            variantSku: v.sku,
            title: `${row.name} — ${v.displayTitle}`,
            subtitle: [v.dimensions, v.manufacturer, `SKU: ${v.sku}`].filter(Boolean).join(" · "),
            categoryName: row.category.name,
            categorySlug: row.category.slug,
            priceText: vp.text,
            unit: v.priceUnit ?? v.unitOfSale,
            source: v.priceSource,
            updatedAt: v.priceUpdatedAt,
          });
        }
      }
    }

    const basePrice = displayPrice(baseProduct, settings);
    if (!productHasPublishedVariant && basePrice.kind === "price") {
      if (matchesTerm([row.name, row.dimensions, row.brand, row.standard, row.category.name])) {
        publishedRows.push({
          id: row.id,
          productSlug: row.slug,
          title: row.name,
          subtitle: [row.dimensions, row.brand, row.standard].filter(Boolean).join(" · "),
          categoryName: row.category.name,
          categorySlug: row.category.slug,
          priceText: basePrice.text,
          unit: row.priceUnit ?? row.unitOfSale,
          source: row.priceSource,
          updatedAt: row.priceUpdatedAt,
        });
      }
    } else if (!productHasPublishedVariant) {
      const variantTerms = row.variants.flatMap((v) => [v.displayTitle, v.sku, v.dimensions]);
      if (matchesTerm([row.name, row.dimensions, row.brand, row.standard, row.category.name, ...variantTerms])) {
        quoteProducts.push(baseProduct);
      }
    }
  }

  const lastUpdate = publishedRows
    .map((item) => item.updatedAt)
    .filter((date): date is Date => Boolean(date))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "قیمت روز", href: "/prices" },
  ];

  return (
    <>
      <PageHero
        eyebrow="قیمت"
        title="قیمت روز آهن آلات و مقاطع فولادی"
        description="قیمت آهن آلات روزانه و بر اساس کارخانه، مقدار سفارش، تاریخ و مقصد تحویل تغییر می‌کند. در این صفحه فقط قیمت‌هایی نمایش داده می‌شود که دارای اعتبار فعال، تاریخ، واحد و منبع ثبت‌شده باشند."
        breadcrumbs={breadcrumbs}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card">
            <p className="text-2xs text-steel-400">آخرین به‌روزرسانی قیمت منتشرشده</p>
            <p className="mt-1 font-semibold text-ink-950">
              {lastUpdate ? formatJalali(lastUpdate, true) : "همهٔ اقلام در وضعیت استعلامی"}
            </p>
          </div>
        }
      />

      <div className="container-page py-10">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs leading-7 text-amber-900">
          <p className="font-semibold">پیش از استناد به هر عدد، این نکته را بخوانید</p>
          <p className="mt-1">
            {settings.priceDisclaimer ??
              "قیمت‌های این صفحه، قیمت فروش قطعی نیستند. قیمت نهایی پس از تأیید مقدار، کارخانه، استاندارد و مقصد تحویل اعلام می‌شود. قیمت‌های منقضی‌شده به‌صورت خودکار به وضعیت «جهت استعلام قیمت تماس بگیرید» بازمی‌گردند."}
          </p>
          {!settings.pricesEnabled ? (
            <p className="mt-2 font-medium">
              انتشار مستقیم قیمت در حال حاضر غیرفعال است؛ همهٔ محصولات از طریق استعلام قیمت‌گذاری می‌شوند.
            </p>
          ) : null}
        </div>

        {/* فیلتر گروه و جست‌وجو در جدول قیمت و اقلام استعلامی */}
        <form action="/prices" method="get" className="mt-6 grid gap-2.5 rounded-2xl border border-steel-200 bg-white p-3.5 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label htmlFor="price-q" className="sr-only">
              جست‌وجو بر اساس نام، سایز یا کد SKU
            </label>
            <input
              id="price-q"
              name="q"
              defaultValue={q}
              placeholder="جست‌وجوی محصول، سایز یا کد SKU (مثلاً قوطی ۴۰×۴۰، ورق ۲ میل)"
              className="w-full rounded-xl border border-steel-300 bg-white px-3.5 py-2 text-xs text-ink-900 placeholder:text-steel-400 focus:border-ember-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="price-cat" className="sr-only">
              گروه محصول
            </label>
            <select
              id="price-cat"
              name="category"
              defaultValue={categoryFilter ?? ""}
              className="w-full rounded-xl border border-steel-300 bg-white px-3 py-2 text-xs text-ink-900 focus:border-ember-500 focus:outline-none"
            >
              <option value="">همهٔ گروه‌های فولادی</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-ink-950 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-ink-900"
            >
              فیلتر
            </button>
            {q || categoryFilter ? (
              <Link
                href="/prices"
                className="flex items-center justify-center rounded-xl border border-steel-300 px-3 py-2 text-xs text-steel-600 hover:border-ink-700"
              >
                حذف
              </Link>
            ) : null}
          </div>
        </form>

        <section className="mt-8" aria-labelledby="published-prices">
          <h2 id="published-prices" className="text-lg">
            قیمت‌های منتشرشدهٔ فعال
          </h2>
          {publishedRows.length ? (
            <div className="mt-4 overflow-x-auto rounded-2xl border border-steel-200 bg-white">
              <table className="w-full min-w-[48rem] text-xs">
                <caption className="sr-only">جدول قیمت منتشرشدهٔ محصولات و سایزها</caption>
                <thead className="bg-steel-50 text-steel-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start font-medium">محصول / سایز</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">گروه</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">قیمت</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">واحد</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">به‌روزرسانی</th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">اقدام</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-100">
                  {publishedRows.map((item) => (
                    <tr key={item.id} className="hover:bg-steel-50/50">
                      <td className="px-4 py-3">
                        <Link
                          href={
                            item.variantSku
                              ? `/products/${item.productSlug}?variant=${encodeURIComponent(item.variantSku)}`
                              : `/products/${item.productSlug}`
                          }
                          className="font-medium text-ink-900 hover:text-ember-700"
                        >
                          {item.title}
                        </Link>
                        {item.subtitle ? <p className="mt-0.5 text-2xs text-steel-400">{item.subtitle}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-steel-600">
                        <Link href={`/products/category/${item.categorySlug}`} className="hover:text-ink-950">
                          {item.categoryName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-semibold text-ink-950 tabular-nums">
                        {item.priceText}
                        {item.source ? (
                          <span className="mt-0.5 block text-2xs font-normal text-steel-400">منبع: {item.source}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-steel-600">{item.unit}</td>
                      <td className="px-4 py-3 text-steel-500 tabular-nums">
                        {item.updatedAt ? formatJalali(item.updatedAt, true) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={
                            item.variantSku
                              ? `/quote?product=${item.productSlug}&variant=${encodeURIComponent(item.variantSku)}`
                              : `/quote?product=${item.productSlug}`
                          }
                          className="font-medium text-ember-700 hover:underline"
                        >
                          استعلام
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-steel-300 bg-white p-8 text-center">
              <p className="text-sm text-steel-600">
                در حال حاضر قیمت معتبر و منتشرشده‌ای برای این فیلتر ثبت نشده است.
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
              <p className="mt-1 text-xs text-steel-500 tabular-nums">
                {formatNumber(quoteProducts.length)} محصول در این فهرست؛ قیمت پس از بررسی سفارش اعلام می‌شود.
              </p>
            </div>
            <Link href="/products" className="text-xs text-steel-500 hover:text-ember-700">
              کاتالوگ کامل
            </Link>
          </div>
          {quoteProducts.length ? (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {quoteProducts.slice(0, 36).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-steel-200 bg-white px-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/products/${item.slug}`} className="block truncate text-xs font-medium text-ink-900 hover:text-ember-700">
                      {item.name}
                    </Link>
                    <p className="mt-0.5 truncate text-2xs text-steel-400 tabular-nums">
                      {item.category.name}
                      {item.variantCount > 1 ? ` · ${formatNumber(item.variantCount)} سایز` : ""}
                    </p>
                  </div>
                  <Link href={`/quote?product=${item.slug}`} className="shrink-0 rounded-lg bg-steel-100 px-2.5 py-1.5 text-2xs font-medium text-ink-800 hover:bg-ember-50 hover:text-ember-700">
                    استعلام
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-steel-500">موردی مطابق فیلتر یافت نشد.</p>
          )}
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
              <div key={item.t} className="rounded-xl border border-steel-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-ink-950">{item.t}</h3>
                <p className="mt-1.5 text-xs leading-6 text-steel-600">{item.b}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={collectionPageJsonLd({
          name: "قیمت روز آهن آلات و مقاطع فولادی",
          description: "فهرست قیمت‌های منتشرشده و اقلام استعلامی پروفیل، ورق، تیرآهن و میلگرد در آهن آگرین.",
          path: "/prices",
          items: rows.slice(0, 20).map((r) => ({ name: r.name, href: `/products/${r.slug}` })),
        })}
      />
    </>
  );
}
