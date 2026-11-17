import Link from "next/link";
import { getNavigation } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";
import { ChevronIcon } from "@/components/ui/Icons";

const fallbackNav = [
  { label: "صفحهٔ اصلی", href: "/" },
  { label: "محصولات", href: "/products" },
  { label: "قیمت روز", href: "/prices" },
  { label: "محاسبه‌گر وزن", href: "/tools/weight-calculator" },
  { label: "دربارهٔ ما", href: "/about" },
  { label: "مقالات", href: "/blog" },
  { label: "تماس با ما", href: "/contact" },
];

export async function Header() {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation("HEADER")]);
  const items = nav.length
    ? nav.map((item) => ({ label: item.label, href: item.href, children: item.children }))
    : fallbackNav.map((item) => ({ ...item, children: [] }));
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile ?? settings.landline;

  return (
    <header className="sticky top-0 z-50 border-b border-steel-200/90 bg-white/95 backdrop-blur-md">
      <div className="hidden bg-ink-950 text-[0.72rem] text-steel-300 lg:block">
        <div className="container-page flex h-8 items-center justify-between gap-4">
          <p className="flex items-center gap-2 whitespace-nowrap text-steel-200">
            <span className="inline-block h-1.5 w-1.5 shrink-0 bg-ember-500" aria-hidden="true" />
            تأمین پروفیل، ورق و مقاطع فولادی — تهران و سراسر ایران
          </p>
          <div className="flex shrink-0 items-center gap-4 whitespace-nowrap">
            <Link href={PUBLIC_ROUTES.warehouse} className="transition-colors hover:text-white">
              انبار: {settings.warehouseAddress ?? "بازار آهن شادآباد"}
            </Link>
            {phone ? (
              <a href={telHref(phone)} className="tabular-nums transition-colors hover:text-white" dir="ltr">
                {phone}
              </a>
            ) : (
              <Link href={PUBLIC_ROUTES.orderInquiry} className="text-steel-300 transition-colors hover:text-white">
                پیگیری استعلام
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="container-page flex h-16 items-center justify-between gap-3">
        <div className="shrink-0">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} />
        </div>

        <nav aria-label="منوی اصلی" className="hidden min-w-0 lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {items.map((item) => (
              <li key={item.href} className={item.children.length ? "group relative shrink-0" : "shrink-0"}>
                <Link
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[0.82rem] font-medium text-steel-700 transition-colors hover:bg-steel-50 hover:text-ink-950 xl:px-3"
                >
                  {item.label}
                  {item.children.length ? <ChevronIcon className="h-3 w-3 -rotate-90 text-steel-400" /> : null}
                </Link>
                {item.children.length ? (
                  <div className="invisible absolute start-0 top-full z-50 w-64 translate-y-1 rounded-xl border border-steel-200 bg-white p-2 opacity-0 shadow-lift transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-3 py-2 text-[0.8rem] text-steel-700 transition-colors hover:bg-steel-50 hover:text-ember-700"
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-steel-200 text-steel-600 transition-colors hover:border-ink-700 hover:text-ink-950"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" aria-hidden="true">
              <circle cx="11" cy="11" r="7" strokeWidth="1.8" />
              <path d="m20 20-3.5-3.5" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </Link>
          <Link
            href={PUBLIC_ROUTES.quote}
            className="hidden shrink-0 whitespace-nowrap rounded-xl bg-[#D95300] px-4 py-2 text-[0.8rem] font-semibold text-white transition-colors hover:bg-ember-500 sm:inline-flex"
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
            className="hidden lg:inline-flex"
          />

          <details className="group relative lg:hidden">
            <summary
              className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-steel-300 text-ink-900 [&::-webkit-details-marker]:hidden"
              aria-label="باز کردن منو"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="absolute end-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-steel-200 bg-white p-2 shadow-lift">
              <ul>
                {items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block rounded-lg px-3 py-2.5 text-sm text-steel-800 hover:bg-steel-50">
                      {item.label}
                    </Link>
                    {item.children.length ? (
                      <ul className="mb-1 ps-4">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link href={child.href} className="block rounded-lg px-3 py-2 text-xs text-steel-600 hover:bg-steel-50">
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
                className="mt-2 block rounded-lg bg-[#D95300] px-3 py-2.5 text-center text-sm font-semibold text-white"
              >
                استعلام قیمت
              </Link>
              <div className="mt-2 flex justify-center border-t border-steel-100 pt-2">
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
