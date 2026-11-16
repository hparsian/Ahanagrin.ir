import Link from "next/link";
import { getNavigation } from "@/lib/content";
import { getSettings, whatsappLink } from "@/lib/settings";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { Logo } from "./Logo";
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
  const phone = settings.phone ?? settings.mobile ?? settings.landline;

  return (
    <header className="sticky top-0 z-50 border-b border-steel-200/80 bg-white/95 backdrop-blur-md">
      <div className="hidden bg-ink-950 text-[0.72rem] text-steel-300 lg:block">
        <div className="container-page flex h-9 items-center justify-between">
          <p className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
            تأمین پروفیل، ورق و مقاطع فولادی — تهران و سراسر ایران
          </p>
          <div className="flex items-center gap-4">
            <Link href={PUBLIC_ROUTES.warehouse} className="transition-colors hover:text-white">
              انبار: {settings.warehouseAddress ?? "بازار آهن شادآباد"}
            </Link>
            {phone ? (
              <a href={telHref(phone)} className="transition-colors hover:text-white" dir="ltr">
                {phone}
              </a>
            ) : (
              <span className="text-steel-500">شمارهٔ تماس پس از تنظیم در پنل نمایش داده می‌شود</span>
            )}
          </div>
        </div>
      </div>

      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} />

        <nav aria-label="منوی اصلی" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.href} className={item.children.length ? "group relative" : ""}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[0.83rem] font-medium text-steel-700 transition-colors hover:bg-steel-50 hover:text-ink-950"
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

        <div className="flex items-center gap-2">
          <Link
            href={PUBLIC_ROUTES.quote}
            className="hidden rounded-xl bg-ember-600 px-4 py-2.5 text-[0.8rem] font-medium text-white transition-colors hover:bg-ember-700 sm:inline-flex"
          >
            استعلام قیمت
          </Link>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl border border-steel-300 px-4 py-2.5 text-[0.8rem] font-medium text-ink-800 transition-colors hover:border-ink-700 lg:inline-flex"
            >
              واتس‌اپ
            </a>
          ) : null}

          <details className="group relative lg:hidden">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-steel-300 text-ink-900 [&::-webkit-details-marker]:hidden"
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
                className="mt-2 block rounded-lg bg-ember-600 px-3 py-2.5 text-center text-sm font-medium text-white"
              >
                استعلام قیمت
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
