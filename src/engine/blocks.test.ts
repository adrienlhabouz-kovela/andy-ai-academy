import { describe, expect, it } from "vitest";

import type { Block } from "@/domain/types";
import { evaluateBlock, isGatingBlock } from "./blocks";

describe("block evaluation", () => {
  it("requires a real first thought before letting a reflection pass", () => {
    const block: Block = {
      id: "r1",
      type: "reflection",
      prompt: "Ton idée ?",
      minChars: 40,
      skill: "reason_before_answering",
    };

    expect(evaluateBlock(block, { kind: "text", value: "bof" }).satisfied).toBe(false);

    const good = evaluateBlock(block, {
      kind: "text",
      value: "Je pense qu'une IA apprend avec beaucoup d'exemples alors qu'un programme suit des règles.",
    });
    expect(good.satisfied).toBe(true);
    expect(good.signal).toBe("positive");
    expect(good.skill).toBe("reason_before_answering");
  });

  it("marks a wrong single choice as needing support without blocking progress", () => {
    const block: Block = {
      id: "c1",
      type: "choice",
      prompt: "?",
      multiple: false,
      options: [
        { id: "a", label: "A" },
        { id: "b", label: "B" },
      ],
      correct: ["a"],
      explain: "parce que",
      skill: "understand_ai",
    };

    const wrong = evaluateBlock(block, { kind: "choice", value: ["b"] });
    // Andy is never stuck on a wrong answer — he learns from the explanation.
    expect(wrong.satisfied).toBe(true);
    expect(wrong.correct).toBe(false);
    expect(wrong.signal).toBe("needs_support");

    const right = evaluateBlock(block, { kind: "choice", value: ["a"] });
    expect(right.correct).toBe(true);
    expect(right.signal).toBe("positive");
  });

  it("requires the exact set for a multiple choice", () => {
    const block: Block = {
      id: "c2",
      type: "choice",
      prompt: "?",
      multiple: true,
      options: [
        { id: "a", label: "A" },
        { id: "b", label: "B" },
        { id: "c", label: "C" },
      ],
      correct: ["a", "b"],
      explain: "parce que",
    };

    expect(evaluateBlock(block, { kind: "choice", value: ["a"] }).correct).toBe(false);
    expect(evaluateBlock(block, { kind: "choice", value: ["b", "a"] }).correct).toBe(true);
    expect(evaluateBlock(block, { kind: "choice", value: ["a", "b", "c"] }).correct).toBe(false);
  });

  it("treats an all-options-correct choice as an open pick", () => {
    // Used for "choose your project universe" — no wrong answer.
    const block: Block = {
      id: "c3",
      type: "choice",
      prompt: "?",
      multiple: false,
      options: [
        { id: "a", label: "A" },
        { id: "b", label: "B" },
      ],
      correct: ["a", "b"],
      explain: "libre",
    };
    const result = evaluateBlock(block, { kind: "choice", value: ["b"] });
    expect(result.correct).toBe(true);
    expect(result.signal).toBe("neutral");
  });

  it("checks ordering against the authored sequence", () => {
    const block: Block = {
      id: "o1",
      type: "ordering",
      prompt: "?",
      items: [
        { id: "x", label: "X" },
        { id: "y", label: "Y" },
      ],
      correctOrder: ["x", "y"],
      explain: "ordre",
    };
    expect(evaluateBlock(block, { kind: "ordering", value: ["x", "y"] }).correct).toBe(true);
    expect(evaluateBlock(block, { kind: "ordering", value: ["y", "x"] }).correct).toBe(false);
  });

  it("requires both a choice and a justification in a comparison", () => {
    const block: Block = {
      id: "cmp",
      type: "comparison",
      prompt: "?",
      optionLabels: ["A", "B"],
      criteria: ["prix"],
      decisionPrompt: "Choisis",
      minChars: 30,
    };

    expect(evaluateBlock(block, { kind: "comparison", value: { choice: "", justification: "" } }).satisfied).toBe(false);
    expect(
      evaluateBlock(block, { kind: "comparison", value: { choice: "A", justification: "court" } })
        .satisfied,
    ).toBe(false);
    expect(
      evaluateBlock(block, {
        kind: "comparison",
        value: { choice: "A", justification: "Je choisis A car c'est moins cher et plus rapide." },
      }).satisfied,
    ).toBe(true);
  });

  it("requires every creation field to reach its minimum", () => {
    const block: Block = {
      id: "cr",
      type: "creation",
      prompt: "?",
      projectSection: "problem",
      fields: [
        { id: "a", label: "A", placeholder: "", minChars: 5 },
        { id: "b", label: "B", placeholder: "", minChars: 5 },
      ],
    };
    expect(evaluateBlock(block, { kind: "fields", value: { a: "assez long" } }).satisfied).toBe(false);
    expect(
      evaluateBlock(block, { kind: "fields", value: { a: "assez long", b: "aussi long" } })
        .satisfied,
    ).toBe(true);
  });

  it("never gates on passive or tutor blocks", () => {
    const narration: Block = { id: "n", type: "narration", text: "hello" };
    const tutor: Block = { id: "t", type: "tutor", prompt: "p", objective: "o" };
    expect(isGatingBlock(narration)).toBe(false);
    // Talking to the tutor must stay optional — it is help, not a toll gate.
    expect(isGatingBlock(tutor)).toBe(false);
  });

  it("respects the optional flag", () => {
    const block: Block = {
      id: "opt",
      type: "openResponse",
      prompt: "?",
      minChars: 10,
      optional: true,
    };
    expect(isGatingBlock(block)).toBe(false);
  });
});
