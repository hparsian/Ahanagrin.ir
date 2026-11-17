"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const BLUR_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 24"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#DCE6F3"/><stop offset="50%" stop-color="#F4F7FB"/><stop offset="100%" stop-color="#DCE6F3"/></linearGradient></defs><rect width="40" height="24" fill="url(#g)"/></svg>';

const BLUR_DATA_URL = `data:image/svg+xml;base64,${
  typeof Buffer !== "undefined"
    ? Buffer.from(BLUR_SVG).toString("base64")
    : btoa(BLUR_SVG)
}`;

export function ProductCardImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E6EEF8]">
      <div
        aria-hidden="true"
        className={`shimmer-surface pointer-events-none absolute inset-0 z-[1] transition-opacity duration-300 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      />
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 25vw"
        placeholder="blur"
        blurDataURL={BLUR_DATA_URL}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className="object-cover transition-all duration-300 ease-out md:group-hover:scale-105 md:group-hover:opacity-90"
      />
    </div>
  );
}
