import { readReleaseInfo } from "@/lib/release-info";

export const dynamic = "force-dynamic";

/**
 * نسخهٔ در حال اجرا — برای بررسی تطابق انتشار پس از استقرار روی سرور زنده.
 */
export async function GET() {
  const info = await readReleaseInfo();
  return Response.json(
    { ok: true, ...info },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
