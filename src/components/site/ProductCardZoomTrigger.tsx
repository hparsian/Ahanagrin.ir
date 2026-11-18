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
        className="absolute start-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#CFD2C8] bg-[#F0F0E9]/95 text-[#111412] shadow-xs transition-all hover:border-[#24382F] hover:bg-[#24382F] hover:text-[#F0F0E9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9BBE72]"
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
