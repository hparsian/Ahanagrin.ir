import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * اطلاعات نسخهٔ در حال اجرا. فایل release.json را اسکریپت استقرار در کنار build می‌نویسد،
 * پس هم /api/version و هم پنل، کامیت و محیط را از همین‌جا می‌خوانند.
 */
export type ReleaseInfo = {
  commit: string;
  environment: string;
  deployedAt: string | null;
};

export async function readReleaseInfo(): Promise<ReleaseInfo> {
  const environment = (process.env.APP_ENV || process.env.NODE_ENV || "development").toLowerCase();
  try {
    const raw = await readFile(path.join(process.cwd(), "release.json"), "utf8");
    const parsed = JSON.parse(raw) as { commit?: string; deployedAt?: string; environment?: string };
    return {
      commit: parsed.commit?.slice(0, 40) || "unknown",
      environment: (parsed.environment || environment).toLowerCase(),
      deployedAt: parsed.deployedAt ?? null,
    };
  } catch {
    return {
      commit: (process.env.APP_COMMIT || "unknown").slice(0, 40),
      environment,
      deployedAt: null,
    };
  }
}
