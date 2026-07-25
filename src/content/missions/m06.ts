import type { Mission } from "@/domain/types";

/** Mission 6 — Améliorer par itérations */
export const m06: Mission = {
  id: "m06-iterate",
  version: "1.0.0",
  order: 6,
  chapter: 2,
  title: "Améliorer par itérations",
  intro:
    "La première réponse est rarement la meilleure. Les pros ne s'arrêtent jamais à la version 1 — ils la critiquent, puis demandent mieux.",
  targetMinutes: 21,
  objectives: [
    "Évaluer une première réponse.",
    "Détecter ses faiblesses.",
    "Demander une amélioration ciblée.",
    "Comparer plusieurs versions.",
  ],
  skills: ["iterate", "decide_with_options"],
  prerequisites: ["m05-give-context"],
  successCriteria: [
    "Andy identifie une faiblesse précise dans une réponse.",
    "Andy formule une demande d'amélioration ciblée.",
    "Andy compare deux versions et justifie son choix.",
  ],
  reward: { badgeId: "badge-iterate", label: "Itérateur" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Tu demandes un slogan pour ton club de sport. L'IA propose : « Le sport, c'est bien. » Bof. Version 1 n'est pas une fin — c'est un point de départ.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "La boucle d'itération :",
          bullets: [
            "LIRE la réponse et repérer ce qui ne va pas précisément.",
            "NOMMER la faiblesse (trop vague ? trop long ? mauvais ton ?).",
            "DEMANDER une amélioration ciblée, pas « fais mieux ».",
            "COMPARER les versions et choisir — c'est TOI qui décides.",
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
            "Le slogan « Le sport, c'est bien. » — sans aide, écris précisément ce qui cloche. Pas juste « c'est nul » : dis POURQUOI.",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "iterate",
          multiple: false,
          prompt:
            "Quelle demande d'amélioration est la plus efficace ?",
          options: [
            { id: "o1", label: "« Fais mieux. »" },
            { id: "o2", label: "« C'est nul, recommence. »" },
            {
              id: "o3",
              label:
                "« Trop vague. Propose 3 slogans de moins de 6 mots, énergiques, qui parlent d'esprit d'équipe. »",
            },
          ],
          correct: ["o3"],
          explain:
            "Une bonne demande dit CE QUI ne va pas et CE QUE tu veux à la place, avec des contraintes précises.",
        },
        {
          id: "b5",
          type: "comparison",
          skill: "decide_with_options",
          minChars: 60,
          prompt:
            "Deux nouvelles versions arrivent. Compare-les selon les critères.",
          optionLabels: [
            "A — « Ensemble, plus forts. »",
            "B — « Le club numéro un de la région depuis 1998, rejoignez-nous. »",
          ],
          criteria: ["Court et mémorable", "Parle d'esprit d'équipe", "Énergique"],
          decisionPrompt:
            "Laquelle choisis-tu, et pourquoi ? Justifie avec au moins deux critères.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "iterate",
          objective:
            "Aider Andy à formuler une demande d'amélioration ciblée plutôt que vague.",
          prompt:
            "Propose au tuteur ta demande d'amélioration. Il te poussera à être plus précis — sans écrire à ta place.",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "iterate",
          minChars: 70,
          rubricKeywords: ["précis", "améli", "court", "ton", "critère", "version"],
          prompt:
            "Une IA t'écrit un résumé de livre trop long et trop compliqué pour ton petit frère. Écris exactement ta demande d'amélioration.",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : pourquoi la version 1 n'est presque jamais la bonne, et comment tu t'y prends ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu ne te contentes plus de la première réponse. Badge « Itérateur » débloqué.",
        },
      ],
    },
  ],
};
