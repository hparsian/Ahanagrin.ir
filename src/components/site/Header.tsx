import Link from "next/link";
import { Search } from "lucide-react";
import { getNavigation } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { ChevronIcon } from "@/components/ui/Icons";

const fallbackNav = [
  { label: "محصولات", href: "/products" },
  { label: "قیمت روز", href: "/prices" },
  { label: "محاسبه‌گر وزن", href: "/tools/weight-calculator" },
  { label: "مقالات", href: "/blog" },
  { label: "تماس با ما", href: "/contact" },
];

export async function Header() {
  const [settings, nav] = await Promise.all([
    getSettings(),
    getNavigation("HEADER").catch(() => []),
  ]);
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
    <header className="sticky top-0 z-50 border-b border-[#CDD1D6] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="hidden border-b border-[#353B43] bg-[#15181C] text-[0.72rem] text-[#B3B9C0] lg:block">
        <div className="container-page flex h-8 items-center justify-between gap-4">
          <p className="whitespace-nowrap text-[#F4F4F2]/90">
            تأمین تخصصی پروفیل، ورق و مقاطع فولادی — تهران و سراسر ایران
          </p>
          <div className="flex shrink-0 items-center gap-4 whitespace-nowrap">
            <Link href={PUBLIC_ROUTES.warehouse} className="transition-colors hover:text-[#FF9F66]">
              انبار ۱: شادآباد (اخوان یارلو) · انبار ۲: شمس‌آباد (گلشید سه)
            </Link>
            <span className="h-3 w-px bg-[#353B43]" aria-hidden="true" />
            {phone || SECONDARY_MOBILE ? (
              <span className="inline-flex items-center gap-2">
                <span className="text-[#B3B9C0]">دفتر مرکزی:</span>
                {phone ? (
                  <a href={telHref(phone)} className="text-[#F4F4F2] tabular-nums transition-colors hover:text-[#FF9F66]" dir="ltr">
                    {phone}
                  </a>
                ) : null}
                {SECONDARY_MOBILE !== phone ? (
                  <>
                    {phone ? <span className="text-[#5B6470]" aria-hidden="true">·</span> : null}
                    <a
                      href={telHref(SECONDARY_MOBILE)}
                      className="text-[#F4F4F2] tabular-nums transition-colors hover:text-[#F26B1D]"
                      dir="ltr"
                    >
                      {SECONDARY_MOBILE}
                    </a>
                  </>
                ) : null}
              </span>
            ) : (
              <Link href={PUBLIC_ROUTES.orderInquiry} className="text-[#F4F4F2]/80 transition-colors hover:text-[#F26B1D]">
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
                  className="inline-flex shrink-0 items-center min-h-11 gap-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-[#353B43] transition-colors hover:bg-[#F4F4F2] hover:text-[#15181C]"
                >
                  {item.label}
                  {item.children.length ? <ChevronIcon className="h-3 w-3 rotate-90 text-[#5B6470]" /> : null}
                </Link>
                {item.children.length ? (
                  <div className="invisible absolute start-0 top-full z-50 w-64 translate-y-1 rounded-md border border-[#CDD1D6] bg-[#FFFFFF] p-1.5 opacity-0 shadow-lift transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded px-3 py-2 text-[0.8rem] text-[#353B43] transition-colors hover:bg-[#F4F4F2] hover:text-[#C2410C]"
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
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#CDD1D6] bg-white text-[#353B43] transition-colors hover:border-[#1E2228] hover:text-[#15181C]"
          >
            <Search className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </Link>
          <Link
            href={PUBLIC_ROUTES.quote}
            className="hidden min-h-11 items-center shrink-0 whitespace-nowrap rounded-md border border-[#D95A14]/60 bg-[#F26B1D] px-4 py-2 text-[0.8rem] font-bold text-[#15181C] shadow-[0_6px_18px_-8px_rgba(242,107,29,0.65)] transition-colors hover:bg-[#FF8A3D] sm:inline-flex"
          >
            استعلام قیمت
          </Link>
          <SocialLinks
            whatsappHref={wa}
            telegramHref={tg}
            tone="light"
            size="sm"
            className="hidden xl:inline-flex"
          />

          <MobileNavDrawer
            items={allItems}
            whatsappHref={wa}
            telegramHref={tg}
            phone={phone}
          />
        </div>
      </div>
    </header>
  );
}
