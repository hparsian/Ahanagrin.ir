"use client";

import { useEffect, useRef, useState } from "react";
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
  phone,
}: {
  items: MobileNavItem[];
  whatsappHref: string | null;
  telegramHref: string | null;
  phone?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="relative lg:hidden" onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "بستن منو" : "باز کردن منو"}
        className="flex h-11 w-11 items-center justify-center rounded-md border border-[#CDD1D6] bg-white text-[#15181C] transition-colors hover:border-[#1E2228]"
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
            className="fixed inset-0 top-16 z-40 bg-[#15181C]/35 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <nav
            id="mobile-nav-panel"
            aria-label="منوی موبایل"
            className="absolute end-0 top-12 z-50 max-h-[calc(100dvh-5.5rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-md border border-[#CDD1D6] bg-[#FFFFFF] p-2.5 shadow-lift"
          >
            <ul className="space-y-0.5">
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "border-s-2 border-[#F26B1D] bg-[#15181C] text-white"
                          : "text-[#15181C] hover:bg-[#F4F4F2]"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {item.children.length ? (
                      <ul className="mb-1 border-s border-[#CDD1D6] ps-3 ms-3">
                        {item.children.map((child) => {
                          const childActive = pathname === child.href;
                          return (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                onClick={() => setOpen(false)}
                                aria-current={childActive ? "page" : undefined}
                                className={`flex min-h-11 items-center rounded px-2.5 py-1.5 text-xs transition-colors ${
                                  childActive
                                    ? "font-semibold text-[#C2410C] bg-[#F4F4F2]"
                                    : "text-[#474E58] hover:bg-[#F4F4F2]"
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

            <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[#CDD1D6] pt-2.5">
              <Link
                href={PUBLIC_ROUTES.orderInquiry}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center rounded-md border border-[#CDD1D6] bg-white px-2.5 py-2 text-xs font-medium text-[#15181C] hover:border-[#1E2228]"
              >
                پیگیری استعلام
              </Link>
              <Link
                href={PUBLIC_ROUTES.search}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1 rounded-md border border-[#CDD1D6] bg-white px-2.5 py-2 text-xs font-medium text-[#15181C] hover:border-[#1E2228]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                جست‌وجو
              </Link>
            </div>

            <Link
              href={PUBLIC_ROUTES.quote}
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-2 w-full px-3 py-2.5"
            >
              استعلام قیمت
            </Link>

            {phone || SECONDARY_MOBILE ? (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#CDD1D6] pt-2.5 text-xs text-[#353B43]">
                {phone ? (
                  <a
                    href={telHref(phone)}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-medium tabular-nums hover:text-[#C2410C]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                    {phone}
                  </a>
                ) : null}
                {SECONDARY_MOBILE !== phone ? (
                  <a
                    href={telHref(SECONDARY_MOBILE)}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-medium tabular-nums hover:text-[#C2410C]"
                  >
                    {SECONDARY_MOBILE}
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="mt-2.5 flex justify-center border-t border-[#CDD1D6] pt-2.5">
              <SocialLinks
                whatsappHref={whatsappHref}
                telegramHref={telegramHref}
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
