import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // «فولاد و آتش» — Steel & Fire
        canvas: "#F4F4F2",
        obsidian: "#15181C",
        graphite: "#15181C",
        pine: "#1E2228",
        alloy: "#F26B1D",
        fire: {
          DEFAULT: "#F26B1D",
          hot: "#FF8A3D",
          text: "#C2410C",
        },
        warm: "#FFFFFF",
        chalk: "#F4F4F2",
        oxide: "#353B43",
        navy: "#15181C",
        cobalt: "#1E2228",
        orange: "#F26B1D",
        ink: {
          950: "#15181C",
          900: "#1E2228",
          800: "#2A2F36",
          700: "#353B43",
          600: "#474E58",
        },
        steel: {
          50: "#F4F4F2",
          100: "#E6E7E8",
          200: "#CDD1D6",
          300: "#B3B9C0",
          400: "#858D97",
          500: "#5B6470",
          600: "#474E58",
          700: "#353B43",
          800: "#23282E",
          900: "#171A1E",
        },
        ember: {
          50: "#FFF4EC",
          100: "#FFE4CF",
          200: "#FFC59E",
          300: "#FF9F66",
          400: "#FF8A3D",
          500: "#F26B1D",
          600: "#C2410C",
          700: "#9A3412",
          800: "#7C2D12",
          900: "#431407",
        },
      },
      fontFamily: {
        sans: ["var(--font-vazirmatn)", "Vazirmatn", "Tahoma", "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1.1rem" }],
      },
      maxWidth: {
        content: "78rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(21, 24, 28, 0.04), 0 8px 20px -14px rgba(21, 24, 28, 0.14)",
        lift: "0 2px 4px rgba(21, 24, 28, 0.06), 0 18px 36px -20px rgba(21, 24, 28, 0.24)",
      },
      borderRadius: {
        // گوشه‌های تیز صنعتی (~۴px)
        md: "0.25rem",
        lg: "0.25rem",
        xl: "0.3125rem",
        "2xl": "0.375rem",
        "3xl": "0.5rem",
        xl2: "0.3125rem",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "none" },
        },
        shimmer: {
          "100%": { transform: "translateX(-100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up .4s cubic-bezier(.16,1,.3,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
