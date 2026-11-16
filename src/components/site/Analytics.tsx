import Script from "next/script";
import type { PublicSettings } from "@/lib/settings";

/** آنالیتیکس فقط زمانی بارگذاری می‌شود که شناسه در پنل تنظیم و فعال شده باشد. */
export function Analytics({ settings }: { settings: PublicSettings }) {
  if (!settings.analyticsEnabled) return null;
  return (
    <>
      {settings.gtmContainerId ? (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${settings.gtmContainerId.replace(/[^A-Za-z0-9-]/g, "")}');`}
        </Script>
      ) : null}
      {settings.gaMeasurementId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${settings.gaMeasurementId.replace(/[^A-Za-z0-9-]/g, "")}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${settings.gaMeasurementId.replace(/[^A-Za-z0-9-]/g, "")}');`}
          </Script>
        </>
      ) : null}
    </>
  );
}
