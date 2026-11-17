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
          backgroundColor: "#041B3E",
          color: "#F4F7FB",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                border: "1px solid #D6E0EC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#F4F7FB",
              }}
            >
              <svg width="40" height="40" viewBox="0 0 64 64" fill="none">
                <path
                  d="M11 48 C6 33 13 15 31 11 C46 8 56 17 58 29 C53 19 42 15 31 18 C18 21 12 34 15 47 Z"
                  fill="#033C98"
                />
                <path d="M16 50 L32 20 L48 50 H41 L32 31 L23 50 Z" fill="#F26305" />
                <rect x="27" y="37" width="4" height="4" fill="#F26305" />
                <rect x="33" y="37" width="4" height="4" fill="#F26305" />
                <rect x="27" y="43" width="4" height="4" fill="#F26305" />
                <rect x="33" y="43" width="4" height="4" fill="#F26305" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "0.14em", color: "#FFFFFF" }}>
                AHAN AGRIN
              </span>
              <span style={{ fontSize: "12px", letterSpacing: "0.2em", color: "#8FA3BC", marginTop: "3px" }}>
                STEEL PROFILES, SHEETS &amp; STRUCTURAL SECTIONS
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              border: "1px solid rgba(242, 99, 5, 0.55)",
              backgroundColor: "rgba(242, 99, 5, 0.14)",
              borderRadius: "8px",
              padding: "8px 18px",
              fontSize: "14px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#FFA366",
            }}
          >
            AHANAGRIN.IR
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "48px" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "700px" }}>
            <div
              style={{
                width: "68px",
                height: "4px",
                backgroundColor: "#F26305",
                marginBottom: "24px",
              }}
            />
            <div style={{ fontSize: "52px", fontWeight: 700, lineHeight: 1.15, color: "#FFFFFF" }}>
              Precision Steel Profiles, Sheets &amp; Sections
            </div>
            <div style={{ fontSize: "22px", lineHeight: 1.5, color: "#B8C7D9", marginTop: "20px" }}>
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
              border: "1px solid rgba(255,255,255,0.18)",
              backgroundColor: "rgba(3, 60, 152, 0.35)",
              padding: "24px",
            }}
          >
            <svg width="150" height="150" viewBox="0 0 120 120" fill="none">
              <rect x="20" y="20" width="80" height="80" rx="6" stroke="#F26305" strokeWidth="5" />
              <rect x="34" y="34" width="52" height="52" rx="2" stroke="#B8C7D9" strokeWidth="2.5" />
              <line x1="12" y1="108" x2="108" y2="108" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
              <line x1="20" y1="12" x2="100" y2="12" stroke="rgba(242,99,5,0.8)" strokeWidth="1.5" />
            </svg>
            <span style={{ fontSize: "12px", letterSpacing: "0.14em", color: "#FFA366", marginTop: "10px" }}>
              SHS · RHS · ST37 / ST52
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "20px",
            fontSize: "15px",
            color: "#B8C7D9",
          }}
        >
          <span>SALES OFFICE: TEHRAN, SADEGHIEH</span>
          <span>WAREHOUSE: SHADABAD STEEL MARKET</span>
          <span style={{ color: "#FFA366" }}>VERIFIED QUOTE-BASED PRICING</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
