import type { Universe, UniverseId } from "@/domain/types";

/**
 * Five universes. The curriculum is identical across all of them — a universe
 * only changes narration flavour, illustration/emoji, reward wording and the
 * accent color. It never changes difficulty or the order of missions.
 *
 * Accent values are flat, solid colors. Every one is verified to pass WCAG AA
 * (>= 4.5:1) both as white-text-on-accent and as accent-text-on-white, so the
 * same token works for buttons and for labels. `accentDeep` is the solid bottom
 * edge that gives buttons their tactile "pressable" look — a darker flat color,
 * never a gradient or a blur.
 */
export const UNIVERSES: Record<UniverseId, Universe> = {
  lab: {
    id: "lab",
    name: "Laboratoire",
    tagline: "Teste des idées comme un scientifique de l'IA.",
    emoji: "🔬",
    accent: "#0D8079",
    accentDeep: "#0A605B",
    accentWash: "#E4F5F3",
  },
  expedition: {
    id: "expedition",
    name: "Expédition",
    tagline: "Explore l'inconnu et rapporte des preuves.",
    emoji: "🧭",
    accent: "#2563EB",
    accentDeep: "#1D4CB8",
    accentWash: "#E5EDFD",
  },
  studio: {
    id: "studio",
    name: "Studio",
    tagline: "Imagine, crée et présente tes idées.",
    emoji: "🎨",
    accent: "#C2417F",
    accentDeep: "#93305F",
    accentWash: "#FBE8F1",
  },
  quarter: {
    id: "quarter",
    name: "Quartier des entrepreneurs",
    tagline: "Repère des problèmes et construis des solutions.",
    emoji: "🚀",
    accent: "#C2410C",
    accentDeep: "#953209",
    accentWash: "#FDEAE0",
  },
  arena: {
    id: "arena",
    name: "Arène",
    tagline: "Comprends les règles, les systèmes et les stratégies.",
    emoji: "🎮",
    accent: "#6D3DE8",
    accentDeep: "#5229B5",
    accentWash: "#EDE7FD",
  },
};

export const UNIVERSE_LIST: Universe[] = Object.values(UNIVERSES);

export const DEFAULT_UNIVERSE: UniverseId = "lab";
