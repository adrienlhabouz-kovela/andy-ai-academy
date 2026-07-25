import type { Mission } from "@/domain/types";

/** Mission 10 — Identifier un problème utile (début du projet réel) */
export const m10: Mission = {
  id: "m10-find-a-problem",
  version: "1.0.0",
  order: 10,
  chapter: 4,
  title: "Identifier un problème utile",
  intro:
    "Ici commence ton vrai projet. Les meilleures idées ne viennent pas de « j'ai eu une idée » — elles viennent de « j'ai vu un problème ».",
  targetMinutes: 22,
  objectives: [
    "Choisir un univers de projet.",
    "Définir un utilisateur précis.",
    "Décrire un problème réel.",
    "Proposer une solution possible et la valeur créée.",
  ],
  skills: ["build_project", "define_objective"],
  prerequisites: ["m09-decide-with-ai"],
  successCriteria: [
    "Andy nomme un utilisateur précis (pas « tout le monde »).",
    "Andy décrit un problème concret.",
    "Andy explique la valeur créée.",
  ],
  reward: { badgeId: "badge-problem", label: "Chasseur de problèmes" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Tous les projets qui marchent commencent pareil : quelqu'un, quelque part, est bloqué par quelque chose. Ton travail : trouver ce quelqu'un et ce quelque chose.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Un bon problème de départ :",
          bullets: [
            "Il concerne un UTILISATEUR précis (pas « tout le monde »).",
            "Il est CONCRET (tu peux le décrire en une phrase).",
            "Il est GÊNANT (sinon personne ne veut de solution).",
            "Tu peux imaginer une VALEUR : ce que ça change pour lui.",
          ],
        },
        {
          id: "b3",
          type: "choice",
          skill: "build_project",
          multiple: false,
          prompt: "Choisis ton univers de projet. (Tu pourras l'affiner ensuite.)",
          options: [
            { id: "u1", label: "Jeux" },
            { id: "u2", label: "Sport" },
            { id: "u3", label: "Sciences" },
            { id: "u4", label: "Business" },
            { id: "u5", label: "Vie quotidienne" },
          ],
          correct: ["u1", "u2", "u3", "u4", "u5"],
          explain:
            "Aucun mauvais choix ici : c'est ton terrain de jeu. Ce qui compte, c'est le problème que tu vas y trouver.",
        },
      ],
    },
    {
      id: "s2",
      blocks: [
        {
          id: "b4",
          type: "reflection",
          skill: "reason_before_answering",
          minChars: 50,
          prompt:
            "Sans IA : pense à quelqu'un que tu connais (toi, un ami, ton frère, ton coach…). Qu'est-ce qui l'embête vraiment, dans ton univers choisi ? Décris la scène.",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b5",
          type: "choice",
          skill: "build_project",
          multiple: false,
          prompt: "Quel énoncé de problème est le meilleur ?",
          options: [
            { id: "o1", label: "« Les gens veulent des trucs sympas. »" },
            {
              id: "o2",
              label:
                "« Mon petit frère de 7 ans oublie toujours quel exercice de foot faire, alors il abandonne après 5 minutes. »",
            },
            { id: "o3", label: "« Le sport, c'est compliqué. »" },
          ],
          correct: ["o2"],
          explain:
            "Le 2e nomme un utilisateur précis, une situation concrète et une conséquence réelle. On peut construire pour lui.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "build_project",
          objective:
            "Aider Andy à rendre son problème plus précis, sans le choisir à sa place.",
          prompt:
            "Présente ton problème au tuteur. Il te posera des questions pour le rendre plus net — l'idée reste la tienne.",
        },
      ],
    },
    {
      id: "s5",
      title: "Ta fiche projet",
      blocks: [
        {
          id: "b7",
          type: "creation",
          skill: "build_project",
          projectSection: "problem",
          prompt:
            "Écris la fiche de départ de ton projet. C'est le socle de tout ce que tu construiras ensuite.",
          fields: [
            {
              id: "projectTitle",
              label: "Nom de ton projet",
              placeholder: "Ex. : Coach Foot de Poche",
              minChars: 3,
              contribution: "human",
            },
            {
              id: "user",
              label: "Pour qui ? (utilisateur précis)",
              placeholder: "Ex. : mon frère de 7 ans qui débute le foot",
              minChars: 15,
              contribution: "human",
            },
            {
              id: "problem",
              label: "Quel problème ?",
              placeholder: "Ex. : il ne sait pas quoi faire à l'entraînement et abandonne",
              minChars: 25,
              contribution: "human",
            },
            {
              id: "solution",
              label: "Solution possible",
              placeholder: "Ex. : une carte simple avec 3 exercices du jour",
              minChars: 25,
              contribution: "human",
            },
            {
              id: "value",
              label: "Valeur créée (ce que ça change pour lui)",
              placeholder: "Ex. : il s'entraîne 15 min sans se décourager",
              minChars: 20,
              contribution: "human",
            },
          ],
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En une phrase : quel problème résous-tu, pour qui, et pourquoi ça compte ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Ton projet a un vrai point de départ. Badge « Chasseur de problèmes » débloqué.",
        },
      ],
    },
  ],
};
