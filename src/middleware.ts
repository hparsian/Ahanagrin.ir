import { NextResponse, type NextRequest } from "next/server";
import { isSafeRedirectTarget } from "@/lib/redirect-safety";

function goneHtml(): string {
  return `<!doctype html><html lang="fa-IR" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>۴۱۰ — این صفحه حذف شده است</title><style>body{font-family:Tahoma,system-ui,sans-serif;background:#f6f7f8;color:#14171a;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0}main{max-width:32rem;padding:2rem;text-align:center}h1{font-size:1.5rem}a{color:#d34814}</style></head><body><main><h1>این صفحه برای همیشه حذف شده است</h1><p>نشانی درخواستی دیگر در سایت موجود نیست. می‌توانید از صفحهٔ اصلی یا فهرست محصولات ادامه دهید.</p><p><a href="/">صفحهٔ اصلی</a> · <a href="/products">محصولات</a> · <a href="/contact">تماس با ما</a></p></main></body></html>`;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  if (pathname.startsWith("/admin") || pathname.startsWith("/api")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "private, no-store");
  }

  const isAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/fonts") ||
    pathname.startsWith("/media") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/sitemaps") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png" ||
    pathname === "/brand-icon.png" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/opengraph-image" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/9244377.txt" ||
    pathname === "/35373015.txt" ||
    /\.(?:ico|png|jpg|jpeg|webp|avif|svg|woff2)$/i.test(pathname);

  // ریدایرکت‌های مدیریت‌شده فقط در محیط اجرا، از طریق loopback داخلی و با مهلت زمانی کوتاه بررسی می‌شوند
  if (process.env.NODE_ENV === "production" && request.method === "GET" && !isAsset) {
    try {
      const internalOrigin = `http://127.0.0.1:${process.env.PORT || "3000"}`;
      const mapResponse = await fetch(`${internalOrigin}/api/redirects-map`, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(800),
      });
      if (mapResponse.ok) {
        const map = (await mapResponse.json()) as Record<string, { to: string; status: number }>;
        let decoded = pathname;
        try {
          decoded = decodeURIComponent(pathname);
        } catch {
          decoded = pathname;
        }
        const hit = map[pathname] ?? map[decoded];
        if (hit) {
          if (hit.status === 410) {
            return new NextResponse(goneHtml(), {
              status: 410,
              headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
            });
          }
          if (isSafeRedirectTarget(hit.to, { allowHttpUrls: true })) {
            const targetUrl = hit.to.startsWith("/") ? new URL(hit.to, request.nextUrl.origin) : new URL(hit.to);
            return NextResponse.redirect(targetUrl, hit.status);
          }
        }
      }
    } catch {
      // خرابی این بررسی هرگز نباید مانع نمایش صفحه شود
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
