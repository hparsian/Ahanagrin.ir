import { ProfileVisual } from "./ProfileVisual";

/**
 * پلاک مهندسی CAD برای محصولات، مقالات و صفحات فرود بدون تصویر عکاسی انحصاری.
 * هر کارت مشخصات ابعادی یا خوشهٔ تخصصی اختصاصی خودش را روی نقشهٔ مقطع نمایش می‌دهد تا
 * هیچ تصویری در کل وب‌سایت تکرار نشود.
 */
export function TechnicalVisualCard({
  kind = "profile",
  badge,
  title,
  subtitle,
  code,
  tone = "dark",
  className = "",
}: {
  kind?: string | null;
  badge?: string | null;
  title?: string | null;
  subtitle?: string | null;
  code?: string | null;
  tone?: "dark" | "light";
  className?: string;
}) {
  const isDark = tone === "dark";

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
        isDark ? "bg-[#1A1D22] text-[#F4F4F2]" : "bg-[#F4F4F2] text-[#15181C]"
      } ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-95">
        <ProfileVisual kind={kind} tone={tone} className="h-full w-full" />
      </div>

      {/* هدر پلاک مهندسی */}
      {(badge || code) && (
        <div className="relative z-10 flex items-center justify-between gap-2 px-3 pt-2.5">
          {badge ? (
            <span
              className={`inline-block max-w-[70%] truncate rounded px-2 py-0.5 text-[11px] font-semibold ${
                isDark
                  ? "border border-[#353B43] bg-[#15181C]/90 text-[#F26B1D]"
                  : "border border-[#CDD1D6] bg-[#FFFFFF]/95 text-[#C2410C]"
              }`}
            >
              {badge}
            </span>
          ) : (
            <span />
          )}
          {code ? (
            <span
              dir="ltr"
              className={`inline-block shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                isDark ? "bg-[#1E2228]/90 text-[#CDD1D6]" : "bg-[#FFFFFF]/95 text-[#474E58]"
              }`}
            >
              {code}
            </span>
          ) : null}
        </div>
      )}

      {/* پاورقی نقشه فنی با برچسب یکتای همان آیتم */}
      {(title || subtitle) && (
        <div
          className={`relative z-10 mt-auto border-t px-3 py-2 ${
            isDark
              ? "border-[#353B43]/90 bg-[#15181C]/88 text-[#F4F4F2]"
              : "border-[#CDD1D6]/90 bg-[#FFFFFF]/92 text-[#15181C]"
          }`}
        >
          {title ? <p className="truncate text-xs font-bold leading-5">{title}</p> : null}
          {subtitle ? (
            <p className={`truncate text-[11px] leading-4 ${isDark ? "text-[#CDD1D6]" : "text-[#474E58]"}`}>
              {subtitle}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

/**
 * شماتیک شبکهٔ لجستیک و ارسال سراسری برای کارت پوشش فروش در صفحهٔ اصلی
 */
export function CoverageNetworkVisual() {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1B1F24] p-4 text-[#F4F4F2]"
      role="img"
      aria-label="نمودار شبکهٔ بارگیری از انبارهای شادآباد و شمس‌آباد تهران و ارسال به سراسر ایران"
    >
      <svg
        viewBox="0 0 420 200"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g stroke="rgba(242, 107, 29,0.12)" strokeWidth="1">
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`cv${i}`} x1={42 * i} y1="0" x2={42 * i} y2="200" />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={`ch${i}`} x1="0" y1={40 * i} x2="420" y2={40 * i} />
          ))}
        </g>

        {/* خطوط انتقال از دو هاب تهران به مسیرهای کشور */}
        <path d="M126 88 L236 52" stroke="#F26B1D" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M126 124 L236 52" stroke="#F26B1D" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M236 52 L348 36" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />
        <path d="M236 52 L362 96" stroke="#F26B1D" strokeWidth="2" />
        <path d="M236 52 L340 154" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />

        {/* باکس دفتر و دو انبار */}
        <rect x="18" y="64" width="108" height="44" rx="4" fill="#1E2228" stroke="#F26B1D" strokeWidth="1.2" />
        <text x="72" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          انبار شادآباد
        </text>
        <text x="72" y="99" textAnchor="middle" fill="#CDD1D6" fontSize="9">
          اخوان یارلو
        </text>

        <rect x="18" y="118" width="108" height="44" rx="4" fill="#1E2228" stroke="#C2410C" strokeWidth="1.2" />
        <text x="72" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          انبار شمس‌آباد
        </text>
        <text x="72" y="153" textAnchor="middle" fill="#CDD1D6" fontSize="9">
          گلشید سه
        </text>

        {/* گره توزیع مرکزی */}
        <circle cx="236" cy="52" r="22" fill="#15181C" stroke="#F26B1D" strokeWidth="2" />
        <text x="236" y="49" textAnchor="middle" fill="#F26B1D" fontSize="10" fontWeight="700">
          اعزام بار
        </text>
        <text x="236" y="62" textAnchor="middle" fill="#FFFFFF" fontSize="8">
          تهران / کل کشور
        </text>

        {/* مقاصد استانی */}
        <rect x="296" y="20" width="104" height="32" rx="4" fill="#1E2228" stroke="#353B43" />
        <text x="348" y="40" textAnchor="middle" fill="#CDD1D6" fontSize="10">
          شمال و غرب کشور
        </text>

        <rect x="296" y="80" width="104" height="32" rx="4" fill="#1E2228" stroke="#F26B1D" />
        <text x="348" y="100" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
          تهران و کرج (فوری)
        </text>

        <rect x="296" y="138" width="104" height="32" rx="4" fill="#1E2228" stroke="#353B43" />
        <text x="348" y="158" textAnchor="middle" fill="#CDD1D6" fontSize="10">
          اصفهان، جنوب و شرق
        </text>
      </svg>
    </div>
  );
}

/**
 * شماتیک مهندسی فرآیند تأمین و کنترل کیفیت در صفحهٔ «دربارهٔ ما»
 */
export function AboutSupplyVisual() {
  return (
    <div
      className="relative w-full overflow-hidden bg-[#1A1D22] p-5 sm:p-6"
      role="img"
      aria-label="شماتیک فرآیند تأمین، کنترل کیفی و ارسال مستقیم مقاطع فولادی آهن آگرین"
    >
      <svg viewBox="0 0 640 280" className="h-full w-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g stroke="rgba(242, 107, 29,0.12)" strokeWidth="1">
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`av${i}`} x1={48 * i} y1="0" x2={48 * i} y2="280" />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`ah${i}`} x1="0" y1={48 * i} x2="640" y2={48 * i} />
          ))}
        </g>

        {/* خط اتصال فرآیند */}
        <line x1="90" y1="138" x2="550" y2="138" stroke="#F26B1D" strokeWidth="2" strokeDasharray="6 4" />

        {[
          { x: 24, n: "۰۱", title: "استعلام فنی", sub: "ابعاد، ضخامت، گرید" },
          { x: 178, n: "۰۲", title: "استعلام نرخ روز", sub: "انبار و کارخانه" },
          { x: 332, n: "۰۳", title: "کنترل و باسکول", sub: "شادآباد / شمس‌آباد" },
          { x: 486, n: "۰۴", title: "بارنامه و ارسال", sub: "تهران و سراسر ایران" },
        ].map((step) => (
          <g key={step.n}>
            <rect x={step.x} y="78" width="130" height="120" rx="6" fill="#1E2228" stroke="#353B43" strokeWidth="1.5" />
            <rect x={step.x + 12} y="92" width="32" height="22" rx="4" fill="#1E2228" stroke="#F26B1D" />
            <text x={step.x + 28} y="107" textAnchor="middle" fill="#F26B1D" fontSize="11" fontWeight="700">
              {step.n}
            </text>
            <text x={step.x + 65} y="142" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
              {step.title}
            </text>
            <text x={step.x + 65} y="166" textAnchor="middle" fill="#CDD1D6" fontSize="10">
              {step.sub}
            </text>
          </g>
        ))}

        <text x="320" y="38" textAnchor="middle" fill="#F26B1D" fontSize="12" fontWeight="700">
          استاندارد عملیات تأمین آهن آگرین — دفتر صادقیه · انبار شادآباد و شمس‌آباد
        </text>
      </svg>
    </div>
  );
}

/**
 * شماتیک جرثقیل سقفی و هاب بارگیری دو انبار در صفحهٔ «انبار و حمل‌ونقل»
 */
export function WarehouseDispatchVisual() {
  return (
    <div
      className="relative w-full overflow-hidden bg-[#1A1D22] p-4 sm:p-5"
      role="img"
      aria-label="نمودار فنی بارگیری جرثقیل سقفی، توزین باسکولی و ارسال از انبارهای شادآباد و شمس‌آباد"
    >
      <svg viewBox="0 0 440 240" className="h-full w-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g stroke="rgba(242, 107, 29,0.12)" strokeWidth="1">
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`wv${i}`} x1={44 * i} y1="0" x2={44 * i} y2="240" />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`wh${i}`} x1="0" y1={40 * i} x2="440" y2={40 * i} />
          ))}
        </g>

        {/* تیر جرثقیل سقفی */}
        <rect x="28" y="28" width="384" height="14" rx="2" fill="#1E2228" stroke="#F26B1D" strokeWidth="1.4" />
        <line x1="220" y1="42" x2="220" y2="96" stroke="#F26B1D" strokeWidth="2" />
        <path d="M196 96 H244 L264 118 H176 Z" fill="#1E2228" stroke="#F26B1D" strokeWidth="1.4" />

        {/* بندیل فولادی */}
        <rect x="136" y="122" width="168" height="34" rx="3" fill="#1E2228" stroke="#FFFFFF" strokeWidth="1.4" />
        <line x1="168" y1="122" x2="168" y2="156" stroke="#F26B1D" strokeWidth="2" />
        <line x1="272" y1="122" x2="272" y2="156" stroke="#F26B1D" strokeWidth="2" />
        <text x="220" y="143" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
          بندیل پروفیل، ورق و مقاطع سازه‌ای
        </text>

        {/* باسکول و دو انبار */}
        <rect x="28" y="176" width="184" height="44" rx="4" fill="#1E2228" stroke="#353B43" strokeWidth="1.2" />
        <text x="120" y="196" textAnchor="middle" fill="#F26B1D" fontSize="10" fontWeight="700">
          انبار ۱: بازار آهن شادآباد
        </text>
        <text x="120" y="211" textAnchor="middle" fill="#CDD1D6" fontSize="9">
          اخوان یارلو — تحویل خرد و عمده
        </text>

        <rect x="228" y="176" width="184" height="44" rx="4" fill="#1E2228" stroke="#353B43" strokeWidth="1.2" />
        <text x="320" y="196" textAnchor="middle" fill="#F26B1D" fontSize="10" fontWeight="700">
          انبار ۲: شهرک صنعتی شمس‌آباد
        </text>
        <text x="320" y="211" textAnchor="middle" fill="#CDD1D6" fontSize="9">
          بلوار نخلستان، گلشید سه — باسکول ۶۰ تنی
        </text>
      </svg>
    </div>
  );
}
