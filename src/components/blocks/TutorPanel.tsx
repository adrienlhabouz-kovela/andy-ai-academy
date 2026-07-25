"use client";

import { useState } from "react";

import { SKILLS } from "@/content/skills";
import { getMission } from "@/content/missions";
import { masteryLevel } from "@/engine/mastery";
import type { TutorTurn } from "@/domain/types";
import { Button, Card, Pill, cx } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";
import type { BlockProps } from "./BlockRenderer";

interface Exchange {
  from: "andy" | "tutor";
  text: string;
  intent?: string;
}

/**
 * The tutor conversation for one block. Talking is optional — it never gates
 * progress — but the ladder means Andy is asked for his thinking first.
 */
export function TutorPanel({ block, missionId, stepId }: BlockProps) {
  const { state, recordTutorTurn } = useAppState();
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (block.type !== "tutor") return null;

  const mission = getMission(missionId);
  const skill = block.skill;
  const hintsGiven = exchanges.filter((e) => e.from === "tutor").length;
  const tutorEnabled = state.parent.tutorEnabled;

  async function send() {
    const message = draft.trim();
    if (!message || loading) return;

    setError(null);
    setLoading(true);
    setExchanges((prev) => [...prev, { from: "andy", text: message }]);
    setDraft("");

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          age: 10,
          missionId,
          missionTitle: mission?.title ?? "",
          stepId,
          objective: block.type === "tutor" ? block.objective : "",
          skills: skill ? [skill] : (mission?.skills ?? []),
          previousAnswers: exchanges.filter((e) => e.from === "andy").map((e) => e.text),
          hintsAlreadyGiven: hintsGiven,
          masteryLevel: skill ? masteryLevel(state.mastery, skill) : 0.5,
          projectTitle: state.projects[0]?.title,
          message,
          tutorEnabled,
        }),
      });

      if (!response.ok) throw new Error("bad status");
      const turn = (await response.json()) as TutorTurn;

      setExchanges((prev) => [
        ...prev,
        { from: "tutor", text: turn.message, intent: turn.pedagogicalIntent },
      ]);
      recordTutorTurn(missionId, stepId, turn);
    } catch {
      setError(
        "Le tuteur ne répond pas pour l'instant. Tu peux continuer ta mission — tu n'as pas besoin de lui pour avancer.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-accent">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Pill tone="accent">Tuteur</Pill>
        {skill && <Pill>{SKILLS[skill].label}</Pill>}
      </div>
      <p className="text-lg font-medium">{block.prompt}</p>

      {!tutorEnabled && (
        <p className="mt-4 rounded-2xl border border-warn bg-warn-wash p-4 text-ink-muted">
          Le tuteur est désactivé par ton parent pour le moment. Tu peux continuer
          ta mission sans lui.
        </p>
      )}

      {exchanges.length > 0 && (
        <div className="mt-5 space-y-3" aria-live="polite">
          {exchanges.map((exchange, i) => (
            <div
              key={i}
              className={cx(
                "max-w-[92%] rounded-2xl px-4 py-3",
                exchange.from === "andy"
                  ? "ml-auto border-2 border-accent bg-accent-wash text-ink"
                  : "border-2 border-line-strong bg-snow text-ink",
              )}
            >
              <p className="mb-1 text-xs uppercase tracking-wider text-ink-muted">
                {exchange.from === "andy" ? "Toi" : "Tuteur"}
              </p>
              <p>{exchange.text}</p>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <p className="mt-3 text-sm text-ink-muted" role="status">
          Le tuteur réfléchit…
        </p>
      )}

      {error && (
        <p className="mt-3 rounded-2xl border border-warn bg-warn-wash p-3 text-ink-muted">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <textarea
          className="min-h-[4.5rem] flex-1 rounded-2xl border border-line-strong bg-snow p-4 text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          value={draft}
          disabled={!tutorEnabled || loading}
          placeholder="Propose d'abord TON idée…"
          aria-label="Ton message au tuteur"
          onChange={(e) => setDraft(e.target.value)}
        />
        <Button onClick={send} disabled={!tutorEnabled || loading || !draft.trim()}>
          Envoyer
        </Button>
      </div>

      <p className="mt-3 text-sm text-ink-muted">
        Le tuteur ne fait pas le travail à ta place — il t&apos;aide à trouver.
      </p>
    </Card>
  );
}
