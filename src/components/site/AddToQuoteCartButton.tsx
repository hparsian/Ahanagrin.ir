"use client";

import { useState } from "react";
import { Check, ClipboardPlus } from "lucide-react";
import { useQuoteCart } from "./QuoteCartProvider";

export function AddToQuoteCartButton({
  productId,
  productSlug,
  productName,
  variantId,
  variantTitle,
  specsText,
  unit,
  quantity = 1,
}: {
  productId: string;
  productSlug: string;
  productName: string;
  variantId?: string | null;
  variantTitle?: string | null;
  specsText?: string | null;
  unit: string;
  quantity?: number;
}) {
  const { addItem, setIsOpen } = useQuoteCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addItem({ productId, productSlug, productName, variantId, variantTitle, specsText, unit, quantity });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={handleAdd}
        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
          added
            ? "border-emerald-600 bg-emerald-50 text-emerald-800"
            : "border-[#24382F]/35 bg-[#F7F7F3] text-[#24382F] hover:border-[#24382F] hover:bg-[#E7E8E1]"
        }`}
      >
        {added ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>به سبد استعلام اضافه شد</span>
          </>
        ) : (
          <>
            <ClipboardPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>افزودن به سبد استعلام چندقلمی</span>
          </>
        )}
      </button>
      {added ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="shrink-0 rounded-xl border border-[#24382F] bg-[#24382F] px-3 py-2 text-2xs font-semibold text-[#F0F0E9] hover:bg-[#111412]"
        >
          مشاهده
        </button>
      ) : null}
    </div>
  );
}
