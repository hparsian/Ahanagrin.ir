import Link from "next/link";
import { Mail, MapPin, Phone, Warehouse } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { SocialLinks } from "@/components/site/SocialLinks";
import {
  telegramLink,
  telegramLinkForNumber,
  whatsappLink,
  whatsappLinkForNumber,
  type PublicSettings,
} from "@/lib/settings";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/constants";
import { telHref } from "@/lib/format";

export function ComingSoonView({
  settings,
  isAdminLoggedIn = false,
}: {
  settings: PublicSettings;
  isAdminLoggedIn?: boolean;
}) {
  const phone = settings.phone ?? settings.landline ?? settings.mobile ?? settings.mobile2;
  const primaryWa = whatsappLink(settings);
  const primaryTg = telegramLink(settings);
  const primaryMessenger = settings.mobile ?? settings.whatsapp;

  const secondaryNumber = settings.mobile2 || settings.whatsapp2;
  const secondaryDisplay = settings.whatsapp2 || settings.mobile2;
  const secondaryWa = whatsappLinkForNumber(
    settings.whatsapp2 || settings.mobile2,
    settings.whatsappMessageTemplate,
  );
  const secondaryTg = telegramLinkForNumber(settings.whatsapp2 || settings.mobile2);

  const message =
    settings.comingSoonMessage?.trim() ||
    "وب‌سایت رسمی آهن آگرین در حال به‌روزرسانی و آماده‌سازی نسخهٔ جدید است. تا راه‌اندازی کامل، می‌توانید برای استعلام قیمت و ثبت سفارش از راه‌های زیر با واحد فروش در ارتباط باشید.";

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#111412] text-[#F0F0E9]">
      <div className="blueprint pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />

      <header className="relative z-10 border-b border-[#343B36]">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} tone="dark" />
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#343B36] bg-[#181E1B] px-3 py-1 text-2xs font-medium text-[#9BBE72]">
              <span className="h-2 w-2 rounded-full bg-[#9BBE72]" aria-hidden="true" />
              در دست راه‌اندازی
            </span>
            {isAdminLoggedIn ? (
              <Link
                href="/admin/settings"
                className="rounded-md border border-[#9BBE72]/40 bg-[#24382F] px-3 py-1.5 text-2xs font-medium text-[#F0F0E9] transition-colors hover:bg-[#2E483C]"
              >
                بازگشت به پنل مدیریت
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <main id="main" className="relative z-10 flex flex-1 items-center py-12 sm:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-12 lg:items-center">
          <section className="lg:col-span-7">
            <p className="eyebrow !text-[#9BBE72]">به‌زودی</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-[#F0F0E9] sm:text-4xl">
              {settings.brandName} — تأمین تخصصی پروفیل، ورق و مقاطع فولادی
            </h1>
            <p className="mt-5 max-w-2xl whitespace-pre-line text-sm leading-8 text-[#CFD2C8]">
              {message}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {phone ? (
                <a
                  href={telHref(phone)}
                  className="inline-flex items-center gap-2 rounded-md bg-[#9BBE72] px-5 py-2.5 text-xs font-bold text-[#111412] transition-colors hover:bg-[#8AB05F]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>تماس با واحد فروش:</span>
                  <span dir="ltr" className="tabular-nums">
                    {phone}
                  </span>
                </a>
              ) : null}
              <SocialLinks
                whatsappHref={primaryWa}
                telegramHref={primaryTg}
                balePhone={primaryMessenger}
                baleDisplay={settings.whatsapp ?? settings.mobile}
                tone="dark"
                size="md"
              />
            </div>

            {isAdminLoggedIn ? (
              <p className="mt-5 rounded-lg border border-[#343B36] bg-[#181E1B]/90 px-4 py-3 text-xs leading-6 text-[#CFD2C8]">
                حالت «به‌زودی» در تنظیمات سایت فعال است. برای انتشار عمومی صفحات، گزینهٔ مربوطه را در{" "}
                <Link href="/admin/settings" className="font-semibold text-[#9BBE72] underline">
                  تنظیمات پنل مدیریت
                </Link>{" "}
                غیرفعال کنید.
              </p>
            ) : null}
          </section>

          <aside className="lg:col-span-5">
            <div className="space-y-3 rounded-2xl border border-[#343B36] bg-[#181E1B]/95 p-6">
              <h2 className="text-sm font-semibold text-[#F0F0E9]">راه‌های ارتباط مستقیم</h2>

              {phone ? (
                <div className="rounded-lg border border-[#343B36] bg-[#111412]/70 p-3.5">
                  <p className="text-[0.7rem] text-[#858B87]">تلفن دفتر مرکزی / فروش</p>
                  <a
                    href={telHref(phone)}
                    dir="ltr"
                    className="mt-1 inline-block text-sm font-semibold text-[#F0F0E9] tabular-nums hover:text-[#9BBE72]"
                  >
                    {phone}
                  </a>
                </div>
              ) : null}

              {settings.mobile && settings.mobile !== phone ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#343B36] bg-[#111412]/70 p-3.5">
                  <div>
                    <p className="text-[0.7rem] text-[#858B87]">همراه و پیام‌رسان‌های فروش ۱</p>
                    <a
                      href={telHref(settings.mobile)}
                      dir="ltr"
                      className="mt-1 inline-block text-sm font-semibold text-[#F0F0E9] tabular-nums hover:text-[#9BBE72]"
                    >
                      {settings.whatsapp ?? settings.mobile}
                    </a>
                  </div>
                  <SocialLinks
                    whatsappHref={primaryWa}
                    telegramHref={primaryTg}
                    balePhone={settings.mobile}
                    baleDisplay={settings.whatsapp ?? settings.mobile}
                    instagramHref={null}
                    tone="dark"
                    size="sm"
                  />
                </div>
              ) : null}

              {secondaryNumber && secondaryNumber !== settings.mobile && secondaryNumber !== phone ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#343B36] bg-[#111412]/70 p-3.5">
                  <div>
                    <p className="text-[0.7rem] text-[#858B87]">همراه و پیام‌رسان‌های فروش ۲</p>
                    <a
                      href={telHref(secondaryNumber)}
                      dir="ltr"
                      className="mt-1 inline-block text-sm font-semibold text-[#F0F0E9] tabular-nums hover:text-[#9BBE72]"
                    >
                      {secondaryDisplay}
                    </a>
                  </div>
                  <SocialLinks
                    whatsappHref={secondaryWa}
                    telegramHref={secondaryTg}
                    balePhone={secondaryNumber}
                    baleDisplay={secondaryDisplay}
                    instagramHref={null}
                    tone="dark"
                    size="sm"
                  />
                </div>
              ) : null}

              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 rounded-lg border border-[#343B36] bg-[#111412]/70 p-3.5 text-xs text-[#CFD2C8] hover:border-[#9BBE72]/50 hover:text-[#F0F0E9]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#9BBE72]" aria-hidden="true" />
                  <span dir="ltr">{settings.email}</span>
                </a>
              ) : null}

              {settings.officeAddress ? (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#343B36] bg-[#111412]/70 p-3.5 text-xs leading-6 text-[#CFD2C8]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9BBE72]" aria-hidden="true" />
                  <div>
                    <p className="text-[0.68rem] text-[#858B87]">دفتر مرکزی</p>
                    <p>{settings.officeAddress}</p>
                  </div>
                </div>
              ) : null}

              {settings.warehouseAddress ? (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#343B36] bg-[#111412]/70 p-3.5 text-xs leading-6 text-[#CFD2C8]">
                  <Warehouse className="mt-0.5 h-4 w-4 shrink-0 text-[#9BBE72]" aria-hidden="true" />
                  <div>
                    <p className="text-[0.68rem] text-[#858B87]">انبار</p>
                    <p>{settings.warehouseAddress}</p>
                  </div>
                </div>
              ) : null}

              <div className="pt-1 text-xs text-[#858B87]">
                اینستاگرام رسمی:{" "}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="text-[#9BBE72] hover:underline"
                >
                  {INSTAGRAM_HANDLE}
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#343B36] py-4">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 text-[0.7rem] text-[#858B87]">
          <p>
            © {new Date().getFullYear()} {settings.brandName} — تمامی حقوق محفوظ است.
          </p>
          <p>{settings.salesCoverage ?? "تهران و سراسر ایران"}</p>
        </div>
      </footer>
    </div>
  );
}
