"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Plus, Search, X } from "lucide-react";
import { AdminIcon } from "@/components/admin/Icon";

export type CommandPaletteItem = {
  label: string;
  href: string;
  group: string;
  icon: string;
  keywords?: string;
};

export function CommandPalette({
  items,
  quickActions,
}: {
  items: CommandPaletteItem[];
  quickActions: CommandPaletteItem[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allEntries = useMemo(() => [...quickActions, ...items], [items, quickActions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 12);
    return allEntries.filter((entry) => {
      return (
        entry.label.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        entry.href.toLowerCase().includes(q) ||
        (entry.keywords ?? "").toLowerCase().includes(q)
      );
    });
  }, [allEntries, query]);

  const navigate = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 items-center gap-2 rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/60 px-3 text-xs text-[#545A56] transition-colors hover:border-[#24382F] hover:text-[#111412]"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">دسترسی سریع بخش‌ها…</span>
        <span className="sm:hidden">جست‌وجو</span>
        <kbd
          className="hidden rounded border border-[#CFD2C8] bg-white px-1.5 py-0.5 font-mono text-[0.6rem] text-[#545A56] md:inline-block"
          dir="ltr"
        >
          Ctrl+K
        </kbd>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#111412]/55 px-4 pt-[12vh] backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="جست‌وجوی سریع در پنل مدیریت"
              className="w-full max-w-lg overflow-hidden rounded-xl border border-[#CFD2C8] bg-white shadow-lift"
            >
              <div className="flex items-center gap-2.5 border-b border-[#E7E8E1] px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-[#545A56]" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filtered[0]) {
                      e.preventDefault();
                      navigate(filtered[0].href);
                    }
                  }}
                  placeholder="نام بخش، صفحه یا اقدام (مثلاً قیمت، محصول، سئو، استعلام)..."
                  className="w-full bg-transparent text-xs text-[#111412] placeholder:text-[#858B87] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="بستن"
                  className="rounded-md p-1 text-[#545A56] hover:bg-[#F0F0E9] hover:text-[#111412]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {filtered.length ? (
                  <ul className="space-y-0.5">
                    {filtered.map((item) => (
                      <li key={`${item.group}-${item.href}`}>
                        <Link
                          href={item.href}
                          onClick={() => {
                            setOpen(false);
                            setQuery("");
                          }}
                          className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs text-[#111412] transition-colors hover:bg-[#F0F0E9]"
                        >
                          <span className="flex items-center gap-2.5">
                            {item.group === "اقدام سریع" ? (
                              <Plus className="h-4 w-4 text-[#3A5A3E]" aria-hidden="true" />
                            ) : (
                              <AdminIcon name={item.icon} className="h-4 w-4 text-[#545A56]" />
                            )}
                            <span className="font-medium">{item.label}</span>
                          </span>
                          <span className="flex items-center gap-2 text-[0.68rem] text-[#545A56]">
                            <span>{item.group}</span>
                            <CornerDownLeft className="h-3 w-3 opacity-50" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-8 text-center text-xs text-[#545A56]">نتیجه‌ای یافت نشد.</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
