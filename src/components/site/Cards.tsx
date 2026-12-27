import Link from "next/link";
import Image from "next/image";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { AVAILABILITY_LABEL } from "@/lib/constants";
import { cardDisplayPrice, type CategoryCard as CategoryCardData, type ProductCardData } from "@/lib/catalog";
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
      className={`group relative flex flex-col overflow-hidden rounded-md border border-[#CDD1D6] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#15181C] hover:shadow-lift ${
        featuredLarge ? "md:grid md:grid-cols-12" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden bg-[#1E2228] ${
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15181C]/60 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
      <div className={`flex flex-1 flex-col justify-between p-4 sm:p-5 ${featuredLarge ? "md:col-span-6" : ""}`}>
        <div>
          <p className="text-2xs font-medium text-[#5B6470] tabular-nums">
            {formatNumber(category.productCount)} محصول ثبت‌شده
          </p>
          <h3
            className={`mt-1.5 font-bold text-[#15181C] transition-colors group-hover:text-[#C2410C] ${
              featuredLarge ? "text-lg sm:text-xl" : "text-[0.98rem]"
            }`}
          >
            {category.name}
          </h3>
          {category.tagline ? (
            <p className="mt-2 text-xs leading-6 text-[#474E58]">{category.tagline}</p>
          ) : null}
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 border-t border-[#E6E7E8] pt-3 text-2xs font-semibold text-[#C2410C]">
          مشاهدهٔ مشخصات و محصولات
          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export async function ProductCard({ product }: { product: ProductCardData }) {
  const settings = await getSettings();
  const price = cardDisplayPrice(product, settings);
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
    <article className="group flex flex-col overflow-hidden rounded-md border border-[#CDD1D6] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#15181C] hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#1E2228]">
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
          <span className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded bg-[#15181C]/90 px-2 py-1 text-2xs font-semibold text-white shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#F26B1D]" aria-hidden="true" />
            تماس بگیرید
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-2xs text-[#5B6470]">
          <Link
            href={`/products/category/${product.category.slug}`}
            className="font-semibold text-[#C2410C] hover:underline"
          >
            {product.category.name}
          </Link>
          <span aria-hidden="true">·</span>
          <span>{AVAILABILITY_LABEL[product.availability]}</span>
        </div>

        <h3 className="mt-2 text-[0.98rem] font-bold leading-6 text-[#15181C]">
          <Link href={href} className="transition-colors hover:text-[#C2410C]">
            {product.name}
          </Link>
        </h3>
        {specChips.length ? (
          <p className="mt-2 text-2xs leading-6 text-[#525A65] tabular-nums">
            {specChips.map((chip, index) => (
              <span key={chip.label}>
                {index > 0 ? <span className="mx-1.5 text-[#9AA1AA]" aria-hidden="true">·</span> : null}
                <span className="text-[#646C77]">{chip.label}: </span>
                <span className="font-semibold text-[#1E2228]">{chip.value}</span>
              </span>
            ))}
          </p>
        ) : null}

        <div className="mt-auto border-t border-[#CDD1D6] pt-3">
          {price.kind === "price" ? (
            <div>
              <p className="text-sm font-extrabold text-[#C2410C] tabular-nums">{price.text}</p>
              <p className="mt-0.5 text-2xs text-[#5B6470]">
                به‌روزرسانی: {price.updatedAt ? formatJalali(price.updatedAt) : "—"}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-[#1E2228]">{price.text}</p>
              {price.detail ? <p className="mt-0.5 text-2xs text-[#858D97]">{price.detail}</p> : null}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2">
            <Link
              href={`/quote?product=${product.slug}`}
              rel="nofollow"
              className="flex-1 whitespace-nowrap rounded-md border border-[#15181C] bg-[#15181C] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:border-[#F26B1D] hover:bg-[#F26B1D] hover:text-[#15181C]"
            >
              {isQuote ? "تماس بگیرید" : "استعلام قیمت"}
            </Link>
            <Link
              href={href}
              className="whitespace-nowrap rounded-md border border-[#15181C]/70 bg-white px-3 py-2 text-center text-xs font-semibold text-[#15181C] transition-colors hover:border-[#15181C] hover:bg-[#15181C] hover:text-white"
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
  return <div className="h-80 animate-pulse rounded-md border border-[#CDD1D6] bg-[#F4F4F2]" />;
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
    <article className="group flex flex-col overflow-hidden rounded-md border border-[#CDD1D6] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#15181C] hover:shadow-lift">
      <Link href={`/blog/${article.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#1E2228]" tabIndex={-1}>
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15181C]/50 via-transparent to-transparent"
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
        <div className="flex flex-wrap items-center gap-1.5 text-2xs text-[#5B6470]">
          {article.cluster ? <span className="font-semibold text-[#C2410C]">{article.cluster}</span> : null}
          {article.cluster ? <span aria-hidden="true">·</span> : null}
          <span>{formatNumber(article.readMinutes)} دقیقه مطالعه</span>
          {article.publishedAt ? <span>· {formatJalali(article.publishedAt)}</span> : null}
        </div>
        <h3 className="mt-2 text-[0.95rem] font-bold leading-6 text-[#15181C]">
          <Link href={`/blog/${article.slug}`} className="hover:text-[#C2410C]">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 text-xs leading-6 text-[#474E58]">{truncate(article.excerpt, 110)}</p>
        <Link
          href={`/blog/${article.slug}`}
          className="mt-auto flex items-center gap-1.5 pt-3 text-2xs font-semibold text-[#C2410C] hover:underline"
        >
          مطالعهٔ مقاله
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
