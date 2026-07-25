import type { Mission } from "@/domain/types";

/** Mission 12 — Présenter, défendre et améliorer */
export const m12: Mission = {
  id: "m12-present-and-defend",
  version: "1.0.0",
  order: 12,
  chapter: 4,
  title: "Présenter, défendre et améliorer",
  intro:
    "Dernière étape : savoir expliquer ce que tu as fait, reconnaître une faiblesse, et améliorer. C'est ce qui sépare une idée d'un vrai projet.",
  targetMinutes: 22,
  objectives: [
    "Expliquer le problème et présenter la solution.",
    "Montrer comment l'IA a été utilisée et ce qui vient de soi.",
    "Reconnaître une faiblesse et améliorer le prototype.",
    "Répondre à des questions et conclure sur ce qu'on a appris.",
  ],
  skills: ["explain_and_defend", "iterate", "build_project"],
  prerequisites: ["m11-build-prototype"],
  successCriteria: [
    "Andy présente son projet de façon structurée.",
    "Andy distingue sa contribution de celle de l'IA.",
    "Andy identifie une faiblesse et propose une amélioration.",
  ],
  reward: { badgeId: "badge-defender", label: "Bâtisseur accompli" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Ton projet existe. Maintenant, quelqu'un va te demander : « C'est quoi ? Pourquoi ? Et qu'est-ce que TU as fait exactement ? » Prépare-toi à répondre.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Une bonne présentation tient en 5 temps :",
          bullets: [
            "1. LE PROBLÈME : pour qui, et pourquoi ça compte.",
            "2. LA SOLUTION : ce que tu as construit.",
            "3. TON RÔLE : ce qui vient de toi, ce que l'IA a aidé à produire.",
            "4. LA FAIBLESSE : ce qui ne marche pas encore (personne n'est parfait — le reconnaître est une force).",
            "5. LA SUITE : ce que tu améliores.",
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
          minChars: 50,
          prompt:
            "Sans IA : quelle est la plus grande faiblesse de ton prototype, honnêtement ? Qu'est-ce qui pourrait ne pas marcher quand quelqu'un l'essaiera ?",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "explain_and_defend",
          multiple: false,
          prompt:
            "On te demande : « Qu'est-ce que tu as fait toi, et qu'est-ce que l'IA a fait ? » La meilleure réponse est :",
          options: [
            { id: "o1", label: "« J'ai tout fait tout seul. »" },
            { id: "o2", label: "« L'IA a tout fait, j'ai juste demandé. »" },
            {
              id: "o3",
              label:
                "« L'idée et les choix viennent de moi ; l'IA m'a proposé des options que j'ai triées et modifiées. »",
            },
          ],
          correct: ["o3"],
          explain:
            "Être précis et honnête sur les deux contributions, c'est ce qui rend ton travail crédible — et ça montre que tu es aux commandes.",
        },
        {
          id: "b5",
          type: "openResponse",
          skill: "explain_and_defend",
          minChars: 60,
          rubricKeywords: ["parce que", "utilisateur", "problème", "choisi", "critère"],
          prompt:
            "Question difficile : « Pourquoi ton projet est-il utile alors qu'il existe déjà d'autres solutions ? » Réponds sérieusement.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "explain_and_defend",
          objective:
            "Aider Andy à préparer sa réponse à une question difficile sur son projet.",
          prompt:
            "Entraîne-toi avec le tuteur : propose ta présentation, il te posera une question difficile.",
        },
      ],
    },
    {
      id: "s5",
      title: "Ta présentation finale",
      blocks: [
        {
          id: "b7",
          type: "creation",
          skill: "explain_and_defend",
          projectSection: "presentation",
          prompt:
            "Écris la version finale de ton projet. Elle rejoindra ton portfolio.",
          fields: [
            {
              id: "pitch",
              label: "Ta présentation (problème + solution)",
              placeholder:
                "Ex. : Mon frère de 7 ans abandonne l'entraînement. J'ai créé une carte de 3 exercices du jour…",
              minChars: 80,
              contribution: "human",
            },
            {
              id: "whatAndyMade",
              label: "Ce que TU as créé",
              placeholder: "L'idée, les choix, la structure, les décisions…",
              minChars: 40,
              contribution: "human",
            },
            {
              id: "whatAiHelpedWith",
              label: "Ce que l'IA a aidé à produire",
              placeholder: "Des options, des reformulations, des exemples…",
              minChars: 30,
              contribution: "ai",
            },
            {
              id: "weakness",
              label: "Une faiblesse que tu reconnais",
              placeholder: "Ex. : les durées ne conviennent peut-être pas à tous les âges",
              minChars: 30,
              contribution: "human",
            },
            {
              id: "whatToImprove",
              label: "Ce que tu améliorerais ensuite",
              placeholder: "Ex. : tester avec 3 enfants et ajuster les durées",
              minChars: 30,
              contribution: "human",
            },
            {
              id: "whatAndyLearned",
              label: "Ce que tu as appris (dans tout le parcours)",
              placeholder: "Ex. : à vérifier avant de croire, et à décider avec mes critères",
              minChars: 40,
              contribution: "human",
            },
          ],
        },
        {
          id: "b8",
          type: "summary",
          minChars: 60,
          prompt:
            "Dernière chose : si tu devais expliquer à un ami ce que tu sais maintenant sur l'IA que tu ne savais pas avant, tu dirais quoi ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu as compris l'IA, tu l'as utilisée, et tu as construit quelque chose à toi. Badge « Bâtisseur accompli » débloqué — ton projet rejoint ton portfolio.",
        },
      ],
    },
  ],
};
