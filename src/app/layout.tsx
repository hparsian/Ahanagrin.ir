import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { getSettings } from "@/lib/settings";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { HOME_SEO_KEYWORDS } from "@/lib/seo-clusters";
import { JsonLd } from "@/components/ui/JsonLd";
import { Analytics } from "@/components/site/Analytics";
import { startPriceBotScheduler } from "@/lib/price-bot-internal-scheduler";
import "./globals.css";

// زمان‌بند داخلی ربات قیمت با اولین بارگذاری سرور (در production و خارج از build/CI) فعال می‌شود.
startPriceBotScheduler();

const vazirmatn = localFont({
  src: [
    { path: "../fonts/Vazirmatn-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Vazirmatn-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Vazirmatn-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/Vazirmatn-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-vazirmatn",
  display: "swap",
  fallback: ["Tahoma", "system-ui", "sans-serif"],
  preload: true,
});

export const viewport: Viewport = {
  themeColor: "#111412",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = `${settings.brandName} | تأمین پروفیل، ورق و مقاطع فولادی`;
  const description =
    settings.aboutShort ??
    "آهن آگرین، تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل، ورق سیاه، روغنی، گالوانیزه و رنگی، تیرآهن، میلگرد، نبشی، ناودانی و لوله فولادی در تهران و سراسر ایران.";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s | ${settings.brandName}`,
    },
    description,
    keywords: HOME_SEO_KEYWORDS,
    applicationName: SITE_NAME,
    authors: [{ name: settings.brandName }],
    generator: "Next.js",
    referrer: "origin-when-cross-origin",
    formatDetection: { telephone: true, address: true, email: true },
    alternates: { canonical: "/" },
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { url: "/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
        { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon.png", sizes: "512x512", type: "image/png" },
      ],
      shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: SITE_NAME,
      locale: "fa_IR",
      type: "website",
      images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/opengraph-image`],
    },
    ...(settings.searchConsoleVerification
      ? { verification: { google: settings.searchConsoleVerification } }
      : {}),
    other: {
      enamad: "9244377",
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="fa-IR" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen bg-[#E7E8E1] font-sans text-[#111412]">
        <a href="#main" className="skip-link">
          پرش به محتوای اصلی
        </a>
        {children}
        <JsonLd data={organizationJsonLd(settings)} id="org-schema" />
        <JsonLd data={websiteJsonLd()} id="website-schema" />
        <Analytics settings={settings} />
      </body>
    </html>
  );
}
