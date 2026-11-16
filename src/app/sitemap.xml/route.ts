import { sitemapIndex, xmlResponse } from "@/lib/sitemap";
import { SITE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** نمایهٔ سایت‌مپ: هر بخش به یک فایل مستقل اشاره می‌کند تا تعداد URLها کنترل‌شده بماند. */
export async function GET() {
  const now = new Date();
  const xml = sitemapIndex([
    { loc: `${SITE_URL}/sitemaps/pages`, lastmod: now },
    { loc: `${SITE_URL}/sitemaps/catalog`, lastmod: now },
    { loc: `${SITE_URL}/sitemaps/content`, lastmod: now },
  ]);
  return xmlResponse(xml);
}
