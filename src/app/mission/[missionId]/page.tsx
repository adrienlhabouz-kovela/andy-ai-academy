"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { getMission } from "@/content/missions";
import { evaluateBlock, isGatingBlock, type BlockAnswer, type BlockEvaluation } from "@/engine/blocks";
import { canOpen } from "@/engine/progression";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { Button, Card, ErrorState, LoadingState, ProgressBar } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * The mission runner: renders the current step's blocks, validates with the
 * engine, records answers, and advances. All decisions come from the engine —
 * this component only orchestrates.
 */
export default function MissionPage() {
  const params = useParams<{ missionId: string }>();
  const router = useRouter();
  const {
    state,
    ready,
    startMission,
    recordAnswer,
    advanceStep,
    completeMission,
    saveProjectSection,
  } = useAppState();

  const missionId = params.missionId;
  const mission = getMission(missionId);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, BlockAnswer>>({});
  const [revealed, setRevealed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Resume where Andy left off, once state has loaded.
  useEffect(() => {
    if (!ready || hydrated || !mission) return;
    const stored = state.progress[mission.id];
    setStepIndex(Math.min(stored?.currentStepIndex ?? 0, mission.steps.length - 1));
    setHydrated(true);
  }, [ready, hydrated, mission, state.progress]);

  useEffect(() => {
    if (ready && mission) startMission(mission.id);
  }, [ready, mission, startMission]);

  const step = mission?.steps[stepIndex];

  // Evaluate every block in the current step, in the engine.
  const evaluations = useMemo<Record<string, BlockEvaluation>>(() => {
    if (!step) return {};
    const result: Record<string, BlockEvaluation> = {};
    for (const block of step.blocks) {
      result[block.id] = evaluateBlock(block, answers[block.id]);
    }
    return result;
  }, [step, answers]);

  const canAdvance = useMemo(() => {
    if (!step) return false;
    return step.blocks
      .filter(isGatingBlock)
      .every((block) => evaluations[block.id]?.satisfied);
  }, [step, evaluations]);

  const handleAnswer = useCallback((blockId: string, answer: BlockAnswer) => {
    setAnswers((prev) => ({ ...prev, [blockId]: answer }));
  }, []);

  if (!ready || !hydrated) return <LoadingState />;

  if (!mission) {
    return (
      <main className="pt-10">
        <ErrorState
          title="Mission introuvable"
          message="Cette mission n'existe pas."
          onRetry={() => router.push("/parcours")}
        />
      </main>
    );
  }

  // The fixed order cannot be bypassed, even by typing a URL.
  if (!canOpen(state.progress, mission.id)) {
    return (
      <main className="pt-10">
        <ErrorState
          title="Mission verrouillée"
          message="Termine d'abord la mission précédente. Le parcours se suit dans l'ordre — chaque mission s'appuie sur la précédente."
          onRetry={() => router.push("/parcours")}
        />
      </main>
    );
  }

  if (!step) return <LoadingState />;

  const isLastStep = stepIndex === mission.steps.length - 1;

  function validateStep() {
    if (!mission || !step) return;

    // Record every answered block as a real event (skills are observed, never
    // self-reported).
    for (const block of step.blocks) {
      const answer = answers[block.id];
      if (!answer) continue;
      const evaluation = evaluations[block.id];
      recordAnswer({
        missionId: mission.id,
        stepId: step.id,
        block,
        answer: answer.kind === "acknowledged" ? true : (answer as { value: unknown }).value,
        correct: evaluation?.correct,
        skill: evaluation?.skill,
        signal: evaluation?.signal,
      });

      // Creation blocks feed the portfolio project.
      if (block.type === "creation" && answer.kind === "fields") {
        saveProjectSection(mission.id, block.projectSection, answer.value);
      }
    }
    setRevealed(true);
  }

  function goNext() {
    if (!mission) return;
    if (isLastStep) {
      completeMission(mission.id);
      router.push(`/mission/${mission.id}/resultat`);
      return;
    }
    const next = stepIndex + 1;
    setStepIndex(next);
    setAnswers({});
    setRevealed(false);
    advanceStep(mission.id, next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // A step with nothing to answer can advance directly.
  const hasGatingBlocks = step.blocks.some(isGatingBlock);

  return (
    <main>
      <header className="mb-6">
        <button
          type="button"
          onClick={() => router.push("/parcours")}
          className="mb-4 text-sm text-ink-muted underline underline-offset-4"
        >
          ← Retour au parcours
        </button>
        <p className="text-sm uppercase tracking-widest text-accent">
          Mission {mission.order} · ≈ {mission.targetMinutes} min
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{mission.title}</h1>
        {step.title && <p className="mt-1 text-ink-muted">{step.title}</p>}
        <div className="mt-5">
          {/* The percentage must match the step label: on step 2 of 6, a
              logical 10-year-old expects 33%, not 17%. */}
          <ProgressBar
            value={(stepIndex + 1) / mission.steps.length}
            label={`Étape ${stepIndex + 1} sur ${mission.steps.length}`}
          />
        </div>
      </header>

      <div className="space-y-5">
        {step.blocks.map((block) => (
          // data-block-id gives tests (and debugging) a stable handle on a
          // single block — several blocks on a step can share option labels.
          <div key={block.id} data-block-id={block.id}>
            <BlockRenderer
              block={block}
              answer={answers[block.id]}
              onAnswer={(answer) => handleAnswer(block.id, answer)}
              evaluation={evaluations[block.id]}
              revealed={revealed}
              missionId={mission.id}
              stepId={step.id}
            />
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {!revealed && hasGatingBlocks ? (
          <>
            <Button onClick={validateStep} disabled={!canAdvance}>
              Valider
            </Button>
            {!canAdvance && (
              <p className="text-sm text-ink-muted">
                Complète les activités de cette étape pour continuer.
              </p>
            )}
          </>
        ) : (
          <Button onClick={goNext}>
            {isLastStep ? "Terminer la mission" : "Étape suivante"}
          </Button>
        )}
      </div>

      {stepIndex > 0 && !revealed && (
        <Card className="mt-8" animate={false}>
          <p className="text-ink-muted">
            Tu peux t&apos;arrêter ici et reprendre plus tard — ta progression est
            enregistrée.
          </p>
        </Card>
      )}
    </main>
  );
}
