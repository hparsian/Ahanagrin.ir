import { SITE_URL } from "@/lib/constants";
import { encodePath } from "@/lib/slug";

export type SitemapEntry = {
  loc: string;
  lastmod?: Date | null;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
};

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function urlset(entries: SitemapEntry[]): string {
  const body = entries
    .map((entry) => {
      const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod.toISOString()}</lastmod>` : "";
      const changefreq = entry.changefreq ? `<changefreq>${entry.changefreq}</changefreq>` : "";
      const priority = entry.priority !== undefined ? `<priority>${entry.priority.toFixed(1)}</priority>` : "";
      const location = encodePath(entry.loc.startsWith("http") ? entry.loc : `${SITE_URL}${entry.loc}`);
      return `<url><loc>${escapeXml(location)}</loc>${lastmod}${changefreq}${priority}</url>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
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
