/**
 * Mastery — a rolling estimate per skill, derived only from observed events.
 *
 * Deliberately simple and explainable: no ML, no psychometrics, no labels.
 * We can describe the rule in one sentence to a parent, which is exactly the
 * bar we set in pedagogy.md.
 */
import type {
  MasteryState,
  ObservationSignal,
  SkillId,
  SkillObservation,
} from "@/domain/types";

/** How much a single observation moves the estimate. */
const LEARNING_RATE = 0.28;

const TARGET: Record<ObservationSignal, number> = {
  positive: 1,
  neutral: 0.5,
  needs_support: 0,
};

export const MASTERY_THRESHOLD = 0.7;

/**
 * Exponential moving average toward the signal's target, weighted by the
 * observation's weight. Recent evidence matters more, but one bad answer never
 * wipes out a history of good ones.
 */
export function applyObservation(
  current: MasteryState | undefined,
  observation: SkillObservation,
): MasteryState {
  const level = current?.level ?? 0.5;
  const rate = Math.min(1, LEARNING_RATE * observation.weight);
  const target = TARGET[observation.signal];
  const next = level + (target - level) * rate;

  return {
    skillId: observation.skillId,
    level: Math.max(0, Math.min(1, next)),
    observationCount: (current?.observationCount ?? 0) + 1,
    updatedAt: observation.createdAt,
  };
}

export function recomputeMastery(
  observations: SkillObservation[],
): Record<string, MasteryState> {
  const result: Record<string, MasteryState> = {};
  // Chronological order matters for a moving average.
  const ordered = [...observations].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
  for (const observation of ordered) {
    result[observation.skillId] = applyObservation(
      result[observation.skillId],
      observation,
    );
  }
  return result;
}

export function masteryLevel(
  mastery: Record<string, MasteryState>,
  skillId: SkillId,
): number {
  return mastery[skillId]?.level ?? 0.5;
}

/**
 * Factual, non-diagnostic phrasing for the parent dashboard.
 * Never a label about the child — always a statement about observed behaviour.
 */
/** Below this, we report the count and say nothing about a tendency. */
export const MIN_OBSERVATIONS_FOR_TREND = 3;

export function describeMastery(state: MasteryState | undefined): string {
  if (!state || state.observationCount === 0) {
    return "Pas encore d'observation.";
  }
  const n = state.observationCount;
  const suffix = `${n} observation${n > 1 ? "s" : ""}.`;

  // One or two data points cannot support a claim about regularity. Saying
  // "variable" here would describe an inconsistency we have not observed.
  if (n < MIN_OBSERVATIONS_FOR_TREND) {
    return `Trop peu d'observations pour décrire une tendance. ${suffix}`;
  }

  if (state.level >= 0.8) return `Réussit régulièrement les activités liées. ${suffix}`;
  if (state.level >= MASTERY_THRESHOLD)
    return `Réussit le plus souvent, avec quelques hésitations. ${suffix}`;
  if (state.level >= 0.4)
    return `Réussite variable selon les activités. ${suffix}`;
  return `A eu besoin de soutien sur les activités liées. ${suffix}`;
}
