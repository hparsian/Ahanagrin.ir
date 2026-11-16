import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { getSettings } from "@/lib/settings";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Analytics } from "@/components/site/Analytics";
import "./globals.css";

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
  themeColor: "#172B3A",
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
    applicationName: SITE_NAME,
    authors: [{ name: settings.brandName }],
    generator: "Next.js",
    referrer: "origin-when-cross-origin",
    formatDetection: { telephone: true, address: true, email: true },
    alternates: { canonical: "/" },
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
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="fa-IR" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen bg-[#F4F3F0] font-sans text-ink-900">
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
