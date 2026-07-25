import type { Mission } from "@/domain/types";

/** Mission 5 — Donner le bon contexte */
export const m05: Mission = {
  id: "m05-give-context",
  version: "1.0.0",
  order: 5,
  chapter: 2,
  title: "Donner le bon contexte",
  intro:
    "Une IA ne te connaît pas. Elle ne sait que ce que tu lui dis. Le contexte, c'est ce qui change une réponse générique en réponse utile.",
  targetMinutes: 20,
  objectives: [
    "Préciser le public.",
    "Préciser la situation.",
    "Préciser le format.",
    "Donner les informations nécessaires.",
  ],
  skills: ["give_context", "reason_before_answering"],
  prerequisites: ["m04-define-objective"],
  successCriteria: [
    "Andy ajoute public, situation et format à une demande.",
    "Andy repère l'information manquante dans un exemple.",
  ],
  reward: { badgeId: "badge-context", label: "Maître du contexte" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Tu demandes « des idées de cadeau ». L'IA propose des cravates et du parfum. Le problème : elle ne sait pas que c'est pour ton ami de 10 ans qui adore le skate. Le contexte manquait.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Un bon contexte répond à :",
          bullets: [
            "POUR QUI ? (le public)",
            "DANS QUELLE SITUATION ? (l'occasion, le lieu)",
            "SOUS QUEL FORMAT ? (liste, court, tableau…)",
            "QUELLES INFOS UTILES ? (goûts, budget, contraintes)",
          ],
        },
      ],
    },
    {
      id: "s2",
      blocks: [
        {
          id: "b3",
          type: "reflection",
          skill: "reason_before_answering",
          minChars: 40,
          prompt:
            "Sans aide : reprends « des idées de cadeau » et ajoute 3 éléments de contexte qui changeraient tout. Lesquels choisis-tu et pourquoi ?",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "give_context",
          multiple: true,
          prompt:
            "Pour « idées de cadeau », quelles infos de contexte sont vraiment utiles ? (Plusieurs.)",
          options: [
            { id: "o1", label: "L'âge et les goûts de la personne." },
            { id: "o2", label: "L'occasion (anniversaire, fête…)." },
            { id: "o3", label: "Ton budget." },
            { id: "o4", label: "La météo de demain." },
          ],
          correct: ["o1", "o2", "o3"],
          explain:
            "Âge, goûts, occasion, budget orientent la réponse. La météo n'a aucun rapport ici.",
        },
        {
          id: "b5",
          type: "openResponse",
          skill: "give_context",
          minChars: 60,
          rubricKeywords: ["public", "situation", "format", "pour", "budget", "âge"],
          prompt:
            "Réécris la demande « idées de cadeau » en une phrase riche en contexte : pour qui, l'occasion, le format de réponse voulu.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "give_context",
          objective:
            "Aider Andy à repérer quelle information manque dans une demande.",
          prompt:
            "Montre au tuteur une demande à toi. Devine ensemble : quelle info manque pour une réponse vraiment utile ?",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "give_context",
          minChars: 70,
          rubricKeywords: ["public", "format", "situation", "info"],
          prompt:
            "Tu veux de l'aide pour organiser un goûter d'anniversaire. Écris une demande complète avec public, situation, format de réponse et deux infos utiles.",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : pourquoi le contexte change-t-il autant la qualité d'une réponse ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu donnes à l'IA ce qu'il faut pour être utile. Badge « Maître du contexte » débloqué.",
        },
      ],
    },
  ],
};
