import { ImageResponse } from "next/og";

export const alt = "آهن آگرین — تأمین تخصصی پروفیل، ورق و مقاطع فولادی";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#172B3A",
          color: "#F4F3F0",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "8px",
                border: "2px solid #B69A70",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(182, 154, 112, 0.14)",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 5h16M4 19h16M9 5v14M15 5v14"
                  stroke="#B69A70"
                  strokeWidth="2.2"
                  strokeLinecap="square"
                />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "0.14em", color: "#FFFFFF" }}>
                AHAN AGRIN
              </span>
              <span style={{ fontSize: "12px", letterSpacing: "0.2em", color: "#A9B0B5", marginTop: "2px" }}>
                INDUSTRIAL &amp; STRUCTURAL STEEL SUPPLY
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              border: "1px solid rgba(182, 154, 112, 0.45)",
              borderRadius: "6px",
              padding: "8px 16px",
              fontSize: "14px",
              letterSpacing: "0.08em",
              color: "#E6D5B8",
            }}
          >
            AHANAGRIN.IR
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "48px" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "700px" }}>
            <div
              style={{
                width: "64px",
                height: "3px",
                backgroundColor: "#B69A70",
                marginBottom: "24px",
              }}
            />
            <div style={{ fontSize: "52px", fontWeight: 700, lineHeight: 1.15, color: "#FFFFFF" }}>
              Precision Steel Profiles, Sheets &amp; Sections
            </div>
            <div style={{ fontSize: "22px", lineHeight: 1.5, color: "#A9B0B5", marginTop: "20px" }}>
              Hollow Sections · Steel Sheets · Rebar · I-Beam · Angle · Channel · Steel Pipe
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "260px",
              height: "240px",
              borderRadius: "16px",
              border: "1px solid rgba(255,255,255,0.16)",
              backgroundColor: "rgba(255,255,255,0.04)",
              padding: "24px",
            }}
          >
            <svg width="150" height="150" viewBox="0 0 120 120" fill="none">
              <rect x="20" y="20" width="80" height="80" rx="6" stroke="#B69A70" strokeWidth="5" />
              <rect x="34" y="34" width="52" height="52" rx="2" stroke="#A9B0B5" strokeWidth="2.5" />
              <line x1="12" y1="108" x2="108" y2="108" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
              <line x1="20" y1="12" x2="100" y2="12" stroke="rgba(182,154,112,0.7)" strokeWidth="1.5" />
            </svg>
            <span style={{ fontSize: "12px", letterSpacing: "0.14em", color: "#B69A70", marginTop: "10px" }}>
              SHS · RHS · ST37 / ST52
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "20px",
            fontSize: "15px",
            color: "#A9B0B5",
          }}
        >
          <span>SALES OFFICE: TEHRAN, SADEGHIEH</span>
          <span>WAREHOUSE: SHADABAD STEEL MARKET</span>
          <span style={{ color: "#E6D5B8" }}>VERIFIED QUOTE-BASED PRICING</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
