"use client";

import { useState } from "react";
import Image from "next/image";
import { formatNumber } from "@/lib/format";
import { ProfileVisual } from "./ProfileVisual";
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
      <div className="flex flex-col gap-2.5">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-steel-200 bg-gradient-to-b from-steel-50 to-steel-100/60">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`نمایش تمام‌صفحه و بزرگ‌نمایی تصویر ${productName}`}
            className="group relative flex flex-1 cursor-zoom-in flex-col text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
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
              <ProfileVisual
                kind={categoryIconKey}
                className="h-full min-h-[15rem] w-full transition-transform duration-500 group-hover:scale-[1.02]"
              />
            )}

            <span className="pointer-events-none absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-steel-200/90 bg-white/95 px-2.5 py-1.5 text-2xs font-medium text-ink-950 shadow-sm transition-colors group-hover:border-ember-400 group-hover:bg-[#D95300] group-hover:text-white">
              <ZoomInIcon className="h-3.5 w-3.5" />
              <span>بزرگ‌نمایی تمام‌صفحه</span>
            </span>

            {hasImages && images.length > 1 ? (
              <span className="pointer-events-none absolute end-3 top-3 rounded-lg bg-[#041B3E]/80 px-2 py-1 text-2xs font-medium text-white tabular-nums">
                {formatNumber(selectedIndex + 1)} / {formatNumber(images.length)}
              </span>
            ) : null}
          </button>

          <div className="flex items-center justify-between gap-2 border-t border-steel-200/80 bg-white/90 px-4 py-2.5 text-2xs text-steel-600">
            <span>
              {activeImage
                ? activeImage.alt || `تصویر ${productName}`
                : `ترسیم هندسی مقطع (${categoryName}) — تصویر واقعی پس از بارگذاری جایگزین می‌شود.`}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 font-medium text-ember-700 hover:underline"
            >
              <ExpandIcon className="h-3.5 w-3.5" />
              تمام‌صفحه
            </button>
          </div>
        </div>

        {hasImages && images.length > 1 ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="list" aria-label="گالری تصاویر محصول">
            {images.map((img, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`انتخاب تصویر ${formatNumber(idx + 1)}`}
                  aria-current={isSelected ? "true" : undefined}
                  className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border transition-all ${
                    isSelected
                      ? "border-ember-500 ring-2 ring-ember-500/30"
                      : "border-steel-200 opacity-75 hover:border-steel-400 hover:opacity-100"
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
