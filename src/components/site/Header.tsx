import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { getNavigation } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";
import { ChevronIcon } from "@/components/ui/Icons";

const fallbackNav = [
  { label: "محصولات", href: "/products" },
  { label: "قیمت روز", href: "/prices" },
  { label: "محاسبه‌گر وزن", href: "/tools/weight-calculator" },
  { label: "مقالات", href: "/blog" },
  { label: "تماس با ما", href: "/contact" },
];

export async function Header() {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation("HEADER")]);
  const allItems = nav.length
    ? nav.map((item) => ({ label: item.label, href: item.href, children: item.children }))
    : fallbackNav.map((item) => ({ ...item, children: [] }));

  // حفظ نظم نوار بالا (حداکثر ۵ لینک تک‌خطی در دسکتاپ، بدون شلوغی)
  const desktopItems = allItems
    .filter((item) => item.href !== "/")
    .slice(0, 5);

  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile ?? settings.landline;

  return (
    <header className="sticky top-0 z-50 border-b border-[#CFD2C8] bg-[#F0F0E9]/95 backdrop-blur-md">
      <div className="hidden border-b border-[#343B36] bg-[#111412] text-[0.72rem] text-[#858B87] lg:block">
        <div className="container-page flex h-8 items-center justify-between gap-4">
          <p className="flex items-center gap-2 whitespace-nowrap text-[#F0F0E9]/85">
            <span className="inline-block h-1.5 w-1.5 shrink-0 bg-[#9BBE72]" aria-hidden="true" />
            تأمین تخصصی پروفیل، ورق و مقاطع فولادی — تهران و سراسر ایران
          </p>
          <div className="flex shrink-0 items-center gap-4 whitespace-nowrap">
            <Link href={PUBLIC_ROUTES.warehouse} className="transition-colors hover:text-[#9BBE72]">
              انبار: {settings.warehouseAddress ?? "بازار آهن شادآباد"}
            </Link>
            <span className="h-3 w-px bg-[#343B36]" aria-hidden="true" />
            {phone || SECONDARY_MOBILE ? (
              <span className="inline-flex items-center gap-2">
                <span className="text-[#858B87]">دفتر مرکزی:</span>
                {phone ? (
                  <a href={telHref(phone)} className="text-[#F0F0E9] tabular-nums transition-colors hover:text-[#9BBE72]" dir="ltr">
                    {phone}
                  </a>
                ) : null}
                {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
                  <>
                    {phone ? <span className="text-[#545A56]" aria-hidden="true">·</span> : null}
                    <a
                      href={telHref(SECONDARY_MOBILE)}
                      className="text-[#F0F0E9] tabular-nums transition-colors hover:text-[#9BBE72]"
                      dir="ltr"
                    >
                      {SECONDARY_MOBILE}
                    </a>
                  </>
                ) : null}
              </span>
            ) : (
              <Link href={PUBLIC_ROUTES.orderInquiry} className="text-[#F0F0E9]/80 transition-colors hover:text-[#9BBE72]">
                پیگیری استعلام
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="shrink-0">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} />
        </div>

        <nav aria-label="منوی اصلی" className="hidden min-w-0 lg:block">
          <ul className="flex items-center gap-1">
            {desktopItems.map((item) => (
              <li key={item.href} className={item.children.length ? "group relative shrink-0" : "shrink-0"}>
                <Link
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-[0.82rem] font-medium text-[#343B36] transition-colors hover:bg-[#E7E8E1] hover:text-[#111412]"
                >
                  {item.label}
                  {item.children.length ? <ChevronIcon className="h-3 w-3 rotate-90 text-[#545A56]" /> : null}
                </Link>
                {item.children.length ? (
                  <div className="invisible absolute start-0 top-full z-50 w-64 translate-y-1 rounded-md border border-[#CFD2C8] bg-[#F0F0E9] p-1.5 opacity-0 shadow-lift transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded px-3 py-2 text-[0.8rem] text-[#343B36] transition-colors hover:bg-[#E7E8E1] hover:text-[#2D4831]"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={PUBLIC_ROUTES.search}
            aria-label="جست‌وجو در محصولات و مقالات"
            title="جست‌وجو"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#CFD2C8] bg-white text-[#343B36] transition-colors hover:border-[#24382F] hover:text-[#111412]"
          >
            <Search className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </Link>
          <Link
            href={PUBLIC_ROUTES.quote}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-[#24382F] px-4 py-2 text-[0.8rem] font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412] sm:inline-flex"
          >
            استعلام قیمت
          </Link>
          <SocialLinks
            whatsappHref={wa}
            telegramHref={tg}
            balePhone={settings.mobile ?? settings.whatsapp}
            baleDisplay={settings.whatsapp ?? settings.mobile}
            tone="light"
            size="sm"
            className="hidden xl:inline-flex"
          />

          <details className="group relative lg:hidden">
            <summary
              className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-md border border-[#CFD2C8] bg-white text-[#111412] [&::-webkit-details-marker]:hidden"
              aria-label="باز کردن منو"
            >
              <Menu className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </summary>
            <div className="absolute end-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-md border border-[#CFD2C8] bg-[#F0F0E9] p-2 shadow-lift">
              <ul>
                {allItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block rounded px-3 py-2.5 text-sm font-medium text-[#111412] hover:bg-[#E7E8E1]">
                      {item.label}
                    </Link>
                    {item.children.length ? (
                      <ul className="mb-1 ps-4">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link href={child.href} className="block rounded px-3 py-2 text-xs text-[#424744] hover:bg-[#E7E8E1]">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
              <Link
                href={PUBLIC_ROUTES.quote}
                className="mt-2 block rounded-md bg-[#24382F] px-3 py-2.5 text-center text-sm font-semibold text-[#F0F0E9]"
              >
                استعلام قیمت
              </Link>
              <div className="mt-2 flex justify-center border-t border-[#CFD2C8] pt-2">
                <SocialLinks
                  whatsappHref={wa}
                  telegramHref={tg}
                  balePhone={settings.mobile ?? settings.whatsapp}
                  baleDisplay={settings.whatsapp ?? settings.mobile}
                  tone="light"
                  size="sm"
                />
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
