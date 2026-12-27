"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ClipboardList, Copy, Minus, Plus, Trash2, X } from "lucide-react";
import { useQuoteCart } from "./QuoteCartProvider";
import { buildQuoteCartWhatsAppHref, formatQuoteCartSummary } from "@/lib/quote-cart";
import { formatNumber } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";

export function QuoteCartDrawer({ whatsappBaseHref }: { whatsappBaseHref: string | null }) {
  const { items, isOpen, setIsOpen, updateQty, removeItem, clearCart } = useQuoteCart();
  const [copied, setCopied] = useState(false);

  if (items.length === 0 && !isOpen) return null;

  const summary = formatQuoteCartSummary(items);
  const waHref = buildQuoteCartWhatsAppHref(whatsappBaseHref, items);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // دسترسی کلیپ‌بورد مسدود است
    }
  }

  return (
    <>
      {items.length > 0 && !isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`مشاهده سبد استعلام (${formatNumber(items.length)} قلم)`}
          className="fixed bottom-20 start-4 z-40 inline-flex items-center gap-2 rounded-full border border-[#1E2228] bg-[#15181C] px-4 py-2.5 text-xs font-semibold text-white shadow-lift transition-transform hover:scale-[1.02] hover:bg-[#F26B1D] hover:text-[#15181C] lg:bottom-6 lg:start-6"
        >
          <ClipboardList className="h-4 w-4 text-[#F26B1D]" aria-hidden="true" />
          <span>سبد استعلام</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F26B1D] px-1.5 text-[0.7rem] font-bold text-[#15181C] tabular-nums">
            {formatNumber(items.length)}
          </span>
        </button>
      ) : null}

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="سبد استعلام چندقلمی">
          <button
            type="button"
            className="fixed inset-0 bg-ink-950/50 backdrop-blur-[1px]"
            aria-label="بستن سبد استعلام"
            onClick={() => setIsOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-steel-200 bg-white shadow-lift">
            <header className="flex items-center justify-between border-b border-steel-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-ink-950">سبد استعلام چندقلمی</h2>
                <p className="mt-0.5 text-2xs text-steel-500 tabular-nums">
                  {formatNumber(items.length)} قلم آمادهٔ ارسال در یک درخواست
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="بستن"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-steel-200 text-steel-600 hover:border-ink-700 hover:text-ink-950"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-steel-300 bg-steel-50/70 p-6 text-center text-xs leading-6 text-steel-600">
                  هنوز کالایی به سبد استعلام اضافه نکرده‌اید. از صفحات محصول می‌توانید چند قلم را کنار هم جمع کنید و یک‌جا استعلام بگیرید.
                </p>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li key={item.key} className="rounded-xl border border-steel-200 bg-white p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${encodeURIComponent(item.productSlug)}`}
                            onClick={() => setIsOpen(false)}
                            className="block break-words text-xs font-semibold text-ink-950 hover:text-ember-700"
                          >
                            {item.productName}
                          </Link>
                          {item.variantTitle ? (
                            <p className="mt-0.5 text-2xs text-steel-600">{item.variantTitle}</p>
                          ) : null}
                          {item.specsText ? (
                            <p className="mt-0.5 text-2xs text-steel-500">{item.specsText}</p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`حذف ${item.productName}`}
                          className="shrink-0 rounded-md p-1 text-steel-400 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-steel-200/70 pt-2.5">
                        <span className="text-2xs text-steel-500">مقدار ({item.unit})</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, Math.max(1, item.quantity - 1))}
                            aria-label="کاهش مقدار"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-steel-300 bg-white text-ink-900 hover:border-ink-700"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={1000000}
                            aria-label={`مقدار ${item.productName}`}
                            value={item.quantity}
                            onChange={(e) => updateQty(item.key, Number(e.target.value) || 1)}
                            dir="ltr"
                            className="h-7 w-16 rounded-md border border-steel-300 bg-white text-center text-xs font-semibold text-ink-950 tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.quantity + 1)}
                            aria-label="افزایش مقدار"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-steel-300 bg-white text-ink-900 hover:border-ink-700"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 ? (
              <footer className="space-y-2 border-t border-steel-200 bg-white px-5 py-4">
                <Link
                  href={`${PUBLIC_ROUTES.quote}?fromCart=1`}
                  onClick={() => setIsOpen(false)}
                  className="inline-flex w-full items-center justify-center rounded-md bg-[#15181C] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#F26B1D] hover:text-[#15181C]"
                >
                  ثبت استعلام همهٔ اقلام در فرم
                </Link>
                <div className="flex gap-2">
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs font-medium text-ink-900 hover:border-[#25D366]/70"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                      <span>ارسال در واتس‌اپ</span>
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs font-medium text-ink-900 hover:border-ink-700"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? "کپی شد" : "کپی لیست"}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full pt-1 text-center text-2xs text-steel-500 hover:text-red-700"
                >
                  پاک کردن همهٔ اقلام
                </button>
              </footer>
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}
