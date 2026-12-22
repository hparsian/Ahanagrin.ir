import Link from "next/link";
import Image from "next/image";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { AVAILABILITY_LABEL } from "@/lib/constants";
import { displayPrice, type CategoryCard as CategoryCardData, type ProductCardData } from "@/lib/catalog";
import { getArticleMedia, getCategoryImage, getProductMedia, resolveCategoryImageAlt, resolveStoredMediaUrl } from "@/lib/category-media";
import { getSettings } from "@/lib/settings";
import { ArrowIcon } from "@/components/ui/Icons";
import { ProductCardImage } from "./ProductCardImage";
import { ProductCardZoomTrigger } from "./ProductCardZoomTrigger";
import { TechnicalVisualCard } from "./TechnicalVisualCard";

export function CategoryCard({
  category,
  featuredLarge = false,
}: {
  category: CategoryCardData;
  featuredLarge?: boolean;
}) {
  const fallbackMedia = getCategoryImage(category.iconKey, category.slug);
  const imageSrc = resolveStoredMediaUrl(category.imageUrl, fallbackMedia.src);
  const imageAlt = resolveCategoryImageAlt(
    imageSrc, category.imageUrl, category.imageAlt, `${category.name} — ${fallbackMedia.alt}`,
  );

  return (
    <Link
      href={`/products/category/${category.slug}`}
      className={`group relative flex flex-col overflow-hidden rounded-xl border border-[#cfd6ca] bg-[#f7f8f4] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#24382F] hover:bg-white hover:shadow-lift ${
        featuredLarge ? "md:grid md:grid-cols-12" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden bg-[#181E1B] ${
          featuredLarge ? "aspect-[16/10] md:col-span-6 md:aspect-auto md:min-h-[16rem]" : "aspect-[16/10]"
        }`}
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes={featuredLarge ? "(max-width: 768px) 100vw, 35vw" : "(max-width: 768px) 50vw, 25vw"}
            referrerPolicy="no-referrer"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <TechnicalVisualCard
            kind={fallbackMedia.visualKind}
            badge="نقشهٔ فنی دسته"
            title={category.name}
            subtitle="تصویر محصول پس از تأیید کالای واقعی افزوده می‌شود"
            tone="dark"
            className="h-full w-full"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111412]/60 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
      <div className={`flex flex-1 flex-col justify-between p-4 sm:p-5 ${featuredLarge ? "md:col-span-6" : ""}`}>
        <div>
          <p className="text-2xs font-medium text-[#545A56] tabular-nums">
            {formatNumber(category.productCount)} محصول ثبت‌شده
          </p>
          <h3
            className={`mt-1.5 font-bold text-[#111412] transition-colors group-hover:text-[#2D4831] ${
              featuredLarge ? "text-lg sm:text-xl" : "text-[0.98rem]"
            }`}
          >
            {category.name}
          </h3>
          {category.tagline ? (
            <p className="mt-2 text-xs leading-6 text-[#424744]">{category.tagline}</p>
          ) : null}
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 border-t border-[#CFD2C8] pt-3 text-2xs font-semibold text-[#2D4831]">
          مشاهدهٔ مشخصات و محصولات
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
  const specChips = [
    product.dimensions ? { label: "ابعاد", value: product.dimensions } : null,
    product.standard ? { label: "استاندارد", value: product.standard } : null,
    product.brand ? { label: "برند", value: product.brand } : null,
    product.variantCount > 1 ? { label: "سایزها", value: `${formatNumber(product.variantCount)} سایز` } : null,
    product.unitOfSale ? { label: "واحد", value: product.unitOfSale } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const productMedia = getProductMedia(product);
  const displayImage = productMedia.src ? { url: productMedia.src, alt: productMedia.alt } : null;

  const isQuote = price.kind !== "price";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#cfd6ca] bg-[#f7f8f4] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#24382F] hover:bg-white hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#181E1B]">
        <Link href={href} className="relative block h-full w-full" tabIndex={-1} aria-hidden="true">
          {displayImage ? (
            <ProductCardImage src={displayImage.url} alt={displayImage.alt} />
          ) : (
            <TechnicalVisualCard
              kind={productMedia.visualKind}
              badge={product.category.name}
              code={product.standard ?? product.unitOfSale}
              title={product.dimensions || product.name}
              subtitle={product.brand || `واحد: ${product.unitOfSale}`}
              tone="dark"
            />
          )}
        </Link>
        <ProductCardZoomTrigger
          productName={product.name}
          categoryName={product.category.name}
          categoryIconKey={product.category.iconKey}
          image={displayImage}
        />
        {isQuote ? (
          <span className="absolute right-2 top-2 rounded-md bg-[#24382F] px-2 py-1 text-2xs font-semibold text-[#F0F0E9] shadow-sm">
            تماس بگیرید
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-2xs text-[#545A56]">
          <Link
            href={`/products/category/${product.category.slug}`}
            className="font-semibold text-[#2D4831] hover:underline"
          >
            {product.category.name}
          </Link>
          <span aria-hidden="true">·</span>
          <span>{AVAILABILITY_LABEL[product.availability]}</span>
        </div>

        <h3 className="mt-2 text-[0.98rem] font-bold leading-6 text-[#111412]">
          <Link href={href} className="transition-colors hover:text-[#2D4831]">
            {product.name}
          </Link>
        </h3>
        {specChips.length ? (
          <p className="mt-2 text-2xs leading-6 text-[#4c544f] tabular-nums">
            {specChips.map((chip, index) => (
              <span key={chip.label}>
                {index > 0 ? <span className="mx-1.5 text-[#9ba39c]" aria-hidden="true">·</span> : null}
                <span className="text-[#5c655f]">{chip.label}: </span>
                <span className="font-semibold text-[#1b221e]">{chip.value}</span>
              </span>
            ))}
          </p>
        ) : null}

        <div className="mt-auto border-t border-[#CFD2C8] pt-3">
          {price.kind === "price" ? (
            <div>
              <p className="text-sm font-bold text-[#111412] tabular-nums">{price.text}</p>
              <p className="mt-0.5 text-2xs text-[#545A56]">
                به‌روزرسانی: {price.updatedAt ? formatJalali(price.updatedAt) : "—"}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-[#24382F]">{price.text}</p>
              {price.detail ? <p className="mt-0.5 text-2xs text-[#858B87]">{price.detail}</p> : null}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2">
            <Link
              href={`/quote?product=${product.slug}`}
              rel="nofollow"
              className="flex-1 rounded-md bg-[#24382F] px-3 py-2 text-center text-xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
            >
              {isQuote ? "تماس بگیرید" : "استعلام قیمت"}
            </Link>
            <Link
              href={href}
              className="rounded-md border border-[#CFD2C8] bg-white px-3 py-2 text-center text-xs font-medium text-[#111412] transition-colors hover:border-[#24382F]"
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
  return <div className="h-80 animate-pulse rounded-xl border border-[#cfd6ca] bg-[#f0f2ec]" />;
}

export function ArticleCard({
  article,
  priority = false,
}: {
  article: {
    slug: string;
    title: string;
    excerpt: string;
    coverImageUrl?: string | null;
    coverAlt?: string | null;
    readMinutes: number;
    publishedAt?: Date | null;
    cluster?: string | null;
  };
  priority?: boolean;
}) {
  const media = getArticleMedia(article);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#cfd6ca] bg-[#f7f8f4] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#24382F] hover:bg-white hover:shadow-lift">
      <Link href={`/blog/${article.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#181E1B]" tabIndex={-1}>
        {media.src ? (
          <>
            <Image
              src={media.src}
              alt={media.alt}
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, 33vw"
              referrerPolicy="no-referrer"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111412]/50 via-transparent to-transparent"
              aria-hidden="true"
            />
          </>
        ) : (
          <TechnicalVisualCard
            kind={media.visualKind}
            badge={article.cluster || "دانش فنی"}
            code={`${formatNumber(article.readMinutes)}′`}
            title={article.title}
            tone="dark"
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-2xs text-[#545A56]">
          {article.cluster ? <span className="font-semibold text-[#2D4831]">{article.cluster}</span> : null}
          {article.cluster ? <span aria-hidden="true">·</span> : null}
          <span>{formatNumber(article.readMinutes)} دقیقه مطالعه</span>
          {article.publishedAt ? <span>· {formatJalali(article.publishedAt)}</span> : null}
        </div>
        <h3 className="mt-2 text-[0.95rem] font-bold leading-6 text-[#111412]">
          <Link href={`/blog/${article.slug}`} className="hover:text-[#2D4831]">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 text-xs leading-6 text-[#424744]">{truncate(article.excerpt, 110)}</p>
        <Link
          href={`/blog/${article.slug}`}
          className="mt-auto flex items-center gap-1.5 pt-3 text-2xs font-semibold text-[#2D4831] hover:underline"
        >
          مطالعهٔ مقاله
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
