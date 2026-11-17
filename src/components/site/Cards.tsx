import Link from "next/link";
import Image from "next/image";
import { ProfileVisual } from "./ProfileVisual";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { AVAILABILITY_LABEL, AVAILABILITY_STYLE } from "@/lib/constants";
import { displayPrice, type CategoryCard as CategoryCardData, type ProductCardData } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { ArrowIcon } from "@/components/ui/Icons";
import { ProductCardZoomTrigger } from "./ProductCardZoomTrigger";

export function CategoryCard({ category }: { category: CategoryCardData }) {
  return (
    <Link
      href={`/products/category/${category.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-steel-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-steel-300 hover:shadow-lift"
    >
      <div className="relative h-36 overflow-hidden bg-gradient-to-b from-steel-50 to-steel-100/60">
        {category.imageUrl ? (
          <Image
            src={category.imageUrl}
            alt={category.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <ProfileVisual
            kind={category.iconKey}
            className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        <span className="absolute end-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-2xs font-medium text-ink-900 ring-1 ring-steel-200 tabular-nums">
          {formatNumber(category.productCount)} محصول
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[0.95rem] font-semibold text-ink-950 group-hover:text-ember-700">{category.name}</h3>
        {category.tagline ? <p className="mt-1.5 text-xs leading-6 text-steel-500">{category.tagline}</p> : null}
        <span className="mt-auto flex items-center gap-1.5 pt-3 text-2xs font-medium text-steel-500 group-hover:text-ember-700">
          مشاهدهٔ گروه
          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export async function ProductCard({ product }: { product: ProductCardData }) {
  const settings = await getSettings();
  const price = displayPrice(product, settings);
  const href = `/products/${product.slug}`;
  const metaParts = [
    product.dimensions,
    product.standard ? `استاندارد ${product.standard}` : null,
    product.brand,
    product.variantCount > 1 ? `${formatNumber(product.variantCount)} سایز` : null,
  ].filter(Boolean);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-steel-200/90 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-steel-300 hover:shadow-lift">
      <div className="relative h-40 overflow-hidden bg-gradient-to-b from-steel-50 to-steel-100/50">
        <Link href={href} className="relative block h-full w-full" tabIndex={-1} aria-hidden="true">
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.alt}
              fill
              sizes="(max-width: 768px) 100vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <ProfileVisual
              kind={product.category.iconKey}
              className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
        </Link>
        <ProductCardZoomTrigger
          productName={product.name}
          categoryName={product.category.name}
          categoryIconKey={product.category.iconKey}
          image={product.image}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/products/category/${product.category.slug}`}
            className="text-2xs font-medium text-steel-500 hover:text-ember-700"
          >
            {product.category.name}
          </Link>
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-2xs font-medium ring-1 ring-inset ${AVAILABILITY_STYLE[product.availability]}`}
          >
            {AVAILABILITY_LABEL[product.availability]}
          </span>
        </div>
        <h3 className="mt-2 text-[0.95rem] font-semibold leading-6 text-ink-950">
          <Link href={href} className="hover:text-ember-700">
            {product.name}
          </Link>
        </h3>
        {metaParts.length ? (
          <p className="mt-2 text-2xs leading-5 text-steel-500 tabular-nums">{metaParts.join(" · ")}</p>
        ) : null}

        <div className="mt-auto border-t border-steel-100 pt-3">
          {price.kind === "price" ? (
            <div>
              <p className="text-sm font-semibold text-ink-950 tabular-nums">{price.text}</p>
              <p className="mt-0.5 text-2xs text-steel-500">
                آخرین به‌روزرسانی: {price.updatedAt ? formatJalali(price.updatedAt) : "—"}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-ink-800">{price.text}</p>
              {price.detail ? <p className="mt-0.5 text-2xs text-amber-700">{price.detail}</p> : null}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2">
            <Link
              href={`/quote?product=${product.slug}`}
              className="flex-1 rounded-lg bg-[#D95300] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-ember-500"
            >
              استعلام قیمت
            </Link>
            <Link
              href={href}
              className="rounded-lg border border-steel-300 px-3 py-2 text-center text-xs text-ink-800 transition-colors hover:border-ink-700"
            >
              جزئیات
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return <div className="h-80 animate-pulse rounded-2xl border border-steel-200 bg-steel-50" />;
}

export function ArticleCard({
  article,
}: {
  article: {
    slug: string;
    title: string;
    excerpt: string;
    coverImageUrl?: string | null;
    readMinutes: number;
    publishedAt?: Date | null;
    cluster?: string | null;
  };
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-steel-200 bg-white transition-all hover:border-steel-300 hover:shadow-card">
      <Link href={`/blog/${article.slug}`} className="relative block h-36 overflow-hidden bg-steel-100" tabIndex={-1}>
        {article.coverImageUrl ? (
          <Image
            src={article.coverImageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="blueprint-light absolute inset-0 flex items-center justify-center bg-steel-50">
            <span className="text-2xs tracking-widest text-steel-400">AHAN AGRIN · TECHNICAL NOTE</span>
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-2xs text-steel-500">
          {article.cluster ? <span className="font-medium text-ink-800">{article.cluster}</span> : null}
          {article.cluster ? <span aria-hidden="true">·</span> : null}
          <span>{formatNumber(article.readMinutes)} دقیقه مطالعه</span>
          {article.publishedAt ? <span>· {formatJalali(article.publishedAt)}</span> : null}
        </div>
        <h3 className="mt-2 text-[0.95rem] font-semibold leading-6 text-ink-950">
          <Link href={`/blog/${article.slug}`} className="hover:text-ember-700">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 text-xs leading-6 text-steel-500">{truncate(article.excerpt, 110)}</p>
        <Link
          href={`/blog/${article.slug}`}
          className="mt-auto flex items-center gap-1.5 pt-3 text-2xs font-medium text-ember-700"
        >
          مطالعهٔ مقاله
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
