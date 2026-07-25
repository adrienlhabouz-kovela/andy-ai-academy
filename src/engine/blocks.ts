/**
 * Block evaluation — decides whether an answer satisfies a block, and what
 * skill signal (if any) it produces. Pure functions so the UI stays dumb and
 * the pedagogy stays testable.
 */
import type {
  Block,
  ObservationSignal,
  SkillId,
} from "@/domain/types";

/** Answer shapes per block type (the UI produces these). */
export type BlockAnswer =
  | { kind: "text"; value: string }
  | { kind: "choice"; value: string[] }
  | { kind: "ordering"; value: string[] }
  | { kind: "comparison"; value: { choice: string; justification: string } }
  | { kind: "fields"; value: Record<string, string> }
  | { kind: "acknowledged" };

export interface BlockEvaluation {
  /** may the step advance past this block? */
  satisfied: boolean;
  /** correctness where the notion applies (choice/ordering); undefined otherwise */
  correct?: boolean;
  /** short, specific, forward-looking feedback */
  feedback?: string;
  skill?: SkillId;
  signal?: ObservationSignal;
}

/** Blocks that need no input from Andy. */
export function isPassiveBlock(block: Block): boolean {
  return (
    block.type === "narration" ||
    block.type === "explanation" ||
    block.type === "reward"
  );
}

/** Blocks that gate step completion (unless explicitly optional). */
export function isGatingBlock(block: Block): boolean {
  if (block.optional) return false;
  return !isPassiveBlock(block) && block.type !== "tutor";
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sorted = [...a].sort();
  const other = [...b].sort();
  return sorted.every((v, i) => v === other[i]);
}

function countKeywords(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  return keywords.filter((k) => lower.includes(k.toLowerCase())).length;
}

export function evaluateBlock(
  block: Block,
  answer: BlockAnswer | undefined,
): BlockEvaluation {
  if (isPassiveBlock(block)) return { satisfied: true };

  switch (block.type) {
    case "reflection": {
      const text = answer?.kind === "text" ? answer.value.trim() : "";
      const satisfied = text.length >= block.minChars;
      return {
        satisfied,
        skill: block.skill,
        signal: satisfied ? "positive" : undefined,
        feedback: satisfied
          ? "Tu as posé ton idée avant de demander de l'aide. C'est exactement le bon réflexe."
          : `Écris encore un peu (au moins ${block.minChars} caractères). Ton idée compte, même si tu n'es pas sûr.`,
      };
    }

    case "choice": {
      const picked = answer?.kind === "choice" ? answer.value : [];
      if (picked.length === 0) {
        return { satisfied: false, feedback: "Choisis une réponse pour continuer." };
      }
      // Some choices are open (every option is "correct"), e.g. picking a universe.
      const openChoice = block.correct.length === block.options.length;
      const correct = openChoice
        ? true
        : block.multiple
          ? sameSet(picked, block.correct)
          : picked.length === 1 && block.correct.includes(picked[0] as string);

      return {
        satisfied: true,
        correct,
        skill: block.skill,
        signal: openChoice ? "neutral" : correct ? "positive" : "needs_support",
        feedback: block.explain,
      };
    }

    case "ordering": {
      const order = answer?.kind === "ordering" ? answer.value : [];
      if (order.length !== block.items.length) {
        return { satisfied: false, feedback: "Place tous les éléments pour continuer." };
      }
      const correct = order.every((id, i) => id === block.correctOrder[i]);
      return {
        satisfied: true,
        correct,
        skill: block.skill,
        signal: correct ? "positive" : "needs_support",
        feedback: block.explain,
      };
    }

    case "openResponse": {
      const text = answer?.kind === "text" ? answer.value.trim() : "";
      if (text.length < block.minChars) {
        return {
          satisfied: false,
          feedback: `Développe un peu plus (au moins ${block.minChars} caractères).`,
        };
      }
      // Soft rubric: keywords are a hint of direction, never a hard grade.
      const hits = block.rubricKeywords
        ? countKeywords(text, block.rubricKeywords)
        : 0;
      const onTrack = !block.rubricKeywords || hits > 0;
      return {
        satisfied: true,
        skill: block.skill,
        signal: onTrack ? "positive" : "neutral",
        feedback: onTrack
          ? "Ta réponse va dans le bon sens : tu expliques ton raisonnement."
          : "C'est un début. Essaie d'expliquer aussi le POURQUOI, pas seulement le QUOI.",
      };
    }

    case "comparison": {
      const value = answer?.kind === "comparison" ? answer.value : undefined;
      const justification = value?.justification.trim() ?? "";
      if (!value?.choice) {
        return { satisfied: false, feedback: "Choisis une option pour continuer." };
      }
      if (justification.length < block.minChars) {
        return {
          satisfied: false,
          feedback: `Justifie ton choix (au moins ${block.minChars} caractères). C'est ta décision : explique-la.`,
        };
      }
      return {
        satisfied: true,
        skill: block.skill,
        signal: "positive",
        feedback:
          "Tu as choisi ET justifié. C'est toi qui décides — l'IA ne fait que proposer.",
      };
    }

    case "creation": {
      const fields = answer?.kind === "fields" ? answer.value : {};
      const missing = block.fields.filter(
        (f) => (fields[f.id]?.trim().length ?? 0) < f.minChars,
      );
      if (missing.length > 0) {
        return {
          satisfied: false,
          feedback: `Complète encore : ${missing.map((f) => f.label).join(", ")}.`,
        };
      }
      return {
        satisfied: true,
        skill: block.skill,
        signal: "positive",
        feedback: "Ton projet avance. Tout ce que tu écris ici rejoint ton portfolio.",
      };
    }

    case "summary": {
      const text = answer?.kind === "text" ? answer.value.trim() : "";
      const satisfied = text.length >= block.minChars;
      return {
        satisfied,
        feedback: satisfied
          ? "Reformuler avec tes mots, c'est ce qui fait tenir ce que tu apprends."
          : `Encore quelques mots (au moins ${block.minChars} caractères).`,
      };
    }

    case "tutor":
      // Talking to the tutor is always allowed but never required to advance.
      return { satisfied: true };

    default:
      return { satisfied: true };
  }
}
