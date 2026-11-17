import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { getNavigation } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { Logo } from "./Logo";

const legalFallback = [
  { label: "حریم خصوصی", href: "/privacy" },
  { label: "قوانین و مقررات", href: "/terms" },
  { label: "تماس با ما", href: "/contact" },
];

export async function Footer() {
  const [settings, categories, nav] = await Promise.all([
    getSettings(),
    getCategories(),
    getNavigation("FOOTER"),
  ]);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile;
  const legal = nav.length ? nav.map((n) => ({ label: n.label, href: n.href })) : legalFallback;

  return (
    <footer className="mt-20 border-t border-steel-800 bg-ink-950 text-steel-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} tone="dark" />
          <p className="mt-5 max-w-sm text-[0.82rem] leading-7 text-steel-400">
            {settings.aboutShort ??
              "آهن آگرین، تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پروژه‌های ساختمانی و صنعتی در تهران و سراسر ایران."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href={PUBLIC_ROUTES.quote}
              className="rounded-lg bg-[#D95300] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-ember-500"
            >
              استعلام قیمت
            </Link>
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/20 px-3.5 py-2 text-xs text-white hover:bg-white/10"
              >
                واتس‌اپ فروش
              </a>
            ) : null}
            {tg ? (
              <a
                href={tg}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/20 px-3.5 py-2 text-xs text-white hover:bg-white/10"
              >
                تلگرام
              </a>
            ) : null}
          </div>
        </div>

        <nav aria-label="گروه‌های محصولات" className="lg:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-white">محصولات</h2>
          <ul className="mt-4 space-y-2.5">
            {categories.slice(0, 7).map((category) => (
              <li key={category.slug}>
                <Link href={`/products/category/${category.slug}`} className="text-[0.8rem] text-steel-400 hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="text-[0.8rem] font-medium text-ember-400 hover:text-ember-300">
                همهٔ گروه‌ها
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="دسترسی سریع" className="lg:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-white">دسترسی سریع</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link href="/about" className="text-[0.8rem] text-steel-400 hover:text-white">دربارهٔ آهن آگرین</Link></li>
            <li><Link href="/prices" className="text-[0.8rem] text-steel-400 hover:text-white">قیمت روز آهن آلات</Link></li>
            <li><Link href="/tools/weight-calculator" className="text-[0.8rem] text-steel-400 hover:text-white">محاسبه‌گر وزن</Link></li>
            <li><Link href="/warehouse" className="text-[0.8rem] text-steel-400 hover:text-white">انبار و حمل‌ونقل</Link></li>
            <li><Link href="/order-inquiry" className="text-[0.8rem] text-steel-400 hover:text-white">پیگیری سفارش</Link></li>
            <li><Link href="/blog" className="text-[0.8rem] text-steel-400 hover:text-white">مقالات فنی</Link></li>
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-white">دفتر و انبار</h2>
          <ul className="mt-4 space-y-3 text-[0.8rem] leading-6 text-steel-400">
            {settings.officeAddress ? (
              <li>
                <span className="block text-[0.68rem] text-steel-500">دفتر فروش</span>
                {settings.officeAddress}
              </li>
            ) : null}
            {settings.warehouseAddress ? (
              <li>
                <span className="block text-[0.68rem] text-steel-500">انبار</span>
                {settings.warehouseAddress}
              </li>
            ) : null}
            {phone ? (
              <li>
                <span className="block text-[0.68rem] text-steel-500">دفتر فروش</span>
                <a href={telHref(phone)} dir="ltr" className="inline-block tabular-nums hover:text-white">
                  {phone}
                </a>
              </li>
            ) : null}
            {settings.mobile && settings.mobile !== phone ? (
              <li>
                <span className="block text-[0.68rem] text-steel-500">واتساپ، تلگرام و بله</span>
                <a href={telHref(settings.mobile)} dir="ltr" className="inline-block tabular-nums hover:text-white">
                  {settings.whatsapp ?? settings.mobile}
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li>
                <span className="block text-[0.68rem] text-steel-500">ایمیل</span>
                <a href={`mailto:${settings.email}`} dir="ltr" className="inline-block hover:text-white">
                  {settings.email}
                </a>
              </li>
            ) : null}
            {!phone && !settings.email ? (
              <li className="rounded-lg border border-white/10 bg-white/5 p-3 text-[0.72rem] leading-6">
                اطلاعات تماس هنوز در پنل مدیریت ثبت نشده است و تا زمان تنظیم نمایش داده نمی‌شود.
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-5 text-[0.7rem] text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName} — تمامی حقوق محفوظ است.</p>
          <div className="flex flex-wrap items-center gap-4">
            {legal.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-steel-300">
                {item.label}
              </Link>
            ))}
            <span className="text-steel-600">قیمت‌ها استعلامی است و در زمان درخواست تأیید می‌شود.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
