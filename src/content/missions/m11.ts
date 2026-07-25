import type { Mission } from "@/domain/types";

/** Mission 11 — Construire un prototype */
export const m11: Mission = {
  id: "m11-build-prototype",
  version: "1.0.0",
  order: 11,
  chapter: 4,
  title: "Construire un prototype",
  intro:
    "Un prototype n'est pas un produit fini. C'est la version la plus simple qui permet déjà de tester ton idée. Construis-la.",
  targetMinutes: 22,
  objectives: [
    "Réduire l'idée à sa version la plus simple qui marche.",
    "Construire un prototype concret.",
    "Distinguer ce qui vient de toi et ce que l'IA a aidé à produire.",
  ],
  skills: ["build_project", "iterate"],
  prerequisites: ["m10-find-a-problem"],
  successCriteria: [
    "Andy produit un prototype décrit concrètement.",
    "Andy sépare explicitement sa part et celle de l'IA.",
  ],
  reward: { badgeId: "badge-builder", label: "Constructeur" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Tentation classique : vouloir tout faire d'un coup. Les meilleurs constructeurs font l'inverse — ils sortent la plus petite version qui prouve que l'idée tient.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Ton prototype peut être :",
          bullets: [
            "un concept de jeu (règles + but) ;",
            "un assistant d'entraînement (une routine simple) ;",
            "un quiz scientifique (5 questions) ;",
            "un outil d'organisation (une check-list intelligente) ;",
            "un mini-service, un tableau d'aide à la décision, une histoire interactive, ou un petit projet entrepreneurial.",
          ],
        },
        {
          id: "b3",
          type: "explanation",
          text: "La règle du prototype : SIMPLE, mais RÉEL.",
          bullets: [
            "Quelqu'un doit pouvoir l'essayer aujourd'hui.",
            "Une seule fonction principale, bien faite.",
            "Ce qui manque, tu le notes — tu ne le construis pas maintenant.",
          ],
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
            "Sans IA : si tu ne pouvais garder QU'UNE SEULE fonction de ton projet, laquelle serait-elle ? Pourquoi celle-là et pas une autre ?",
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
          prompt: "Quel prototype est le mieux calibré pour une première version ?",
          options: [
            {
              id: "o1",
              label:
                "Une appli complète avec comptes, classement mondial et boutique.",
            },
            {
              id: "o2",
              label: "Une carte papier avec 3 exercices du jour, testable ce soir.",
            },
            { id: "o3", label: "Une idée notée dans un coin, sans détails." },
          ],
          correct: ["o2"],
          explain:
            "Testable aujourd'hui, une fonction claire, assez réel pour apprendre quelque chose. C'est ça, un prototype.",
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
            "Aider Andy à réduire son projet à une version testable, sans construire à sa place.",
          prompt:
            "Dis au tuteur ce que tu veux construire. Il t'aidera à le simplifier jusqu'à une version que tu peux vraiment tester.",
        },
      ],
    },
    {
      id: "s5",
      title: "Construis ton prototype",
      blocks: [
        {
          id: "b7",
          type: "creation",
          skill: "build_project",
          projectSection: "prototype",
          prompt:
            "Décris ton prototype. Sois précis : quelqu'un doit pouvoir l'essayer en te lisant.",
          fields: [
            {
              id: "prototypeDescription",
              label: "Ton prototype, décrit concrètement",
              placeholder:
                "Ex. : une carte avec 3 exercices (jonglage 2 min, passes 5 min, tirs 5 min) et une case à cocher",
              minChars: 60,
              contribution: "human",
            },
            {
              id: "mainFunction",
              label: "La fonction principale (une seule)",
              placeholder: "Ex. : donner 3 exercices clairs à faire aujourd'hui",
              minChars: 20,
              contribution: "human",
            },
            {
              id: "howToTest",
              label: "Comment tu vas le tester",
              placeholder: "Ex. : je le donne à mon frère ce soir et je regarde s'il va au bout",
              minChars: 25,
              contribution: "human",
            },
            {
              id: "aiHelp",
              label: "Ce que l'IA t'a aidé à produire (sois honnête)",
              placeholder:
                "Ex. : elle m'a proposé 10 exercices, j'en ai choisi 3 et j'ai changé les durées",
              minChars: 25,
              contribution: "ai",
            },
            {
              id: "myPart",
              label: "Ce qui vient VRAIMENT de toi",
              placeholder:
                "Ex. : l'idée, le choix des exercices, les durées, le format carte",
              minChars: 25,
              contribution: "human",
            },
          ],
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : qu'as-tu construit, et quelle est la part la plus importante qui vient de toi ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu as construit quelque chose de réel. Badge « Constructeur » débloqué.",
        },
      ],
    },
  ],
};
