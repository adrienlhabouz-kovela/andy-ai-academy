import type { SkillDefinition, SkillId } from "@/domain/types";

/**
 * Durable skills — chosen to survive model and interface changes (Principle 4).
 * These are the axes mastery is observed along.
 */
export const SKILLS: Record<SkillId, SkillDefinition> = {
  understand_ai: {
    id: "understand_ai",
    label: "Comprendre l'IA",
    description:
      "Savoir ce qu'est une IA, comment elle apprend, et pourquoi elle peut se tromper.",
  },
  reason_before_answering: {
    id: "reason_before_answering",
    label: "Réfléchir d'abord",
    description:
      "Poser une hypothèse et expliquer son raisonnement avant de demander de l'aide.",
  },
  define_objective: {
    id: "define_objective",
    label: "Définir l'objectif",
    description:
      "Transformer une demande vague en objectif clair, avec le résultat visé et les contraintes.",
  },
  give_context: {
    id: "give_context",
    label: "Donner le contexte",
    description:
      "Préciser le public, la situation, le format et les informations utiles.",
  },
  iterate: {
    id: "iterate",
    label: "Améliorer par itérations",
    description:
      "Évaluer une première réponse, repérer ses faiblesses et demander une amélioration ciblée.",
  },
  verify_sources: {
    id: "verify_sources",
    label: "Vérifier",
    description:
      "Distinguer fait, opinion, hypothèse et invention, et recouper une information.",
  },
  spot_bias_and_fakes: {
    id: "spot_bias_and_fakes",
    label: "Repérer biais et faux",
    description:
      "Comprendre qu'une image, une voix ou une vidéo peut être fabriquée, et ralentir avant de croire.",
  },
  decide_with_options: {
    id: "decide_with_options",
    label: "Décider avec des options",
    description:
      "Produire des options, créer des critères, comparer, choisir et expliquer sa décision.",
  },
  build_project: {
    id: "build_project",
    label: "Construire",
    description:
      "Identifier un problème utile et construire un prototype simple qui crée de la valeur.",
  },
  explain_and_defend: {
    id: "explain_and_defend",
    label: "Expliquer et défendre",
    description:
      "Présenter son projet, distinguer sa part de celle de l'IA, et l'améliorer.",
  },
};

export const SKILL_LIST: SkillDefinition[] = Object.values(SKILLS);
