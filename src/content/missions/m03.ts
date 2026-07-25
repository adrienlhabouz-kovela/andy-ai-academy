import type { Mission } from "@/domain/types";

/** Mission 3 — Une réponse convaincante peut être fausse */
export const m03: Mission = {
  id: "m03-confident-but-wrong",
  version: "1.0.0",
  order: 3,
  chapter: 1,
  title: "Une réponse convaincante peut être fausse",
  intro:
    "Une IA peut répondre avec assurance… et se tromper complètement. On appelle ça une hallucination. Apprends à ne pas te faire avoir.",
  targetMinutes: 20,
  objectives: [
    "Découvrir les hallucinations.",
    "Distinguer confiance apparente et exactitude.",
    "Apprendre une première méthode de vérification.",
  ],
  skills: ["understand_ai", "verify_sources"],
  prerequisites: ["m02-how-ai-learns"],
  successCriteria: [
    "Andy repère qu'une réponse assurée peut être fausse.",
    "Andy propose au moins une façon de vérifier.",
  ],
  reward: { badgeId: "badge-verifier", label: "Vérificateur" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Une IA t'affirme : « La tour Eiffel mesure 512 mètres et a été construite en 1756. » C'est dit avec assurance. Mais est-ce vrai ?",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Une hallucination, c'est une réponse inventée présentée comme vraie.",
          bullets: [
            "L'IA prédit des mots plausibles, pas forcément des faits exacts.",
            "Le ton assuré n'est PAS une preuve d'exactitude.",
            "Vérifier, c'est ton super-pouvoir.",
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
            "Avant l'exercice : comment pourrais-tu vérifier si « la tour Eiffel mesure 512 m » est vrai ? Écris ta méthode.",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "verify_sources",
          multiple: true,
          prompt:
            "Quels signes doivent te rendre prudent face à une réponse d'IA ? (Plusieurs réponses.)",
          options: [
            { id: "o1", label: "Un chiffre très précis mais sans source." },
            { id: "o2", label: "Une affirmation sur un fait que tu pourrais vérifier ailleurs." },
            { id: "o3", label: "Le fait que la réponse soit écrite avec assurance." },
            { id: "o4", label: "Une réponse qui contredit ce que tu sais déjà." },
          ],
          correct: ["o1", "o2", "o4"],
          explain:
            "L'assurance seule ne prouve rien. Un chiffre sans source, un fait vérifiable, ou une contradiction avec ce que tu sais : tous méritent une vérification.",
        },
        {
          id: "b5",
          type: "ordering",
          skill: "verify_sources",
          prompt: "Mets en ordre une méthode simple de vérification.",
          items: [
            { id: "i1", label: "Repérer l'affirmation exacte à vérifier" },
            { id: "i2", label: "Chercher une deuxième source fiable" },
            { id: "i3", label: "Comparer les deux" },
            { id: "i4", label: "Décider : confirmé, douteux, ou faux" },
          ],
          correctOrder: ["i1", "i2", "i3", "i4"],
          explain:
            "Isoler l'affirmation, croiser avec une autre source, comparer, puis conclure. Simple et solide.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "verify_sources",
          objective:
            "Aider Andy à construire sa propre check-list de vérification.",
          prompt:
            "Propose au tuteur ta check-list « comment je vérifie une info ». Il t'aidera à la renforcer.",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "verify_sources",
          minChars: 60,
          rubricKeywords: ["source", "vérifi", "compar", "croise", "prudent"],
          prompt:
            "Une IA t'affirme un fait surprenant pour un exposé. Que fais-tu, étape par étape, avant de l'écrire dans ton exposé ?",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En une phrase : pourquoi une réponse convaincante n'est pas toujours vraie, et que fais-tu pour t'en protéger ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu ne te fais plus avoir par le ton assuré. Badge « Vérificateur » débloqué.",
        },
      ],
    },
  ],
};
