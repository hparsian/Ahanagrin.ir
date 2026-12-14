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
import { BaleIcon, TelegramIcon, WhatsAppIcon } from "@/components/ui/SocialIcons";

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
    <footer className="mt-20 border-t border-[#343B36] bg-[#111412] text-[#858B87]">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} tone="dark" />
          <p className="mt-5 max-w-sm text-[0.82rem] leading-7 text-[#858B87]">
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
              balePhone={settings.mobile ?? settings.whatsapp}
              baleDisplay={settings.whatsapp ?? settings.mobile}
              tone="dark"
              size="md"
            />
          </div>
        </div>

        <nav aria-label="گروه‌های محصولات" className="lg:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#F0F0E9]">محصولات</h2>
          <ul className="mt-4 space-y-2.5">
            {categories.slice(0, 7).map((category) => (
              <li key={category.slug}>
                <Link href={`/products/category/${category.slug}`} className="text-[0.8rem] text-[#858B87] transition-colors hover:text-[#F0F0E9]">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="text-[0.8rem] font-medium text-[#9BBE72] hover:underline">
                همهٔ گروه‌ها
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="دسترسی سریع" className="lg:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#F0F0E9]">دسترسی سریع</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link href="/about" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">دربارهٔ آهن آگرین</Link></li>
            <li><Link href="/prices" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">قیمت روز آهن آلات</Link></li>
            <li><Link href="/tools/weight-calculator" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">محاسبه‌گر وزن</Link></li>
            <li><Link href="/tools/profile-calculator" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">محاسبه‌گر تخصصی پروفیل</Link></li>
            <li><Link href="/tools/sheet-calculator" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">محاسبه‌گر تخصصی ورق</Link></li>
            <li><Link href="/warehouse" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">انبار و حمل‌ونقل</Link></li>
            <li><Link href="/order-inquiry" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">پیگیری سفارش</Link></li>
            <li><Link href="/blog" className="text-[0.8rem] text-[#858B87] hover:text-[#F0F0E9]">مقالات فنی</Link></li>
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#F0F0E9]">دفتر و انبار</h2>
          <ul className="mt-4 space-y-3 text-[0.8rem] leading-6 text-[#858B87]">
            {settings.officeAddress ? (
              <li>
                <span className="block text-[0.68rem] text-[#858B87]/70">دفتر مرکزی</span>
                <span className="text-[#F0F0E9]/85">{settings.officeAddress}</span>
              </li>
            ) : null}
            <li>
              <span className="block text-[0.68rem] text-[#858B87]/70">{WAREHOUSE_1_LABEL}</span>
              <span className="text-[#F0F0E9]/85">{settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}</span>
            </li>
            <li>
              <span className="block text-[0.68rem] text-[#858B87]/70">{WAREHOUSE_2_LABEL}</span>
              <span className="text-[#F0F0E9]/85">{settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}</span>
            </li>
            {phone ? (
              <li>
                <span className="block text-[0.68rem] text-[#858B87]/70">تلفن فروش</span>
                <a href={telHref(phone)} dir="ltr" className="inline-block text-[#F0F0E9] tabular-nums hover:text-[#9BBE72]">
                  {phone}
                </a>
              </li>
            ) : null}
            {(() => {
              const messengerDisplay = settings.whatsapp ?? settings.mobile;
              if (!messengerDisplay || messengerDisplay === phone || messengerDisplay === SECONDARY_MOBILE) {
                return null;
              }
              return (
                <li>
                  <span className="mb-1 flex items-center gap-1.5" aria-label="پیام‌رسان‌ها">
                    <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                    <TelegramIcon className="h-3.5 w-3.5 text-[#229ED9]" />
                    <BaleIcon className="h-3.5 w-3.5 text-[#00BFA5]" />
                  </span>
                  <a
                    href={telHref(messengerDisplay)}
                    dir="ltr"
                    className="inline-block text-[#F0F0E9] tabular-nums hover:text-[#9BBE72]"
                  >
                    {messengerDisplay}
                  </a>
                </li>
              );
            })()}
            {SECONDARY_MOBILE !== phone ? (
              <li>
                <span className="block text-[0.68rem] text-[#858B87]/70">تلفن همراه فروش</span>
                <a href={telHref(SECONDARY_MOBILE)} dir="ltr" className="inline-block text-[#F0F0E9] tabular-nums hover:text-[#9BBE72]">
                  {SECONDARY_MOBILE}
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li>
                <span className="block text-[0.68rem] text-[#858B87]/70">ایمیل</span>
                <a href={`mailto:${settings.email}`} dir="ltr" className="inline-block text-[#F0F0E9] hover:text-[#9BBE72]">
                  {settings.email}
                </a>
              </li>
            ) : null}
            <li>
              <span className="block text-[0.68rem] text-[#858B87]/70">اینستاگرام</span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-block text-[#F0F0E9] hover:text-[#9BBE72]"
              >
                {INSTAGRAM_HANDLE}
              </a>
            </li>
            {!phone && !settings.email ? (
              <li className="rounded-md border border-[#343B36] bg-[#181E1B] p-3 text-[0.72rem] leading-6">
                اطلاعات تماس هنوز در پنل مدیریت ثبت نشده است و تا زمان تنظیم نمایش داده نمی‌شود.
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#343B36]">
        <div className="container-page flex flex-col gap-3 py-5 text-[0.7rem] text-[#858B87] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName} — تمامی حقوق محفوظ است.</p>
          <div className="flex flex-wrap items-center gap-4">
            {legal.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-[#F0F0E9]">
                {item.label}
              </Link>
            ))}
            <span className="text-[#858B87]/80">قیمت‌ها بر اساس تاریخ و حجم استعلام تأیید می‌شوند.</span>
          </div>
          <a
            referrerPolicy="origin"
            target="_blank"
            rel="noopener noreferrer"
            href="https://trustseal.enamad.ir/?id=9244377&Code=9712EfTrKTvMK2kcdLOjljZCgllfXgBC"
            className="inline-flex items-center"
            aria-label="نماد اعتماد الکترونیکی"
            dangerouslySetInnerHTML={{
              __html: `<img referrerpolicy='origin' loading='lazy' decoding='async' src='https://trustseal.enamad.ir/logo.aspx?id=9244377&Code=9712EfTrKTvMK2kcdLOjljZCgllfXgBC' alt='' style='cursor:pointer' code='9712EfTrKTvMK2kcdLOjljZCgllfXgBC'>`,
            }}
          />
        </div>
      </div>
    </footer>
  );
}
