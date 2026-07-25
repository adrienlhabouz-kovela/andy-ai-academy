"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { getMission } from "@/content/missions";
import {
  evaluateBlock,
  isGatingBlock,
  isPassiveBlock,
  type BlockAnswer,
} from "@/engine/blocks";
import { canOpen } from "@/engine/progression";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { Mascot } from "@/components/Mascot";
import { Button, ErrorState, LoadingState, cx } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * The mission runner.
 *
 * One block on screen at a time. A step can hold four questions, but a
 * 10-year-old should never face four questions and a single "Valider" at the
 * bottom of a scroll — he answers one thing, sees immediately whether it
 * worked, and moves on. The engine still evaluates block by block; this is
 * purely how the UI paces it.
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

  const mission = getMission(params.missionId);

  const [stepIndex, setStepIndex] = useState(0);
  const [blockIndex, setBlockIndex] = useState(0);
  const [answer, setAnswer] = useState<BlockAnswer | undefined>();
  const [checked, setChecked] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [leaving, setLeaving] = useState(false);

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
  const block = step?.blocks[blockIndex];

  const evaluation = useMemo(
    () => (block ? evaluateBlock(block, answer) : undefined),
    [block, answer],
  );

  // Overall position, counted in blocks so the bar moves on every action.
  const progress = useMemo(() => {
    if (!mission) return 0;
    const total = mission.steps.reduce((sum, s) => sum + s.blocks.length, 0);
    const seen =
      mission.steps
        .slice(0, stepIndex)
        .reduce((sum, s) => sum + s.blocks.length, 0) + blockIndex;
    return total === 0 ? 0 : Math.min(1, (seen + 1) / total);
  }, [mission, stepIndex, blockIndex]);

  const handleAnswer = useCallback((next: BlockAnswer) => {
    setAnswer(next);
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

  if (!canOpen(state.progress, mission.id)) {
    return (
      <main className="pt-10">
        <ErrorState
          title="Mission verrouillée"
          message="Termine d'abord la mission précédente. Chaque mission s'appuie sur la précédente."
          onRetry={() => router.push("/parcours")}
        />
      </main>
    );
  }

  if (!step || !block) return <LoadingState />;

  const gating = isGatingBlock(block);
  const passive = isPassiveBlock(block) || block.type === "tutor";
  const isLastBlock = blockIndex === step.blocks.length - 1;
  const isLastStep = stepIndex === mission.steps.length - 1;
  const isVeryLast = isLastBlock && isLastStep;

  /** Check the current answer and show the reaction immediately. */
  function check() {
    if (!mission || !step || !block) return;
    const result = evaluateBlock(block, answer);
    if (!result.satisfied) return;

    recordAnswer({
      missionId: mission.id,
      stepId: step.id,
      block,
      answer:
        answer && answer.kind !== "acknowledged"
          ? (answer as { value: unknown }).value
          : true,
      correct: result.correct,
      skill: result.skill,
      signal: result.signal,
    });

    if (block.type === "creation" && answer?.kind === "fields") {
      saveProjectSection(mission.id, block.projectSection, answer.value);
    }
    setChecked(true);
  }

  function goNext() {
    if (!mission || !step) return;

    if (!isLastBlock) {
      setBlockIndex(blockIndex + 1);
    } else if (!isLastStep) {
      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);
      setBlockIndex(0);
      advanceStep(mission.id, nextStep);
    } else {
      completeMission(mission.id);
      router.push(`/mission/${mission.id}/resultat`);
      return;
    }
    setAnswer(undefined);
    setChecked(false);
    window.scrollTo({ top: 0 });
  }

  const showCheck = gating && !checked;
  const correct = evaluation?.correct;

  return (
    <main className="flex min-h-[92vh] flex-col">
      {/* Top bar: quit + a progress bar. Nothing else competes. */}
      <div className="mb-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => setLeaving(true)}
          aria-label="Quitter la mission"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-line-strong bg-card font-display text-xl text-ink-muted"
        >
          ✕
        </button>
        <div className="h-5 flex-1 overflow-hidden rounded-full border-2 border-line-strong bg-snow">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${Math.round(progress * 100)}%` }}
            role="progressbar"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progression de la mission"
          />
        </div>
      </div>

      {leaving && (
        <div className="mb-6 rounded-xl3 border-2 border-accent bg-accent-wash p-5 text-center shadow-flat">
          <p className="font-display text-lg font-semibold">
            Tu veux t&apos;arrêter ? C&apos;est enregistré, tu reprendras ici.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button onClick={() => router.push("/parcours")}>Oui, j&apos;arrête</Button>
            <Button variant="secondary" onClick={() => setLeaving(false)}>
              Je continue
            </Button>
          </div>
        </div>
      )}

      {/* The single activity */}
      <div key={`${step.id}-${block.id}`} className="animate-pop-in">
        <BlockRenderer
          block={block}
          answer={answer}
          onAnswer={handleAnswer}
          evaluation={evaluation}
          revealed={checked}
          missionId={mission.id}
          stepId={step.id}
        />
      </div>

      {/* The reaction: big, immediate, and always followed by one next action. */}
      {checked && gating && evaluation?.feedback && (
        <div
          aria-live="polite"
          className={cx(
            "mt-5 flex items-start gap-3 rounded-xl3 border-2 p-5 shadow-flat",
            correct === false
              ? "border-warn bg-warn-wash"
              : "border-correct bg-correct-wash",
          )}
        >
          <Mascot mood={correct === false ? "thinking" : "happy"} size={56} />
          <div>
            <p className="font-display text-lg font-bold">
              {correct === false
                ? "Pas tout à fait — regarde :"
                : correct === true
                  ? "Bien joué !"
                  : "C'est noté !"}
            </p>
            <p className="mt-1 text-ink">{evaluation.feedback}</p>
          </div>
        </div>
      )}

      {/* One action bar, always in the same place. */}
      <div className="sticky bottom-0 mt-auto bg-snow pb-4 pt-4">
        {showCheck ? (
          <Button full onClick={check} disabled={!evaluation?.satisfied}>
            Vérifier
          </Button>
        ) : (
          <Button full onClick={goNext}>
            {isVeryLast ? "Terminer la mission 🎉" : passive ? "Continuer" : "Suivant"}
          </Button>
        )}
      </div>
    </main>
  );
}
