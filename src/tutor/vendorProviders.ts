/**
 * Real-vendor providers.
 *
 * Deliberately thin: they build the shared prompt, call the vendor, and validate
 * the structured output. Anything that fails validation falls back to a safe
 * turn — a malformed model reply must never reach Andy.
 *
 * These run server-side only (see src/app/api/tutor/route.ts), so keys never
 * reach the browser. Not exercised in the V1 default path (TUTOR_PROVIDER=mock).
 */
import { tutorTurnSchema } from "@/domain/schemas";
import type { TutorContext, TutorTurn } from "@/domain/types";
import { buildSystemPrompt, type TutorProvider } from "./provider";

const FALLBACK: TutorTurn = {
  message:
    "Je n'arrive pas à te répondre correctement pour l'instant. Dis-moi ce que tu as déjà essayé — on avance à partir de là.",
  pedagogicalIntent: "ask_for_hypothesis",
  helpLevel: 0,
  nextQuestion: "Qu'as-tu déjà essayé ?",
  safetyStatus: "ok",
  recommendedAction: "await_attempt",
};

/** Pull the first JSON object out of a model reply and validate it. */
function parseTurn(raw: string): TutorTurn {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return FALLBACK;
  try {
    const parsed = tutorTurnSchema.safeParse(JSON.parse(raw.slice(start, end + 1)));
    return parsed.success ? parsed.data : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

export const anthropicProvider: TutorProvider = {
  name: "anthropic",
  async respond(context: TutorContext): Promise<TutorTurn> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return FALLBACK;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-5",
          max_tokens: 600,
          system: buildSystemPrompt(context),
          messages: [{ role: "user", content: context.message }],
        }),
      });
      if (!response.ok) return FALLBACK;
      const data = (await response.json()) as {
        content?: { type: string; text?: string }[];
      };
      const text = data.content?.find((c) => c.type === "text")?.text ?? "";
      return parseTurn(text);
    } catch {
      return FALLBACK;
    }
  },
};

export const openaiProvider: TutorProvider = {
  name: "openai",
  async respond(context: TutorContext): Promise<TutorTurn> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return FALLBACK;

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: buildSystemPrompt(context) },
            { role: "user", content: context.message },
          ],
        }),
      });
      if (!response.ok) return FALLBACK;
      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      return parseTurn(data.choices?.[0]?.message?.content ?? "");
    } catch {
      return FALLBACK;
    }
  },
};
