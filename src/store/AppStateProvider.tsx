"use client";

/**
 * The single React entry point to persisted state.
 *
 * Components read state and call intent-shaped actions ("completeStep",
 * "requestExtraMission"). All pedagogical decisions happen in the engine, not
 * here, and never in the visual components.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getMission } from "@/content/missions";
import { applyObservation } from "@/engine/mastery";
import { newId, nowIso } from "@/lib/id";
import type {
  AppState,
  Block,
  ObservationSignal,
  ParentRequestType,
  Project,
  ProjectVersion,
  SkillId,
  TutorTurn,
  UniverseId,
} from "@/domain/types";
import { localRepository } from "./localStore";
import { emptyState } from "./repository";

interface RecordAnswerInput {
  missionId: string;
  stepId: string;
  block: Block;
  answer: unknown;
  correct?: boolean;
  skill?: SkillId;
  signal?: ObservationSignal;
}

interface AppStateContextValue {
  state: AppState;
  /** false until localStorage has been read (avoids hydration mismatch) */
  ready: boolean;
  setUniverse(universeId: UniverseId): void;
  completeOnboarding(universeId: UniverseId): void;
  startMission(missionId: string): void;
  recordAnswer(input: RecordAnswerInput): void;
  advanceStep(missionId: string, stepIndex: number): void;
  completeMission(missionId: string): void;
  recordTutorTurn(missionId: string, stepId: string, turn: TutorTurn): void;
  saveProjectSection(
    missionId: string,
    section: string,
    fields: Record<string, string>,
  ): void;
  createParentRequest(type: ParentRequestType, payload: Record<string, unknown>): void;
  resolveParentRequest(id: string, approved: boolean): void;
  setParentPin(pinHash: string): void;
  setTutorEnabled(enabled: boolean): void;
  resetMission(missionId: string): void;
  markSafetyEventsSeen(): void;
  exportData(): string;
  deleteAllData(): void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);

  // Load once on mount — server render always sees the empty state.
  useEffect(() => {
    setState(localRepository.load());
    setReady(true);
  }, []);

  // Persist after every change, but only once we've loaded (never clobber).
  useEffect(() => {
    if (ready) localRepository.save(state);
  }, [state, ready]);

  const setUniverse = useCallback((universeId: UniverseId) => {
    setState((s) => ({ ...s, child: { ...s.child, universeId } }));
  }, []);

  const completeOnboarding = useCallback((universeId: UniverseId) => {
    setState((s) => ({
      ...s,
      child: { ...s.child, universeId, onboarded: true },
    }));
  }, []);

  const startMission = useCallback((missionId: string) => {
    const mission = getMission(missionId);
    if (!mission) return;
    setState((s) => {
      const existing = s.progress[missionId];
      if (existing && existing.status !== "available") return s;
      return {
        ...s,
        progress: {
          ...s.progress,
          [missionId]: {
            missionId,
            missionVersion: mission.version,
            status: "in_progress",
            currentStepIndex: existing?.currentStepIndex ?? 0,
            startedAt: existing?.startedAt ?? nowIso(),
            hintsUsed: existing?.hintsUsed ?? 0,
          },
        },
        learningEvents: [
          ...s.learningEvents,
          {
            id: newId("evt"),
            type: "mission_started",
            missionId,
            missionVersion: mission.version,
            data: {},
            createdAt: nowIso(),
          },
        ],
      };
    });
  }, []);

  const recordAnswer = useCallback((input: RecordAnswerInput) => {
    const mission = getMission(input.missionId);
    if (!mission) return;
    const createdAt = nowIso();

    setState((s) => {
      const observations = [...s.observations];
      const mastery = { ...s.mastery };

      // Skills are observed from real events only (never self-reported).
      if (input.skill && input.signal) {
        const observation = {
          id: newId("obs"),
          skillId: input.skill,
          missionId: input.missionId,
          missionVersion: mission.version,
          signal: input.signal,
          weight: 1,
          createdAt,
        };
        observations.push(observation);
        mastery[input.skill] = applyObservation(mastery[input.skill], observation);
      }

      return {
        ...s,
        attempts: [
          ...s.attempts,
          {
            id: newId("att"),
            missionId: input.missionId,
            missionVersion: mission.version,
            stepId: input.stepId,
            blockId: input.block.id,
            answer: input.answer,
            correct: input.correct,
            createdAt,
          },
        ],
        observations,
        mastery,
        learningEvents: [
          ...s.learningEvents,
          {
            id: newId("evt"),
            type: "block_answered",
            missionId: input.missionId,
            missionVersion: mission.version,
            data: {
              stepId: input.stepId,
              blockId: input.block.id,
              blockType: input.block.type,
              correct: input.correct ?? null,
            },
            createdAt,
          },
        ],
      };
    });
  }, []);

  const advanceStep = useCallback((missionId: string, stepIndex: number) => {
    setState((s) => {
      const current = s.progress[missionId];
      if (!current) return s;
      return {
        ...s,
        progress: {
          ...s.progress,
          [missionId]: { ...current, currentStepIndex: stepIndex },
        },
      };
    });
  }, []);

  const completeMission = useCallback((missionId: string) => {
    const mission = getMission(missionId);
    if (!mission) return;
    const completedAt = nowIso();

    setState((s) => {
      const current = s.progress[missionId];
      if (current?.status === "completed") return s;
      return {
        ...s,
        progress: {
          ...s.progress,
          [missionId]: {
            missionId,
            missionVersion: mission.version,
            status: "completed",
            currentStepIndex: mission.steps.length - 1,
            startedAt: current?.startedAt ?? completedAt,
            completedAt,
            hintsUsed: current?.hintsUsed ?? 0,
          },
        },
        learningEvents: [
          ...s.learningEvents,
          {
            id: newId("evt"),
            type: "mission_completed",
            missionId,
            missionVersion: mission.version,
            data: { badgeId: mission.reward.badgeId },
            createdAt: completedAt,
          },
        ],
      };
    });
  }, []);

  const recordTutorTurn = useCallback(
    (missionId: string, stepId: string, turn: TutorTurn) => {
      const mission = getMission(missionId);
      setState((s) => {
        const current = s.progress[missionId];
        const safetyEvents = [...s.safetyEvents];

        if (turn.safetyStatus !== "ok") {
          safetyEvents.push({
            id: newId("safe"),
            kind: turn.safetyStatus === "blocked" ? "interaction_blocked" : "caution_shown",
            detail: turn.recommendedAction === "talk_to_parent"
              ? "Andy a été invité à en parler à un parent."
              : "Un message de prudence a été affiché.",
            missionId,
            createdAt: nowIso(),
            seenByParent: false,
          });
        }

        return {
          ...s,
          // Summary only — we never store the transcript (docs/safety.md).
          tutorInteractions: [
            ...s.tutorInteractions,
            {
              id: newId("tut"),
              missionId,
              stepId,
              helpLevel: turn.helpLevel,
              pedagogicalIntent: turn.pedagogicalIntent,
              safetyStatus: turn.safetyStatus,
              createdAt: nowIso(),
            },
          ],
          progress: current
            ? {
                ...s.progress,
                [missionId]: { ...current, hintsUsed: current.hintsUsed + 1 },
              }
            : s.progress,
          safetyEvents,
          learningEvents: mission
            ? [
                ...s.learningEvents,
                {
                  id: newId("evt"),
                  type: "tutor_help",
                  missionId,
                  missionVersion: mission.version,
                  data: { helpLevel: turn.helpLevel, intent: turn.pedagogicalIntent },
                  createdAt: nowIso(),
                },
              ]
            : s.learningEvents,
        };
      });
    },
    [],
  );

  const saveProjectSection = useCallback(
    (missionId: string, section: string, fields: Record<string, string>) => {
      setState((s) => {
        const universeId = s.child.universeId ?? "lab";
        const createdAt = nowIso();
        const existing = s.projects[0];

        // Human vs AI contribution is a first-class distinction (docs/data-model).
        const merged: Record<string, string> = {
          ...(existing?.versions[existing.versions.length - 1]?.fields ?? {}),
          ...fields,
        };

        const version: ProjectVersion = {
          version: (existing?.currentVersion ?? 0) + 1,
          createdAt,
          whatAndyMade: merged.whatAndyMade ?? merged.myPart ?? merged.solution ?? "",
          whatAiHelpedWith: merged.whatAiHelpedWith ?? merged.aiHelp ?? "",
          whatAndyLearned: merged.whatAndyLearned ?? "",
          whatToImprove: merged.whatToImprove ?? merged.weakness ?? "",
          fields: { ...merged, lastSection: section },
        };

        const project: Project = existing
          ? {
              ...existing,
              title: merged.projectTitle ?? existing.title,
              currentVersion: version.version,
              versions: [...existing.versions, version],
            }
          : {
              id: newId("proj"),
              title: merged.projectTitle ?? "Mon projet",
              missionId,
              universeId,
              createdAt,
              currentVersion: 1,
              versions: [version],
            };

        return {
          ...s,
          projects: existing ? [project, ...s.projects.slice(1)] : [project],
        };
      });
    },
    [],
  );

  const createParentRequest = useCallback(
    (type: ParentRequestType, payload: Record<string, unknown>) => {
      setState((s) => {
        // One pending request of a given type at a time — no nagging loops.
        if (s.parentRequests.some((r) => r.type === type && r.status === "pending")) {
          return s;
        }
        return {
          ...s,
          parentRequests: [
            ...s.parentRequests,
            {
              id: newId("req"),
              type,
              status: "pending",
              payload,
              createdAt: nowIso(),
            },
          ],
        };
      });
    },
    [],
  );

  const resolveParentRequest = useCallback((id: string, approved: boolean) => {
    setState((s) => ({
      ...s,
      parentRequests: s.parentRequests.map((r) =>
        r.id === id
          ? {
              ...r,
              status: approved ? "approved" : "denied",
              resolvedAt: nowIso(),
            }
          : r,
      ),
    }));
  }, []);

  const setParentPin = useCallback((pinHash: string) => {
    setState((s) => ({
      ...s,
      parent: { ...s.parent, pinHash, updatedAt: nowIso() },
    }));
  }, []);

  const setTutorEnabled = useCallback((enabled: boolean) => {
    setState((s) => ({
      ...s,
      parent: { ...s.parent, tutorEnabled: enabled, updatedAt: nowIso() },
    }));
  }, []);

  const resetMission = useCallback((missionId: string) => {
    setState((s) => {
      const progress = { ...s.progress };
      delete progress[missionId];
      return { ...s, progress };
    });
  }, []);

  const markSafetyEventsSeen = useCallback(() => {
    setState((s) => ({
      ...s,
      safetyEvents: s.safetyEvents.map((e) => ({ ...e, seenByParent: true })),
    }));
  }, []);

  const exportData = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const deleteAllData = useCallback(() => {
    localRepository.clear();
    setState(emptyState());
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      ready,
      setUniverse,
      completeOnboarding,
      startMission,
      recordAnswer,
      advanceStep,
      completeMission,
      recordTutorTurn,
      saveProjectSection,
      createParentRequest,
      resolveParentRequest,
      setParentPin,
      setTutorEnabled,
      resetMission,
      markSafetyEventsSeen,
      exportData,
      deleteAllData,
    }),
    [
      state,
      ready,
      setUniverse,
      completeOnboarding,
      startMission,
      recordAnswer,
      advanceStep,
      completeMission,
      recordTutorTurn,
      saveProjectSection,
      createParentRequest,
      resolveParentRequest,
      setParentPin,
      setTutorEnabled,
      resetMission,
      markSafetyEventsSeen,
      exportData,
      deleteAllData,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
