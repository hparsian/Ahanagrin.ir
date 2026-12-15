import { useId } from "react";

type MotifKind =
  | "profile"
  | "hollow"
  | "stainless-profile"
  | "window-profile"
  | "sheet"
  | "sheet-oiled"
  | "galvanized"
  | "color-sheet"
  | "stainless-sheet"
  | "flashing"
  | "ibeam"
  | "rebar"
  | "angle-channel"
  | "pipe"
  | "weld-stud";

/**
 * ترسیم هندسی فنی مقاطع فولادی — منطبق با هویت بصری آهن آگرین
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
  const stroke = tone === "dark" ? "#F0F0E9" : "#24382F";
  const accent = tone === "dark" ? "#9BBE72" : "#3A5A3E";
  const faint = tone === "dark" ? "rgba(155, 190, 114, 0.14)" : "rgba(36, 56, 47, 0.12)";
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
          <stop offset="0%" stopColor={tone === "dark" ? "#24382F" : "#F0F0E9"} />
          <stop offset="100%" stopColor={tone === "dark" ? "#111412" : "#CFD2C8"} />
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
          <rect x="0" y="0" width="120" height="120" rx="4" fill={`url(#${gradId})`} />
          <rect x="24" y="24" width="72" height="72" rx="2" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M0 60 H120" stroke={accent} strokeWidth="1.5" strokeDasharray="6 6" opacity=".9" />
          <path d="M60 0 V120" stroke={accent} strokeWidth="1.5" strokeDasharray="6 6" opacity=".9" />
        </g>
      )}

      {k === "sheet" && (
        <g transform="translate(96 52)">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 10} ${-i * 9})`}>
              <rect width="190" height="112" rx="2" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
              <path d={`M0 ${20 + i * 4} H190`} stroke={faint} strokeWidth="1" />
            </g>
          ))}
          <path d="M200 100 L262 100 L262 124 L200 124 Z" fill="none" stroke={accent} strokeWidth="2" />
          <path d="M200 112 H262" stroke={accent} strokeWidth="1" strokeDasharray="4 4" />
        </g>
      )}

      {k === "sheet-oiled" && (
        <g transform="translate(96 52)">
          <rect width="190" height="112" rx="2" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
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
          <rect width="190" height="112" rx="2" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />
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
          {["#9BBE72", "#24382F", "#3A5A3E"].map((color, i) => (
            <rect
              key={color}
              x={i * 26}
              y={i * 10}
              width="150"
              height="92"
              rx="2"
              fill={color}
              opacity={0.18 + i * 0.06}
              stroke={stroke}
              strokeWidth="1"
            />
          ))}
          <rect x="70" y="0" width="150" height="92" rx="2" fill="none" stroke={accent} strokeWidth="2" />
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

      {k === "stainless-sheet" && (
        <g transform="translate(96 52)">
          <rect width="190" height="112" rx="2" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M16 ${18 + i * 19} H174`} stroke={accent} strokeWidth="1.2" opacity={0.35 + i * 0.1} />
          ))}
          <path d="M136 22 L166 22 M136 90 L166 90" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="48" cy="56" r="18" stroke={accent} strokeWidth="2" opacity=".75" />
        </g>
      )}

      {k === "flashing" && (
        <g transform="translate(88 46)">
          <path
            d="M20 120 L20 140 L52 140 L52 44 L196 44 L232 96 L232 128"
            stroke={stroke}
            strokeWidth="3"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M52 24 H196" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" />
          <path d="M24 44 V140" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" />
        </g>
      )}

      {k === "weld-stud" && (
        <g transform="translate(52 34)" stroke={stroke} strokeWidth="2" fill={`url(#${gradId})`}>
          <path d="M12 150 H296" stroke={accent} strokeWidth="3" />
          <path d="M28 150 L48 118 H270 L290 150" stroke={stroke} strokeWidth="2" fill="none" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${48 + i * 92} 0)`}>
              <path d="M0 150 V54" stroke={stroke} strokeWidth="9" />
              <path d="M-17 54 H17 V40 H-17 Z" fill={`url(#${gradId})`} />
              <path d="M-11 38 H11" stroke={accent} strokeWidth="2" />
              <path d="M-22 150 H22" stroke={accent} strokeWidth="1.5" strokeDasharray="4 4" />
            </g>
          ))}
          <path d="M28 174 H290" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" />
        </g>
      )}

      {k === "stainless-profile" && (
        <g transform="translate(88 42)">
          <rect x="0" y="0" width="118" height="118" rx="4" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2" />
          <rect x="18" y="18" width="82" height="82" rx="2" fill="none" stroke={stroke} strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${154 + i * 24} 10 V142`} stroke={accent} strokeWidth="2" opacity={0.35 + i * 0.15} />
          ))}
          <rect x="148" y="8" width="94" height="140" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
        </g>
      )}

      {k === "window-profile" && (
        <g transform="translate(92 38)" stroke={stroke} strokeWidth="2" fill={`url(#${gradId})`}>
          <path d="M0 0 H116 V44 H84 V146 H0 Z" />
          <path d="M20 20 H94 V30 H64 V126 H20 Z" fill="none" strokeWidth="1.5" />
          <path d="M152 24 H238 V152 H152 V120 H188 V56 H152 Z" />
          <path d="M132 0 V152" stroke={accent} strokeWidth="1.4" strokeDasharray="5 5" />
        </g>
      )}

      {(k === "profile" ||
        !["hollow", "stainless-profile", "window-profile", "sheet", "sheet-oiled", "galvanized", "color-sheet", "stainless-sheet", "flashing", "ibeam", "rebar", "angle-channel", "pipe", "weld-stud"].includes(k)) && (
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
