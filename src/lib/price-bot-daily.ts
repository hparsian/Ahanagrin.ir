import { revalidatePath } from "next/cache";
import { errorToReport, reportError } from "@/lib/error-log";
import {
  publishReviewedMarketPrices,
  reviewedMarketPreview,
} from "@/lib/reviewed-market-publication";

/** زمان اجرای خودکار روزانه (Asia/Tehran) — هماهنگ با workflow و تایمر VPS */
export const PRICE_BOT_DAILY_SCHEDULE = "0 10 * * *";
export const PRICE_BOT_DAILY_LABEL = "هر روز ساعت ۱۰:۰۰ به وقت تهران";

/** بازیگر سیستمی برای انتشار خودکار ربات (بدون کاربر انسانی) */
export const PRICE_BOT_SYSTEM_ACTOR = {
  userId: null,
  actorEmail: "price-bot@ahanagrin.ir",
  ip: null,
} as const;

export type PriceBotPublishResult = {
  attempted: boolean;
  published: number;
  slugs: string[];
  reason: "not_eligible_run" | "no_reviewed_prices" | "preview_changed" | "publish_error" | null;
};

type BotCounts = { total: number; matched: number; datedFocus?: number };

/**
 * فقط اجرایی که ردیف قیمت و تطبیق با کاتالوگ دارد می‌تواند قیمت عمومی را به‌روز کند.
 * واجد شرایط بودن هر قیمت (سه منبع مستقل، تاریخ در بازهٔ مجاز، مالیات مشخص) در preview بررسی می‌شود.
 */
export function isAutoPublishEligible(result: BotCounts): boolean {
  return result.total > 0 && result.matched > 0;
}

function revalidatePublishedPrices(slugs: string[]): void {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/prices");
    revalidatePath("/products");
    revalidatePath("/admin/prices");
    revalidatePath("/admin/price-bot");
    for (const slug of slugs) {
      const encoded = encodeURIComponent(slug);
      revalidatePath(`/products/${encoded}`);
      revalidatePath(`/products/${encoded}/specifications`);
    }
  } catch {
    // در تست‌های واحد خارج از چرخهٔ درخواست Next نادیده گرفته می‌شود
  }
}

/**
 * انتشار خودکار قیمت‌های منطبق با محصولات سایت از آخرین اجرای ربات.
 * فقط قیمت‌های مرتبط با کاتالوگ (حداقل ۱ منبع معتبر هم‌واحد با میانگین وزندار وقتی چند منبع موجود باشد)
 * به‌روز می‌شوند و قیمت‌های دستیِ معتبر حفظ می‌شوند. تنظیم pricesEnabled هرگز خودکار تغییر نمی‌کند.
 */
export async function autoPublishReviewedMarket(options: {
  actor?: { userId: string | null; actorEmail: string; ip?: string | null };
  result?: BotCounts;
  reportPath?: string;
} = {}): Promise<PriceBotPublishResult> {
  if (options.result && !isAutoPublishEligible(options.result)) {
    return { attempted: false, published: 0, slugs: [], reason: "not_eligible_run" };
  }
  try {
    const preview = await reviewedMarketPreview();
    if (!preview) {
      return { attempted: false, published: 0, slugs: [], reason: "no_reviewed_prices" };
    }
    const published = await publishReviewedMarketPrices(
      preview.token,
      options.actor ?? PRICE_BOT_SYSTEM_ACTOR,
      { automatic: true },
    );
    if (!published) {
      return { attempted: true, published: 0, slugs: [], reason: "preview_changed" };
    }
    revalidatePublishedPrices(published.slugs);
    return { attempted: true, published: published.count, slugs: published.slugs, reason: null };
  } catch (error) {
    console.error("[price-bot] automatic publication failed:", error);
    try {
      const reported = errorToReport(error);
      await reportError({
        message: reported.message,
        stack: reported.stack,
        source: "server",
        path: options.reportPath ?? "/api/cron/price-bot",
        method: "POST",
      });
    } catch {
      // ثبت خطا بهترین‌تلاش است و انتشار ناموفق نباید اجرای جمع‌آوری را خراب کند
    }
    return { attempted: true, published: 0, slugs: [], reason: "publish_error" };
  }
}
