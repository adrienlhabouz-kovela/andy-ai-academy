import type { Mission } from "@/domain/types";

/** Mission 9 — Décider avec l'IA */
export const m09: Mission = {
  id: "m09-decide-with-ai",
  version: "1.0.0",
  order: 9,
  chapter: 3,
  title: "Décider avec l'IA",
  intro:
    "L'IA propose. C'est TOI qui décides. Apprends la méthode des pros : options, critères, comparaison, décision assumée.",
  targetMinutes: 21,
  objectives: [
    "Produire des options.",
    "Créer des critères.",
    "Comparer.",
    "Décider.",
    "Expliquer sa décision.",
  ],
  skills: ["decide_with_options", "explain_and_defend"],
  prerequisites: ["m08-bias-and-fakes"],
  successCriteria: [
    "Andy définit au moins deux critères pertinents.",
    "Andy choisit une option et justifie avec ses critères.",
  ],
  reward: { badgeId: "badge-decider", label: "Décideur" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Tu dois choisir l'activité de l'anniversaire. Trois idées sur la table, tout le monde a un avis. Comment décider sans tirer à pile ou face ?",
        },
        {
          id: "b2",
          type: "explanation",
          text: "La méthode de décision :",
          bullets: [
            "1. OPTIONS : demande plusieurs possibilités, pas une seule.",
            "2. CRITÈRES : décide ce qui compte VRAIMENT pour toi (budget, temps, plaisir…).",
            "3. COMPARER : note chaque option sur chaque critère.",
            "4. DÉCIDER : choisis — et assume.",
            "5. EXPLIQUER : dis pourquoi. C'est ça, être aux commandes.",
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
            "Sans aide : pour choisir une activité d'anniversaire, quels sont TES 3 critères les plus importants ? Écris-les et dis pourquoi.",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "decide_with_options",
          multiple: false,
          prompt:
            "L'IA te donne une seule idée et affirme que c'est « la meilleure ». Que fais-tu ?",
          options: [
            { id: "o1", label: "Je l'accepte, elle sait mieux que moi." },
            {
              id: "o2",
              label: "Je demande plusieurs options et je définis mes propres critères.",
            },
            { id: "o3", label: "Je choisis au hasard." },
          ],
          correct: ["o2"],
          explain:
            "Une seule option n'est pas un choix. Demande des alternatives, puis juge avec TES critères.",
        },
        {
          id: "b5",
          type: "comparison",
          skill: "decide_with_options",
          minChars: 70,
          prompt: "Compare les trois options avec les critères donnés.",
          optionLabels: [
            "A — Tournoi de jeux à la maison",
            "B — Sortie accrobranche",
            "C — Après-midi cinéma",
          ],
          criteria: [
            "Tout le monde peut participer",
            "Budget raisonnable",
            "On se parle et on rigole ensemble",
          ],
          decisionPrompt:
            "Quelle option choisis-tu ? Justifie avec au moins deux critères, et dis ce que tu sacrifies en choisissant.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "decide_with_options",
          objective:
            "Aider Andy à vérifier que ses critères sont vraiment utiles pour décider.",
          prompt:
            "Montre tes critères au tuteur. Sont-ils clairs ? Permettent-ils vraiment de départager ?",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "explain_and_defend",
          minChars: 70,
          rubricKeywords: ["critère", "parce que", "choix", "option", "compar"],
          prompt:
            "Tu dois choisir un nouveau sport à essayer cette année. Applique la méthode complète : 2 options, 2 critères, ta décision, ta justification.",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : pourquoi est-ce important que ce soit toi — et pas l'IA — qui décides à la fin ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "L'IA propose, tu décides. Badge « Décideur » débloqué.",
        },
      ],
    },
  ],
};
