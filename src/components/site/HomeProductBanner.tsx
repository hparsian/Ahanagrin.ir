"use client";

import { useEffect, useState } from "react";

const panels = [
  { title: "پروفیل و قوطی فولادی", description: "سبک، صنعتی و ساختمانی", detail: "ضخامت، ابعاد مقطع و طول شاخه", kind: "profile" },
  { title: "ورق فولادی", description: "سیاه، روغنی و گالوانیزه", detail: "نوع ورق، ضخامت و ابعاد", kind: "sheet" },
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
        <svg key={panel.kind} aria-hidden="true" viewBox="0 0 170 130" className="h-auto w-full max-w-[10rem] justify-self-end text-[#BFD999] motion-safe:animate-[home-diagram-in_280ms_ease-out_both]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M10 109h149M20 118h126M27 21v81M141 21v81" opacity=".22" strokeDasharray="3 5" />
          {panel.kind === "profile" ? (
            <path d="M41 60h51v43H41z M49 68h35v27H49z M41 60l55-35h51v43l-55 35 M92 60l55-35 M84 68l51-32 M84 95l51-32V36" />
          ) : (
            <path d="m25 58 56 24 65-42-55-23z M25 58v10l56 24 65-42V40 M81 82v10 M25 77v9l56 24 65-42v-9 M25 77l56 24 65-42 M81 101v9" />
          )}
        </svg>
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
