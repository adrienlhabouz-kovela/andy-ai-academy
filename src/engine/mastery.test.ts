import { describe, expect, it } from "vitest";

import type { SkillObservation } from "@/domain/types";
import { describeMastery, masteryLevel, recomputeMastery } from "./mastery";

function observation(
  signal: SkillObservation["signal"],
  index: number,
): SkillObservation {
  return {
    id: `obs${index}`,
    skillId: "verify_sources",
    missionId: "m03-confident-but-wrong",
    missionVersion: "1.0.0",
    signal,
    weight: 1,
    createdAt: new Date(2026, 0, 1, 0, index).toISOString(),
  };
}

describe("mastery", () => {
  it("starts neutral when nothing has been observed", () => {
    expect(masteryLevel({}, "verify_sources")).toBe(0.5);
  });

  it("rises with repeated positive observations", () => {
    const mastery = recomputeMastery([
      observation("positive", 1),
      observation("positive", 2),
      observation("positive", 3),
    ]);
    expect(masteryLevel(mastery, "verify_sources")).toBeGreaterThan(0.7);
  });

  it("falls when support is repeatedly needed", () => {
    const mastery = recomputeMastery([
      observation("needs_support", 1),
      observation("needs_support", 2),
      observation("needs_support", 3),
    ]);
    expect(masteryLevel(mastery, "verify_sources")).toBeLessThan(0.3);
  });

  it("does not let a single stumble erase a good history", () => {
    const mastery = recomputeMastery([
      observation("positive", 1),
      observation("positive", 2),
      observation("positive", 3),
      observation("positive", 4),
      observation("needs_support", 5),
    ]);
    expect(masteryLevel(mastery, "verify_sources")).toBeGreaterThan(0.5);
  });

  it("stays within 0..1", () => {
    const many = Array.from({ length: 40 }, (_, i) => observation("positive", i));
    expect(masteryLevel(recomputeMastery(many), "verify_sources")).toBeLessThanOrEqual(1);
  });

  it("counts every observation", () => {
    const mastery = recomputeMastery([
      observation("positive", 1),
      observation("neutral", 2),
    ]);
    expect(mastery.verify_sources?.observationCount).toBe(2);
  });

  it("describes behaviour factually and never labels the child", () => {
    const mastery = recomputeMastery([
      observation("positive", 1),
      observation("positive", 2),
      observation("positive", 3),
    ]);
    const text = describeMastery(mastery.verify_sources);

    expect(text).toContain("observation");
    // Guard against diagnosis-flavoured wording creeping into parent-facing copy.
    for (const forbidden of ["profil", "QI", "doué", "trouble", "niveau intellectuel"]) {
      expect(text.toLowerCase()).not.toContain(forbidden.toLowerCase());
    }
  });

  it("says so plainly when there is nothing to report", () => {
    expect(describeMastery(undefined)).toContain("Pas encore");
  });

  it("refuses to claim a tendency from one or two observations", () => {
    // Guards against telling a parent "variable" when we have seen one answer.
    const one = recomputeMastery([observation("positive", 1)]);
    expect(describeMastery(one.verify_sources)).toContain("Trop peu d'observations");

    const two = recomputeMastery([observation("positive", 1), observation("positive", 2)]);
    expect(describeMastery(two.verify_sources)).toContain("Trop peu d'observations");

    const three = recomputeMastery([
      observation("positive", 1),
      observation("positive", 2),
      observation("positive", 3),
    ]);
    expect(describeMastery(three.verify_sources)).not.toContain("Trop peu");
  });
});
