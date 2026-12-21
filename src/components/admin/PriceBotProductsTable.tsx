"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

export type PriceBotProductRow = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  categoryName: string;
  liveAmount: number | null;
  liveUnit: string | null;
  liveKind: "bot" | "manual" | "expired" | "none";
  liveUpdatedLabel: string | null;
  botAmount: number | null;
  botUnit: string | null;
  botSourceCount: number;
  botSourcesSummary: string;
  botStatusLabel: string;
  botStatusTone: "ok" | "ready" | "manual" | "missing";
  botNote: string | null;
};

type FilterKey = "all" | "bot" | "manual" | "ready" | "missing";

function faNum(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "همه محصولات" },
  { key: "bot", label: "قیمت زنده (ربات)" },
  { key: "manual", label: "قیمت دستی" },
  { key: "ready", label: "دارای نرخ ربات" },
  { key: "missing", label: "بدون قیمت" },
];

export function PriceBotProductsTable({ rows }: { rows: PriceBotProductRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const counts = useMemo(
    () => ({
      all: rows.length,
      bot: rows.filter((r) => r.liveKind === "bot").length,
      manual: rows.filter((r) => r.liveKind === "manual").length,
      ready: rows.filter((r) => r.botAmount !== null).length,
      missing: rows.filter((r) => r.liveKind === "none" || r.liveKind === "expired").length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter === "bot" && row.liveKind !== "bot") return false;
      if (filter === "manual" && row.liveKind !== "manual") return false;
      if (filter === "ready" && row.botAmount === null) return false;
      if (filter === "missing" && row.liveKind !== "none" && row.liveKind !== "expired") return false;

      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.categoryName.toLowerCase().includes(q) ||
        row.botSourcesSummary.toLowerCase().includes(q)
      );
    });
  }, [filter, query, rows]);

  const toneClass = (tone: PriceBotProductRow["botStatusTone"]) => {
    switch (tone) {
      case "ok":
        return "text-emerald-700";
      case "ready":
        return "text-[#24382F]";
      case "manual":
        return "text-sky-700";
      default:
        return "text-[#545A56]";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F0F0E9] p-1"
          role="tablist"
          aria-label="فیلتر محصولات"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-[0.72rem] font-medium transition-colors ${
                  active ? "bg-white text-[#111412] shadow-sm" : "text-[#545A56] hover:text-[#111412]"
                }`}
              >
                {tab.label}{" "}
                <span className="tabular-nums text-[0.68rem] text-[#545A56]">({faNum(counts[tab.key])})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-[#858B87]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در محصولات سایت…"
            aria-label="جست‌وجو در محصولات سایت"
            className="w-full rounded-lg border border-[#CFD2C8] bg-white py-1.5 pe-3 ps-8 text-xs text-[#111412] placeholder:text-[#858B87] focus:border-[#24382F] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#CFD2C8] bg-white">
        <table className="w-full min-w-[46rem] text-xs">
          <thead className="border-b border-[#CFD2C8] bg-[#F0F0E9]/85 text-[#343B36]">
            <tr>
              <th scope="col" className="px-4 py-2.5 text-start text-[0.7rem] font-semibold">
                محصول / تنوع سایت
              </th>
              <th scope="col" className="px-4 py-2.5 text-start text-[0.7rem] font-semibold">
                قیمت زنده روی سایت
              </th>
              <th scope="col" className="px-4 py-2.5 text-start text-[0.7rem] font-semibold">
                آخرین نرخ ربات
              </th>
              <th scope="col" className="px-4 py-2.5 text-start text-[0.7rem] font-semibold">
                وضعیت
              </th>
              <th scope="col" className="px-4 py-2.5 text-end text-[0.7rem] font-semibold">
                مدیریت
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E8E1]">
            {filtered.length ? (
              filtered.map((row) => (
                <tr key={row.key} className="transition-colors hover:bg-[#F7F8F4]">
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/admin/products/${row.productId}`}
                      className="font-medium text-[#111412] hover:text-[#24382F] hover:underline"
                    >
                      {row.name}
                    </Link>
                    <p className="mt-0.5 text-[0.68rem] text-[#545A56]">{row.categoryName}</p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums">
                    {row.liveAmount !== null ? (
                      <div>
                        <span className="font-semibold text-[#111412]">
                          {faNum(row.liveAmount)}{" "}
                          <span className="text-[0.68rem] font-normal text-[#545A56]">
                            تومان / {row.liveUnit ?? "کیلوگرم"}
                          </span>
                        </span>
                        <p className="mt-0.5 text-[0.68rem] text-[#545A56]">
                          {row.liveKind === "bot"
                            ? "منبع: ربات"
                            : row.liveKind === "manual"
                              ? "منبع: دستی"
                              : "منقضی‌شده"}
                          {row.liveUpdatedLabel ? ` · ${row.liveUpdatedLabel}` : ""}
                        </p>
                      </div>
                    ) : (
                      <span className="text-[0.72rem] text-[#545A56]">استعلامی</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums">
                    {row.botAmount !== null ? (
                      <div title={row.botSourcesSummary || undefined}>
                        <span className="font-semibold text-[#111412]">
                          {faNum(row.botAmount)}{" "}
                          <span className="text-[0.68rem] font-normal text-[#545A56]">
                            تومان / {row.botUnit ?? "کیلوگرم"}
                          </span>
                        </span>
                        <p className="mt-0.5 text-[0.68rem] text-[#545A56]">
                          از {faNum(row.botSourceCount)} منبع
                          {row.botSourcesSummary ? ` · ${row.botSourcesSummary}` : ""}
                        </p>
                      </div>
                    ) : (
                      <span className="text-[0.7rem] text-[#545A56]">{row.botNote ?? "نرخی یافت نشد"}</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span className={`text-[0.72rem] font-medium ${toneClass(row.botStatusTone)}`}>
                      {row.botStatusLabel}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 text-end">
                    <div className="inline-flex items-center gap-3 text-[0.7rem]">
                      <Link
                        href={`/products/${encodeURIComponent(row.slug)}`}
                        className="text-[#545A56] hover:text-[#111412] hover:underline"
                      >
                        صفحه محصول
                      </Link>
                      <Link href="/admin/prices" className="font-medium text-[#24382F] hover:underline">
                        ویرایش قیمت
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#545A56]">
                  محصولی با این جست‌وجو یا فیلتر پیدا نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
