"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import type { AdminNavGroup } from "@/lib/admin-nav";
import type { SessionUser } from "@/lib/auth/session";
import { ROLE_LABEL } from "@/lib/constants";
import { Logo } from "@/components/site/Logo";
import { AdminIcon } from "@/components/admin/Icon";
import { CommandPalette, type CommandPaletteItem } from "@/components/admin/CommandPalette";

function isActiveRoute(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  user,
  brandName,
  logoUrl,
  newInquiries,
  groups,
  quickActions,
  children,
}: {
  user: SessionUser;
  brandName: string;
  logoUrl: string | null;
  newInquiries: number;
  groups: AdminNavGroup[];
  quickActions: CommandPaletteItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const activeInfo = useMemo(() => {
    for (const group of groups) {
      for (const item of group.items) {
        if (isActiveRoute(pathname, item.href)) {
          return { group: group.title, label: item.label };
        }
      }
    }
    return { group: "پنل مدیریت", label: "عملیات" };
  }, [groups, pathname]);

  const paletteItems = useMemo<CommandPaletteItem[]>(
    () =>
      groups.flatMap((group) =>
        group.items.map((item) => ({
          label: item.label,
          href: item.href,
          group: group.title,
          icon: item.icon,
        })),
      ),
    [groups],
  );

  const renderSidebarNav = () => (
    <>
      <div className="border-b border-white/10 px-4 py-4">
        <Logo brandName={brandName} logoUrl={logoUrl} tone="dark" compact />
        <p className="mt-2 text-[0.68rem] text-[#ABB4BE]">میز کار مدیریت و عملیات فروش</p>
      </div>
      <nav aria-label="منوی مدیریت" className="flex-1 overflow-y-auto px-2.5 py-4">
        {groups.map((group) => (
          <div key={group.title} className="mb-5 last:mb-0">
            <p className="px-3 pb-1.5 text-[0.65rem] font-semibold tracking-wide text-[#ABB4BE]">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                        active
                          ? "border-s-2 border-[#F26B1D] bg-[#1E2228] font-semibold text-white"
                          : "text-[#CDD1D6] hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <AdminIcon
                        name={item.icon}
                        className={`h-4 w-4 shrink-0 ${active ? "text-[#F26B1D]" : "text-[#ABB4BE]"}`}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.href === "/admin/inquiries" && newInquiries > 0 ? (
                        <span className="rounded-md bg-[#F26B1D] px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-[#15181C] tabular-nums">
                          {new Intl.NumberFormat("fa-IR").format(newInquiries)}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 px-4 py-3">
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-2xs text-[#B3B9C0] transition-colors hover:text-[#F26B1D]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>مشاهدهٔ وب‌سایت عمومی</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#15181C] lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-e border-[#23282E] bg-[#15181C] lg:sticky lg:top-0 lg:flex lg:h-screen">
        {renderSidebarNav()}
      </aside>

      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex bg-[#15181C]/60 backdrop-blur-[2px] lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex h-full w-72 max-w-[85vw] flex-col border-e border-[#23282E] bg-[#15181C] shadow-lift"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="بستن منو"
                className="absolute end-3 top-3 rounded-lg p-1.5 text-[#CDD1D6] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              {renderSidebarNav()}
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-[#CDD1D6] bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="منوی مدیریت"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#CDD1D6] bg-white text-[#15181C] hover:border-[#1E2228] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
                <span className="text-[#5B6470]">{activeInfo.group}</span>
                <span className="text-[#B3B9C0]">/</span>
                <span className="truncate font-semibold text-[#15181C]">{activeInfo.label}</span>
              </div>
              <div className="min-w-0 sm:hidden">
                <p className="truncate text-xs font-semibold text-[#15181C]">{activeInfo.label}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <CommandPalette items={paletteItems} quickActions={quickActions} />

              <div className="hidden items-center gap-2 border-s border-[#E6E7E8] ps-3 sm:flex">
                <div className="text-end">
                  <p className="text-xs font-semibold text-[#15181C]">{user.name}</p>
                  <p className="text-[0.65rem] text-[#5B6470]">{ROLE_LABEL[user.role]}</p>
                </div>
              </div>

              <form action="/admin/logout" method="post">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#CDD1D6] bg-white px-3 text-2xs font-medium text-[#353B43] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>خروج</span>
                </button>
              </form>
            </div>
          </div>
        </header>
        <main className="admin-workspace mx-auto w-full max-w-[90rem] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
