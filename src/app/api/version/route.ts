import { readReleaseInfo } from "@/lib/release-info";

export const dynamic = "force-dynamic";

/**
 * نسخهٔ در حال اجرا — برای گیت استقرار: production فقط وقتی منتشر می‌شود که
 * همین کامیت روی staging سبز شده باشد.
 */
export async function GET() {
  const info = await readReleaseInfo();
  return Response.json(
    { ok: true, ...info },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
