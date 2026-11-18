import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#E7E8E1",
        obsidian: "#111412",
        pine: "#24382F",
        alloy: "#9BBE72",
        warm: "#F0F0E9",
        chalk: "#E7E8E1",
        oxide: "#343B36",
        navy: "#111412",
        cobalt: "#24382F",
        orange: "#9BBE72",
        ink: {
          950: "#111412",
          900: "#181E1B",
          800: "#24382F",
          700: "#2D4831",
          600: "#3A5A3E",
        },
        steel: {
          50: "#F0F0E9",
          100: "#E7E8E1",
          200: "#CFD2C8",
          300: "#B8BDB3",
          400: "#858B87",
          500: "#545A56",
          600: "#424744",
          700: "#343B36",
          800: "#232825",
          900: "#171B18",
        },
        ember: {
          50: "#F3F7EC",
          100: "#E4EED7",
          200: "#C9DEB0",
          300: "#B4CF90",
          400: "#9BBE72",
          500: "#7DA354",
          600: "#3A5A3E",
          700: "#2D4831",
          800: "#24382F",
          900: "#192821",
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
        card: "0 1px 2px rgba(17, 20, 18, 0.04), 0 8px 20px -14px rgba(17, 20, 18, 0.14)",
        lift: "0 2px 4px rgba(17, 20, 18, 0.06), 0 18px 36px -20px rgba(17, 20, 18, 0.24)",
      },
      borderRadius: {
        xl2: "0.75rem",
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
