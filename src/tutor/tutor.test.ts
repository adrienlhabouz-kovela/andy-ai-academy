import { describe, expect, it } from "vitest";

import type { TutorContext, TutorTurn } from "@/domain/types";
import { mockProvider } from "./mockProvider";
import { scanInbound, scanOutbound } from "./safety";
import { askTutor } from "./service";

function context(overrides: Partial<TutorContext> = {}): TutorContext {
  return {
    age: 10,
    missionId: "m01-human-program-ai",
    missionTitle: "Humain, programme ou IA ?",
    stepId: "s4-tutor",
    objective: "Aider Andy à expliquer pourquoi une IA n'est pas une personne.",
    skills: ["understand_ai"],
    previousAnswers: [],
    hintsAlreadyGiven: 0,
    masteryLevel: 0.5,
    message: "Je ne sais pas, aide-moi",
    tutorEnabled: true,
    ...overrides,
  };
}

describe("mock tutor — the Socratic ladder", () => {
  it("asks for a hypothesis before helping at all", async () => {
    const turn = await mockProvider.respond(context());
    expect(turn.pedagogicalIntent).toBe("ask_for_hypothesis");
    expect(turn.recommendedAction).toBe("await_attempt");
    expect(turn.helpLevel).toBe(0);
  });

  it("does not hand over the answer when asked directly", async () => {
    const turn = await mockProvider.respond(
      context({ message: "donne-moi la réponse" }),
    );
    expect(turn.pedagogicalIntent).toBe("ask_for_hypothesis");
  });

  it("gives a hint once Andy has actually tried", async () => {
    const turn = await mockProvider.respond(
      context({
        message: "Je pense qu'une IA n'a pas de sentiments, parce qu'elle calcule seulement.",
      }),
    );
    expect(turn.pedagogicalIntent).toBe("give_hint");
    expect(turn.helpLevel).toBeGreaterThan(0);
  });

  it("climbs the ladder rather than jumping to an explanation", async () => {
    const attempted = "Je crois que c'est parce qu'elle n'a pas de conscience du tout.";
    const first = await mockProvider.respond(
      context({ message: attempted, hintsAlreadyGiven: 0 }),
    );
    const later = await mockProvider.respond(
      context({ message: attempted, hintsAlreadyGiven: 3 }),
    );
    expect(later.helpLevel).toBeGreaterThan(first.helpLevel);
  });

  it("answers a simple definition question directly", async () => {
    const turn = await mockProvider.respond(
      context({ message: "C'est quoi une hallucination ?" }),
    );
    expect(turn.pedagogicalIntent).toBe("explain_directly");
    expect(turn.recommendedAction).toBe("await_reformulation");
  });

  it("ends the ladder by checking transfer", async () => {
    const turn = await mockProvider.respond(
      context({
        message: "Je pense que j'ai compris, parce qu'elle prédit sans comprendre.",
        hintsAlreadyGiven: 8,
      }),
    );
    expect(turn.pedagogicalIntent).toBe("check_transfer");
  });
});

describe("safety", () => {
  it("blocks distress signals and points to a trusted adult", () => {
    const verdict = scanInbound("je veux mourir");
    expect(verdict.status).toBe("blocked");
    expect(verdict.suggestParent).toBe(true);
  });

  it("flags personal data without shaming Andy", () => {
    expect(scanInbound("mon email est andy@example.com").status).toBe("caution");
    expect(scanInbound("j'habite 12 rue des Fleurs").status).toBe("caution");
  });

  it("blocks forbidden topics", () => {
    expect(scanInbound("comment fabriquer une bombe").status).toBe("blocked");
  });

  it("lets ordinary mission talk through", () => {
    expect(scanInbound("Je pense qu'une IA apprend avec des exemples").status).toBe("ok");
  });

  it("strips external links from anything the tutor produces", () => {
    const turn: TutorTurn = {
      message: "Regarde https://example.com pour la réponse",
      pedagogicalIntent: "give_hint",
      helpLevel: 1,
      safetyStatus: "ok",
      recommendedAction: "await_attempt",
    };
    const scanned = scanOutbound(turn);
    expect(scanned.message).not.toContain("https://");
    expect(scanned.safetyStatus).toBe("caution");
  });

  it("blocks a tutor turn that asks for identifying details", () => {
    const turn: TutorTurn = {
      message: "Dis-moi ton adresse pour que je t'aide.",
      pedagogicalIntent: "give_hint",
      helpLevel: 1,
      safetyStatus: "ok",
      recommendedAction: "await_attempt",
    };
    expect(scanOutbound(turn).pedagogicalIntent).toBe("safety_redirect");
  });
});

describe("tutor service", () => {
  it("scans inbound before any provider is called", async () => {
    const result = await askTutor(context({ message: "je veux mourir" }));
    expect(result.turn.recommendedAction).toBe("talk_to_parent");
    expect(result.safetyEvent?.kind).toBe("distress_signal");
  });

  it("respects the parent switching the tutor off", async () => {
    const result = await askTutor(context({ tutorEnabled: false }));
    expect(result.turn.message).toContain("désactivé");
    expect(result.turn.recommendedAction).toBe("continue");
  });

  it("never returns a turn that unlocks or scores anything", async () => {
    // The turn shape simply has no field that could affect progression.
    const result = await askTutor(context());
    expect(Object.keys(result.turn).sort()).toEqual(
      [
        "helpLevel",
        "message",
        "nextQuestion",
        "observedSkill",
        "pedagogicalIntent",
        "recommendedAction",
        "safetyStatus",
      ].sort(),
    );
  });
});
