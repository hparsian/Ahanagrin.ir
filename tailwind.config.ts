import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f4f7fb",
        navy: "#041b3e",
        cobalt: "#033c98",
        orange: "#f26305",
        ink: {
          950: "#041b3e",
          900: "#072759",
          800: "#0b3578",
          700: "#033c98",
          600: "#1450b0",
        },
        steel: {
          50: "#f5f8fc",
          100: "#ebf0f7",
          200: "#d6e0ec",
          300: "#b8c7d9",
          400: "#8fa3bc",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
        },
        ember: {
          50: "#fff4ec",
          100: "#ffe5d1",
          200: "#ffc8a3",
          300: "#ffa366",
          400: "#ff7e26",
          500: "#f26305",
          600: "#d45200",
          700: "#ac4100",
          800: "#873300",
          900: "#632500",
        },
      },
      fontFamily: {
        sans: ["var(--font-vazirmatn)", "Vazirmatn", "Tahoma", "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1.1rem" }],
      },
      maxWidth: {
        content: "76rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(13,15,17,.04), 0 8px 24px -12px rgba(13,15,17,.16)",
        lift: "0 2px 4px rgba(13,15,17,.06), 0 20px 40px -24px rgba(13,15,17,.28)",
      },
      borderRadius: {
        xl2: "1.125rem",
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
        "fade-up": "fade-up .5s cubic-bezier(.22,1,.36,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
