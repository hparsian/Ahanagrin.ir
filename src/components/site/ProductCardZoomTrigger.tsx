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
        className="absolute bottom-2.5 end-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#CDD1D6] bg-[#FFFFFF]/95 text-[#15181C] shadow-xs transition-all hover:border-[#1E2228] hover:bg-[#1E2228] hover:text-[#F4F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F26B1D]"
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
