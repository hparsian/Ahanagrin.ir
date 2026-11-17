import { useId } from "react";

type MotifKind =
  | "profile"
  | "hollow"
  | "sheet"
  | "sheet-oiled"
  | "galvanized"
  | "color-sheet"
  | "ibeam"
  | "rebar"
  | "angle-channel"
  | "pipe";

/**
 * تصویرسازی هندسی از مقاطع فولادی — دارایی برند، نه عکس جعلی محصول.
 * تا زمانی که عکس واقعی محصول بارگذاری نشده، از این نقشه‌های فنی استفاده می‌شود.
 */
export function ProfileVisual({
  kind = "profile",
  className = "",
  tone = "light",
}: {
  kind?: string | null;
  className?: string;
  tone?: "light" | "dark";
}) {
  const uid = useId().replace(/:/g, "");
  const stroke = tone === "dark" ? "#93b4e5" : "#033c98";
  const accent = "#f26305";
  const faint = tone === "dark" ? "rgba(244,247,251,.12)" : "rgba(3,60,152,.10)";
  const k = (kind ?? "profile") as MotifKind;
  const gradId = `steel-${k}-${uid}`;

  return (
    <svg
      viewBox="0 0 400 240"
      role="img"
      aria-hidden="true"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tone === "dark" ? "#0b3578" : "#f5f8fc"} />
          <stop offset="100%" stopColor={tone === "dark" ? "#041b3e" : "#dce6f3"} />
        </linearGradient>
      </defs>
      <g stroke={faint} strokeWidth="1">
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={44 * i} y1="0" x2={44 * i} y2="240" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={44 * i} x2="400" y2={44 * i} />
        ))}
      </g>

      {k === "hollow" && (
        <g transform="translate(140 40)">
          <rect x="0" y="0" width="120" height="120" rx="6" fill={`url(#${gradId})`} />
          <rect x="24" y="24" width="72" height="72" rx="3" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M0 60 H120" stroke={accent} strokeWidth="1.5" strokeDasharray="6 6" opacity=".9" />
          <path d="M60 0 V120" stroke={accent} strokeWidth="1.5" strokeDasharray="6 6" opacity=".9" />
        </g>
      )}

      {k === "sheet" && (
        <g transform="translate(96 52)">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 10} ${-i * 9})`}>
              <rect width="190" height="112" rx="3" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
              <path d={`M0 ${20 + i * 4} H190`} stroke={faint} strokeWidth="1" />
            </g>
          ))}
          <path d="M200 100 L262 100 L262 124 L200 124 Z" fill="none" stroke={accent} strokeWidth="2" />
          <path d="M200 112 H262" stroke={accent} strokeWidth="1" strokeDasharray="4 4" />
        </g>
      )}

      {k === "sheet-oiled" && (
        <g transform="translate(96 52)">
          <rect width="190" height="112" rx="3" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${10 + i * 44} 0 V112`}
              stroke={accent}
              strokeWidth="2"
              opacity={0.25 + i * 0.12}
            />
          ))}
          <circle cx="170" cy="30" r="14" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {k === "galvanized" && (
        <g transform="translate(96 52)">
          <rect width="190" height="112" rx="3" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
          <g stroke={stroke} strokeWidth="1" opacity=".5">
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d={`M${i * 17} 0 L${i * 17 - 14} 112`} />
            ))}
          </g>
          <path d="M20 92 L70 62 L120 80 L170 44" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {k === "color-sheet" && (
        <g transform="translate(96 52)">
          {["#f26305", "#033c98", "#1450b0"].map((color, i) => (
            <rect
              key={color}
              x={i * 26}
              y={i * 10}
              width="150"
              height="92"
              rx="3"
              fill={color}
              opacity={0.18 + i * 0.06}
              stroke={stroke}
              strokeWidth="1"
            />
          ))}
          <rect x="70" y="0" width="150" height="92" rx="3" fill="none" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {k === "ibeam" && (
        <g transform="translate(64 40)" stroke={stroke} strokeWidth="2" fill={`url(#${gradId})`}>
          <path d="M60 0 H190 V18 H138 V142 H190 V160 H60 V142 H112 V18 H60 Z" />
          <path d="M60 80 H190" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" opacity=".8" />
          <path d="M20 0 V160" stroke={accent} strokeWidth="1.5" />
          <path d="M14 8 L20 0 L26 8" stroke={accent} strokeWidth="1.5" />
          <path d="M14 152 L20 160 L26 152" stroke={accent} strokeWidth="1.5" />
        </g>
      )}

      {k === "rebar" && (
        <g transform="translate(40 40)">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(0 ${i * 38})`}>
              <rect x="0" y="0" width="320" height="18" rx="9" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
              {Array.from({ length: 9 }).map((_, j) => (
                <path
                  key={j}
                  d={`M${18 + j * 34} 0 L${30 + j * 34} 18`}
                  stroke={stroke}
                  strokeWidth="2"
                  opacity=".7"
                />
              ))}
            </g>
          ))}
          <path d="M320 70 H340" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {k === "angle-channel" && (
        <g transform="translate(84 40)" stroke={stroke} strokeWidth="2" fill={`url(#${gradId})`}>
          <path d="M0 0 V150 H40 V40 H150 V0 Z" />
          <path d="M200 0 H300 V150 H260 V40 H200 Z" />
          <path d="M150 200 H260" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" />
        </g>
      )}

      {k === "pipe" && (
        <g transform="translate(70 44)">
          <circle cx="70" cy="76" r="64" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2" />
          <circle cx="70" cy="76" r="48" fill="none" stroke={stroke} strokeWidth="2" />
          <circle cx="70" cy="76" r="28" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" />
          <path d="M186 30 L280 30 M186 122 L280 122" stroke={accent} strokeWidth="2" />
          <path d="M186 22 V38 M280 22 V38 M186 114 V130 M280 114 V130" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {(k === "profile" || !["hollow", "sheet", "sheet-oiled", "galvanized", "color-sheet", "ibeam", "rebar", "angle-channel", "pipe"].includes(k)) && (
        <g transform="translate(72 46)" stroke={stroke} strokeWidth="2" fill={`url(#${gradId})`}>
          <path d="M0 0 H108 V148 H0 Z" />
          <path d="M22 22 H86 V126 H22 Z" fill="none" />
          <path d="M140 0 H248 V148 H140 Z" />
          <path d="M162 22 H226 V126 H162 Z" fill="none" />
          <path d="M140 74 H248" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" />
          <path d="M282 0 H350 V148 H282 Z" opacity=".55" />
        </g>
      )}
    </svg>
  );
}
