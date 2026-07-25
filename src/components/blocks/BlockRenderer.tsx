"use client";

import type { Block } from "@/domain/types";
import type { BlockAnswer, BlockEvaluation } from "@/engine/blocks";
import { Card, Pill, cx } from "@/components/ui";
import { Mascot, MascotSays } from "@/components/Mascot";
import { TutorPanel } from "./TutorPanel";

/**
 * Renders one block and reports the answer upward. Presentation only — whether
 * an answer is good enough is decided by the engine (src/engine/blocks.ts).
 */
export interface BlockProps {
  block: Block;
  answer: BlockAnswer | undefined;
  onAnswer(answer: BlockAnswer): void;
  evaluation?: BlockEvaluation;
  /** revealed after Andy validates the step */
  revealed: boolean;
  missionId: string;
  stepId: string;
}

const TEXTAREA_CLASS =
  "w-full rounded-2xl border-2 border-line-strong bg-snow p-4 text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none";

/**
 * Writing hint. Deliberately not a live character countdown: on a "write your
 * own idea" prompt, a quota reads like a school exercise and starts at
 * "you already owe me 40 characters". We stay silent until Andy has started,
 * then simply confirm when it's enough.
 */
function writingHint(value: string, minChars: number): string | null {
  const length = value.trim().length;
  if (length === 0) return null;
  if (length >= minChars) return "C'est bon, tu peux continuer.";
  return "Continue, développe un peu ton idée…";
}

export function BlockRenderer(props: BlockProps) {
  const { block } = props;

  switch (block.type) {
    case "narration":
      return (
        <MascotSays mood="idle">
          {block.speaker && (
            <p className="mb-1 font-display text-sm font-semibold uppercase tracking-wider text-accent">
              {block.speaker}
            </p>
          )}
          <p className="text-lg leading-relaxed text-ink">{block.text}</p>
        </MascotSays>
      );

    case "explanation":
      return (
        <Card>
          <p className="font-display text-xl font-bold leading-snug">{block.text}</p>
          {block.bullets && (
            <ul className="mt-5 space-y-3">
              {block.bullets.map((b, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-2xl border-2 border-line-strong bg-snow p-4"
                >
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent font-display text-sm font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <span className="text-ink">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      );

    case "reward":
      return (
        <Card tone="accent" className="text-center">
          <Mascot mood="cheer" size={96} className="mx-auto" />
          <p className="mt-4 font-display text-xl font-bold leading-snug">{block.text}</p>
        </Card>
      );

    case "reflection":
      return <ReflectionBlockView {...props} />;
    case "choice":
      return <ChoiceBlockView {...props} />;
    case "ordering":
      return <OrderingBlockView {...props} />;
    case "openResponse":
      return <OpenResponseBlockView {...props} />;
    case "comparison":
      return <ComparisonBlockView {...props} />;
    case "creation":
      return <CreationBlockView {...props} />;
    case "summary":
      return <SummaryBlockView {...props} />;
    case "tutor":
      return <TutorPanel {...props} />;
    default:
      return null;
  }
}

// --- Reflection (think first, no AI) ----------------------------------------

function ReflectionBlockView({ block, answer, onAnswer }: BlockProps) {
  if (block.type !== "reflection") return null;
  const value = answer?.kind === "text" ? answer.value : "";

  return (
    <Card className="border-accent">
      <div className="mb-3 flex items-center gap-2">
        <Pill tone="accent">Réfléchis d&apos;abord — sans IA</Pill>
      </div>
      <label htmlFor={block.id} className="block text-lg font-medium">
        {block.prompt}
      </label>
      <textarea
        id={block.id}
        className={cx(TEXTAREA_CLASS, "mt-4 min-h-[7.5rem]")}
        value={value}
        placeholder="Ton idée, même si tu n'es pas sûr…"
        onChange={(e) => onAnswer({ kind: "text", value: e.target.value })}
      />
      <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
        {writingHint(value, block.minChars)}
      </p>
    </Card>
  );
}

// --- Choice ------------------------------------------------------------------

function ChoiceBlockView({ block, answer, onAnswer, revealed }: BlockProps) {
  if (block.type !== "choice") return null;
  const selected = answer?.kind === "choice" ? answer.value : [];
  const openChoice = block.correct.length === block.options.length;

  function toggle(id: string) {
    if (revealed) return;
    if (block.type !== "choice") return;
    if (block.multiple) {
      const next = selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id];
      onAnswer({ kind: "choice", value: next });
    } else {
      onAnswer({ kind: "choice", value: [id] });
    }
  }

  return (
    <div>
      <p className="font-display text-xl font-bold leading-snug">{block.prompt}</p>
      {block.multiple && (
        <p className="mt-1 font-display text-sm font-semibold text-accent">
          Tu peux en choisir plusieurs
        </p>
      )}
      <div className="mt-5 grid gap-3">
        {block.options.map((option, i) => {
          const isSelected = selected.includes(option.id);
          const isCorrect = block.correct.includes(option.id);
          // After checking, mark the right answer and Andy's wrong pick only.
          const showRight = revealed && !openChoice && isCorrect;
          const showWrong = revealed && !openChoice && isSelected && !isCorrect;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggle(option.id)}
              aria-pressed={isSelected}
              disabled={revealed}
              className={cx(
                "pressable flex min-h-[4.5rem] w-full items-center gap-4 rounded-xl3 border-2 p-4 text-left shadow-flat",
                "disabled:cursor-default",
                showRight
                  ? "border-correct bg-correct-wash [--shadow-color:#15803D]"
                  : showWrong
                    ? "border-wrong bg-wrong-wash [--shadow-color:#BE123C]"
                    : isSelected
                      ? "border-accent bg-accent-wash [--shadow-color:var(--accent-deep)]"
                      : "border-line-strong bg-card",
              )}
            >
              {/* A letter badge is faster to aim at than a small checkbox. */}
              <span
                aria-hidden
                className={cx(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2",
                  "font-display text-lg font-bold",
                  showRight
                    ? "border-correct bg-correct text-white"
                    : showWrong
                      ? "border-wrong bg-wrong text-white"
                      : isSelected
                        ? "border-accent-deep bg-accent text-white"
                        : "border-line-strong bg-snow text-ink-muted",
                )}
              >
                {showRight ? "✓" : showWrong ? "✕" : String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1 text-[1.05rem] leading-snug text-ink">
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// --- Ordering ----------------------------------------------------------------

function OrderingBlockView({ block, answer, onAnswer, evaluation, revealed }: BlockProps) {
  if (block.type !== "ordering") return null;
  // Start from the authored order so the list is always fully populated;
  // Andy reorders with up/down controls (reliable on touch, no drag needed).
  const current =
    answer?.kind === "ordering" && answer.value.length === block.items.length
      ? answer.value
      : block.items.map((i) => i.id);

  function move(index: number, delta: number) {
    if (revealed) return;
    const next = [...current];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const a = next[index] as string;
    const b = next[target] as string;
    next[index] = b;
    next[target] = a;
    onAnswer({ kind: "ordering", value: next });
  }

  return (
    <Card>
      <p className="text-lg font-medium">{block.prompt}</p>
      <p className="mt-1 text-sm text-ink-muted">
        Utilise les flèches pour remettre dans l&apos;ordre.
      </p>
      <ol className="mt-4 space-y-3">
        {current.map((id, index) => {
          const item = block.items.find((i) => i.id === id);
          const inRightPlace = revealed && block.correctOrder[index] === id;
          return (
            <li
              key={id}
              className={cx(
                "flex items-center gap-3 rounded-2xl border px-4 py-3",
                inRightPlace
                  ? "border-correct bg-correct-wash"
                  : revealed
                    ? "border-wrong bg-wrong-wash"
                    : "border-line-strong bg-snow",
              )}
            >
              <span className="w-6 shrink-0 text-center font-semibold text-accent">
                {index + 1}
              </span>
              <span className="flex-1 text-ink-muted">{item?.label}</span>
              <span className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={revealed || index === 0}
                  aria-label={`Monter ${item?.label ?? ""}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-snow disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={revealed || index === current.length - 1}
                  aria-label={`Descendre ${item?.label ?? ""}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-snow disabled:opacity-30"
                >
                  ↓
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      {revealed && evaluation?.feedback && <Feedback evaluation={evaluation} />}
    </Card>
  );
}

// --- Open response -----------------------------------------------------------

function OpenResponseBlockView({ block, answer, onAnswer, evaluation, revealed }: BlockProps) {
  if (block.type !== "openResponse") return null;
  const value = answer?.kind === "text" ? answer.value : "";

  return (
    <Card>
      <label htmlFor={block.id} className="block text-lg font-medium">
        {block.prompt}
      </label>
      <textarea
        id={block.id}
        className={cx(TEXTAREA_CLASS, "mt-4 min-h-[8.5rem]")}
        value={value}
        placeholder="Explique ton raisonnement…"
        onChange={(e) => onAnswer({ kind: "text", value: e.target.value })}
      />
      <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
        {writingHint(value, block.minChars)}
      </p>
      {revealed && evaluation?.feedback && <Feedback evaluation={evaluation} />}
    </Card>
  );
}

// --- Comparison --------------------------------------------------------------

function ComparisonBlockView({ block, answer, onAnswer, evaluation, revealed }: BlockProps) {
  if (block.type !== "comparison") return null;
  const value =
    answer?.kind === "comparison" ? answer.value : { choice: "", justification: "" };

  return (
    <Card>
      <p className="text-lg font-medium">{block.prompt}</p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[30rem] border-separate border-spacing-y-2 text-left">
          <thead>
            <tr className="text-sm text-ink-muted">
              <th className="pr-3 font-medium">Option</th>
              {block.criteria.map((c) => (
                <th key={c} className="px-3 font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.optionLabels.map((label) => (
              <tr key={label}>
                <td className="rounded-l-xl bg-snow p-3 font-medium">{label}</td>
                {block.criteria.map((c) => (
                  <td key={c} className="bg-snow p-3 text-ink-muted">
                    à toi de juger
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <fieldset className="mt-5">
        <legend className="font-medium">{block.decisionPrompt}</legend>
        <div className="mt-3 grid gap-2.5">
          {block.optionLabels.map((label) => (
            <button
              key={label}
              type="button"
              disabled={revealed}
              aria-pressed={value.choice === label}
              onClick={() => onAnswer({ kind: "comparison", value: { ...value, choice: label } })}
              className={cx(
                "tap rounded-2xl border px-5 py-3 text-left transition",
                value.choice === label
                  ? "border-accent bg-accent-wash"
                  : "border-line-strong bg-snow",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <textarea
          className={cx(TEXTAREA_CLASS, "mt-4 min-h-[7rem]")}
          value={value.justification}
          placeholder="Pourquoi ce choix ? Utilise tes critères…"
          aria-label="Justification de ton choix"
          onChange={(e) =>
            onAnswer({ kind: "comparison", value: { ...value, justification: e.target.value } })
          }
        />
      </fieldset>
      {revealed && evaluation?.feedback && <Feedback evaluation={evaluation} />}
    </Card>
  );
}

// --- Creation (feeds the portfolio) ------------------------------------------

function CreationBlockView({ block, answer, onAnswer, evaluation, revealed }: BlockProps) {
  if (block.type !== "creation") return null;
  const values = answer?.kind === "fields" ? answer.value : {};

  return (
    <Card className="border-accent">
      <div className="mb-3">
        <Pill tone="accent">Ton projet</Pill>
      </div>
      <p className="text-lg font-medium">{block.prompt}</p>
      <div className="mt-5 space-y-5">
        {block.fields.map((field) => {
          const fieldValue = values[field.id] ?? "";
          return (
            <div key={field.id}>
              <label
                htmlFor={`${block.id}-${field.id}`}
                className="flex flex-wrap items-center gap-2 font-medium"
              >
                {field.label}
                {field.contribution === "ai" && <Pill tone="warning">part de l&apos;IA</Pill>}
                {field.contribution === "human" && <Pill tone="success">ta part</Pill>}
              </label>
              <textarea
                id={`${block.id}-${field.id}`}
                className={cx(TEXTAREA_CLASS, "mt-2 min-h-[5rem]")}
                value={fieldValue}
                placeholder={field.placeholder}
                onChange={(e) =>
                  onAnswer({
                    kind: "fields",
                    value: { ...values, [field.id]: e.target.value },
                  })
                }
              />
              {writingHint(fieldValue, field.minChars) && (
                <p className="mt-1 text-sm text-ink-muted">
                  {writingHint(fieldValue, field.minChars)}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {revealed && evaluation?.feedback && <Feedback evaluation={evaluation} />}
    </Card>
  );
}

// --- Summary -----------------------------------------------------------------

function SummaryBlockView({ block, answer, onAnswer }: BlockProps) {
  if (block.type !== "summary") return null;
  const value = answer?.kind === "text" ? answer.value : "";

  return (
    <Card>
      <div className="mb-3">
        <Pill>À toi de résumer</Pill>
      </div>
      <label htmlFor={block.id} className="block text-lg font-medium">
        {block.prompt}
      </label>
      <textarea
        id={block.id}
        className={cx(TEXTAREA_CLASS, "mt-4 min-h-[7rem]")}
        value={value}
        placeholder="Avec tes propres mots…"
        onChange={(e) => onAnswer({ kind: "text", value: e.target.value })}
      />
      <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
        {writingHint(value, block.minChars)}
      </p>
    </Card>
  );
}

// --- Feedback ----------------------------------------------------------------

function Feedback({ evaluation }: { evaluation: BlockEvaluation }) {
  const tone =
    evaluation.correct === false
      ? "border-warn bg-warn-wash"
      : "border-correct bg-correct-wash";
  return (
    <div className={cx("mt-4 rounded-2xl border p-4", tone)} aria-live="polite">
      <p className="text-ink-muted">{evaluation.feedback}</p>
    </div>
  );
}
