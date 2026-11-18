import { INSTAGRAM_URL } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { BaleIcon, InstagramIcon, TelegramIcon, WhatsAppIcon } from "@/components/ui/SocialIcons";

export function SocialLinks({
  whatsappHref,
  telegramHref,
  balePhone,
  baleDisplay,
  instagramHref = INSTAGRAM_URL,
  tone = "light",
  size = "md",
  className = "",
}: {
  whatsappHref?: string | null;
  telegramHref?: string | null;
  balePhone?: string | null;
  baleDisplay?: string | null;
  instagramHref?: string | null;
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const baleHref = balePhone ? telHref(balePhone) : null;
  if (!whatsappHref && !telegramHref && !baleHref && !instagramHref) return null;

  const boxClass =
    size === "sm"
      ? "h-8 w-8 rounded-md"
      : size === "lg"
        ? "h-10 w-10 rounded-md"
        : "h-9 w-9 rounded-md";

  const iconClass = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-[1.125rem] w-[1.125rem]";

  const baseTone =
    tone === "dark"
      ? "border border-[#343B36] bg-white/[0.06] text-white"
      : "border border-[#CFD2C8] bg-white text-[#111412] shadow-xs";

  const baleLabel = baleDisplay ? `پیام‌رسان بله: ${baleDisplay}` : "پیام‌رسان بله";

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="گفت‌وگو در واتس‌اپ"
          title="واتس‌اپ"
          className={`inline-flex shrink-0 items-center justify-center transition-all hover:scale-105 hover:border-[#25D366]/70 hover:bg-[#25D366]/15 hover:text-[#25D366] ${boxClass} ${baseTone}`}
        >
          <WhatsAppIcon className={`${iconClass} text-[#25D366]`} />
          <span className="sr-only">واتس‌اپ</span>
        </a>
      ) : null}

      {telegramHref ? (
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="ارتباط در تلگرام"
          title="تلگرام"
          className={`inline-flex shrink-0 items-center justify-center transition-all hover:scale-105 hover:border-[#229ED9]/70 hover:bg-[#229ED9]/15 hover:text-[#229ED9] ${boxClass} ${baseTone}`}
        >
          <TelegramIcon className={`${iconClass} text-[#229ED9]`} />
          <span className="sr-only">تلگرام</span>
        </a>
      ) : null}

      {baleHref ? (
        <a
          href={baleHref}
          aria-label={baleLabel}
          title={baleLabel}
          className={`inline-flex shrink-0 items-center justify-center transition-all hover:scale-105 hover:border-[#00BFA5]/70 hover:bg-[#00BFA5]/15 hover:text-[#00BFA5] ${boxClass} ${baseTone}`}
        >
          <BaleIcon className={`${iconClass} text-[#00BFA5]`} />
          <span className="sr-only">بله</span>
        </a>
      ) : null}

      {instagramHref ? (
        <a
          href={instagramHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="اینستاگرام رسمی آهن آگرین"
          title="اینستاگرام @agrin.sazan"
          className={`inline-flex shrink-0 items-center justify-center transition-all hover:scale-105 hover:border-[#E4405F]/70 hover:bg-[#E4405F]/15 hover:text-[#E4405F] ${boxClass} ${baseTone}`}
        >
          <InstagramIcon className={`${iconClass} text-[#E4405F]`} />
          <span className="sr-only">اینستاگرام</span>
        </a>
      ) : null}
    </div>
  );
}
