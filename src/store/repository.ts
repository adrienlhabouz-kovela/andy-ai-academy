/**
 * The persistence seam.
 *
 * V1 ships a localStorage implementation (zero backend, zero keys, private by
 * default). Swapping in Supabase later means writing one more implementation of
 * this interface — no call site changes. See docs/data-model.md.
 */
import type { AppState } from "@/domain/types";

export interface Repository {
  load(): AppState;
  save(state: AppState): void;
  clear(): void;
}

export function emptyState(): AppState {
  const now = new Date().toISOString();
  return {
    child: {
      id: "andy",
      displayName: "Andy",
      universeId: null,
      createdAt: now,
      onboarded: false,
    },
    parent: {
      pinHash: null,
      tutorEnabled: true,
      createdAt: now,
      updatedAt: now,
    },
    progress: {},
    attempts: [],
    observations: [],
    mastery: {},
    tutorInteractions: [],
    projects: [],
    parentRequests: [],
    safetyEvents: [],
    learningEvents: [],
  };
}
