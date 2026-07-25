import type { Mission } from "@/domain/types";

/**
 * Mission 1 — Humain, programme ou IA ?
 * The reference mission: it exercises the full standard format so the engine and
 * UI are validated end-to-end before the other eleven are added.
 */
export const m01: Mission = {
  id: "m01-human-program-ai",
  version: "1.0.0",
  order: 1,
  chapter: 1,
  title: "Humain, programme ou IA ?",
  intro:
    "Trois écrans s'allument. Derrière chacun, quelque chose répond. Un humain, un vieux logiciel, ou une IA. À toi de faire la différence.",
  targetMinutes: 20,
  objectives: [
    "Différencier un humain, un logiciel classique et une IA.",
    "Comprendre qu'une IA n'est pas une personne.",
    "Comprendre qu'elle produit des résultats à partir de données et de modèles.",
  ],
  skills: ["understand_ai", "reason_before_answering"],
  prerequisites: [],
  successCriteria: [
    "Andy classe correctement au moins 3 exemples sur 4.",
    "Andy écrit une première hypothèse avant l'explication.",
    "Andy résume la différence avec ses propres mots.",
  ],
  reward: { badgeId: "badge-explorer", label: "Éclaireur de l'IA" },
  steps: [
    {
      id: "s1-hook",
      title: "La situation",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Tu reçois trois messages presque identiques : « Bonjour, comment puis-je t'aider ? » L'un vient d'un humain, un autre d'un programme tout simple, le dernier d'une IA. Ils se ressemblent… mais ils ne fonctionnent pas pareil.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Objectif de la mission : savoir reconnaître qui fait quoi.",
          bullets: [
            "Un humain pense, ressent, décide.",
            "Un logiciel classique suit des règles écrites à l'avance.",
            "Une IA apprend des schémas à partir de nombreux exemples, puis fait des prédictions.",
          ],
        },
      ],
    },
    {
      id: "s2-first-thought",
      title: "Ta première idée (sans IA)",
      blocks: [
        {
          id: "b3",
          type: "reflection",
          skill: "reason_before_answering",
          minChars: 40,
          prompt:
            "Avant toute explication : d'après toi, quelle est LA grande différence entre un logiciel classique (qui suit des règles) et une IA (qui apprend des exemples) ? Écris ton idée, même si tu n'es pas sûr.",
        },
      ],
    },
    {
      id: "s3-practice",
      title: "Classe les exemples",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "understand_ai",
          multiple: false,
          prompt:
            "Une calculatrice te donne 7 × 8 = 56. Elle applique toujours la même règle exacte. C'est plutôt…",
          options: [
            { id: "o1", label: "Un humain" },
            { id: "o2", label: "Un logiciel classique" },
            { id: "o3", label: "Une IA" },
          ],
          correct: ["o2"],
          explain:
            "La calculatrice suit une règle fixe écrite par des humains. Elle n'apprend rien : c'est un logiciel classique.",
        },
        {
          id: "b5",
          type: "choice",
          skill: "understand_ai",
          multiple: false,
          prompt:
            "Un outil regarde des milliers de photos de chats et de chiens, puis devine « chat » ou « chien » sur une nouvelle photo. C'est plutôt…",
          options: [
            { id: "o1", label: "Un logiciel classique" },
            { id: "o2", label: "Une IA" },
            { id: "o3", label: "Un humain déguisé" },
          ],
          correct: ["o2"],
          explain:
            "Il a appris des schémas à partir d'exemples, puis fait une prédiction sur un cas nouveau. C'est le cœur d'une IA.",
        },
        {
          id: "b6",
          type: "choice",
          skill: "understand_ai",
          multiple: false,
          prompt:
            "Quelqu'un décide de changer d'avis parce qu'il a eu une intuition. C'est plutôt…",
          options: [
            { id: "o1", label: "Une IA" },
            { id: "o2", label: "Un logiciel classique" },
            { id: "o3", label: "Un humain" },
          ],
          correct: ["o3"],
          explain:
            "Ressentir, avoir une intuition, décider pour soi : c'est humain. Une IA n'a pas de vie intérieure.",
        },
        {
          id: "b7",
          type: "choice",
          skill: "understand_ai",
          multiple: true,
          prompt:
            "Vrai à propos d'une IA ? (Tu peux choisir plusieurs réponses.)",
          options: [
            { id: "o1", label: "Elle apprend à partir de données." },
            { id: "o2", label: "Elle est une personne avec des émotions." },
            { id: "o3", label: "Elle fait des prédictions qui peuvent se tromper." },
            { id: "o4", label: "Elle comprend le monde comme toi." },
          ],
          correct: ["o1", "o3"],
          explain:
            "Une IA apprend de données et prédit — mais elle n'est pas une personne et ne « comprend » pas comme un humain.",
        },
      ],
    },
    {
      id: "s4-tutor",
      title: "Un doute ? Parle au tuteur",
      blocks: [
        {
          id: "b8",
          type: "tutor",
          skill: "understand_ai",
          objective:
            "Aider Andy à formuler, avec ses mots, pourquoi une IA n'est pas une personne.",
          prompt:
            "Demande au tuteur : « Pourquoi dit-on qu'une IA n'est pas une personne ? » Mais d'abord, propose TA réponse — le tuteur t'aidera à l'améliorer.",
        },
      ],
    },
    {
      id: "s5-transfer",
      title: "Un cas nouveau",
      blocks: [
        {
          id: "b9",
          type: "openResponse",
          skill: "understand_ai",
          minChars: 60,
          rubricKeywords: ["exemple", "donnée", "apprend", "règle", "prédi"],
          prompt:
            "Un assistant vocal te propose une chanson que tu pourrais aimer. Explique en 2-3 phrases : est-ce plutôt un logiciel classique ou une IA, et comment le sais-tu ?",
        },
      ],
    },
    {
      id: "s6-wrap",
      title: "Ce que tu retiens",
      blocks: [
        {
          id: "b10",
          type: "summary",
          minChars: 50,
          prompt:
            "Avec tes propres mots : quelle est la différence entre un humain, un logiciel classique et une IA ?",
        },
        {
          id: "b11",
          type: "reward",
          text: "Tu sais maintenant repérer une IA et rappeler qu'elle n'est pas une personne. Badge « Éclaireur de l'IA » débloqué.",
        },
      ],
    },
  ],
};
