import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0d0f11",
          900: "#14171a",
          800: "#1c2024",
          700: "#262b30",
          600: "#343a41",
        },
        steel: {
          50: "#f6f7f8",
          100: "#eceef0",
          200: "#d9dde1",
          300: "#bcc2c8",
          400: "#9aa2aa",
          500: "#7c858e",
          600: "#5f686f",
          700: "#4a5258",
          800: "#3b4147",
          900: "#2c3136",
        },
        ember: {
          50: "#fff5ed",
          100: "#fee8d6",
          200: "#fbcdac",
          300: "#f7a878",
          400: "#f17a41",
          500: "#e85d1f",
          600: "#d34814",
          700: "#ae3512",
          800: "#8a2c15",
          900: "#702714",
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
