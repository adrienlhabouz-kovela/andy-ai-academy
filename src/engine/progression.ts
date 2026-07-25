/**
 * Progression rules — pure functions, no I/O, no AI.
 *
 * The path is fixed and starts at level zero: mission N unlocks only when every
 * prerequisite is completed. The tutor can never influence any of this.
 */
import { MISSIONS, getMission } from "@/content/missions";
import type { Mission, MissionProgress, MissionStatus } from "@/domain/types";

export type ProgressMap = Record<string, MissionProgress>;

export function isCompleted(progress: ProgressMap, missionId: string): boolean {
  return progress[missionId]?.status === "completed";
}

/**
 * The status a mission should have given current progress.
 * Stored status wins for in_progress/completed; locking is always recomputed so
 * a content change can never leave a mission wrongly unlocked.
 */
export function statusOf(progress: ProgressMap, mission: Mission): MissionStatus {
  const stored = progress[mission.id];
  if (stored?.status === "completed") return "completed";

  const unlocked = mission.prerequisites.every((p) => isCompleted(progress, p));
  if (!unlocked) return "locked";

  if (stored?.status === "in_progress") return "in_progress";
  return "available";
}

export interface MissionWithStatus {
  mission: Mission;
  status: MissionStatus;
  progress?: MissionProgress;
}

export function buildPath(progress: ProgressMap): MissionWithStatus[] {
  return MISSIONS.map((mission) => ({
    mission,
    status: statusOf(progress, mission),
    progress: progress[mission.id],
  }));
}

/** The one mission Andy should do next — the first not-completed, unlocked one. */
export function nextMission(progress: ProgressMap): Mission | undefined {
  return MISSIONS.find((m) => {
    const status = statusOf(progress, m);
    return status === "available" || status === "in_progress";
  });
}

/** Route guard: may Andy open this mission at all? */
export function canOpen(progress: ProgressMap, missionId: string): boolean {
  const mission = getMission(missionId);
  if (!mission) return false;
  return statusOf(progress, mission) !== "locked";
}

export function completionRatio(progress: ProgressMap): number {
  if (MISSIONS.length === 0) return 0;
  const done = MISSIONS.filter((m) => isCompleted(progress, m.id)).length;
  return done / MISSIONS.length;
}

/** Chapter is complete when all its missions are. Used for the map grouping. */
export function chapterProgress(
  progress: ProgressMap,
  chapter: 1 | 2 | 3 | 4,
): { done: number; total: number } {
  const inChapter = MISSIONS.filter((m) => m.chapter === chapter);
  return {
    done: inChapter.filter((m) => isCompleted(progress, m.id)).length,
    total: inChapter.length,
  };
}
