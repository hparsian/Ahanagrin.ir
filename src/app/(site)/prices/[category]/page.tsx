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

const bendingTips = new Map([
  ["ورق-سیاه", {
    title: "هزینه ورق و خم هر قطعه",
    meta: "قیمت ورق سیاه را با وزن قطعه تخت و اجرت خم مقایسه کنید. نمونه محاسبه سهم هر قطعه از هزینه تنظیم دستگاه و خرید ورق گرم.",
    question: "هزینه ساخت یک براکت از ورق سیاه چقدر است؟",
    example: "برای قطعه تخت ۲۰۰ در ۳۰۰ میلی‌متر با ضخامت ۳ میلی‌متر، وزن نظری حدود ۱٫۴۱۳ کیلوگرم است. این مقدار را در نرخ هر کیلو ضرب کنید. اگر تنظیم اولیه دستگاه برای ۵۰ قطعه یکسان در مجموع ۵۰۰ هزار تومان باشد، سهم هر قطعه ۱۰ هزار تومان است. پرت خرید، برش و اجرت هر خم را جدا بپرسید.",
  }],
  ["ورق-روغنی", {
    title: "مقایسه هزینه قطعات پرسی",
    meta: "قیمت ورق روغنی را با تعداد قطعات سالم، گرید ورق سرد و هزینه نمونه خم مقایسه کنید. یک مثال برای برآورد خرید پیش از تولید سری.",
    question: "قیمت ورق مصرفی هر قطعه خم‌کاری‌شده را چطور بسنجیم؟",
    example: "اگر از یک برگ ورق روغنی ۱ میل به ابعاد ۱ در ۲ متر، ۲۰ قطعه تخت بگیرید و دو قطعه صرف آزمون خم شوند، سهم خرید هر یک از ۱۸ قطعه تحویلی حدود ۰٫۸۷۲ کیلوگرم از وزن نظری ۱۵٫۷ کیلوگرمی برگ است. برای برآورد هزینه ماده اولیه، این سهم را در نرخ کیلویی ضرب کنید. ارزش باقیمانده قابل فروش را جدا در نظر بگیرید.",
  }],
]);

const storageTips = new Map([
  ["ورق-رنگی", {
    title: "کد رنگ و هزینه بسته‌بندی",
    meta: "قیمت ورق رنگی را با کد رنگ، ضخامت پایه، پوشش پشت و رو و تعداد بسته مقایسه کنید. مثال تقسیم هزینه بسته‌بندی بین برگ‌های یک سفارش.",
    question: "بسته‌بندی جدا برای هر مرحله نصب چقدر هزینه دارد؟",
    example: "برای ۹۰ برگ یک‌رنگ، اگر فروشنده بابت تفکیک سه بسته در مجموع ۹۰۰ هزار تومان اضافه بگیرد، سهم هر برگ ۱۰ هزار تومان است. این مثال فرضی را با هزینه جابه‌جایی دوباره در محل مقایسه کنید. برای یک نما، کد رنگ، میزان براقیت، روی نمایان و شماره بچ تولید هر بسته را هم بخواهید.",
  }],
  ["ورق-استیل", {
    title: "پرداخت سطح و روکش محافظ",
    meta: "برای مقایسه قیمت ورق استیل، گرید، پرداخت سطح، جهت خش و تعداد رویه‌های دارای فیلم محافظ را کنترل کنید. روش محاسبه هزینه روکش هر برگ.",
    question: "هزینه فیلم محافظ استیل را برای چند مترمربع حساب کنیم؟",
    example: "برای ۱۲ برگ ۱ در ۲ متر، روکش یک‌طرفه ۲۴ مترمربع و دوطرفه ۴۸ مترمربع سطح دارد. اگر اجرت بر اساس سطح واقعی فیلم است، نرخ را در متراژ مربوط ضرب کنید. برای استیل خش‌دار، جهت خش نسبت به ضلع بلند و سمت نمایان را پیش از برش تأیید کنید.",
  }],
  ["ورق-گالوانیزه", {
    title: "جرم پوشش روی و تحویل بار",
    meta: "قیمت ورق گالوانیزه را با مبنای ضخامت و جرم پوشش یکسان بسنجید. مثال تبدیل گرم بر مترمربع به وزن پوشش و کنترل وضعیت بسته هنگام تحویل.",
    question: "آیا وزن پوشش روی را باید به وزن فاکتور اضافه کنیم؟",
    example: "اگر مشخصات سفارش مجموع پوشش دو طرف را ۲۷۵ گرم بر مترمربع اعلام کند، برای ۴۰ مترمربع ورق، جرم اسمی پوشش ۱۱ کیلوگرم می‌شود. اگر تسویه با وزن واقعی ورق پوشش‌دار است، این عدد را دوباره اضافه نکنید. هنگام تحویل، لبه بسته را از نظر رطوبت و لکه سفید بررسی کنید.",
  }],
]);

const coatingTips = new Map([
  ["لوله-فولادی", {
    title: "قطر بیرونی و هزینه پوشش",
    meta: "قیمت لوله فولادی را با قطر بیرونی، ضخامت و طول شاخه مقایسه کنید. مثال محاسبه سطح خارجی لوله برای استعلام هزینه رنگ‌کاری هر متر.",
    question: "برای استعلام رنگ لوله کدام قطر را بفرستیم؟",
    example: "قطر بیرونی را از جدول همان لوله بگیرید. برای ۱۰ شاخه ۶ متری با قطر بیرونی ۶۰٫۳ میلی‌متر، سطح جانبی خارجی حدود ۱۱٫۳۷ مترمربع است. اگر اجرت پوشش بر حسب مترمربع اعلام شد، نرخ هر مترمربع را در ۰٫۱۸۹۴ ضرب کنید تا اجرت یک متر طول به دست آید. پوشش داخل و اتصالات را جداگانه استعلام کنید.",
  }],
  ["پروفیل-صنعتی-و-ساختمانی", {
    title: "هزینه هر متر پروفیل رنگ‌شده",
    meta: "برای مقایسه قیمت پروفیل صنعتی و ساختمانی، وزن هر متر و هزینه پوشش را جدا حساب کنید. نمونه برآورد برای مقطع مستطیلی ۸۰ در ۴۰ میلی‌متر.",
    question: "افزایش ضخامت پروفیل چه اثری بر هزینه رنگ دارد؟",
    example: "برای مقطع ۸۰ در ۴۰ میلی‌متر با گوشه‌های فرضی تیز، هر متر طول حدود ۰٫۲۴ مترمربع سطح بیرونی دارد. با ثابت ماندن ابعاد خارجی، ضخامت بیشتر وزن خرید را بالا می‌برد اما سطح بیرونی تقریباً ثابت می‌ماند. نرخ کیلویی را در وزن هر متر و نرخ پوشش را در ۰٫۲۴ ضرب کنید و دو مبلغ را جمع بزنید.",
  }],
  ["نبشی-و-ناودانی", {
    title: "مقایسه اجرت رنگ هر شاخه",
    meta: "قیمت نبشی و ناودانی را با طول، نوع مقطع و خدمات یکسان بسنجید. روش محاسبه سطح دو طرف بال و جان برای برآورد اجرت هر شاخه را ببینید.",
    question: "آیا برای رنگ‌کاری نبشی فقط عرض دو بال را جمع کنیم؟",
    example: "برای نبشی ۵۰ در ۵۰، اگر هر دو روی بال‌ها و لبه‌ها رنگ بخورند، محیط تقریبی مقطع ۲۰۰ میلی‌متر است. یک شاخه ۶ متری حدود ۱٫۲ مترمربع سطح جانبی دارد. برای ناودانی، طول مسیر دور جان و هر دو بال را از جدول مقطع یا نقشه بگیرید. پیش از مقایسه پیشنهادها، سطح‌های تماس و هزینه آماده‌سازی را مشخص کنید.",
  }],
]);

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
  const tip = bendingTips.get(category.slug) ?? storageTips.get(category.slug) ?? coatingTips.get(category.slug) ?? receivingTips.get(category.slug);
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
  const tip = bendingTips.get(category.slug) ?? storageTips.get(category.slug) ?? coatingTips.get(category.slug) ?? receivingTips.get(category.slug);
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
            {bendingTips.has(category.slug) ? (
              <Link className="underline" href="/blog/محاسبه-طول-گسترده-ورق">محاسبه طول گسترده ورق پیش از برش و خم</Link>
            ) : storageTips.has(category.slug) ? (
              <Link className="underline" href="/blog/نگهداری-ورق-در-انبار">راهنمای تحویل و نگهداری ورق در انبار و بررسی رطوبت بین برگ‌ها</Link>
            ) : coatingTips.has(category.slug) ? (
              <Link className="underline" href="/blog/محاسبه-سطح-رنگ-کاری-آهن">محاسبه مساحت رنگ‌کاری آهن و مقدار رنگ مورد نیاز</Link>
            ) : (
              <Link className="underline" href="/blog/خواندن-قبض-باسکول-آهن">بررسی وزن خالص بار و اختلاف قبض باسکول با فاکتور</Link>
            )}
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
