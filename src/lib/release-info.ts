import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * اطلاعات نسخهٔ در حال اجرا. فایل release.json را اسکریپت استقرار در کنار build می‌نویسد،
 * پس هم /api/version و هم پنل، کامیت و محیط را از همین‌جا می‌خوانند.
 *
 * `sourceTree` درخت گیت همان کامیتی است که این بسته از آن ساخته شده. کامیت پس از merge
 * (merge commit، squash یا rebase) عوض می‌شود ولی درخت محتوا یکی می‌ماند؛ گیت staging
 * در production با همین مقدار مقایسه می‌شود تا «همان چیزی که آزموده شد» منتشر شود.
 */
export type ReleaseInfo = {
  commit: string;
  sourceTree: string;
  environment: string;
  deployedAt: string | null;
};

export async function readReleaseInfo(): Promise<ReleaseInfo> {
  const environment = (process.env.APP_ENV || process.env.NODE_ENV || "development").toLowerCase();
  try {
    const raw = await readFile(path.join(process.cwd(), "release.json"), "utf8");
    const parsed = JSON.parse(raw) as { commit?: string; sourceTree?: string; deployedAt?: string; environment?: string };
    return {
      commit: parsed.commit?.slice(0, 40) || "unknown",
      sourceTree: parsed.sourceTree?.slice(0, 40) || "",
      environment: (parsed.environment || environment).toLowerCase(),
      deployedAt: parsed.deployedAt ?? null,
    };
  } catch {
    return {
      commit: (process.env.APP_COMMIT || "unknown").slice(0, 40),
      sourceTree: (process.env.APP_SOURCE_TREE || "").slice(0, 40),
      environment,
      deployedAt: null,
    };
  }
}
