import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { ProfileCalculatorSuite, type ProfileToolTab } from "@/components/site/ProfileCalculatorSuite";
import { JsonLd } from "@/components/ui/JsonLd";
import { FaqSection } from "@/components/site/FaqSection";
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, webApplicationJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";

export const metadata: Metadata = buildMetadata({
  title: "محاسبه‌گر تخصصی وزن و قیمت پروفیل، قوطی سبک و استیل | آهن آگرین",
  description:
    "محاسبه وزن و قیمت پروفیل آهنی، قوطی سبک ۲×۲، پروفیل درب و پنجره و قوطی استیل ۲۰۱، ۳۰۴ و ۳۱۶ به ازای هر متر، هر شاخه و کل سفارش همراه با جدول وزن مرجع.",
  path: "/tools/profile-calculator",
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

const faqs = [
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
            <section className="rounded-xl border border-[#CFD2C8] bg-white p-5 sm:p-6">
              <h2 className="text-base font-bold text-[#111412]">چگالی استاندارد در محاسبهٔ انواع پروفیل</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#CFD2C8] text-[#545A56]">
                      <th className="py-2 text-start font-semibold">جنس پروفیل</th>
                      <th className="py-2 text-start font-semibold">چگالی (g/cm³)</th>
                      <th className="py-2 text-start font-semibold">کاربرد رایج</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E8E1]">
                    <tr>
                      <td className="py-2 font-medium text-[#111412]">پروفیل و قوطی آهنی / سبک (ST37 و روغنی)</td>
                      <td className="py-2 font-mono tabular-nums">7.85</td>
                      <td className="py-2 text-[#424744]">سازه سبک، قفسه، درب و پنجره و نرده</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-medium text-[#111412]">پروفیل استیل ۲۰۱ (دکوراتیو داخلی)</td>
                      <td className="py-2 font-mono tabular-nums">7.85</td>
                      <td className="py-2 text-[#424744]">نرده داخلی، دکوراسیون خشک و طلایی PVD</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-medium text-[#111412]">پروفیل استیل ۳۰۴ نگیر</td>
                      <td className="py-2 font-mono tabular-nums">7.93</td>
                      <td className="py-2 text-[#424744]">نمای بیرونی، صنایع غذایی و محیط مرطوب</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-medium text-[#111412]">پروفیل استیل ۳۱۶ نگیر ضداسید</td>
                      <td className="py-2 font-mono tabular-nums">7.98</td>
                      <td className="py-2 text-[#424744]">محیط‌های کلری، ساحلی و صنایع شیمیایی</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-base font-bold text-[#111412]">صفحات تخصصی مرتبط با خوشهٔ پروفیل</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: "خرید پروفیل فولادی", href: "/خرید-پروفیل" },
                  { label: "قیمت پروفیل امروز", href: "/قیمت-پروفیل" },
                  { label: "قیمت قوطی پروفیل", href: "/قیمت-قوطی-پروفیل" },
                  { label: "قیمت و خرید پروفیل سبک", href: "/پروفیل-سبک" },
                  { label: "پروفیل درب و پنجره", href: "/پروفیل-درب-و-پنجره" },
                  { label: "پروفیل استیل (۲۰۱، ۳۰۴، ۳۱۶)", href: "/پروفیل-استیل" },
                  { label: "پروفیل استیل دکوراتیو و طلایی", href: "/پروفیل-استیل-دکوراتیو" },
                  { label: "محاسبه‌گر تخصصی ورق", href: PUBLIC_ROUTES.sheetCalculator },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg border border-steel-300 bg-white px-3.5 py-2 text-xs font-medium text-[#111412] hover:border-[#24382F] hover:text-[#2D4831]"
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

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} id="profile-calc-breadcrumb" />
      <JsonLd
        id="profile-calc-webapp"
        data={webApplicationJsonLd({
          name: "محاسبه‌گر تخصصی وزن و قیمت پروفیل آهن آگرین",
          description:
            "ابزار آنلاین محاسبه وزن و قیمت قوطی پروفیل، پروفیل سبک، پروفیل درب و پنجره و پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶.",
          path: PUBLIC_ROUTES.profileCalculator,
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} id="profile-calc-faq-schema" />
    </>
  );
}
