"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const panels = [
  { title: "پروفیل و قوطی فولادی", caption: "نمونهٔ محصول از کاتالوگ", imageAlt: "مقطع چهارگوش قوطی‌های فولادی روی هم", image: "/images/cat-box-profile.jpg" },
  { title: "ورق فولادی", caption: "عکس کاتالوگ: ورق عرشه فولادی", imageAlt: "ورق‌های گالوانیزهٔ عرشه فولادی روی هم", image: "/images/cat-deck-sheet.jpg" },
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
    }, 7500);
    return () => window.clearInterval(interval);
  }, [allowsMotion, paused, hovering]);

  const panel = panels[active];

  return (
    <div
      role="group"
      aria-label="معرفی پروفیل و ورق"
      className="relative min-w-0 overflow-hidden rounded-2xl bg-[#12251f] text-white shadow-[0_16px_40px_-24px_#12251f80]"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget)) setPaused(true);
      }}
    >
      <div id="home-product-panel" className="relative isolate aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:aspect-[6/5]">
        <LazyMotion features={domAnimation} strict>
          <m.div
            key={panel.image}
            className="absolute inset-0"
            initial={allowsMotion && active !== 0 ? { opacity: 0.6 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            <Image
              src={panel.image}
              alt={panel.imageAlt}
              fill
              sizes="(min-width: 1280px) 605px, (min-width: 1024px) 48vw, 94vw"
              priority={active === 0}
              quality={75}
              className="object-cover object-center"
            />
          </m.div>
        </LazyMotion>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101916] via-[#101916]/15 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 flex min-w-0 flex-wrap items-end justify-between gap-2 p-4 sm:p-6">
          <div className="min-w-0">
            <p className="text-[0.7rem] font-semibold text-[#d3e5bd]">{panel.caption}</p>
            <p className="mt-1 text-lg font-bold leading-tight sm:text-2xl">{panel.title}</p>
          </div>
          <span dir="ltr" className="rounded-full border border-white/30 bg-black/30 px-2.5 py-1 text-xs tabular-nums">{active === 0 ? "01" : "02"} / 02</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 border-t border-white/10 p-1.5 sm:px-3">
        {panels.map(({ title }, index) => (
          <button key={title} aria-controls="home-product-panel" aria-pressed={active === index} aria-label={title} type="button" onClick={() => { setActive(index); setPaused(true); }} className="min-h-11 rounded-lg px-3 text-xs font-bold text-white focus-visible:outline focus-visible:outline-[#cce7a8] aria-pressed:bg-[#cbebb0] aria-pressed:text-[#15271e]">
            {index === 0 ? "پروفیل" : "ورق"}
          </button>
        ))}
        <button type="button" hidden={!allowsMotion} aria-label={paused ? "پخش خودکار" : "توقف پخش"} title={paused ? "پخش خودکار" : "توقف پخش"} onClick={() => setPaused(!paused)} className="ms-auto min-h-11 min-w-11 rounded-lg text-[#dbefcb] hover:bg-white/10 focus-visible:outline focus-visible:outline-[#cce7a8]">
          {paused ? <Play aria-hidden="true" className="mx-auto h-4 w-4" /> : <Pause aria-hidden="true" className="mx-auto h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
