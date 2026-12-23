import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getToolEditorial } from "@/lib/editorial-articles";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { SheetCalculatorSuite, type SheetToolTab } from "@/components/site/SheetCalculatorSuite";
import { JsonLd } from "@/components/ui/JsonLd";
import { FaqSection } from "@/components/site/FaqSection";
import { PAGE_MEDIA } from "@/lib/category-media";
import { buildMetadata, faqJsonLd, webApplicationJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";

export const metadata: Metadata = buildMetadata({
  title: "محاسبه‌گر تخصصی وزن و قیمت ورق، استیل و فلاشینگ",
  description:
    "محاسبه وزن و قیمت ورق سیاه، روغنی، گالوانیزه ۶ متری، ورق استیل ۳۰۴ نگیر و ۴۳۰ بگیر، سقف شیروانی و عرض بازشده فلاشینگ همراه با جدول چگالی.",
  path: "/tools/sheet-calculator",
  image: PAGE_MEDIA.sheetCalculator.src,
  imageAlt: PAGE_MEDIA.sheetCalculator.alt,
  keywords: [
    "محاسبه وزن ورق",
    "محاسبه قیمت ورق آهن",
    "وزن ورق گالوانیزه ۶ متری",
    "وزن ورق استیل ۳۰۴",
    "محاسبه ورق شیروانی",
    "محاسبه عرض بازشده فلاشینگ",
  ],
});

const VALID_TABS: SheetToolTab[] = ["weight", "price", "galvanized", "stainless", "roofing", "flashing"];

const DENSITY_ROWS = [
  {
    material: "ورق سیاه، روغنی و اسیدشویی (ST37 / ST12)",
    density: "7.85",
    notes: "شیت‌های ۱۰۰۰×۲۰۰۰، ۱۲۵۰×۲۵۰۰ و ۱۵۰۰×۶۰۰۰",
  },
  {
    material: "ورق گالوانیزه و رنگی (پایه + روی Z100 تا Z275)",
    density: "7.85 + Z",
    notes: "محاسبه جرم پوشش روی بر اساس گرم بر متر مربع",
  },
  {
    material: "ورق استیل ۳۰۴ نگیر (آستنیتی غیرمغناطیسی)",
    density: "7.93",
    notes: "صنایع غذایی، آشپزخانه صنعتی، مخازن و نما",
  },
  {
    material: "ورق استیل ۳۱۶ نگیر (ضداسید و کلر)",
    density: "7.98",
    notes: "محیط ساحلی، دارویی، استخر و تجهیزات شیمیایی",
  },
  {
    material: "ورق استیل ۴۳۰ بگیر (فریتی مغناطیسی)",
    density: "7.75",
    notes: "لوازم خانگی، دکوراتیو داخلی خشک و آسانسور",
  },
  {
    material: "ورق آلومینیوم (۱۰۰۰ / ۳۰۰۰)",
    density: "2.70",
    notes: "بدنه سبک، یخچال‌سازی و قطعات غیرآهنی",
  },
];

const RELATED_SHEET_LINKS = [
  { label: "مرجع قیمت ورق فولادی", href: "/قیمت-ورق-فولادی" },
  { label: "قیمت ورق سیاه ۲ و ۳ و ۱۰ میل", href: "/قیمت-ورق-سیاه" },
  { label: "راهنمای خرید ورق سیاه", href: "/خرید-ورق-سیاه" },
  { label: "ورق روغنی ۱ میل", href: "/ورق-روغنی" },
  { label: "قیمت ورق گالوانیزه ۶ متری", href: "/ورق-گالوانیزه" },
  { label: "ورق رنگی هفت الماس", href: "/ورق-رنگی" },
  { label: "ورق استیل ۳۰۴ نگیر و ۴۳۰ بگیر", href: "/ورق-استیل" },
  { label: "ورق فلاشینگ دیوار و نما", href: "/ورق-فلاشینگ" },
  { label: "ورق شیروانی ۶ متری", href: "/ورق-شیروانی" },
  { label: "ورق اسیدشویی", href: "/ورق-اسیدشویی" },
  { label: "ورق آجدار", href: "/ورق-آجدار" },
  { label: "فرمول محاسبه وزن ورق", href: "/محاسبه-وزن-ورق" },
  { label: "محاسبه‌گر تخصصی پروفیل", href: PUBLIC_ROUTES.profileCalculator },
];

const faqs = [
  {
    question: "چطور قیمت ورق سیاه را از کیلویی به متر مربع تبدیل کنیم؟",
    answer:
      "برای هر متر مربع ورق سیاه، ضخامت به میلی‌متر را در ۷٫۸۵ ضرب کنید تا وزن نظری به کیلوگرم به دست بیاید. برای ضخامت ۲ میلی‌متر، هر متر مربع حدود ۱۵٫۷ کیلوگرم است. نرخ هر کیلو را در ۱۵٫۷ ضرب کنید و هزینه برش و حمل را جداگانه بسنجید.",
  },
  {
    question: "فرمول محاسبه وزن ورق فولادی چگونه است؟",
    answer:
      "وزن نظری هر برگ ورق از رابطهٔ طول (میلی‌متر) × عرض (میلی‌متر) × ضخامت (میلی‌متر) × چگالی (۷٫۸۵ برای فولاد کربنی) تقسیم بر ۱٬۰۰۰٬۰۰۰ به دست می‌آید.",
  },
  {
    question: "وزن ورق استیل ۳۰۴ نگیر با ورق استیل ۴۳۰ بگیر چه تفاوتی دارد؟",
    answer:
      "ورق استیل ۳۰۴ (نگیر / غیرمغناطیسی) دارای چگالی ۷٫۹۳ و ورق استیل ۴۳۰ (بگیر / مغناطیسی) دارای چگالی ۷٫۷۵ گرم بر سانتی‌متر مکعب است؛ بنابراین در ابعاد یکسان، استیل ۳۰۴ اندکی سنگین‌تر است.",
  },
  {
    question: "چرا در محاسبه ورق گالوانیزه ۶ متری وزن پوشش روی اضافه می‌شود؟",
    answer:
      "ورق گالوانیزه از یک هستهٔ فولادی با چگالی ۷٫۸۵ به‌علاوهٔ لایهٔ روی (معمولاً ۱۰۰ تا ۲۷۵ گرم بر متر مربع) تشکیل شده است که در ورق‌های نازک ۰٫۴ تا ۰٫۶ میل در مجموع چند درصد وزن برگ را افزایش می‌دهد.",
  },
  {
    question: "در محاسبه ورق شیروانی ۶ متری، عرض مفید چقدر لحاظ می‌شود؟",
    answer:
      "رول خام با عرض ۱۲۵۰ میلی‌متر پس از فرمینگ ذوزنقه یا کرکره و کسر همپوشانی دو ورق روی سقف، حدود ۱۰۰۰ میلی‌متر (یک متر) عرض مفید پوششی دارد.",
  },
];

export default async function SheetCalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const initialTab: SheetToolTab =
    sp.tab && VALID_TABS.includes(sp.tab as SheetToolTab) ? (sp.tab as SheetToolTab) : "weight";

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محاسبه‌گر تخصصی ورق", href: PUBLIC_ROUTES.sheetCalculator },
  ];

  return (
    <>
      <PageHero
        eyebrow="ابزار مهندسی ورق"
        title="محاسبه‌گر تخصصی وزن، قیمت و ابعاد ورق فولادی"
        description="وزن و ارزش ورق سیاه، روغنی، گالوانیزه ۶ متری، ورق استیل ۳۰۴/۳۱۶/۴۳۰، تعداد ورق شیروانی سقف و عرض بازشده فلاشینگ را دقیق برآورد کنید."
        breadcrumbs={breadcrumbs}
        variant="dark"
      />

      <div className="container-page py-10">
        <SheetCalculatorSuite initialTab={initialTab} />

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-md border border-[#CFD2C8] bg-white p-5 sm:p-6">
              <h2 className="text-base font-bold text-[#111412]">چگالی مرجع در محاسبهٔ انواع ورق</h2>
              <div className="mt-3 hidden md:block">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#CFD2C8] text-[#545A56]">
                      <th className="py-2 text-start font-semibold">نوع ورق و آلیاژ</th>
                      <th className="py-2 text-start font-semibold">چگالی (g/cm³)</th>
                      <th className="py-2 text-start font-semibold">کاربرد و ابعاد رایج</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E8E1]">
                    {DENSITY_ROWS.map((row) => (
                      <tr key={row.material}>
                        <td className="py-2.5 font-medium text-[#111412]">{row.material}</td>
                        <td className="py-2.5 font-mono tabular-nums text-[#2D4831]" dir="ltr">
                          {row.density}
                        </td>
                        <td className="py-2.5 text-[#424744]">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 grid gap-2.5 md:hidden">
                {DENSITY_ROWS.map((row) => (
                  <div key={row.material} className="rounded border border-[#E7E8E1] bg-[#F7F7F3] p-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#111412]">{row.material}</p>
                      <span className="shrink-0 font-mono text-[0.72rem] font-bold text-[#2D4831] tabular-nums" dir="ltr">
                        {row.density} g/cm³
                      </span>
                    </div>
                    <p className="mt-1 text-2xs leading-5 text-[#424744]">{row.notes}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-base font-bold text-[#111412]">قیمت ورق و راهنمای انتخاب نوع ورق</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {RELATED_SHEET_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md border border-[#CFD2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111412] transition-colors hover:border-[#24382F] hover:text-[#2D4831]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-5">
            <FaqSection items={faqs} headingId="sheet-calc-faq" title="سوالات متداول محاسبه وزن و قیمت ورق" />
          </div>
        </div>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getToolEditorial("sheet-calculator")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        id="sheet-calc-webapp"
        data={webApplicationJsonLd({
          name: "محاسبه‌گر تخصصی وزن و قیمت ورق فولادی، استیل و فلاشینگ آهن آگرین",
          description:
            "ابزار آنلاین محاسبه وزن و قیمت ورق سیاه، روغنی، گالوانیزه ۶ متری، ورق استیل ۳۰۴ و ۴۳۰، ورق شیروانی و عرض بازشده فلاشینگ.",
          path: PUBLIC_ROUTES.sheetCalculator,
          image: PAGE_MEDIA.sheetCalculator.src,
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} id="sheet-calc-faq-schema" />
    </>
  );
}
