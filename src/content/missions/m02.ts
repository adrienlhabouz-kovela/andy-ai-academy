import type { Mission } from "@/domain/types";

/** Mission 2 — Comment une IA apprend */
export const m02: Mission = {
  id: "m02-how-ai-learns",
  version: "1.0.0",
  order: 2,
  chapter: 1,
  title: "Comment une IA apprend",
  intro:
    "Une IA ne naît pas savante. Elle apprend à partir d'exemples — et si les exemples sont mauvais, elle apprend mal. Découvre le moteur.",
  targetMinutes: 20,
  objectives: [
    "Comprendre exemples, données, entraînement et prédiction.",
    "Observer l'effet de données insuffisantes ou incorrectes.",
  ],
  skills: ["understand_ai", "reason_before_answering"],
  prerequisites: ["m01-human-program-ai"],
  successCriteria: [
    "Andy remet les étapes de l'apprentissage dans le bon ordre.",
    "Andy explique pourquoi de mauvaises données donnent de mauvaises prédictions.",
  ],
  reward: { badgeId: "badge-trainer", label: "Entraîneur de modèles" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Imagine que tu veux apprendre à une IA à reconnaître des pommes. Tu ne lui écris pas de règles : tu lui montres des exemples, encore et encore.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Le cycle d'apprentissage :",
          bullets: [
            "Données : beaucoup d'exemples (des photos de pommes et de non-pommes).",
            "Entraînement : l'IA ajuste son modèle pour repérer des schémas.",
            "Prédiction : sur une nouvelle image, elle devine « pomme » ou « pas pomme ».",
            "Erreur : si elle se trompe, on peut lui donner de meilleurs exemples.",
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
            "Sans regarder l'explication : d'après toi, que se passe-t-il si on ne montre à l'IA QUE des pommes rouges, puis qu'on lui présente une pomme verte ?",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "ordering",
          skill: "understand_ai",
          prompt: "Remets les étapes de l'apprentissage dans l'ordre.",
          items: [
            { id: "i1", label: "Rassembler beaucoup d'exemples (données)" },
            { id: "i2", label: "Entraîner le modèle sur ces exemples" },
            { id: "i3", label: "Faire une prédiction sur un cas nouveau" },
            { id: "i4", label: "Corriger avec de meilleurs exemples si erreur" },
          ],
          correctOrder: ["i1", "i2", "i3", "i4"],
          explain:
            "Données → entraînement → prédiction → correction. C'est une boucle : on améliore avec de meilleures données.",
        },
        {
          id: "b5",
          type: "choice",
          skill: "understand_ai",
          multiple: false,
          prompt:
            "On entraîne une IA à reconnaître des chiens, mais on ne lui montre que des chihuahuas. Que va-t-il probablement se passer avec un labrador ?",
          options: [
            { id: "o1", label: "Elle le reconnaîtra parfaitement." },
            { id: "o2", label: "Elle risque de ne pas le reconnaître comme un chien." },
            { id: "o3", label: "Elle inventera une nouvelle règle toute seule sans données." },
          ],
          correct: ["o2"],
          explain:
            "Des données trop étroites donnent une IA « myope ». Elle n'a pas vu assez de variété pour bien généraliser.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "understand_ai",
          objective:
            "Aider Andy à expliquer pourquoi la qualité des données change les résultats.",
          prompt:
            "Propose ton explication : « Pourquoi de mauvaises données donnent-elles de mauvaises réponses ? » Le tuteur t'aidera à la rendre plus claire.",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "understand_ai",
          minChars: 60,
          rubricKeywords: ["donnée", "exemple", "variété", "biais", "manque"],
          prompt:
            "Un ami dit : « L'IA sait tout, elle ne se trompe jamais. » Réponds-lui en expliquant d'où viennent ses erreurs.",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "Résume en une ou deux phrases : comment une IA apprend, et pourquoi les données comptent autant.",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu comprends le moteur : données → entraînement → prédiction. Badge « Entraîneur de modèles » débloqué.",
        },
      ],
    },
  ],
};
