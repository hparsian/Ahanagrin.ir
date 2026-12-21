import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getToolEditorial } from "@/lib/editorial-articles";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { ProfileCalculatorSuite, type ProfileToolTab } from "@/components/site/ProfileCalculatorSuite";
import { JsonLd } from "@/components/ui/JsonLd";
import { FaqSection } from "@/components/site/FaqSection";
import { PAGE_MEDIA } from "@/lib/category-media";
import { buildMetadata, faqJsonLd, webApplicationJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";

export const metadata: Metadata = buildMetadata({
  title: "محاسبه‌گر وزن و قیمت پروفیل، قوطی سبک و استیل",
  description:
    "محاسبه وزن و قیمت پروفیل آهنی، قوطی سبک ۲×۲، پروفیل درب و پنجره و قوطی استیل ۲۰۱، ۳۰۴ و ۳۱۶ به ازای هر متر، هر شاخه و کل سفارش همراه با جدول وزن مرجع.",
  path: "/tools/profile-calculator",
  image: PAGE_MEDIA.profileCalculator.src,
  imageAlt: PAGE_MEDIA.profileCalculator.alt,
  keywords: [
    "محاسبه وزن پروفیل",
    "محاسبه قیمت پروفیل",
    "وزن قوطی سبک ۲×۲",
    "وزن پروفیل استیل ۳۰۴",
    "وزن قوطی استیل ۴۰×۴۰",
    "جدول وزن پروفیل",
  ],
});

const VALID_TABS: ProfileToolTab[] = ["weight", "price", "stainless", "table"];

const PROFILE_DENSITY_ROWS = [
  { material: "پروفیل و قوطی آهنی / سبک (ST37 و روغنی)", density: "7.85", usage: "سازه سبک، قفسه، درب و پنجره و نرده" },
  { material: "پروفیل استیل ۲۰۱ (دکوراتیو داخلی)", density: "7.85", usage: "نرده داخلی، دکوراسیون خشک و طلایی PVD" },
  { material: "پروفیل استیل ۳۰۴ نگیر", density: "7.93", usage: "نمای بیرونی، صنایع غذایی و محیط مرطوب" },
  { material: "پروفیل استیل ۳۱۶ نگیر ضداسید", density: "7.98", usage: "محیط‌های کلری، ساحلی و صنایع شیمیایی" },
];

const faqs = [
  {
    question: "چطور قیمت پروفیل شاخه‌ای را با نرخ کیلویی مقایسه کنیم؟",
    answer:
      "مبلغ یک شاخه را بر وزن همان شاخه به کیلوگرم تقسیم کنید. اگر وزن هر متر ۲٫۴ کیلوگرم باشد، وزن شاخه ۶ متری ۱۴٫۴ کیلوگرم است. مبلغ شاخه را بر ۱۴٫۴ تقسیم کنید و حاصل را با نرخ کیلویی همان ابعاد و ضخامت، با شرایط تحویل یکسان، مقایسه کنید.",
  },
  {
    question: "فرمول محاسبه وزن پروفیل و قوطی چیست؟",
    answer:
      "برای قوطی مربع و مستطیل، سطح مقطع از رابطه 2t×(H+W−2t) به دست می‌آید و در طول شاخه (معمولاً ۶۰۰۰ میلی‌متر) و چگالی (۷٫۸۵ برای فولاد یا ۷٫۹۳ برای استیل ۳۰۴) ضرب شده و بر یک میلیون تقسیم می‌شود.",
  },
  {
    question: "چرا وزن باسکول قوطی پروفیل کمی با وزن محاسبه‌گر تفاوت دارد؟",
    answer:
      "فرمول نظری گوشه‌های مقطع را تیز فرض می‌کند و ضخامت را دقیقاً اسمی می‌گیرد؛ اما در تولید واقعی، گردی گوشه‌ها و تلرانس ضخامت ورق باعث اختلاف جزئی بین وزن جدول/تئوری و باسکول کارخانه می‌شود.",
  },
  {
    question: "وزن پروفیل استیل ۳۰۴ با ۲۰۱ و ۳۱۶ چه تفاوتی دارد؟",
    answer:
      "در ابعاد یکسان، پروفیل استیل ۳۰۴ (چگالی ۷٫۹۳) و ۳۱۶ (چگالی ۷٫۹۸) به دلیل درصد بالای نیکل و مولیبدن اندکی سنگین‌تر از پروفیل استیل ۲۰۱ یا فولاد کربنی (چگالی ۷٫۸۵) هستند.",
  },
  {
    question: "قیمت هر شاخه پروفیل چگونه از نرخ کیلویی به دست می‌آید؟",
    answer:
      "وزن هر شاخه (باسکولی یا نظری) را در نرخ روز هر کیلوگرم ضرب کنید. در تب «محاسبه قیمت شاخه و کل» با وارد کردن نرخ استعلامی، قیمت هر متر و هر شاخه خودکار نمایش داده می‌شود.",
  },
];

export default async function ProfileCalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const initialTab: ProfileToolTab =
    sp.tab && VALID_TABS.includes(sp.tab as ProfileToolTab) ? (sp.tab as ProfileToolTab) : "weight";

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محاسبه‌گر تخصصی پروفیل", href: PUBLIC_ROUTES.profileCalculator },
  ];

  return (
    <>
      <PageHero
        eyebrow="ابزار مهندسی پروفیل"
        title="محاسبه‌گر تخصصی وزن، قیمت و جدول قوطی پروفیل"
        description="وزن هر متر و هر شاخهٔ قوطی ساختمانی، پروفیل سبک ۲×۲، پروفیل درب و پنجره و پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶ را محاسبه و با جدول مرجع مقایسه کنید."
        breadcrumbs={breadcrumbs}
        variant="dark"
      />

      <div className="container-page py-10">
        <ProfileCalculatorSuite initialTab={initialTab} />

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-md border border-[#CFD2C8] bg-white p-5 sm:p-6">
              <h2 className="text-base font-bold text-[#111412]">چگالی استاندارد در محاسبهٔ انواع پروفیل</h2>
              <div className="mt-3 hidden md:block">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#CFD2C8] text-[#545A56]">
                      <th className="py-2 text-start font-semibold">جنس پروفیل</th>
                      <th className="py-2 text-start font-semibold">چگالی (g/cm³)</th>
                      <th className="py-2 text-start font-semibold">کاربرد رایج</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E8E1]">
                    {PROFILE_DENSITY_ROWS.map((row) => (
                      <tr key={row.material}>
                        <td className="py-2 font-medium text-[#111412]">{row.material}</td>
                        <td className="py-2 font-mono tabular-nums text-[#2D4831]" dir="ltr">
                          {row.density}
                        </td>
                        <td className="py-2 text-[#424744]">{row.usage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 grid gap-2.5 md:hidden">
                {PROFILE_DENSITY_ROWS.map((row) => (
                  <div key={row.material} className="rounded border border-[#E7E8E1] bg-[#F7F7F3] p-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#111412]">{row.material}</p>
                      <span className="shrink-0 font-mono text-[0.72rem] font-bold text-[#2D4831] tabular-nums" dir="ltr">
                        {row.density} g/cm³
                      </span>
                    </div>
                    <p className="mt-1 text-2xs leading-5 text-[#424744]">{row.usage}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-base font-bold text-[#111412]">قیمت پروفیل و راهنمای انتخاب قوطی</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: "خرید پروفیل فولادی", href: "/خرید-پروفیل" },
                  { label: "قیمت پروفیل امروز", href: "/قیمت-پروفیل" },
                  { label: "قیمت قوطی پروفیل", href: "/قیمت-قوطی-پروفیل" },
                  { label: "پروفیل ساختمانی", href: "/پروفیل-ساختمانی" },
                  { label: "پروفیل صنعتی", href: "/پروفیل-صنعتی" },
                  { label: "قیمت و خرید پروفیل سبک", href: "/پروفیل-سبک" },
                  { label: "پروفیل مبلی (ورق روغنی)", href: "/پروفیل-مبلی" },
                  { label: "پروفیل درب و پنجره", href: "/پروفیل-درب-و-پنجره" },
                  { label: "پروفیل گالوانیزه", href: "/پروفیل-گالوانیزه" },
                  { label: "پروفیل زد Z سوله", href: "/پروفیل-زد" },
                  { label: "پروفیل استیل (۲۰۱، ۳۰۴، ۳۱۶)", href: "/پروفیل-استیل" },
                  { label: "پروفیل استیل دکوراتیو و طلایی", href: "/پروفیل-استیل-دکوراتیو" },
                  { label: "تفاوت انواع پروفیل و قوطی", href: "/تفاوت-انواع-پروفیل" },
                  { label: "فرمول و جدول وزن پروفیل", href: "/وزن-پروفیل" },
                  { label: "محاسبه‌گر تخصصی ورق", href: PUBLIC_ROUTES.sheetCalculator },
                ].map((item) => (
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
            <FaqSection items={faqs} headingId="profile-calc-faq" title="سوالات متداول محاسبه وزن و قیمت پروفیل" />
          </div>
        </div>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getToolEditorial("profile-calculator")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        id="profile-calc-webapp"
        data={webApplicationJsonLd({
          name: "محاسبه‌گر تخصصی وزن و قیمت پروفیل آهن آگرین",
          description:
            "ابزار آنلاین محاسبه وزن و قیمت قوطی پروفیل، پروفیل سبک، پروفیل درب و پنجره و پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶.",
          path: PUBLIC_ROUTES.profileCalculator,
          image: PAGE_MEDIA.profileCalculator.src,
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} id="profile-calc-faq-schema" />
    </>
  );
}
