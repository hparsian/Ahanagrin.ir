import { sitemapIndex, xmlResponse } from "@/lib/sitemap";
import { SITE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** نمایهٔ سایت‌مپ: هر بخش به یک فایل مستقل اشاره می‌کند تا تعداد URLها کنترل‌شده بماند. */
export async function GET() {
  // lastmod نمایه با هر درخواست «اکنون» نبود؛ تاریخ ساختگی اعتماد گوگل به lastmod را از بین می‌برد.
  const xml = sitemapIndex([
    { loc: `${SITE_URL}/sitemaps/pages` },
    { loc: `${SITE_URL}/sitemaps/catalog` },
    { loc: `${SITE_URL}/sitemaps/content` },
  ]);
  return xmlResponse(xml);
}
