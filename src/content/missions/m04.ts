import type { Mission } from "@/domain/types";

/** Mission 4 — Définir le véritable objectif */
export const m04: Mission = {
  id: "m04-define-objective",
  version: "1.0.0",
  order: 4,
  chapter: 2,
  title: "Définir le véritable objectif",
  intro:
    "« Aide-moi » ne suffit pas. Les meilleurs résultats viennent quand TU sais ce que tu veux vraiment. Apprends à viser juste.",
  targetMinutes: 20,
  objectives: [
    "Distinguer une demande vague d'un objectif clair.",
    "Exprimer le résultat recherché.",
    "Identifier les contraintes importantes.",
  ],
  skills: ["define_objective", "reason_before_answering"],
  prerequisites: ["m03-confident-but-wrong"],
  successCriteria: [
    "Andy transforme une demande vague en objectif clair.",
    "Andy nomme au moins une contrainte utile.",
  ],
  reward: { badgeId: "badge-aim", label: "Viseur d'objectif" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Deux personnes demandent de l'aide. L'une dit : « Fais-moi un truc sur les dinosaures. » L'autre dit : « Aide-moi à écrire un quiz de 5 questions faciles sur les dinosaures pour mon petit frère de 6 ans. » Devine qui aura un meilleur résultat.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Un objectif clair contient :",
          bullets: [
            "Le RÉSULTAT visé (un quiz, une liste, un plan…).",
            "Pour QUI (le public).",
            "Les CONTRAINTES (longueur, niveau, ton, temps).",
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
            "Prends la demande vague « Fais-moi un truc sur l'espace. » Sans aide : réécris-la pour qu'elle soit claire. Qu'est-ce qui te manque pour bien viser ?",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "define_objective",
          multiple: false,
          prompt: "Laquelle de ces demandes est la plus claire ?",
          options: [
            { id: "o1", label: "« Parle-moi de foot. »" },
            { id: "o2", label: "« Fais un résumé. »" },
            {
              id: "o3",
              label:
                "« Explique la règle du hors-jeu en 3 phrases simples pour quelqu'un qui débute. »",
            },
          ],
          correct: ["o3"],
          explain:
            "La 3e dit le résultat (expliquer le hors-jeu), le format (3 phrases), et le public (un débutant).",
        },
        {
          id: "b5",
          type: "choice",
          skill: "define_objective",
          multiple: true,
          prompt:
            "Quelles infos rendent un objectif plus clair ? (Plusieurs réponses.)",
          options: [
            { id: "o1", label: "Le résultat que tu veux obtenir." },
            { id: "o2", label: "Pour qui c'est." },
            { id: "o3", label: "La couleur préférée de l'IA." },
            { id: "o4", label: "Les contraintes (longueur, niveau, ton)." },
          ],
          correct: ["o1", "o2", "o4"],
          explain:
            "Résultat + public + contraintes. La couleur préférée de l'IA n'existe pas et ne sert à rien.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "define_objective",
          objective:
            "Aider Andy à transformer une de SES vraies demandes en objectif clair.",
          prompt:
            "Pense à quelque chose que tu voudrais vraiment faire avec une IA. Propose ton objectif au tuteur — il t'aidera à le préciser sans le faire à ta place.",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "define_objective",
          minChars: 70,
          rubricKeywords: ["résultat", "public", "pour", "contrainte", "format"],
          prompt:
            "Écris un objectif clair pour créer une affiche qui invite ta classe à un tournoi. Précise le résultat, pour qui, et au moins une contrainte.",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : qu'est-ce qui transforme une demande vague en objectif clair ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu sais viser juste. Badge « Viseur d'objectif » débloqué.",
        },
      ],
    },
  ],
};
