"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { HERO_GALLERY_MEDIA } from "@/lib/category-media";

type BannerPanel = {
  key: string;
  num: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  image: string;
  imageAlt: string;
};

const panels: BannerPanel[] = [
  {
    key: "warehouse",
    num: "۰۱",
    title: "انبار مرکزی پروفیل و ورق",
    shortLabel: "انبار",
    subtitle: "موجودی آمادهٔ بارگیری در دو انبار شادآباد و شمس‌آباد تهران",
    image: HERO_GALLERY_MEDIA[0].src,
    imageAlt: HERO_GALLERY_MEDIA[0].alt,
  },
  {
    key: "stainless",
    num: "۰۲",
    title: "گالری ورق و پروفیل استیل",
    shortLabel: "استیل",
    subtitle: "ورق استیل با روکش محافظ و پروفیل و لوله ضدزنگ در انبار",
    image: HERO_GALLERY_MEDIA[1].src,
    imageAlt: HERO_GALLERY_MEDIA[1].alt,
  },
  {
    key: "structural",
    num: "۰۳",
    title: "تیرآهن، میلگرد و مقاطع سازه‌ای",
    shortLabel: "سازه‌ای",
    subtitle: "تأمین مستقیم IPE، میلگرد آجدار و لوله فولادی با باسکول",
    image: HERO_GALLERY_MEDIA[2].src,
    imageAlt: HERO_GALLERY_MEDIA[2].alt,
  },
  {
    key: "box-profile",
    num: "۰۴",
    title: "قوطی و پروفیل فولادی",
    shortLabel: "پروفیل",
    subtitle: "مربع و مستطیل شاخه ۶ متری با درز جوش یکنواخت ERW",
    image: "/images/cat-box-profile.jpg",
    imageAlt: "قوطی پروفیل مربع و مستطیل فولادی شاخه ۶ متری با درز جوش یکنواخت ERW",
  },
  {
    key: "black-sheet",
    num: "۰۵",
    title: "ورق سیاه نورد گرم",
    shortLabel: "ورق سیاه",
    subtitle: "شیت و رول ST37 و ST52 آماده برش و ارسال سراسری",
    image: "/images/cat-black-sheet.jpg",
    imageAlt: "شیت‌ها و کویل‌های ورق سیاه نورد گرم ST37 و ST52 انباشته‌شده در سالن انبار",
  },
];

export function HomeProductBanner() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reduced = useReducedMotion();
  const allowsMotion = ready && !reduced;

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!allowsMotion || paused || hovering) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) setActive((current) => (current + 1) % panels.length);
    }, 7000);
    return () => window.clearInterval(interval);
  }, [allowsMotion, paused, hovering]);

  const panel = panels[active];

  return (
    <div
      role="group"
      aria-label="گالری تصاویر انبار و مقاطع فولادی آهن آگرین"
      className="relative isolate flex min-w-0 flex-col overflow-hidden border-t border-white/10 bg-[#101815] text-white lg:border-s lg:border-t-0"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget)) {
          setPaused(true);
        }
      }}
    >
      {/* قاب اصلی تصویر با نسبت استاندارد و انیمیشن نرم */}
      <div
        id="home-product-panel"
        className="relative isolate min-h-[15rem] w-full flex-1 overflow-hidden aspect-[16/10] sm:aspect-[16/9] lg:min-h-[26rem] lg:aspect-auto"
      >
        <LazyMotion features={domAnimation} strict>
          <m.div
            key={panel.image}
            className="absolute inset-0"
            initial={allowsMotion ? { opacity: 0.45, scale: 1.03 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={panel.image}
              alt={panel.imageAlt}
              fill
              sizes="(min-width: 1280px) 680px, (min-width: 1024px) 54vw, 100vw"
              priority={active === 0}
              fetchPriority={active === 0 ? "high" : "auto"}
              quality={75}
              referrerPolicy="no-referrer"
              className="object-cover object-center"
            />
          </m.div>
        </LazyMotion>

        {/* لایه گرادیان سینمایی برای خوانایی متن */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1310]/95 via-[#0b1310]/30 to-[#0b1310]/15"
          aria-hidden="true"
        />

        {/* کنترل پخش خودکار و شمارنده تصویر در بالا */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
          <span
            className="inline-flex items-center rounded-md border border-white/15 bg-[#0c1613]/75 px-2.5 py-1 text-[0.7rem] font-semibold text-[#f3dfb8] backdrop-blur-sm tabular-nums"
            aria-hidden="true"
          >
            {panel.num} / ۰۵
          </span>

          {allowsMotion ? (
            <button
              type="button"
              aria-label={paused ? "پخش خودکار گالری" : "توقف پخش خودکار"}
              title={paused ? "پخش خودکار گالری" : "توقف پخش خودکار"}
              onClick={() => setPaused((prev) => !prev)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/20 bg-[#0c1613]/75 text-[#f3dfb8] backdrop-blur-sm transition-colors hover:bg-[#1a2b24] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0cb8b]"
            >
              {paused ? <Play aria-hidden="true" className="h-3.5 w-3.5" /> : <Pause aria-hidden="true" className="h-3.5 w-3.5" />}
            </button>
          ) : null}
        </div>

        {/* زیرنویس و عنوان ادیتوریال اسلاید فعال */}
        <div className="absolute inset-x-0 bottom-0 px-4 pb-4 pt-10 sm:px-6 sm:pb-5">
          <p className="text-[0.7rem] font-medium text-[#eed29d] sm:text-xs">{panel.subtitle}</p>
          <p className="mt-1 text-base font-extrabold leading-snug text-white sm:text-2xl">{panel.title}</p>
        </div>
      </div>

      {/* نوار فیلم‌استریپ ۵ تصویری در پایین گالری */}
      <div className="border-t border-white/15 bg-[#0c1512] p-2 sm:p-2.5">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {panels.map((item, index) => {
            const isActive = active === index;
            return (
              <button
                key={item.key}
                type="button"
                aria-controls="home-product-panel"
                aria-pressed={isActive}
                aria-label={`نمایش ${item.title}`}
                onClick={() => {
                  setActive(index);
                  setPaused(true);
                }}
                className={`group relative flex min-w-0 flex-col overflow-hidden rounded-md border transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0cb8b] ${
                  isActive
                    ? "border-[#eec888] bg-[#1a2b24]"
                    : "border-white/10 bg-[#141f1b] opacity-75 hover:border-white/30 hover:opacity-100"
                }`}
              >
                <span className="relative block aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 130px, 20vw"
                    referrerPolicy="no-referrer"
                    className={`object-cover object-center transition-transform duration-300 ${
                      isActive ? "scale-105" : "group-hover:scale-105"
                    }`}
                  />
                  {isActive ? (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#eec888]" aria-hidden="true" />
                  ) : null}
                </span>
                <span
                  className={`hidden truncate px-1.5 py-1.5 text-center text-[0.68rem] font-semibold sm:block ${
                    isActive ? "text-[#ffe6b8]" : "text-[#cdd8d0]"
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
