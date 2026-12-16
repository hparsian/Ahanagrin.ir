"use client";

import { useState } from "react";
import Image from "next/image";
import { formatNumber } from "@/lib/format";
import { TechnicalVisualCard } from "./TechnicalVisualCard";
import { ImageLightboxModal, type LightboxImageItem } from "./ImageLightboxModal";
import { ExpandIcon, ZoomInIcon } from "@/components/ui/Icons";

export function ProductMediaViewer({
  productName,
  categoryName,
  categoryIconKey,
  images,
}: {
  productName: string;
  categoryName: string;
  categoryIconKey: string | null;
  images: LightboxImageItem[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const hasImages = images.length > 0;
  const activeImage = hasImages ? images[selectedIndex] ?? images[0] : null;

  return (
    <>
      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-md border border-[#CFD2C8] bg-[#E7E8E1]">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`نمایش تمام‌صفحه و بزرگ‌نمایی تصویر ${productName}`}
            className="group relative flex flex-1 cursor-zoom-in flex-col text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9BBE72]"
          >
            {activeImage ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt || productName}
                  width={720}
                  height={540}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  priority
                />
              </div>
            ) : (
              <div className="aspect-[4/3] w-full overflow-hidden">
                <TechnicalVisualCard
                  kind={categoryIconKey}
                  badge={categoryName}
                  title={productName}
                  subtitle="ترسیم هندسی مقطع و مشخصات فنی"
                  tone="dark"
                />
              </div>
            )}

            <span className="pointer-events-none absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-md border border-[#CFD2C8] bg-[#F0F0E9]/95 px-2.5 py-1.5 text-2xs font-medium text-[#111412] shadow-sm transition-colors group-hover:border-[#24382F] group-hover:bg-[#24382F] group-hover:text-[#F0F0E9]">
              <ZoomInIcon className="h-3.5 w-3.5" />
              <span>بزرگ‌نمایی تمام‌صفحه</span>
            </span>

            {hasImages && images.length > 1 ? (
              <span className="pointer-events-none absolute end-3 top-3 rounded-md bg-[#111412]/85 px-2 py-1 text-2xs font-medium text-[#F0F0E9] tabular-nums">
                {formatNumber(selectedIndex + 1)} / {formatNumber(images.length)}
              </span>
            ) : null}
          </button>

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-[#CFD2C8] bg-[#F0F0E9] px-4 py-2.5 text-2xs text-[#424744]">
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {activeImage
                ? activeImage.alt || `تصویر ${productName}`
                : `ترسیم هندسی و مشخصات فنی مقطع ${productName} (${categoryName})`}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 font-medium text-[#2D4831] hover:underline"
            >
              <ExpandIcon className="h-3.5 w-3.5" />
              تمام‌صفحه
            </button>
          </div>
        </div>

        {hasImages && images.length > 1 ? (
          <div className="flex min-w-0 flex-wrap items-center gap-2 pb-1" role="list" aria-label="گالری تصاویر محصول">
            {images.map((img, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`انتخاب تصویر ${formatNumber(idx + 1)}`}
                  aria-current={isSelected ? "true" : undefined}
                  className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-md border transition-all ${
                    isSelected
                      ? "border-[#24382F] ring-2 ring-[#9BBE72]"
                      : "border-[#CFD2C8] opacity-75 hover:border-[#545A56] hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt={img.alt || productName} fill sizes="80px" referrerPolicy="no-referrer" className="object-cover" />
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <ImageLightboxModal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={productName}
        subtitle={`گروه ${categoryName}`}
        images={images}
        initialIndex={selectedIndex}
        fallbackVisualKind={categoryIconKey}
      />
    </>
  );
}
