import type { Config } from "tailwindcss";

/**
 * Design tokens live here so the whole app reads as one system.
 * Universe accent colors are applied at runtime via CSS variables
 * (see globals.css + UniverseProvider), keeping the palette theme-able
 * without duplicating Tailwind config per universe.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0d1526",
          soft: "#1b2740",
          muted: "#5b6b8c",
        },
        surface: {
          DEFAULT: "#0b1220",
          raised: "#131c30",
          card: "#182339",
        },
        paper: "#f6f8fc",
        accent: "rgb(var(--accent) / <alpha-value>)",
        "accent-soft": "rgb(var(--accent-soft) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.4rem",
      },
      boxShadow: {
        card: "0 12px 40px -12px rgba(4, 10, 25, 0.55)",
        glow: "0 0 0 1px rgb(var(--accent) / 0.25), 0 10px 40px -8px rgb(var(--accent) / 0.35)",
      },
      keyframes: {
        "pop-in": {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        "pop-in": "pop-in 0.35s ease-out both",
        "soft-pulse": "soft-pulse 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
