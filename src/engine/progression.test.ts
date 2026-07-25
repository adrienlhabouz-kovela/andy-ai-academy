import { describe, expect, it } from "vitest";

import { MISSIONS } from "@/content/missions";
import type { MissionProgress } from "@/domain/types";
import { buildPath, canOpen, completionRatio, nextMission, statusOf } from "./progression";

function completed(...missionIds: string[]): Record<string, MissionProgress> {
  return Object.fromEntries(
    missionIds.map((id) => [
      id,
      {
        missionId: id,
        missionVersion: "1.0.0",
        status: "completed",
        currentStepIndex: 0,
        hintsUsed: 0,
      } satisfies MissionProgress,
    ]),
  );
}

const [m1, m2, m3] = MISSIONS;

describe("progression", () => {
  it("starts everyone at mission 1 and locks the rest", () => {
    const path = buildPath({});
    expect(path[0]?.status).toBe("available");
    expect(path.slice(1).every((p) => p.status === "locked")).toBe(true);
  });

  it("points at mission 1 as the next mission on a fresh profile", () => {
    expect(nextMission({})?.id).toBe(m1!.id);
  });

  it("unlocks the next mission only once its prerequisite is completed", () => {
    expect(statusOf({}, m2!)).toBe("locked");
    expect(statusOf(completed(m1!.id), m2!)).toBe("available");
  });

  it("refuses to open a locked mission even when addressed directly", () => {
    // This is the route guard: the fixed order cannot be bypassed by URL.
    expect(canOpen({}, m3!.id)).toBe(false);
    expect(canOpen(completed(m1!.id, m2!.id), m3!.id)).toBe(true);
  });

  it("keeps a mission locked when a later one is somehow marked complete", () => {
    // Locking is always recomputed, never trusted from stored data.
    expect(statusOf(completed(m3!.id), m2!)).toBe("locked");
  });

  it("tracks completion ratio", () => {
    expect(completionRatio({})).toBe(0);
    expect(completionRatio(completed(m1!.id))).toBeCloseTo(1 / MISSIONS.length);
    expect(completionRatio(completed(...MISSIONS.map((m) => m.id)))).toBe(1);
  });

  it("has no next mission once everything is done", () => {
    expect(nextMission(completed(...MISSIONS.map((m) => m.id)))).toBeUndefined();
  });
});
