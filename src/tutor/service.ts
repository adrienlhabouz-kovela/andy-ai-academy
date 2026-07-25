/**
 * Tutor service — the only path from the app to a model.
 *
 * Order matters: inbound safety → provider → schema-shaped turn → outbound
 * safety. Safety brackets the model on both sides.
 */
import type { TutorContext, TutorTurn } from "@/domain/types";
import { mockProvider } from "./mockProvider";
import type { ProviderName, TutorProvider } from "./provider";
import { safetyTurn, scanInbound, scanOutbound } from "./safety";
import { anthropicProvider, openaiProvider } from "./vendorProviders";

export function selectProvider(name?: string): TutorProvider {
  const requested = (name ?? process.env.TUTOR_PROVIDER ?? "mock") as ProviderName;
  switch (requested) {
    case "anthropic":
      return anthropicProvider;
    case "openai":
      return openaiProvider;
    case "mock":
    default:
      return mockProvider;
  }
}

const TUTOR_DISABLED_TURN: TutorTurn = {
  message:
    "Le tuteur est désactivé pour le moment. Tu peux continuer ta mission seul — et tu t'en sors très bien. Si tu veux le réactiver, parles-en à ton parent.",
  pedagogicalIntent: "encourage",
  helpLevel: 0,
  safetyStatus: "ok",
  recommendedAction: "continue",
};

export interface TutorResult {
  turn: TutorTurn;
  /** set when a safety rule tripped, so the caller can record an event */
  safetyEvent?: { kind: string; detail: string };
}

export async function askTutor(context: TutorContext): Promise<TutorResult> {
  // The parent can switch the tutor off entirely.
  if (!context.tutorEnabled) {
    return { turn: TUTOR_DISABLED_TURN };
  }

  // 1. Inbound safety — before anything reaches a model.
  const verdict = scanInbound(context.message);
  if (verdict.status !== "ok") {
    return {
      turn: safetyTurn(verdict),
      safetyEvent: {
        kind: verdict.kind ?? "safety_trip",
        detail:
          verdict.status === "blocked"
            ? "Interaction interrompue et redirigée."
            : "Message de prudence affiché à Andy.",
      },
    };
  }

  // 2. The model advises. It never decides progression.
  const provider = selectProvider();
  const raw = await provider.respond(context);

  // 3. Outbound safety — belt and braces for real providers.
  const turn = scanOutbound(raw);

  return {
    turn,
    safetyEvent:
      turn.safetyStatus !== "ok"
        ? { kind: "outbound_filtered", detail: "Réponse du tuteur reformulée." }
        : undefined,
  };
}
