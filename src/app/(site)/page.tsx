import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getFeaturedCategories, getCategories, getFeaturedProducts, getProducts } from "@/lib/catalog";
import { getHomeSections, getLandingPages, getPublishedArticles } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { resolveHomeContent } from "@/lib/home";
import { buildMetadata } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber, telHref } from "@/lib/format";
import { Hero } from "@/components/site/Hero";
import { CategoryCard, ProductCard, ArticleCard } from "@/components/site/Cards";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Calculator } from "@/components/site/Calculator";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/Icons";
import { ProfileVisual } from "@/components/site/ProfileVisual";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildMetadata({
    title: `${settings.brandName} | تأمین پروفیل، ورق و مقاطع فولادی در تهران و ایران`,
    description:
      "آهن آگرین تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل، ورق سیاه، روغنی، گالوانیزه و رنگی، تیرآهن، میلگرد، نبشی، ناودانی و لوله فولادی است. استعلام قیمت و مشاورهٔ خرید برای تهران و سراسر ایران.",
    path: "/",
    absoluteTitle: true,
  });
}

const whyLinks = [
  PUBLIC_ROUTES.products,
  PUBLIC_ROUTES.warehouse,
  PUBLIC_ROUTES.warehouse,
  PUBLIC_ROUTES.prices,
  PUBLIC_ROUTES.quote,
  PUBLIC_ROUTES.orderInquiry,
];

const whyIcons = [
  "/icons/steel-frame.png",
  "/icons/construction.png",
  "/icons/project.png",
  "/icons/consulting.png",
  "/icons/partnership.png",
  "/brand-icon.png",
];

export default async function HomePage() {
  const [settings, sections, featuredCategories, allCategories, featuredProducts, latestProducts, articles, landings] =
    await Promise.all([
      getSettings(),
      getHomeSections(),
      getFeaturedCategories(),
      getCategories(),
      getFeaturedProducts(6),
      getProducts({ pageSize: 3, page: 1 }),
      getPublishedArticles(3),
      getLandingPages(),
    ]);

  const content = resolveHomeContent(sections);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile ?? settings.landline;
  const categoryOptions = allCategories.map((category) => ({ id: category.id, name: category.name }));
  const showcase = featuredProducts.length ? featuredProducts : latestProducts.items;

  return (
    <>
      <Hero settings={settings} content={content.hero} whatsappHref={wa} telegramHref={tg} />

      {/* نوار واقعیت‌های کسب‌وکار */}
      <section aria-label="اطلاعات کلیدی" className="border-b border-steel-200 bg-white">
        <div className="container-page grid grid-cols-2 divide-x divide-x-reverse divide-steel-100 lg:grid-cols-4">
          {[
            { label: "گروه‌های محصول", value: `${formatNumber(allCategories.length)} گروه فولادی` },
            { label: "دفتر فروش", value: "تهران، صادقیه" },
            { label: "انبار", value: "بازار آهن شادآباد" },
            { label: "پوشش ارسال", value: "تهران و سراسر ایران" },
          ].map((item) => (
            <div key={item.label} className="px-3 py-5 sm:px-5">
              <p className="text-2xs font-medium text-steel-500">{item.label}</p>
              <p className="mt-1 text-[0.84rem] font-semibold text-ink-950 tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* گروه‌های شاخص */}
      <section className="container-page py-14 sm:py-16" aria-labelledby="featured-categories">
        <SectionHeading
          eyebrow="محصولات شاخص"
          title={content.categories.title}
          subtitle={content.categories.subtitle}
          action={{ label: "همهٔ محصولات", href: PUBLIC_ROUTES.products }}
        />
        <div id="featured-categories" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {featuredCategories.slice(0, 6).map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>

        {allCategories.length > 6 ? (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {allCategories.slice(6).map((category) => (
              <Link
                key={category.id}
                href={`/products/category/${category.slug}`}
                className="flex items-center justify-between rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs font-medium text-steel-700 transition-colors hover:border-ember-400 hover:text-ink-950"
              >
                {category.name}
                <span className="text-steel-400">←</span>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* محصولات منتخب */}
      {showcase.length ? (
        <section className="border-y border-steel-200 bg-white py-14 sm:py-16" aria-labelledby="featured-products">
          <div className="container-page">
            <SectionHeading
              eyebrow="کاتالوگ"
              title="محصولات منتخب"
              subtitle="مشخصات فنی، استاندارد و وضعیت تأمین هر محصول را ببینید و مستقیم استعلام ثبت کنید."
              action={{ label: "کاتالوگ کامل", href: PUBLIC_ROUTES.products }}
            />
            <div id="featured-products" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* چرا آهن آگرین — ساختار شماره‌گذاری‌شدهٔ مهندسی */}
      <section className="container-page py-14 sm:py-16" aria-labelledby="why-us">
        <SectionHeading eyebrow="رویکرد تأمین" title={content.why.title} subtitle={content.why.subtitle} />
        <div id="why-us" className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-steel-200 bg-steel-200 sm:grid-cols-2 lg:grid-cols-3">
          {content.why.items.map((item, idx) => (
            <div key={item.title} className="flex flex-col justify-between bg-white p-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={whyIcons[idx] ?? "/brand-icon.png"}
                      alt={item.title}
                      width={44}
                      height={44}
                      className="h-11 w-11 shrink-0 rounded-xl border border-steel-200/80 bg-[#F4F7FB] object-contain p-0.5 shadow-xs"
                    />
                    <span className="font-mono text-xs font-bold tracking-widest text-ember-600 tabular-nums" dir="ltr">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="h-px flex-1 bg-steel-100" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-[0.98rem] font-semibold text-ink-950">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-steel-600">{item.body}</p>
              </div>
              <Link
                href={whyLinks[idx] ?? PUBLIC_ROUTES.quote}
                className="mt-5 inline-flex items-center gap-1 text-2xs font-medium text-ember-700 hover:underline"
              >
                مشاهدهٔ بخش مرتبط ←
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* استعلام + محاسبه‌گر */}
      <section className="border-y border-steel-200 bg-ink-950 py-14 text-white sm:py-16" aria-labelledby="quote-section">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ember-400">استعلام سریع</p>
            <h2 id="quote-section" className="mt-3 text-2xl text-white sm:text-[2rem]">
              {content.quote.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-steel-200">{content.quote.subtitle}</p>

            <div className="mt-7 space-y-3 text-sm">
              {phone ? (
                <a href={telHref(phone)} className="flex items-center gap-2.5 text-steel-100 hover:text-white">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">☎</span>
                  <span dir="ltr" className="tabular-nums">{phone}</span>
                </a>
              ) : null}
              {wa ? (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-steel-100 hover:text-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">✆</span>
                  <span>
                    گفت‌وگو در واتس‌اپ{" "}
                    {settings.mobile ? (
                      <span dir="ltr" className="text-xs text-steel-300 tabular-nums">
                        ({settings.mobile})
                      </span>
                    ) : null}
                  </span>
                </a>
              ) : null}
              {tg ? (
                <a
                  href={tg}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-steel-100 hover:text-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">✈</span>
                  <span>
                    تلگرام و بله{" "}
                    {settings.mobile ? (
                      <span dir="ltr" className="text-xs text-steel-300 tabular-nums">
                        ({settings.whatsapp ?? settings.mobile})
                      </span>
                    ) : null}
                  </span>
                </a>
              ) : null}
              {settings.officeAddress ? (
                <p className="flex items-start gap-2.5 text-xs leading-6 text-steel-300">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">⌖</span>
                  {settings.officeAddress}
                </p>
              ) : null}
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <h3 className="text-sm font-semibold text-white">{content.calculator.title}</h3>
              <p className="mt-2 text-xs leading-6 text-steel-300">{content.calculator.subtitle}</p>
              <div className="mt-4">
                <Calculator compact />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm
              type="QUOTE"
              categories={categoryOptions}
              sourcePath="/"
              title="فرم استعلام قیمت"
              description="فیلدهای ستاره‌دار الزامی است. هرچه مشخصات دقیق‌تر باشد، پاسخ قیمت سریع‌تر و دقیق‌تر خواهد بود."
            />
          </div>
        </div>
      </section>

      {/* دفتر، انبار و پوشش ارسال */}
      <section className="container-page py-14 sm:py-16" aria-labelledby="locations">
        <SectionHeading
          eyebrow="دفتر و انبار"
          title="از کجا تأمین می‌کنیم"
          subtitle={content.coverage.body}
          action={{ label: "اطلاعات انبار و حمل", href: PUBLIC_ROUTES.warehouse }}
        />
        <div id="locations" className="mt-8 grid items-stretch gap-4 lg:grid-cols-3">
          <div className="surface flex flex-col justify-between p-5">
            <div>
              <p className="text-2xs font-medium tracking-wide text-steel-500">دفتر فروش</p>
              <p className="mt-2 text-sm leading-7 text-ink-900">{settings.officeAddress ?? "در پنل مدیریت تنظیم نشده است."}</p>
              {settings.officeHours ? <p className="mt-2 text-xs text-steel-500">ساعات کاری: {settings.officeHours}</p> : null}
            </div>
            {settings.officeMapUrl ? (
              <a
                href={settings.officeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex text-xs font-medium text-ember-700 hover:underline"
              >
                مشاهده روی نقشه
              </a>
            ) : (
              <Link href={PUBLIC_ROUTES.contact} className="mt-4 inline-flex text-xs font-medium text-ember-700 hover:underline">
                اطلاعات تماس دفتر فروش ←
              </Link>
            )}
          </div>
          <div className="surface flex flex-col justify-between p-5">
            <div>
              <p className="text-2xs font-medium tracking-wide text-steel-500">انبار</p>
              <p className="mt-2 text-sm leading-7 text-ink-900">
                {settings.warehouseAddress ?? "بازار آهن شادآباد، تهران"}
              </p>
              {settings.warehouseNote ? <p className="mt-2 text-xs text-steel-500">{settings.warehouseNote}</p> : null}
            </div>
            {settings.warehouseMapUrl ? (
              <a
                href={settings.warehouseMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex text-xs font-medium text-ember-700 hover:underline"
              >
                مسیر انبار
              </a>
            ) : (
              <Link href={PUBLIC_ROUTES.warehouse} className="mt-4 inline-flex text-xs font-medium text-ember-700 hover:underline">
                شرایط تحویل و بارگیری ←
              </Link>
            )}
          </div>
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-ink-950 p-5 text-white">
            <div className="blueprint absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative">
              <p className="text-2xs font-medium tracking-wide text-ember-300">پوشش فروش</p>
              <p className="mt-2 text-lg font-semibold text-white">{settings.salesCoverage ?? "تهران و سراسر ایران"}</p>
              <p className="mt-2 text-xs leading-6 text-steel-200">
                {settings.deliveryNote ?? "ارسال بار به سراسر کشور"} — هماهنگی حمل بر اساس مقصد و حجم بار انجام می‌شود.
              </p>
            </div>
            <div className="relative mt-4">
              <ProfileVisual kind="ibeam" tone="dark" className="h-24 w-full opacity-85" />
            </div>
          </div>
        </div>
      </section>

      {/* مقالات و راهنماهای تخصصی */}
      {articles.length || landings.length ? (
        <section className="border-t border-steel-200 bg-white py-14 sm:py-16" aria-labelledby="latest-articles">
          <div className="container-page">
            <SectionHeading
              eyebrow="دانش فنی"
              title={content.articles.title}
              subtitle={content.articles.subtitle}
              action={{ label: "همهٔ مقالات", href: PUBLIC_ROUTES.blog }}
            />
            {articles.length ? (
              <div id="latest-articles" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            ) : null}

            {landings.length ? (
              <div className="mt-10 border-t border-steel-100 pt-8">
                <p className="text-xs font-semibold text-ink-950">راهنماهای تخصصی خرید و استانداردها</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {landings.slice(0, 6).map((lp) => (
                    <Link
                      key={lp.slug}
                      href={`/${lp.slug}`}
                      className="group flex flex-col justify-between rounded-xl border border-steel-200 bg-[#F4F7FB]/70 p-4 transition-colors hover:border-ember-400 hover:bg-white"
                    >
                      <div>
                        <p className="text-2xs font-medium text-ember-700">{lp.cluster ?? "راهنمای خرید"}</p>
                        <h3 className="mt-1 text-sm font-semibold text-ink-950 group-hover:text-ember-700">
                          {lp.title}
                        </h3>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-6 text-steel-600">{lp.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* CTA پایانی */}
      <section className="container-page py-14">
        <div className="relative overflow-hidden rounded-3xl border border-steel-200 bg-white px-6 py-10 sm:px-10">
          <div className="blueprint-light absolute inset-y-0 end-0 w-1/2 opacity-70" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-xl sm:text-2xl">مشخصات سفارش را بفرستید؛ قیمت را برای همان سفارش اعلام می‌کنیم.</h2>
              <p className="mt-3 text-sm leading-7 text-steel-600">
                اعلام قیمت آهن آلات به تاریخ استعلام، مقدار، مقطع و مقصد تحویل وابسته است. فرم استعلام یا تماس
                تلفنی، سریع‌ترین مسیر برای دریافت پاسخ دقیق است.
              </p>
              <p className="mt-2 text-2xs text-steel-500">تاریخ صفحه: {formatJalali(new Date())}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={PUBLIC_ROUTES.quote} size="lg">
                درخواست استعلام قیمت
              </ButtonLink>
              <ButtonLink href={PUBLIC_ROUTES.contact} variant="outline" size="lg">
                تماس با واحد فروش
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
