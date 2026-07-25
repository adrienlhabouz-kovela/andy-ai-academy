import type { Config } from "tailwindcss";

/**
 * Flat design tokens. Deliberate constraints, derived from docs/design-benchmark.md:
 *  - No gradients, no blur, no glow. Solid fills only.
 *  - Depth comes from a solid offset edge ("sticker" look), never a soft shadow.
 *  - Light, warm background — the dominant pattern in successful kids' apps.
 *  - Universe accent is injected at runtime as CSS variables.
 */
const config: Config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warm off-white page, plain white cards — not clinical, not grey.
        snow: "#FFFCF7",
        card: "#FFFFFF",
        // Warm near-black. 13.85:1 on snow, 14.17:1 on white.
        ink: "#2B2A33",
        // 5.91:1 on snow — passes AA for body text, not just large text.
        "ink-muted": "#63616F",
        // Flat structural lines. Borders are visible and solid, never hairlines.
        line: "#E7E1D8",
        "line-strong": "#D6CEC1",
        accent: "var(--accent)",
        "accent-deep": "var(--accent-deep)",
        "accent-wash": "var(--accent-wash)",
        // Semantic, flat, AA on white.
        correct: "#15803D",
        "correct-wash": "#E3F5E9",
        warn: "#B45309",
        "warn-wash": "#FDF0DC",
        wrong: "#BE123C",
        "wrong-wash": "#FCE7EC",
      },
      fontFamily: {
        // Fredoka for display: rounded and confident without being babyish.
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        // Nunito for reading: rounded terminals, tall x-height.
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
      boxShadow: {
        // Flat offset edges — solid color, zero blur. This is the whole
        // depth system: it reads as tactile on a touch screen.
        flat: "0 4px 0 0 var(--shadow-color, #D6CEC1)",
        "flat-lg": "0 6px 0 0 var(--shadow-color, #D6CEC1)",
        "flat-pressed": "0 2px 0 0 var(--shadow-color, #D6CEC1)",
      },
      keyframes: {
        "pop-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "pop-in": "pop-in 0.25s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
