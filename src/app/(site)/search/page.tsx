import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { getSearchResults } from "@/lib/content";
import { formatNumber, truncate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { consumeRateLimit } from "@/lib/rate-limit";
import { hashIp } from "@/lib/security";
import { getClientContext } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "جست‌وجو در سایت",
  description: "جست‌وجوی محصولات، گروه‌ها و مقالات آهن آگرین.",
  path: "/search",
  noindex: true,
});

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);

  // جست‌وجو چند کوئری سنگین روی پایگاه داده می‌زند؛ محدودسازی نرخ از سوءاستفاده جلوگیری می‌کند
  let limited = false;
  if (query) {
    try {
      const { ip } = await getClientContext();
      const limit = await consumeRateLimit(`search:${hashIp(ip)}`, 40, 60);
      limited = !limit.allowed;
    } catch {
      limited = false;
    }
  }
  const results = limited
    ? { products: [], landings: [], articles: [], total: 0 }
    : await getSearchResults(query);

  return (
    <>
      <PageHero
        eyebrow="جست‌وجو"
        title={query ? `نتایج جست‌وجو برای «${query}»` : "جست‌وجو در سایت"}
        description="در محصولات، گروه‌ها و مقالات جست‌وجو کنید. این صفحه ایندکس نمی‌شود."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "جست‌وجو", href: "/search" },
        ]}
      />

      <div className="container-page py-10">
        <form action="/search" className="flex max-w-2xl gap-2" role="search">
          <label htmlFor="search-input" className="sr-only">
            عبارت جست‌وجو
          </label>
          <input
            id="search-input"
            name="q"
            defaultValue={query}
            placeholder="مثلاً قوطی ۴۰×۴۰، ورق سیاه، وزن پروفیل"
            className="w-full rounded-xl border border-steel-300 px-4 py-2.5 text-sm focus:border-ember-500 focus:outline-none"
          />
          <button type="submit" className="rounded-xl bg-ink-900 px-4 py-2.5 text-sm text-white">
            جست‌وجو
          </button>
        </form>

        {limited ? (
          <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900">
            تعداد جست‌وجوهای شما در یک دقیقه بیش از حد مجاز بوده است. لطفاً کمی بعد دوباره تلاش کنید.
          </p>
        ) : null}

        {query && !limited ? (
          <p className="mt-4 text-xs text-steel-500">{formatNumber(results.total)} نتیجه یافت شد.</p>
        ) : null}

        {results.products.length ? (
          <section className="mt-8" aria-labelledby="search-products">
            <h2 id="search-products" className="border-b border-steel-200 pb-2 text-base">
              محصولات
            </h2>
            <ul className="mt-3 divide-y divide-steel-100">
              {results.products.map((product) => (
                <li key={product.id} className="py-3">
                  <Link href={`/products/${product.slug}`} className="text-sm font-medium text-ink-900 hover:text-ember-700">
                    {product.name}
                  </Link>
                  <p className="mt-1 text-2xs text-steel-500">
                    {product.category.name} — {truncate(product.description, 120)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {results.landings.length ? (
          <section className="mt-8" aria-labelledby="search-landings">
            <h2 id="search-landings" className="border-b border-steel-200 pb-2 text-base">
              راهنماها
            </h2>
            <ul className="mt-3 divide-y divide-steel-100">
              {results.landings.map((page) => (
                <li key={page.slug} className="py-3">
                  <Link href={`/${page.slug}`} className="text-sm font-medium text-ink-900 hover:text-ember-700">
                    {page.title}
                  </Link>
                  <p className="mt-1 text-2xs text-steel-500">{truncate(page.summary, 130)}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {results.articles.length ? (
          <section className="mt-8" aria-labelledby="search-articles">
            <h2 id="search-articles" className="border-b border-steel-200 pb-2 text-base">
              مقالات
            </h2>
            <ul className="mt-3 divide-y divide-steel-100">
              {results.articles.map((article) => (
                <li key={article.slug} className="py-3">
                  <Link href={`/blog/${article.slug}`} className="text-sm font-medium text-ink-900 hover:text-ember-700">
                    {article.title}
                  </Link>
                  <p className="mt-1 text-2xs text-steel-500">{truncate(article.excerpt, 130)}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {query && !limited && results.total === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-steel-300 p-8 text-center">
            <p className="text-sm text-steel-600">نتیجه‌ای برای این عبارت پیدا نشد.</p>
            <p className="mt-2 text-xs text-steel-500">
              عبارت کوتاه‌تری امتحان کنید یا{" "}
              <Link href="/quote" className="link-underline">
                استعلام قیمت
              </Link>{" "}
              ثبت کنید.
            </p>
          </div>
        ) : null}
      </div>
    </>
  );
}
