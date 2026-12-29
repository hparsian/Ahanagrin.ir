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

const receivingTips = new Map([
  ["میلگرد", {
    title: "وزن بندیل و شاخه",
    meta: "برای استعلام قیمت میلگرد، قطر، گرید و طول شاخه را مشخص کنید. با یک مثال وزن هر بندیل را به وزن شاخه و هزینه خرید تبدیل کنید.",
    question: "از وزن بندیل چطور به قیمت هر شاخه برسیم؟",
    example: "اگر وزن خالص ۱۲۰ شاخه هم‌اندازه ۲۲۸۰ کیلوگرم باشد، میانگین هر شاخه ۱۹ کیلوگرم است. برای برآورد بهای یک شاخه، نرخ هر کیلو را در ۱۹ ضرب کنید. در بار چندسایزی برای هر قطر وزن و تعداد جدا بخواهید. تقسیم کل بار بر تعداد شاخه‌ها قیمت هر سایز را نشان نمی‌دهد.",
  }],
  ["تیرآهن", {
    title: "هزینه هر شاخه و حمل",
    meta: "برای مقایسه قیمت تیرآهن، سری مقطع، سایز و طول شاخه را تطبیق دهید. ببینید چطور کرایه و وزن بار را در قیمت تحویل هر شاخه حساب کنید.",
    question: "کرایه چقدر به قیمت هر شاخه تیرآهن اضافه می‌کند؟",
    example: "برای ۱۲ شاخه یکسان با وزن کل ۲۴۰۰ کیلوگرم و کرایه فرضی ۳ میلیون تومان، سهم حمل هر شاخه ۲۵۰ هزار تومان است. اگر نرخ کیلویی دارید، آن را در ۲۰۰ ضرب کنید و سهم حمل را بیفزایید. برای مقایسه دو پیشنهاد، سری مقطع مثل IPE یا IPB، طول و محل تخلیه باید یکسان باشد.",
  }],
  ["قوطی-پروفیل", {
    title: "تبدیل نرخ کیلو به متر",
    meta: "قیمت قوطی پروفیل را بر اساس ابعاد، ضخامت و طول شاخه مقایسه کنید. با وزن خالص بسته و متراژ تحویلی، هزینه هر متر پروفیل را به دست آورید.",
    question: "هر متر قوطی پروفیل چند کیلو تمام می‌شود؟",
    example: "اگر ۴۰ شاخه شش‌متری هم‌مقطع در مجموع ۷۲۰ کیلوگرم وزن خالص داشته باشند، ۲۴۰ متر پروفیل دارید. وزن متوسط هر متر ۳ کیلوگرم است و بهای هر متر سه برابر نرخ کیلویی همان بسته می‌شود. در سفارش برش‌خورده، جمع طول واقعی قطعات تحویلی و هزینه برش را جداگانه بپرسید.",
  }],
]);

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
  const tip = receivingTips.get(category.slug);
  const count = table?.rows.length ?? 0;
  return buildMetadata({
    title: groupPriceTitle(category.name, latest) + (tip ? " | " + tip.title : ""),
    description: tip?.meta ?? (latest
      ? `جدول قیمت روز ${category.name} به تاریخ ${jalaliDay(latest)}: ${count.toLocaleString("fa-IR")} سایز و ضخامت با نرخ به‌روز، واحد فروش و زمان اعتبار؛ استعلام سریع برای مقدار و مقصد شما.`
      : `قیمت روز ${category.name} در آهن آگرین: نرخ این گروه پس از به‌روزرسانی ربات قیمت همراه با تاریخ منتشر می‌شود؛ تا آن زمان از فرم استعلام استفاده کنید.`),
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
  const tip = receivingTips.get(category.slug);
  const title = groupPriceTitle(category.name, latest) + (tip ? " | " + tip.title : "");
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
        stat={{ label: "آخرین به‌روزرسانی", value: table?.updatedAtText ?? "بر اساس استعلام" }}
      />

      <div className="container-page py-10">
        {table ? (
          <LandingPriceTable table={table} quoteHref={quoteHref} />
        ) : (
          <div className="rounded-xl border border-steel-200 bg-white p-6 text-sm leading-7 text-ink-950">
            <p>برای {category.name} امروز نرخ فعال منتشر نشده است.</p>
            <Link href={quoteHref} className="mt-3 inline-block font-semibold text-[#C2410C] hover:underline">
              درخواست استعلام قیمت {category.name}
            </Link>
          </div>
        )}

        {tip && (
          <section className="card my-6 space-y-3 p-6 leading-8">
            <h2 className="text-xl font-bold">{tip.question}</h2>
            <p>{tip.example}</p>
            <Link className="underline" href="/blog/خواندن-قبض-باسکول-آهن">بررسی وزن خالص بار و اختلاف قبض باسکول با فاکتور</Link>
          </section>
        )}

        {history ? (
          <div className="mt-8">
            <PriceTrendChart title={`نمودار روند قیمت ${category.name}`} series={history} quoteHref={quoteHref} />
          </div>
        ) : null}

        <section className="mt-10 border-t border-[#CDD1D6] pt-8" aria-labelledby="group-links">
          <h2 id="group-links" className="text-base font-bold text-[#15181C]">
            مشخصات و خرید {category.name}
          </h2>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <Link href={categoryHref} className="font-semibold text-[#C2410C] hover:underline">
              همهٔ محصولات {category.name}
            </Link>
            <span className="text-[#858D97]">·</span>
            <Link href={quoteHref} className="font-semibold text-[#C2410C] hover:underline">
              استعلام قیمت برای مقدار و مقصد شما
            </Link>
            <span className="text-[#858D97]">·</span>
            <Link href={PUBLIC_ROUTES.prices} className="font-semibold text-[#C2410C] hover:underline">
              قیمت روز همهٔ آهن آلات
            </Link>
          </div>
        </section>

        {otherGroups.length ? (
          <section className="mt-8" aria-labelledby="other-groups">
            <h2 id="other-groups" className="text-base font-bold text-[#15181C]">
              قیمت روز گروه‌های دیگر
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {otherGroups.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`${PUBLIC_ROUTES.prices}/${item.slug}`}
                    className="inline-block rounded-full border border-[#CDD1D6] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C] hover:bg-white"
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
