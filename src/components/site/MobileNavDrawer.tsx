"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, Search, X } from "lucide-react";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { SocialLinks } from "./SocialLinks";

export type MobileNavItem = {
  label: string;
  href: string;
  children: { label: string; href: string }[];
};

export function MobileNavDrawer({
  items,
  whatsappHref,
  telegramHref,
  balePhone,
  baleDisplay,
  phone,
}: {
  items: MobileNavItem[];
  whatsappHref: string | null;
  telegramHref: string | null;
  balePhone?: string | null;
  baleDisplay?: string | null;
  phone?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="relative lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "بستن منو" : "باز کردن منو"}
        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#CFD2C8] bg-white text-[#111412] transition-colors hover:border-[#24382F]"
      >
        {open ? (
          <X className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>

      {open ? (
        <>
          <div
            className="fixed inset-0 top-16 z-40 bg-[#111412]/35 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <nav
            id="mobile-nav-panel"
            aria-label="منوی موبایل"
            className="absolute end-0 top-12 z-50 max-h-[calc(100dvh-5.5rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-md border border-[#CFD2C8] bg-[#F0F0E9] p-2.5 shadow-lift"
          >
            <ul className="space-y-0.5">
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`block rounded px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#24382F] text-[#F0F0E9]"
                          : "text-[#111412] hover:bg-[#E7E8E1]"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {item.children.length ? (
                      <ul className="mb-1 border-s border-[#CFD2C8] ps-3 ms-3">
                        {item.children.map((child) => {
                          const childActive = pathname === child.href;
                          return (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                onClick={() => setOpen(false)}
                                className={`block rounded px-2.5 py-1.5 text-xs transition-colors ${
                                  childActive
                                    ? "font-semibold text-[#2D4831] bg-[#E7E8E1]"
                                    : "text-[#424744] hover:bg-[#E7E8E1]"
                                }`}
                              >
                                {child.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[#CFD2C8] pt-2.5">
              <Link
                href={PUBLIC_ROUTES.orderInquiry}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center rounded-md border border-[#CFD2C8] bg-white px-2.5 py-2 text-xs font-medium text-[#111412] hover:border-[#24382F]"
              >
                پیگیری استعلام
              </Link>
              <Link
                href={PUBLIC_ROUTES.search}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1 rounded-md border border-[#CFD2C8] bg-white px-2.5 py-2 text-xs font-medium text-[#111412] hover:border-[#24382F]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                جست‌وجو
              </Link>
            </div>

            <Link
              href={PUBLIC_ROUTES.quote}
              onClick={() => setOpen(false)}
              className="mt-2 block rounded-md bg-[#24382F] px-3 py-2.5 text-center text-sm font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
            >
              استعلام قیمت
            </Link>

            {phone || SECONDARY_MOBILE ? (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#CFD2C8] pt-2.5 text-xs text-[#343B36]">
                {phone ? (
                  <a
                    href={telHref(phone)}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-medium tabular-nums hover:text-[#2D4831]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#2D4831]" aria-hidden="true" />
                    {phone}
                  </a>
                ) : null}
                {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== balePhone ? (
                  <a
                    href={telHref(SECONDARY_MOBILE)}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-medium tabular-nums hover:text-[#2D4831]"
                  >
                    {SECONDARY_MOBILE}
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="mt-2.5 flex justify-center border-t border-[#CFD2C8] pt-2.5">
              <SocialLinks
                whatsappHref={whatsappHref}
                telegramHref={telegramHref}
                balePhone={balePhone}
                baleDisplay={baleDisplay}
                tone="light"
                size="sm"
              />
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}
