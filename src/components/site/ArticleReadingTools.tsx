"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * نوار نازک پیشرفت مطالعه در بالای صفحهٔ مقاله — فقط با transform: scaleX روی GPU.
 */
export function ArticleReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const article = document.querySelector("article");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = article.offsetHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(1);
        return;
      }
      const next = Math.min(1, Math.max(0, -rect.top / total));
      setProgress(next);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-transparent"
    >
      <div
        className="h-full origin-right bg-[#9BBE72] transition-transform duration-100 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * نوار اشتراک‌گذاری سریع مقاله برای ارسال مشخصات فنی و جداول وزن در تیم‌های پروژه.
 */
export function ArticleShareBar({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const whatsappUrl = `https://wa.me/?text=${encodedTitle}%0A${encodedUrl}`;
  const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      } finally {
        document.body.removeChild(input);
      }
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-2xs">
      <span className="inline-flex items-center gap-1.5 font-semibold text-[#424744]">
        <Share2 className="h-3.5 w-3.5 text-[#2D4831]" aria-hidden="true" />
        اشتراک‌گذاری:
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#cfd6ca] bg-[#f7f8f4] px-3 py-1.5 font-semibold text-[#111412] transition-colors hover:border-[#24382F] hover:bg-white"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#2b5b3f]" aria-hidden="true" />
            لینک کپی شد
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 text-[#4c544f]" aria-hidden="true" />
            کپی لینک
          </>
        )}
      </button>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[34px] items-center whitespace-nowrap rounded-md border border-[#cfd6ca] bg-[#f7f8f4] px-3 py-1.5 font-semibold text-[#24382F] transition-colors hover:border-[#24382F] hover:bg-white"
      >
        واتس‌اپ
      </a>
      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[34px] items-center whitespace-nowrap rounded-md border border-[#cfd6ca] bg-[#f7f8f4] px-3 py-1.5 font-semibold text-[#24382F] transition-colors hover:border-[#24382F] hover:bg-white"
      >
        تلگرام
      </a>
    </div>
  );
}
