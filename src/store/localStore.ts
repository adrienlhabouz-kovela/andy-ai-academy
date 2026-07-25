/**
 * localStorage implementation of the Repository.
 *
 * Corrupt or partial data is repaired against `emptyState()` rather than
 * throwing — a storage hiccup must never lock Andy out of his own progress.
 */
import type { AppState } from "@/domain/types";
import { emptyState, type Repository } from "./repository";

const STORAGE_KEY = "andy-ai-academy:v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/** Shallow-merge stored data over defaults so new fields never break old saves. */
function reconcile(stored: Partial<AppState>): AppState {
  const base = emptyState();
  return {
    child: { ...base.child, ...(stored.child ?? {}) },
    parent: { ...base.parent, ...(stored.parent ?? {}) },
    progress: stored.progress ?? base.progress,
    attempts: stored.attempts ?? base.attempts,
    observations: stored.observations ?? base.observations,
    mastery: stored.mastery ?? base.mastery,
    tutorInteractions: stored.tutorInteractions ?? base.tutorInteractions,
    projects: stored.projects ?? base.projects,
    parentRequests: stored.parentRequests ?? base.parentRequests,
    safetyEvents: stored.safetyEvents ?? base.safetyEvents,
    learningEvents: stored.learningEvents ?? base.learningEvents,
  };
}

export const localRepository: Repository = {
  load(): AppState {
    if (!isBrowser()) return emptyState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      return reconcile(JSON.parse(raw) as Partial<AppState>);
    } catch {
      return emptyState();
    }
  },

  save(state: AppState): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota or private-mode failure: the session still works in memory.
    }
  },

  clear(): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // nothing to do
    }
  },
};
