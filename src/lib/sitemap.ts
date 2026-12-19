import { SITE_URL } from "@/lib/constants";
import { encodePath } from "@/lib/slug";

export type SitemapImage = {
  loc: string;
  title?: string | null;
  caption?: string | null;
};

export type SitemapEntry = {
  loc: string;
  lastmod?: Date | null;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
  images?: SitemapImage[];
};

// Production release of the 100 page-specific editorial guides (PR #25).
// The release is a real content revision, not the current request or build time.
export function withEditorialLastmod(recordDate: Date | null | undefined, hasReviewedGuide: boolean) {
  const guideRevision = "2026-12-17T13:07:56Z";
  return hasReviewedGuide && (!recordDate || recordDate.getTime() < Date.parse(guideRevision))
    ? new Date(guideRevision)
    : recordDate;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toAbsoluteEncodedUrl(pathOrUrl: string): string {
  return encodePath(pathOrUrl.startsWith("http") ? pathOrUrl : `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`);
}

export function urlset(entries: SitemapEntry[]): string {
  const hasImages = entries.some((entry) => entry.images && entry.images.length > 0);
  const body = entries
    .map((entry) => {
      const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod.toISOString()}</lastmod>` : "";
      const changefreq = entry.changefreq ? `<changefreq>${entry.changefreq}</changefreq>` : "";
      const priority = entry.priority !== undefined ? `<priority>${entry.priority.toFixed(1)}</priority>` : "";
      const location = toAbsoluteEncodedUrl(entry.loc);
      const imageTags = (entry.images ?? [])
        .filter((img) => Boolean(img.loc))
        .slice(0, 10)
        .map((img) => {
          const imgLoc = escapeXml(toAbsoluteEncodedUrl(img.loc));
          const titleTag = img.title ? `<image:title>${escapeXml(img.title)}</image:title>` : "";
          const captionTag = img.caption ? `<image:caption>${escapeXml(img.caption)}</image:caption>` : "";
          return `<image:image><image:loc>${imgLoc}</image:loc>${titleTag}${captionTag}</image:image>`;
        })
        .join("");
      return `<url><loc>${escapeXml(location)}</loc>${lastmod}${changefreq}${priority}${imageTags}</url>`;
    })
    .join("");
  const imageNs = hasImages ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : "";
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${imageNs}>${body}</urlset>`;
}

export function sitemapIndex(files: { loc: string; lastmod?: Date }[]): string {
  const body = files
    .map(
      (file) =>
        `<sitemap><loc>${escapeXml(encodePath(file.loc.startsWith("http") ? file.loc : `${SITE_URL}${file.loc}`))}</loc>${
          file.lastmod ? `<lastmod>${file.lastmod.toISOString()}</lastmod>` : ""
        }</sitemap>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</sitemapindex>`;
}

export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, stale-while-revalidate=3600",
    },
  });
}
