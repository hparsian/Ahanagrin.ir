import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { InquiryForm } from "@/components/site/InquiryForm";
import { ProfileVisual } from "@/components/site/ProfileVisual";
import { getLandingBySlug } from "@/lib/content";
import { getCategories, getProducts } from "@/lib/catalog";
import { getPublishedArticles } from "@/lib/content";
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, guideArticleJsonLd } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { paramToSlug } from "@/lib/slug";
import { ChevronIcon } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

type FaqItem = { question: string; answer: string };

function parseFaq(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is { question: string; answer: string } =>
      Boolean(item && typeof item === "object" && "question" in item && "answer" in item),
    )
    .map((item) => ({ question: String(item.question), answer: String(item.answer) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const page = await getLandingBySlug(slug);
  if (!page) return { title: "صفحه یافت نشد", robots: { index: false, follow: false } };
  return buildMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/${page.slug}`,
  });
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = paramToSlug((await params).slug);
  const page = await getLandingBySlug(slug);

  if (!page) {
    // مدیریت ریدایرکت‌های ۳۰۱/۳۰۲ ثبت‌شده در پنل
    const rule = await prisma.redirect
      .findFirst({ where: { fromPath: `/${slug}`, isActive: true, statusCode: { not: 410 } } })
      .catch(() => null);
    if (rule) redirect(rule.toPath);
    notFound();
  }

  const [categories, articles] = await Promise.all([getCategories(), getPublishedArticles(20)]);
  const relatedCategories = categories.filter((category) => page.relatedCategorySlugs.includes(category.slug));
  const relatedArticles = articles.filter((article) => page.relatedArticleSlugs.includes(article.slug));
  const faqs = parseFaq(page.faq);
  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: page.title, href: `/${page.slug}` },
  ];

  const categoryProducts = relatedCategories.length
    ? await getProducts({ categorySlug: relatedCategories[0].slug, pageSize: 3 })
    : { items: [] };

  return (
    <>
      <PageHero
        eyebrow={page.cluster ?? "راهنمای خرید"}
        title={page.title}
        description={page.summary}
        breadcrumbs={breadcrumbs}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card">
            <p className="text-2xs text-steel-400">قیمت‌گذاری</p>
            <p className="mt-1 font-semibold text-ink-950">بر اساس استعلام همان سفارش</p>
          </div>
        }
      />

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <article className="lg:col-span-8">
          <div className="surface p-6 sm:p-8">
            <Prose content={page.contentMd} />
          </div>

          {faqs.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="text-lg">
                پرسش‌های متداول
              </h2>
              <div className="mt-4 divide-y divide-steel-100 rounded-2xl border border-steel-200 bg-white px-5">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-ink-900 marker:hidden [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <ChevronIcon className="h-4 w-4 shrink-0 text-steel-400 transition-transform group-open:-rotate-90" />
                    </summary>
                    <p className="mt-2 text-xs leading-7 text-steel-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          {relatedCategories.length ? (
            <section className="mt-10" aria-labelledby="related-categories">
              <h2 id="related-categories" className="text-lg">
                محصولات مرتبط با این راهنما
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {relatedCategories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products/category/${category.slug}`}
                    className="group flex items-center gap-3 rounded-xl border border-steel-200 p-3 transition-colors hover:border-steel-300"
                  >
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-steel-50">
                      <ProfileVisual kind={category.iconKey} className="h-full w-full" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-ink-900 group-hover:text-ember-700">{category.name}</p>
                      <p className="mt-0.5 text-2xs text-steel-500">
                        {formatNumber(category.productCount)} محصول ثبت‌شده
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {categoryProducts.items.length ? (
            <section className="mt-8" aria-labelledby="top-products">
              <h2 id="top-products" className="text-lg">
                نمونه‌هایی از این گروه
              </h2>
              <ul className="mt-3 divide-y divide-steel-100">
                {categoryProducts.items.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                    <Link href={`/products/${product.slug}`} className="text-xs font-medium text-ink-900 hover:text-ember-700">
                      {product.name}
                    </Link>
                    <Link href={`/quote?product=${product.slug}`} className="text-2xs text-ember-700 hover:underline">
                      استعلام
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {relatedArticles.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="related-reading">
              <h2 id="related-reading" className="text-lg">
                مطالعهٔ بیشتر
              </h2>
              <ul className="mt-3 space-y-2">
                {relatedArticles.map((article) => (
                  <li key={article.slug}>
                    <Link href={`/blog/${article.slug}`} className="text-xs text-steel-700 link-underline">
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl bg-ink-950 p-5 text-white">
              <p className="text-sm font-semibold">قیمت را استعلام کنید</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                مشخصات مقطع، ضخامت، مقدار و مقصد تحویل را بفرستید؛ کارشناس فروش قیمت را برای همان سفارش اعلام می‌کند.
              </p>
              <div className="mt-4 grid gap-2">
                <ButtonLink href={PUBLIC_ROUTES.quote} size="sm">
                  فرم استعلام قیمت
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.products} variant="dark" size="sm">
                  کاتالوگ محصولات
                </ButtonLink>
              </div>
            </div>
            <div className="surface p-5">
              <p className="text-2xs text-steel-400">راهنماهای مرتبط</p>
              <ul className="mt-2 space-y-1.5">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link href={`/products/category/${category.slug}`} className="text-xs text-steel-600 hover:text-ember-700">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <section className="border-t border-steel-200 bg-steel-50/50 py-12">
        <div className="container-page max-w-3xl">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            sourcePath={`/${page.slug}`}
            title="استعلام قیمت"
            description="فرم زیر را تکمیل کنید؛ پاسخ توسط واحد فروش ارائه می‌شود."
          />
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={guideArticleJsonLd({
          title: page.title,
          description: page.metaDescription,
          path: `/${page.slug}`,
          updatedAt: page.updatedAt,
        })}
      />
      {faqs.length ? <JsonLd data={faqJsonLd(faqs)} /> : null}
    </>
  );
}
