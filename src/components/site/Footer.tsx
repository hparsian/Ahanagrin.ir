import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { getNavigation } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  PUBLIC_ROUTES,
  SECONDARY_MOBILE,
  WAREHOUSE_1_ADDRESS,
  WAREHOUSE_1_LABEL,
  WAREHOUSE_2_ADDRESS,
  WAREHOUSE_2_LABEL,
} from "@/lib/constants";
import { telHref } from "@/lib/format";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

const legalFallback = [
  { label: "حریم خصوصی", href: "/privacy" },
  { label: "قوانین و مقررات", href: "/terms" },
  { label: "تماس با ما", href: "/contact" },
];

export async function Footer() {
  const [settings, categories, nav] = await Promise.all([
    getSettings(),
    getCategories().catch(() => []),
    getNavigation("FOOTER").catch(() => []),
  ]);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile;
  const legal = nav.length ? nav.map((n) => ({ label: n.label, href: n.href })) : legalFallback;

  return (
    <footer className="mt-20 border-t border-[#2d3832] bg-[#101815] text-[#B8BDB3]">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} tone="dark" />
          <p className="mt-5 max-w-sm text-[0.82rem] leading-7 text-[#C5C9BF]">
            {settings.aboutShort ??
              "آهن آگرین، تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پروژه‌های ساختمانی و صنعتی در تهران و سراسر ایران."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              href={PUBLIC_ROUTES.quote}
              className="rounded-md bg-[#9BBE72] px-4 py-2 text-xs font-bold text-[#111412] transition-colors hover:bg-[#8AB05F]"
            >
              استعلام قیمت
            </Link>
            <SocialLinks
              whatsappHref={wa}
              telegramHref={tg}
              tone="dark"
              size="md"
            />
          </div>
        </div>

        <nav aria-label="گروه‌های محصولات" className="lg:col-span-3">
          <h2 className="text-xs font-bold text-[#F0F0E9]">محصولات</h2>
          <ul className="mt-4 space-y-2.5">
            {categories.slice(0, 7).map((category) => (
              <li key={category.slug}>
                <Link href={`/products/category/${category.slug}`} className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="text-[0.8rem] font-semibold text-[#EEC888] hover:underline">
                همهٔ گروه‌ها
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="دسترسی سریع" className="lg:col-span-2">
          <h2 className="text-xs font-bold text-[#F0F0E9]">دسترسی سریع</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link href="/about" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">دربارهٔ آهن آگرین</Link></li>
            <li><Link href="/prices" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">قیمت روز آهن آلات</Link></li>
            <li><Link href="/tools/weight-calculator" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">محاسبه‌گر وزن</Link></li>
            <li><Link href="/tools/profile-calculator" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">محاسبه‌گر تخصصی پروفیل</Link></li>
            <li><Link href="/tools/sheet-calculator" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">محاسبه‌گر تخصصی ورق</Link></li>
            <li><Link href="/warehouse" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">انبار و حمل‌ونقل</Link></li>
            <li><Link href="/order-inquiry" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">پیگیری سفارش</Link></li>
            <li><Link href="/blog" className="text-[0.8rem] text-[#C5C9BF] transition-colors hover:text-[#F0F0E9]">مقالات فنی</Link></li>
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-bold text-[#F0F0E9]">دفتر و انبار</h2>
          <ul className="mt-4 space-y-3 text-[0.8rem] leading-6 text-[#C5C9BF]">
            {settings.officeAddress ? (
              <li>
                <span className="block text-[0.68rem] text-[#B8BDB3]">دفتر مرکزی</span>
                <span className="text-[#F0F0E9]/90">{settings.officeAddress}</span>
              </li>
            ) : null}
            <li>
              <span className="block text-[0.68rem] text-[#B8BDB3]">{WAREHOUSE_1_LABEL}</span>
              <span className="text-[#F0F0E9]/90">{settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}</span>
            </li>
            <li>
              <span className="block text-[0.68rem] text-[#B8BDB3]">{WAREHOUSE_2_LABEL}</span>
              <span className="text-[#F0F0E9]/90">{settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}</span>
            </li>
            {phone ? (
              <li>
                <span className="block text-[0.68rem] text-[#B8BDB3]">تلفن فروش</span>
                <a href={telHref(phone)} dir="ltr" className="inline-block text-[#F0F0E9] tabular-nums hover:text-[#EEC888]">
                  {phone}
                </a>
              </li>
            ) : null}
            {settings.mobile && settings.mobile !== phone && settings.mobile !== SECONDARY_MOBILE ? (
              <li>
                <span className="block text-[0.68rem] text-[#B8BDB3]">تلفن همراه فروش</span>
                <a href={telHref(settings.mobile)} dir="ltr" className="inline-block text-[#F0F0E9] tabular-nums hover:text-[#EEC888]">
                  {settings.mobile}
                </a>
              </li>
            ) : null}
            {SECONDARY_MOBILE !== phone ? (
              <li>
                <span className="block text-[0.68rem] text-[#B8BDB3]">تلفن همراه فروش</span>
                <a href={telHref(SECONDARY_MOBILE)} dir="ltr" className="inline-block text-[#F0F0E9] tabular-nums hover:text-[#EEC888]">
                  {SECONDARY_MOBILE}
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li>
                <span className="block text-[0.68rem] text-[#B8BDB3]">ایمیل</span>
                <a href={`mailto:${settings.email}`} dir="ltr" className="inline-block text-[#F0F0E9] hover:text-[#EEC888]">
                  {settings.email}
                </a>
              </li>
            ) : null}
            <li>
              <span className="block text-[0.68rem] text-[#B8BDB3]">اینستاگرام</span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-block text-[#F0F0E9] hover:text-[#EEC888]"
              >
                {INSTAGRAM_HANDLE}
              </a>
            </li>
            {!phone && !settings.email ? (
              <li className="rounded-md border border-[#343B36] bg-[#181E1B] p-3 text-[0.72rem] leading-6 text-[#C5C9BF]">
                اطلاعات تماس هنوز در پنل مدیریت ثبت نشده است و تا زمان تنظیم نمایش داده نمی‌شود.
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#2d3832]">
        <div className="container-page flex flex-col gap-3 py-5 text-[0.7rem] text-[#B8BDB3] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName} — تمامی حقوق محفوظ است.</p>
          <div className="flex flex-wrap items-center gap-4">
            {legal.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-[#F0F0E9]">
                {item.label}
              </Link>
            ))}
            <span className="text-[#B8BDB3]">قیمت‌ها بر اساس تاریخ و حجم استعلام تأیید می‌شوند.</span>
          </div>
          <span
            className="inline-flex items-center"
            dangerouslySetInnerHTML={{
              __html: `<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=9244377&Code=9712EfTrKTvMK2kcdLOjljZCgllfXgBC'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=9244377&Code=9712EfTrKTvMK2kcdLOjljZCgllfXgBC' alt='' style='cursor:pointer' code='9712EfTrKTvMK2kcdLOjljZCgllfXgBC'></a>`,
            }}
          />
        </div>
      </div>
    </footer>
  );
}
