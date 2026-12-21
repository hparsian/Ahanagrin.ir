import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getToolEditorial } from "@/lib/editorial-articles";
import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { Calculator } from "@/components/site/Calculator";
import { PAGE_MEDIA } from "@/lib/category-media";
import { buildMetadata, faqJsonLd, webApplicationJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronIcon } from "@/components/ui/Icons";
import Link from "next/link";

export const metadata: Metadata = buildMetadata({
  title: "محاسبه‌گر وزن پروفیل، ورق، میلگرد و تیرآهن",
  description:
    "محاسبهٔ وزن نظری قوطی پروفیل، لولهٔ گرد، ورق فولادی، میلگرد و تیرآهن بر اساس ابعاد و چگالی فولاد؛ همراه با روش محاسبه و جدول وزن میلگرد.",
  path: "/tools/weight-calculator",
  image: PAGE_MEDIA.weightCalculator.src,
  imageAlt: PAGE_MEDIA.weightCalculator.alt,
  keywords: [
    "محاسبه‌گر وزن آهن آلات",
    "محاسبه وزن پروفیل و قوطی",
    "محاسبه وزن ورق فولادی",
    "وزن ورق سیاه و گالوانیزه",
    "وزن پروفیل ۶ متری",
    "جدول وزن آهن آلات",
  ],
});

const faqs = [
  {
    question: "وزن محاسبه‌شده دقیقاً وزن باسکول است؟",
    answer:
      "خیر. این عدد وزن نظری است و از ابعاد اسمی و چگالی فولاد محاسبه می‌شود. تلرانس ضخامت، گردی گوشه‌ها، آج میلگرد و استاندارد کارخانه باعث می‌شود وزن واقعی چند درصد متفاوت باشد.",
  },
  {
    question: "چرا وزن تیرآهن محاسبه‌شده کمتر از جدول کارخانه است؟",
    answer:
      "در فرمول تیرآهن، سطح مقطع از جان و بال محاسبه می‌شود و گردی محل اتصال جان به بال لحاظ نمی‌شود؛ به همین دلیل وزن نظری حدود ۴ تا ۷ درصد کمتر از وزن استاندارد جدول است.",
  },
  {
    question: "چگالی فولاد را چقدر وارد کنم؟",
    answer:
      "برای فولاد کربنی معمولاً ۷٫۸۵ گرم بر سانتی‌متر مکعب. برای فولاد زنگ‌نزن (استنلس) عدد حدود ۷٫۹۳ مناسب است. اگر چگالی را نمی‌دانید، مقدار پیش‌فرض را تغییر ندهید.",
  },
  {
    question: "وزن هر شاخه چگونه محاسبه می‌شود؟",
    answer:
      "وزن هر شاخه = سطح مقطع (میلی‌متر مربع) × طول شاخه (میلی‌متر) × چگالی (گرم بر سانتی‌متر مکعب) ÷ ۱٬۰۰۰٬۰۰۰. برای محاسبهٔ کل سفارش، نتیجه در تعداد شاخه ضرب می‌شود.",
  },
];

export default function CalculatorPage() {
  return (
    <>
      <PageHero
        eyebrow="ابزار مهندسی"
        title="محاسبه‌گر وزن آهن آلات"
        description="وزن نظری مقاطع فولادی را پیش از سفارش محاسبه کنید. ابعاد را به میلی‌متر وارد کنید؛ نتیجه بر اساس سطح مقطع و چگالی فولاد محاسبه می‌شود."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "محاسبه‌گر وزن", href: "/tools/weight-calculator" },
        ]}
      />

      <div className="container-page py-10">
        <div className="surface p-5 sm:p-7">
          <Calculator />
          <section aria-labelledby="estimate-cost" className="mt-6 rounded-xl border border-steel-300 p-5">
            <h2 id="estimate-cost" className="text-lg">چطور هزینه خرید را از روی وزن حساب کنیم؟</h2>
            <p className="mt-3 text-sm leading-8 text-steel-700">
              اگر وزن هر برگ ۴۰ کیلوگرم باشد، برای ۵ برگ باید نرخ هر کیلو را در ۲۰۰ ضرب کنید.
              اگر ماشین‌حساب وزن کل سفارش را نشان می‌دهد، دوباره آن را در تعداد ضرب نکنید.
              برای انتخاب نرخ متناسب با ضخامت و ابعاد سفارش،{" "}
              <Link className="font-semibold underline" href="/قیمت-ورق-سیاه">قیمت ورق سیاه</Link>
              {" "}یا{" "}
              <Link className="font-semibold underline" href="/قیمت-قوطی-پروفیل">قیمت قوطی پروفیل</Link>
              {" "}را بررسی کنید. هزینه برش و حمل را جداگانه استعلام کنید.
            </p>
          </section>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <section aria-labelledby="method">
              <h2 id="method" className="text-xl">
                روش محاسبه و فرمول‌ها
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-8 text-steel-700">
                <p>
                  مبنای همهٔ محاسبات یک رابطهٔ ساده است: <strong>وزن = حجم × چگالی</strong>. برای مقاطع فولادی،
                  سطح مقطع (A) ضرب در طول (L) حجم را می‌دهد و با چگالی فولاد به وزن می‌رسیم:
                </p>
                <div className="rounded-xl bg-ink-950 p-4 text-center text-xs text-white" dir="ltr">
                  W (kg) = A (mm²) × L (mm) × ρ (g/cm³) ÷ 1,000,000
                </div>
                <h3 className="text-base">سطح مقطع هر فرم</h3>
                <ul className="space-y-2 text-xs leading-7">
                  <li>
                    <strong>قوطی مربع/مستطیل:</strong> A = 2t × (H + W − 2t) — برای مقاطع توخالی با ضخامت یکنواخت.
                  </li>
                  <li>
                    <strong>لولهٔ گرد:</strong> A = π/4 × (D² − (D − 2t)²) — سطح حلقهٔ بین قطر بیرونی و درونی.
                  </li>
                  <li>
                    <strong>ورق:</strong> A = W × t و وزن = طول × عرض × ضخامت × چگالی.
                  </li>
                  <li>
                    <strong>میلگرد:</strong> A = π/4 × d² — با قطر اسمی؛ جدول وزن استاندارد نیز در ابزار آمده است.
                  </li>
                  <li>
                    <strong>تیرآهن:</strong> A = (H − 2tf) × tw + 2 × b × tf — بدون احتساب گردی گوشه‌ها.
                  </li>
                </ul>
                <p className="rounded-xl bg-amber-50 p-4 text-xs leading-7 text-amber-900">
                  <strong>سلب مسئولیت:</strong> اعداد این ابزار «وزن نظری» هستند و برای برآورد، مقایسه و برنامه‌ریزی
                  حمل مناسب‌اند. وزن مبنا برای تسویه، وزن باسکول و اسناد کارخانه است. آهن آگرین مسئولیتی در قبال
                  اختلاف وزن ناشی از تلرانس تولید نمی‌پذیرد.
                </p>
              </div>
            </section>

            <section className="mt-10" aria-labelledby="calculator-links">
              <h2 id="calculator-links" className="text-lg">
                محاسبات مرتبط
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={PUBLIC_ROUTES.profileCalculator} className="rounded-lg border border-[#24382F] bg-[#F0F0E9] px-3.5 py-2 text-xs font-semibold text-[#24382F] hover:bg-[#24382F] hover:text-white">
                  ابزار جامع وزن و قیمت پروفیل
                </Link>
                <Link href={PUBLIC_ROUTES.sheetCalculator} className="rounded-lg border border-[#24382F] bg-[#F0F0E9] px-3.5 py-2 text-xs font-semibold text-[#24382F] hover:bg-[#24382F] hover:text-white">
                  ابزار جامع محاسبه ورق و فلاشینگ
                </Link>
                <Link href="/prices" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  قیمت روز مقاطع
                </Link>
                <Link href="/products/category/قوطی-پروفیل" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  قوطی پروفیل
                </Link>
                <Link href="/products/category/پروفیل-استیل" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  پروفیل استیل
                </Link>
                <Link href="/products/category/ورق-سیاه" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  ورق سیاه
                </Link>
                <Link href="/products/category/ورق-گالوانیزه" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  ورق گالوانیزه
                </Link>
                <Link href="/products/category/ورق-استیل" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  ورق استیل
                </Link>
                <Link href="/products/category/پروفیل-صنعتی-و-ساختمانی" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  پروفیل صنعتی و ساختمانی
                </Link>
                <Link href="/وزن-پروفیل" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  راهنمای وزن پروفیل
                </Link>
                <Link href="/محاسبه-وزن-ورق" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  فرمول وزن ورق
                </Link>
                <Link href="/جدول-وزن-آهن-آلات" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  جدول وزن آهن آلات
                </Link>
                <Link href="/products/category/میلگرد" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
                  میلگرد
                </Link>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5">
            <section aria-labelledby="faq" className="surface p-5">
              <h2 id="faq" className="text-base">
                پرسش‌های متداول محاسبهٔ وزن
              </h2>
              <div className="mt-3 divide-y divide-steel-100">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-medium text-ink-900 marker:hidden [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <ChevronIcon className="h-3.5 w-3.5 shrink-0 text-steel-400 transition-transform group-open:-rotate-90" />
                    </summary>
                    <p className="mt-2 text-2xs leading-6 text-steel-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            <div className="mt-4 rounded-2xl bg-ink-950 p-5 text-white">
              <p className="text-sm font-semibold">وزن را محاسبه کردید؟</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                برای دریافت قیمت و شرایط تحویل، مقدار و مقصد را در فرم استعلام ثبت کنید.
              </p>
              <div className="mt-4">
                <ButtonLink href={PUBLIC_ROUTES.quote} size="sm">
                  استعلام قیمت
                </ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getToolEditorial("weight-calculator")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        data={webApplicationJsonLd({
          name: "محاسبه‌گر وزن آهن آلات آهن آگرین",
          description:
            "محاسبهٔ وزن نظری قوطی پروفیل، لولهٔ گرد، ورق فولادی، میلگرد و تیرآهن بر اساس ابعاد و چگالی فولاد.",
          path: "/tools/weight-calculator",
          image: PAGE_MEDIA.weightCalculator.src,
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} />
    </>
  );
}
