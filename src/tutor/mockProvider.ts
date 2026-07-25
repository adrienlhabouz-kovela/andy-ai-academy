/**
 * Mock tutor provider — deterministic, offline, no API key.
 *
 * This is not a stub: it implements the full Socratic ladder from
 * docs/ai-tutor.md, so the V1 is pedagogically complete without any model.
 * A real provider can be swapped in later behind the same interface.
 */
import type {
  PedagogicalIntent,
  RecommendedAction,
  TutorContext,
  TutorTurn,
} from "@/domain/types";
import type { TutorProvider } from "./provider";

/** Positions on the ladder (docs/ai-tutor.md). */
const LADDER: {
  intent: PedagogicalIntent;
  action: RecommendedAction;
}[] = [
  { intent: "ask_for_hypothesis", action: "await_attempt" },
  { intent: "give_hint", action: "await_attempt" },
  { intent: "give_example", action: "await_attempt" },
  { intent: "explain_directly", action: "await_reformulation" },
  { intent: "ask_reformulation", action: "await_reformulation" },
  { intent: "check_transfer", action: "continue" },
];

/** A short, simple definition question deserves a straight answer. */
function isSimpleDefinitionQuestion(message: string): boolean {
  return /^(c'est quoi|qu'est-ce que|ça veut dire quoi|définition de)\b/i.test(
    message.trim(),
  );
}

/** Did Andy actually attempt something, or is he asking to be handed the answer? */
function looksLikeAnAttempt(message: string): boolean {
  const trimmed = message.trim();
  if (trimmed.length < 25) return false;
  // "donne-moi la réponse" is a request, not an attempt.
  if (/\b(donne|dis)[- ]moi la r[ée]ponse\b/i.test(trimmed)) return false;
  return /\b(je pense|je crois|d'après moi|parce que|car|je dirais|mon idée|selon moi)\b/i.test(
    trimmed,
  );
}

function hintFor(context: TutorContext): string {
  const objective = context.objective.toLowerCase();
  if (objective.includes("pas une personne")) {
    return "Indice : demande-toi ce qu'une personne a et qu'un programme n'a pas. Pense à ce qui se passe quand tu es fatigué, ou content.";
  }
  if (objective.includes("données")) {
    return "Indice : imagine que tu apprends à reconnaître un animal en n'ayant vu qu'une seule photo. Que se passerait-il ?";
  }
  if (objective.includes("vérification") || objective.includes("vérifi")) {
    return "Indice : si un ami t'annonce une nouvelle incroyable, que fais-tu avant de la répéter ?";
  }
  if (objective.includes("objectif")) {
    return "Indice : essaie d'ajouter trois choses à ta demande — le résultat voulu, pour qui, et une contrainte.";
  }
  if (objective.includes("contexte") || objective.includes("information")) {
    return "Indice : demande-toi ce que quelqu'un qui ne te connaît pas du tout aurait besoin de savoir pour t'aider.";
  }
  if (objective.includes("amélioration") || objective.includes("cibl")) {
    return "Indice : au lieu de dire « fais mieux », nomme précisément ce qui ne va pas — trop long ? trop vague ? mauvais ton ?";
  }
  if (objective.includes("critère")) {
    return "Indice : un bon critère permet de départager. Si tes deux options ont la même note partout, le critère ne sert à rien.";
  }
  if (objective.includes("problème") || objective.includes("précis")) {
    return "Indice : remplace « les gens » par une personne réelle que tu connais. Que fait-elle exactement quand elle est bloquée ?";
  }
  if (objective.includes("testable") || objective.includes("simplifier")) {
    return "Indice : si tu ne pouvais garder qu'une seule fonction, laquelle prouverait déjà que ton idée marche ?";
  }
  if (objective.includes("difficile") || objective.includes("présentation")) {
    return "Indice : une bonne réponse commence par reconnaître ce qui est vrai dans la question, puis explique ton choix.";
  }
  return "Indice : reprends l'objectif de l'étape et dis-le avec tes propres mots. Souvent, ça débloque tout.";
}

function exampleFor(context: TutorContext): string {
  const objective = context.objective.toLowerCase();
  if (objective.includes("pas une personne")) {
    return "Un autre angle : une calculatrice donne 2+2=4 sans jamais être fière du résultat. Une IA produit du texte sans le vouloir ni le ressentir. Qu'est-ce que ça te dit ?";
  }
  if (objective.includes("données")) {
    return "Un autre angle : un cuisinier qui n'a goûté que du sucré aura du mal à réussir un plat salé. Ses « exemples » étaient trop étroits.";
  }
  if (objective.includes("vérifi")) {
    return "Un autre angle : au tribunal, une seule personne qui affirme quelque chose ne suffit pas. On cherche une deuxième preuve.";
  }
  return "Prends un exemple concret de ta vie et applique l'idée dessus. Souvent, l'exemple fait comprendre la règle.";
}

function directExplanationFor(context: TutorContext): string {
  return `Voici l'essentiel : ${context.objective} Maintenant, redis-le avec TES mots — c'est en le reformulant que ça reste.`;
}

export const mockProvider: TutorProvider = {
  name: "mock",

  async respond(context: TutorContext): Promise<TutorTurn> {
    const skill = context.skills[0];

    // A simple definition question doesn't need the ladder (docs/ai-tutor.md).
    if (isSimpleDefinitionQuestion(context.message)) {
      return {
        message: `Bonne question. ${context.objective} Dis-moi maintenant : comment tu le reformulerais, toi ?`,
        pedagogicalIntent: "explain_directly",
        helpLevel: Math.max(1, context.hintsAlreadyGiven),
        nextQuestion: "Comment le dirais-tu avec tes propres mots ?",
        observedSkill: skill,
        safetyStatus: "ok",
        recommendedAction: "await_reformulation",
      };
    }

    // Step 1 of the ladder: no attempt yet → ask for a hypothesis first.
    const attempted =
      looksLikeAnAttempt(context.message) ||
      context.previousAnswers.some(looksLikeAnAttempt);

    if (!attempted && context.hintsAlreadyGiven === 0) {
      return {
        message:
          "Avant que je t'aide : dis-moi ce que TU en penses, même si tu n'es pas sûr. Une idée fausse qu'on corrige vaut mieux qu'une réponse qu'on recopie.",
        pedagogicalIntent: "ask_for_hypothesis",
        helpLevel: 0,
        nextQuestion: "Quelle est ton hypothèse, et pourquoi ?",
        observedSkill: "reason_before_answering",
        safetyStatus: "ok",
        recommendedAction: "await_attempt",
      };
    }

    // Andy has tried enough → move up the ladder one rung per ask.
    const rung = Math.min(
      context.hintsAlreadyGiven + (attempted ? 1 : 0),
      LADDER.length - 1,
    );
    const step = LADDER[rung] ?? LADDER[LADDER.length - 1]!;

    let message: string;
    let nextQuestion: string | undefined;

    switch (step.intent) {
      case "ask_for_hypothesis":
        message =
          "Reprends ton idée et développe-la un peu : qu'est-ce qui te fait penser ça ?";
        nextQuestion = "Qu'est-ce qui te fait penser ça ?";
        break;
      case "give_hint":
        message = `Bien, tu as une piste. ${hintFor(context)}`;
        nextQuestion = "Qu'est-ce que ça change à ta réponse ?";
        break;
      case "give_example":
        message = exampleFor(context);
        nextQuestion = "Comment appliques-tu ça à ton cas ?";
        break;
      case "explain_directly":
        message = directExplanationFor(context);
        nextQuestion = "Redis-le avec tes propres mots.";
        break;
      case "ask_reformulation":
        message =
          "Tu y es presque. Reformule ta réponse en une phrase claire, comme si tu l'expliquais à quelqu'un de plus jeune.";
        nextQuestion = "Ta phrase, en une seule ligne ?";
        break;
      case "check_transfer":
      default:
        message =
          "Tu tiens l'idée. Dernière chose : donne-moi un exemple DIFFÉRENT où la même idée s'applique. C'est comme ça qu'on sait qu'on a vraiment compris.";
        nextQuestion = "Un autre exemple ?";
        break;
    }

    // A high mastery level earns a shorter, more respectful nudge.
    if (context.masteryLevel >= 0.8 && step.intent === "give_hint") {
      message = `${hintFor(context)} Tu maîtrises déjà bien ce type de raisonnement — je te laisse conclure.`;
    }

    return {
      message,
      pedagogicalIntent: step.intent,
      helpLevel: rung,
      nextQuestion,
      observedSkill: attempted ? skill : "reason_before_answering",
      safetyStatus: "ok",
      recommendedAction: step.action,
    };
  },
};
