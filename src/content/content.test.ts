import { describe, expect, it } from "vitest";

import { MISSIONS } from "./missions";
import { SKILLS } from "./skills";

/**
 * Content guardrails. These encode product rules that are easy to break while
 * writing missions, so a bad edit fails here rather than in front of Andy.
 */
describe("mission catalogue", () => {
  it("ships exactly the 12 V1 missions in a gapless order", () => {
    expect(MISSIONS).toHaveLength(12);
    expect(MISSIONS.map((m) => m.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
  });

  it("has unique ids", () => {
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(MISSIONS.length);
  });

  it("chains every mission after the first to its predecessor", () => {
    // This is what makes the path non-skippable.
    expect(MISSIONS[0]!.prerequisites).toEqual([]);
    for (let i = 1; i < MISSIONS.length; i += 1) {
      expect(MISSIONS[i]!.prerequisites).toContain(MISSIONS[i - 1]!.id);
    }
  });

  it("keeps every mission inside the ~20-minute session target", () => {
    for (const mission of MISSIONS) {
      expect(mission.targetMinutes).toBeGreaterThanOrEqual(15);
      expect(mission.targetMinutes).toBeLessThanOrEqual(22);
    }
  });

  it("covers the four chapters", () => {
    expect(new Set(MISSIONS.map((m) => m.chapter))).toEqual(new Set([1, 2, 3, 4]));
  });

  it("references only defined skills", () => {
    for (const mission of MISSIONS) {
      for (const skill of mission.skills) {
        expect(SKILLS[skill]).toBeDefined();
      }
    }
  });

  it("asks Andy to think before using AI in every mission", () => {
    for (const mission of MISSIONS) {
      const hasReflection = mission.steps.some((step) =>
        step.blocks.some((block) => block.type === "reflection"),
      );
      expect(hasReflection, `${mission.id} has no reflection block`).toBe(true);
    }
  });

  it("ends every mission with Andy summarising in his own words", () => {
    for (const mission of MISSIONS) {
      const hasSummary = mission.steps.some((step) =>
        step.blocks.some((block) => block.type === "summary"),
      );
      expect(hasSummary, `${mission.id} has no summary block`).toBe(true);
    }
  });

  it("uses block ids that are unique within a mission", () => {
    for (const mission of MISSIONS) {
      const ids = mission.steps.flatMap((s) => s.blocks.map((b) => b.id));
      expect(new Set(ids).size, `${mission.id} has duplicate block ids`).toBe(ids.length);
    }
  });

  it("produces a project in the final chapter", () => {
    const projectMissions = MISSIONS.filter((m) => m.chapter === 4);
    for (const mission of projectMissions) {
      const hasCreation = mission.steps.some((step) =>
        step.blocks.some((block) => block.type === "creation"),
      );
      expect(hasCreation, `${mission.id} builds nothing`).toBe(true);
    }
  });

  it("makes Andy's contribution distinguishable from the AI's", () => {
    // Acceptance criterion #15 — enforced at the content level.
    const contributions = MISSIONS.flatMap((m) =>
      m.steps.flatMap((s) =>
        s.blocks.flatMap((b) =>
          b.type === "creation" ? b.fields.map((f) => f.contribution) : [],
        ),
      ),
    );
    expect(contributions).toContain("human");
    expect(contributions).toContain("ai");
  });

  it("gives every mission a distinct badge", () => {
    const badges = MISSIONS.map((m) => m.reward.badgeId);
    expect(new Set(badges).size).toBe(badges.length);
  });
});
