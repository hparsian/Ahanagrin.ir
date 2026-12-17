"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const panels = [
  { title: "پروفیل و قوطی فولادی", description: "سبک، صنعتی و ساختمانی", detail: "ضخامت، ابعاد مقطع و طول شاخه", imageAlt: "تصویر نمایشی چند شاخه قوطی فولادی توخالی با مقطع مربع", kind: "profile" },
  { title: "ورق فولادی", description: "سیاه، روغنی و گالوانیزه", detail: "نوع ورق، ضخامت و ابعاد", imageAlt: "تصویر نمایشی چند ورق فولادی تخت روی هم", kind: "sheet" },
] as const;

export function HomeProductBanner() {
  const [active, setActive] = useState(0);
  const [allowsMotion, setAllowsMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowsMotion(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!allowsMotion || paused || hovering) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) setActive((current) => (current + 1) % panels.length);
    }, 7500);
    return () => window.clearInterval(interval);
  }, [allowsMotion, paused, hovering]);

  const panel = panels[active];

  return (
    <div
      role="group"
      aria-label="معرفی پروفیل و ورق"
      className="relative isolate overflow-hidden bg-[#172820] px-4 py-4 text-[#F0F0E9] sm:px-6 sm:py-5"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget)) setPaused(true);
      }}
    >
      <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div id="home-product-panel" className="grid min-h-[8.5rem] grid-cols-[minmax(0,1fr)_minmax(0,34%)] items-center gap-2 sm:min-h-[9rem] sm:gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#BFD999]">{panel.description}</p>
          <p className="mt-1 text-xl font-extrabold leading-snug sm:text-3xl">{panel.title}</p>
          <p className="mt-2 text-xs leading-5 text-[#C8D1C7] sm:text-sm">{panel.detail}</p>
        </div>
        <figure className="w-full max-w-[9rem] justify-self-end">
          <Image
            key={panel.kind}
            src={`/home-illustrations/${panel.kind}.webp`}
            alt={panel.imageAlt}
            width={384}
            height={384}
            unoptimized
            className="aspect-square h-auto w-full rounded-md border border-[#617568]/60 object-cover motion-safe:animate-[home-diagram-in_280ms_ease-out_both]"
          />
          <figcaption className="mt-1 text-center text-xs leading-5 text-[#C8D1C7]">
            تصویر نمایشی
          </figcaption>
        </figure>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        {panels.map(({ kind, title }, index) => (
          <button key={kind} aria-controls="home-product-panel" aria-pressed={active === index} aria-label={title} type="button" onClick={() => { setActive(index); setPaused(true); }} className="min-h-11 rounded px-2 text-xs font-semibold text-[#F0F0E9] outline-offset-2 focus-visible:outline focus-visible:outline-[#BFD999] aria-pressed:bg-[#354C3D]">
            {index === 0 ? "پروفیل" : "ورق"}
          </button>
        ))}
        <button
          type="button"
          hidden={!allowsMotion}
          onClick={() => setPaused(!paused)}
          className="min-h-11 rounded px-2 text-xs font-semibold text-[#D3E5BD] outline-offset-2 hover:underline focus-visible:outline focus-visible:outline-[#BFD999]"
        >
          {paused ? "پخش خودکار" : "توقف پخش"}
        </button>
      </div>
    </div>
  );
}
