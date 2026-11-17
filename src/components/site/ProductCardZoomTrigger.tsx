"use client";

import { useState } from "react";
import { ImageLightboxModal, type LightboxImageItem } from "./ImageLightboxModal";
import { ExpandIcon } from "@/components/ui/Icons";

export function ProductCardZoomTrigger({
  productName,
  categoryName,
  categoryIconKey,
  image,
}: {
  productName: string;
  categoryName: string;
  categoryIconKey: string | null;
  image: LightboxImageItem | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`بزرگ‌نمایی تصویر ${productName}`}
        title="مشاهدهٔ تمام‌صفحه با بزرگ‌نمایی"
        className="absolute start-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-steel-200/90 bg-white/95 text-ink-900 shadow-xs transition-all hover:border-ember-500 hover:bg-[#D95300] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
      >
        <ExpandIcon className="h-3.5 w-3.5" />
      </button>

      <ImageLightboxModal
        open={open}
        onClose={() => setOpen(false)}
        title={productName}
        subtitle={`گروه ${categoryName}`}
        images={image ? [image] : []}
        fallbackVisualKind={categoryIconKey}
      />
    </>
  );
}
