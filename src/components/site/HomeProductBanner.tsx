"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const panels = [
  { title: "پروفیل و قوطی فولادی", label: "پروفیل", imageAlt: "دهانهٔ قوطی‌های فولادی چهارگوش روی هم", image: "/images/cat-box-profile.jpg" },
  { title: "ورق سیاه فولادی", label: "ورق", imageAlt: "لبهٔ ورق‌های سیاه فولادی روی هم", image: "/images/cat-black-sheet.jpg" },
] as const;

export function HomeProductBanner() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reduced = useReducedMotion();
  const allowsMotion = ready && !reduced;

  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (!allowsMotion || paused || hovering) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) setActive((current) => (current + 1) % panels.length);
    }, 8500);
    return () => window.clearInterval(interval);
  }, [allowsMotion, paused, hovering]);

  const panel = panels[active];

  return (
    <div
      role="group"
      aria-label="نمای نزدیک پروفیل و ورق"
      className="relative isolate min-w-0 overflow-hidden border-t border-white/10 bg-[#151e1c] text-white lg:border-s lg:border-t-0"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget)) setPaused(true);
      }}
    >
      <div id="home-product-panel" className="relative isolate min-h-40 aspect-[16/9] overflow-hidden sm:aspect-[2/1] lg:h-full lg:min-h-[25rem] lg:aspect-auto">
        <LazyMotion features={domAnimation} strict>
          <m.div
            key={panel.image}
            className="absolute inset-0"
            initial={allowsMotion ? { opacity: 0.6 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.32 }}
          >
            <Image
              src={panel.image}
              alt={panel.imageAlt}
              fill
              sizes="(min-width: 1280px) 605px, (min-width: 1024px) 50vw, 94vw"
              priority={active === 0}
              quality={75}
              className="object-cover object-center"
            />
          </m.div>
        </LazyMotion>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101916] via-[#101916]/10 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-[3.55rem] pt-6 sm:px-6 sm:pb-16">
          <p className="text-[0.65rem] font-medium text-[#ecd3aa] sm:text-xs">تصویر کاتالوگ · نمای محصول</p>
          <p className="mt-1 text-base font-extrabold leading-tight sm:text-2xl">{panel.title}</p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 border-t border-white/15 bg-[#111c18]/95 px-2 py-0.5 sm:px-4">
        {panels.map(({ label, title }, index) => (
          <button key={title} aria-controls="home-product-panel" aria-pressed={active === index} aria-label={title} type="button" onClick={() => { setActive(index); setPaused(true); }} className="inline-flex min-h-11 items-center gap-2 rounded-md px-2.5 text-xs font-bold text-[#e1ebe4] focus-visible:outline focus-visible:outline-[#f0cb8b] aria-pressed:bg-[#354237] aria-pressed:text-[#ffe3b1]">
            <span className="sr-only sm:not-sr-only sm:text-[0.65rem]" aria-hidden="true">{index === 0 ? "۰۱" : "۰۲"}</span>
            {label}
          </button>
        ))}
        <button type="button" hidden={!allowsMotion} aria-label={paused ? "پخش خودکار" : "توقف پخش"} title={paused ? "پخش خودکار" : "توقف پخش"} onClick={() => setPaused(!paused)} className="ms-auto min-h-11 min-w-11 rounded-md text-[#f0cb8b] hover:bg-white/10 focus-visible:outline focus-visible:outline-[#f0cb8b]">
          {paused ? <Play aria-hidden="true" className="mx-auto h-4 w-4" /> : <Pause aria-hidden="true" className="mx-auto h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
