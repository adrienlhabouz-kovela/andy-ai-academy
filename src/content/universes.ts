import type { Universe, UniverseId } from "@/domain/types";

/**
 * Five universes. The curriculum is identical across all of them — a universe
 * only changes narration flavour, illustration/emoji, reward wording and the
 * accent color. It never changes difficulty or the order of missions.
 */
export const UNIVERSES: Record<UniverseId, Universe> = {
  lab: {
    id: "lab",
    name: "Laboratoire futuriste",
    tagline: "Teste des idées comme un scientifique de l'IA.",
    emoji: "🔬",
    accent: "94 234 212", // teal
    accentSoft: "45 212 191",
  },
  expedition: {
    id: "expedition",
    name: "Expédition scientifique",
    tagline: "Explore l'inconnu et rapporte des preuves.",
    emoji: "🧭",
    accent: "129 210 255", // sky
    accentSoft: "56 189 248",
  },
  studio: {
    id: "studio",
    name: "Studio de création",
    tagline: "Imagine, crée et présente tes idées.",
    emoji: "🎨",
    accent: "244 165 214", // pink
    accentSoft: "236 112 178",
  },
  quarter: {
    id: "quarter",
    name: "Quartier des entrepreneurs",
    tagline: "Repère des problèmes et construis des solutions utiles.",
    emoji: "🚀",
    accent: "253 199 116", // amber
    accentSoft: "251 176 64",
  },
  arena: {
    id: "arena",
    name: "Arène des jeux et systèmes",
    tagline: "Comprends les règles, les systèmes et les stratégies.",
    emoji: "🎮",
    accent: "167 189 255", // indigo
    accentSoft: "129 140 248",
  },
};

export const UNIVERSE_LIST: Universe[] = Object.values(UNIVERSES);

export const DEFAULT_UNIVERSE: UniverseId = "lab";
