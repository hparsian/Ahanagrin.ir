import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f4f3f0",
        navy: "#172b3a",
        gold: "#b69a70",
        ink: {
          950: "#101f2b",
          900: "#172b3a",
          800: "#20394d",
          700: "#2b4a62",
          600: "#395d78",
        },
        steel: {
          50: "#f7f6f4",
          100: "#ecebe7",
          200: "#dcdad4",
          300: "#c2c6c9",
          400: "#a9b0b5",
          500: "#7e878e",
          600: "#5f6870",
          700: "#475058",
          800: "#343c44",
          900: "#232a31",
        },
        ember: {
          50: "#faf6ef",
          100: "#f3eadb",
          200: "#e6d5b8",
          300: "#d6bd93",
          400: "#c6a87b",
          500: "#b69a70",
          600: "#9a7d53",
          700: "#7b6240",
          800: "#604d32",
          900: "#493b27",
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
