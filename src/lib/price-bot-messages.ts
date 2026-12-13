import type { publishPendingQuotes } from "@/lib/price-bot";
import { CONSENSUS_BLOCK_LABEL, type ConsensusBlock } from "@/lib/price-consensus";

export type PublishResult = Awaited<ReturnType<typeof publishPendingQuotes>>;

export function blockedParts(result: PublishResult): string[] {
  return (Object.keys(CONSENSUS_BLOCK_LABEL) as ConsensusBlock[])
    .filter((kind) => result.blocked[kind] > 0)
    .map((kind) => `${result.blocked[kind]} مورد ${CONSENSUS_BLOCK_LABEL[kind]}`);
}

export function blockedNote(result: PublishResult): string {
  const parts = blockedParts(result);
  return parts.length ? `؛ ${parts.join("، ")} منتشر نشد` : "";
}

export function noPublishReason(result: PublishResult, readTotal = 0): string {
  const parts = blockedParts(result);
  if (parts.length) {
    const hint =
      result.blocked.insufficientSources || result.blocked.noAgreement
        ? " برای انتشار خودکار حداقل ۳ مرجع مستقل هم‌خوان لازم است؛ یا در صورت نیاز مبلغ تأییدشده را همراه با دلیل ثبت کنید."
        : "";
    return `قیمتی منتشر نشد: ${parts.join("، ")}.${hint}`;
  }
  if (result.unmatched > 0) {
    return "هیچ پیشنهادی به محصول یا تنوع متصل نبود؛ «بررسی منابع الان» را اجرا کنید یا قیمت‌ها را دستی ثبت کنید.";
  }
  return readTotal
    ? `${readTotal} قیمت خوانده شد ولی هیچ‌کدام با محصولات سایت تطبیق نداشت؛ در «ربات قیمت روز» می‌توانید دستی وصل کنید.`
    : "قیمت پیشنهادی برای انتشار وجود ندارد.";
}
