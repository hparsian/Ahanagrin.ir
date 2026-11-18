"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { formatNumber } from "@/lib/format";
import { ProfileVisual } from "./ProfileVisual";
import {
  ChevronIcon,
  CloseIcon,
  ResetZoomIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/components/ui/Icons";

export type LightboxImageItem = {
  url: string;
  alt: string;
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;

export function ImageLightboxModal({
  open,
  onClose,
  title,
  subtitle,
  images,
  initialIndex = 0,
  fallbackVisualKind,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  images: LightboxImageItem[];
  initialIndex?: number;
  fallbackVisualKind?: string | null;
}) {
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      const bounded = Math.max(0, Math.min(initialIndex, Math.max(0, images.length - 1)));
      setActiveIndex(bounded);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [open, initialIndex, images.length]);

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const updateZoom = useCallback((nextZoom: number) => {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(nextZoom * 100) / 100));
    setZoom(clamped);
    if (clamped <= 1) {
      setPan({ x: 0, y: 0 });
    }
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 100) / 100);
      return next;
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 100) / 100);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
    resetTransform();
  }, [images.length, resetTransform]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
    resetTransform();
  }, [images.length, resetTransform]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomIn();
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomOut();
      } else if (event.key === "0") {
        event.preventDefault();
        resetTransform();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, zoomIn, zoomOut, resetTransform, goNext, goPrev]);

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.35 : -0.35;
    updateZoom(zoom + delta);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    didDragRef.current = false;
    dragOriginRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragOriginRef.current || zoom <= 1) return;
    const dx = event.clientX - dragOriginRef.current.x;
    const dy = event.clientY - dragOriginRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }
    const maxOffset = (zoom - 1) * 320;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragOriginRef.current.panX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragOriginRef.current.panY + dy)),
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragOriginRef.current) {
      dragOriginRef.current = null;
      setIsDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  }

  function handleDoubleClick() {
    if (zoom > 1) {
      resetTransform();
    } else {
      updateZoom(2);
    }
  }

  if (!mounted || !open) return null;

  const hasImages = images.length > 0;
  const activeImage = hasImages ? images[activeIndex] ?? images[0] : null;
  const zoomPercent = Math.round(zoom * 100);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`بزرگ‌نمایی تصویر ${title}`}
      className="fixed inset-0 z-[100] flex flex-col bg-[#111412]/95 text-[#F0F0E9] backdrop-blur-md"
    >
      {/* نوار بالا: عنوان و کنترل‌های بزرگ‌نمایی */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#343B36] bg-[#111412] px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-white sm:text-base">{title}</h2>
          <p className="mt-0.5 truncate text-2xs text-steel-300">
            {activeImage?.alt && activeImage.alt !== title
              ? activeImage.alt
              : subtitle || "برای بزرگ‌نمایی کلیک یا اسکرول کنید؛ در حالت زوم امکان جابه‌جایی تصویر وجود دارد."}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] p-1"
            role="group"
            aria-label="کنترل بزرگ‌نمایی"
          >
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="کوچک‌نمایی"
              title="کوچک‌نمایی (-)"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomOutIcon className="h-4 w-4" />
            </button>
            <span
              className="min-w-[3.2rem] px-1 text-center font-mono text-xs font-semibold text-ember-300 tabular-nums"
              dir="ltr"
            >
              {formatNumber(zoomPercent)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="بزرگ‌نمایی"
              title="بزرگ‌نمایی (+)"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomInIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetTransform}
              disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
              aria-label="بازنشانی بزرگ‌نمایی"
              title="بازنشانی (0)"
              className="flex h-8 items-center gap-1 rounded-lg px-2 text-2xs font-medium text-steel-200 transition-colors hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ResetZoomIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">۱:۱</span>
            </button>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="بستن نمای تمام‌صفحه"
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#343B36] bg-[#24382F] px-3 text-xs font-semibold text-[#F0F0E9] transition-colors hover:border-[#9BBE72] hover:bg-[#9BBE72] hover:text-[#111412]"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="hidden sm:inline">بستن</span>
          </button>
        </div>
      </header>

      {/* صحنهٔ اصلی تصویر با قابلیت زوم و جابه‌جایی */}
      <div
        ref={stageRef}
        dir="ltr"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onClick={(e) => {
          if (e.target === stageRef.current && zoom <= 1) {
            onClose();
          }
        }}
        className={`relative flex flex-1 select-none items-center justify-center overflow-hidden p-4 sm:p-8 ${
          zoom > 1 ? (isDragging ? "cursor-grabbing touch-none" : "cursor-grab touch-none") : "cursor-zoom-in"
        }`}
      >
        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="تصویر قبلی"
              className="absolute start-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md border border-[#343B36] bg-[#111412]/85 text-[#F0F0E9] shadow-lg transition-colors hover:border-[#9BBE72] hover:bg-[#9BBE72] hover:text-[#111412] sm:start-6"
            >
              <ChevronIcon className="h-5 w-5 rotate-180" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="تصویر بعدی"
              className="absolute end-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md border border-[#343B36] bg-[#111412]/85 text-[#F0F0E9] shadow-lg transition-colors hover:border-[#9BBE72] hover:bg-[#9BBE72] hover:text-[#111412] sm:end-6"
            >
              <ChevronIcon className="h-5 w-5" />
            </button>
          </>
        ) : null}

        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (didDragRef.current) {
              didDragRef.current = false;
              return;
            }
            if (zoom <= 1) {
              updateZoom(2);
            }
          }}
          className={`relative flex max-h-full max-w-full items-center justify-center ${
            isDragging ? "" : "transition-transform duration-200 ease-out"
          }`}
        >
          {activeImage ? (
            <div className="relative h-[68vh] w-[88vw] max-w-5xl sm:h-[75vh]">
              <Image
                src={activeImage.url}
                alt={activeImage.alt || title}
                fill
                sizes="90vw"
                priority
                referrerPolicy="no-referrer"
                draggable={false}
                className="object-contain drop-shadow-2xl"
              />
            </div>
          ) : (
            <div className="w-[88vw] max-w-4xl rounded-md border border-[#343B36] bg-[#181E1B] p-6 shadow-2xl sm:p-10">
              <ProfileVisual kind={fallbackVisualKind} tone="dark" className="h-[52vh] w-full sm:h-[62vh]" />
            </div>
          )}
        </div>
      </div>

      {/* نوار پایین: تصاویر کوچک گالری و راهنمای کلیدها */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#343B36] bg-[#111412] px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          {images.length > 1 ? (
            <>
              <span className="text-2xs text-steel-300 tabular-nums">
                تصویر {formatNumber(activeIndex + 1)} از {formatNumber(images.length)}
              </span>
              <div className="flex items-center gap-2">
                {images.map((img, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        resetTransform();
                      }}
                      aria-label={`نمایش تصویر ${formatNumber(idx + 1)}`}
                      className={`relative h-11 w-14 overflow-hidden rounded-lg border transition-all ${
                        isCurrent
                          ? "border-ember-400 ring-2 ring-ember-500/60"
                          : "border-white/20 opacity-65 hover:opacity-100"
                      }`}
                    >
                      <Image src={img.url} alt={img.alt || title} fill sizes="64px" referrerPolicy="no-referrer" className="object-cover" />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <span className="text-2xs text-steel-300">
              {hasImages ? "نمای تمام‌صفحهٔ محصول" : "ترسیم فنی تمام‌صفحه — پس از ثبت عکس محصول، تصویر واقعی نمایش داده می‌شود."}
            </span>
          )}
        </div>

        <p className="hidden text-2xs text-steel-400 sm:block">
          کلیدهای سریع: بزرگ‌نمایی (+ / -) · بازنشانی (0) · خروج (Esc)
        </p>
      </footer>
    </div>,
    document.body,
  );
}
