/**
 * Zod schemas for the *content* layer. Missions are data, so we validate them at
 * load time — a malformed mission fails loudly during development instead of
 * breaking a step for Andy. The tutor's structured output is validated too.
 */
import { z } from "zod";

export const skillIdSchema = z.enum([
  "understand_ai",
  "reason_before_answering",
  "define_objective",
  "give_context",
  "iterate",
  "verify_sources",
  "spot_bias_and_fakes",
  "decide_with_options",
  "build_project",
  "explain_and_defend",
]);

const choiceOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
});

const blockBase = { id: z.string().min(1), optional: z.boolean().optional() };

const narrationBlock = z.object({
  ...blockBase,
  type: z.literal("narration"),
  text: z.string().min(1),
  speaker: z.string().optional(),
});

const explanationBlock = z.object({
  ...blockBase,
  type: z.literal("explanation"),
  text: z.string().min(1),
  bullets: z.array(z.string()).optional(),
});

const reflectionBlock = z.object({
  ...blockBase,
  type: z.literal("reflection"),
  prompt: z.string().min(1),
  minChars: z.number().int().positive(),
  skill: skillIdSchema.optional(),
});

// Note: cross-field integrity (correct ids exist, order covers every item) is
// checked in the mission loader, not with .refine() — a discriminated union
// cannot contain ZodEffects members.
const choiceBlock = z.object({
  ...blockBase,
  type: z.literal("choice"),
  prompt: z.string().min(1),
  options: z.array(choiceOptionSchema).min(2),
  multiple: z.boolean(),
  correct: z.array(z.string()).min(1),
  explain: z.string().min(1),
  skill: skillIdSchema.optional(),
});

const orderingBlock = z.object({
  ...blockBase,
  type: z.literal("ordering"),
  prompt: z.string().min(1),
  items: z.array(choiceOptionSchema).min(2),
  correctOrder: z.array(z.string()).min(2),
  explain: z.string().min(1),
  skill: skillIdSchema.optional(),
});

const openResponseBlock = z.object({
  ...blockBase,
  type: z.literal("openResponse"),
  prompt: z.string().min(1),
  minChars: z.number().int().positive(),
  rubricKeywords: z.array(z.string()).optional(),
  skill: skillIdSchema.optional(),
});

const comparisonBlock = z.object({
  ...blockBase,
  type: z.literal("comparison"),
  prompt: z.string().min(1),
  optionLabels: z.array(z.string()).min(2),
  criteria: z.array(z.string()).min(1),
  decisionPrompt: z.string().min(1),
  minChars: z.number().int().positive(),
  skill: skillIdSchema.optional(),
});

const tutorBlock = z.object({
  ...blockBase,
  type: z.literal("tutor"),
  prompt: z.string().min(1),
  objective: z.string().min(1),
  skill: skillIdSchema.optional(),
});

const creationFieldSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  placeholder: z.string(),
  minChars: z.number().int().nonnegative(),
  contribution: z.enum(["human", "ai"]).optional(),
});

const creationBlock = z.object({
  ...blockBase,
  type: z.literal("creation"),
  prompt: z.string().min(1),
  fields: z.array(creationFieldSchema).min(1),
  projectSection: z.string().min(1),
  skill: skillIdSchema.optional(),
});

const summaryBlock = z.object({
  ...blockBase,
  type: z.literal("summary"),
  prompt: z.string().min(1),
  minChars: z.number().int().positive(),
});

const rewardBlock = z.object({
  ...blockBase,
  type: z.literal("reward"),
  text: z.string().min(1),
});

export const blockSchema = z.discriminatedUnion("type", [
  narrationBlock,
  explanationBlock,
  reflectionBlock,
  choiceBlock,
  orderingBlock,
  openResponseBlock,
  comparisonBlock,
  tutorBlock,
  creationBlock,
  summaryBlock,
  rewardBlock,
]);

export const stepSchema = z.object({
  id: z.string().min(1),
  title: z.string().optional(),
  blocks: z.array(blockSchema).min(1),
});

export const missionSchema = z.object({
  id: z.string().min(1),
  version: z.string().min(1),
  order: z.number().int().min(1).max(12),
  chapter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  title: z.string().min(1),
  intro: z.string().min(1),
  targetMinutes: z.number().int().min(10).max(30),
  objectives: z.array(z.string()).min(1),
  skills: z.array(skillIdSchema).min(1),
  prerequisites: z.array(z.string()),
  steps: z.array(stepSchema).min(1),
  successCriteria: z.array(z.string()).min(1),
  reward: z.object({ badgeId: z.string().min(1), label: z.string().min(1) }),
});

export const missionListSchema = z.array(missionSchema);

// --- Tutor structured output -----------------------------------------------

export const safetyStatusSchema = z.enum(["ok", "caution", "blocked"]);

export const tutorTurnSchema = z.object({
  message: z.string().min(1),
  pedagogicalIntent: z.enum([
    "ask_for_hypothesis",
    "give_hint",
    "give_example",
    "explain_directly",
    "ask_reformulation",
    "check_transfer",
    "encourage",
    "safety_redirect",
  ]),
  helpLevel: z.number().int().min(0).max(8),
  nextQuestion: z.string().optional(),
  observedSkill: skillIdSchema.optional(),
  safetyStatus: safetyStatusSchema,
  recommendedAction: z.enum([
    "await_attempt",
    "await_reformulation",
    "continue",
    "talk_to_parent",
  ]),
});

export const tutorContextSchema = z.object({
  age: z.number().int().positive(),
  missionId: z.string().min(1),
  missionTitle: z.string().min(1),
  stepId: z.string().min(1),
  objective: z.string().min(1),
  skills: z.array(skillIdSchema),
  previousAnswers: z.array(z.string()),
  hintsAlreadyGiven: z.number().int().nonnegative(),
  masteryLevel: z.number().min(0).max(1),
  projectTitle: z.string().optional(),
  message: z.string(),
  tutorEnabled: z.boolean(),
});
