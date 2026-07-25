/**
 * Domain types — the shared vocabulary of the whole app.
 *
 * These are the shapes the engine, content, tutor, store and UI all agree on.
 * Runtime validation of the *content* subset lives in `schemas.ts` (Zod); these
 * TypeScript types are the compile-time mirror.
 */

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

export type SkillId =
  | "understand_ai"
  | "reason_before_answering"
  | "define_objective"
  | "give_context"
  | "iterate"
  | "verify_sources"
  | "spot_bias_and_fakes"
  | "decide_with_options"
  | "build_project"
  | "explain_and_defend";

export interface SkillDefinition {
  id: SkillId;
  label: string;
  description: string;
}

// ---------------------------------------------------------------------------
// Universes (cosmetic + example-level only; curriculum is identical)
// ---------------------------------------------------------------------------

export type UniverseId =
  | "lab"
  | "expedition"
  | "studio"
  | "quarter"
  | "arena";

export interface Universe {
  id: UniverseId;
  name: string;
  tagline: string;
  emoji: string;
  /** Flat solid accent, AA-verified on white both ways. */
  accent: string;
  /** Darker solid edge used for the tactile button bottom border. */
  accentDeep: string;
  /** Very light tint of the accent, for filled panels. */
  accentWash: string;
}

// ---------------------------------------------------------------------------
// Content: missions, steps, blocks
// ---------------------------------------------------------------------------

export type BlockType =
  | "narration"
  | "explanation"
  | "reflection"
  | "choice"
  | "ordering"
  | "openResponse"
  | "comparison"
  | "tutor"
  | "creation"
  | "summary"
  | "reward";

interface BlockBase {
  id: string;
  type: BlockType;
  /** optional blocks never gate step completion */
  optional?: boolean;
}

export interface NarrationBlock extends BlockBase {
  type: "narration";
  text: string;
  speaker?: string;
}

export interface ExplanationBlock extends BlockBase {
  type: "explanation";
  text: string;
  bullets?: string[];
}

export interface ReflectionBlock extends BlockBase {
  type: "reflection";
  /** the "think first, no AI" prompt */
  prompt: string;
  minChars: number;
  skill?: SkillId;
}

export interface ChoiceOption {
  id: string;
  label: string;
}

export interface ChoiceBlock extends BlockBase {
  type: "choice";
  prompt: string;
  options: ChoiceOption[];
  multiple: boolean;
  /** ids of correct options */
  correct: string[];
  explain: string;
  skill?: SkillId;
}

export interface OrderingBlock extends BlockBase {
  type: "ordering";
  prompt: string;
  items: ChoiceOption[];
  /** the correct sequence of option ids */
  correctOrder: string[];
  explain: string;
  skill?: SkillId;
}

export interface OpenResponseBlock extends BlockBase {
  type: "openResponse";
  prompt: string;
  minChars: number;
  /** any of these keywords present counts as "on track" (soft rubric) */
  rubricKeywords?: string[];
  skill?: SkillId;
}

export interface ComparisonBlock extends BlockBase {
  type: "comparison";
  prompt: string;
  optionLabels: string[];
  criteria: string[];
  /** Andy must pick one option and justify it */
  decisionPrompt: string;
  minChars: number;
  skill?: SkillId;
}

export interface TutorBlock extends BlockBase {
  type: "tutor";
  prompt: string;
  objective: string;
  skill?: SkillId;
}

export interface CreationField {
  id: string;
  label: string;
  placeholder: string;
  minChars: number;
  /** marks this field as describing the human contribution vs the AI's */
  contribution?: "human" | "ai";
}

export interface CreationBlock extends BlockBase {
  type: "creation";
  prompt: string;
  fields: CreationField[];
  /** which project field this creation feeds, e.g. "prototype" */
  projectSection: string;
  skill?: SkillId;
}

export interface SummaryBlock extends BlockBase {
  type: "summary";
  prompt: string;
  minChars: number;
}

export interface RewardBlock extends BlockBase {
  type: "reward";
  text: string;
}

export type Block =
  | NarrationBlock
  | ExplanationBlock
  | ReflectionBlock
  | ChoiceBlock
  | OrderingBlock
  | OpenResponseBlock
  | ComparisonBlock
  | TutorBlock
  | CreationBlock
  | SummaryBlock
  | RewardBlock;

export interface Step {
  id: string;
  title?: string;
  blocks: Block[];
}

export interface MissionReward {
  badgeId: string;
  label: string;
}

export interface Mission {
  id: string;
  version: string;
  order: number;
  chapter: 1 | 2 | 3 | 4;
  title: string;
  intro: string;
  targetMinutes: number;
  objectives: string[];
  skills: SkillId[];
  prerequisites: string[];
  steps: Step[];
  successCriteria: string[];
  reward: MissionReward;
}

// ---------------------------------------------------------------------------
// Progress & records (user data — persisted via the Repository)
// ---------------------------------------------------------------------------

export type MissionStatus =
  | "locked"
  | "available"
  | "in_progress"
  | "completed";

export interface MissionProgress {
  missionId: string;
  missionVersion: string;
  status: MissionStatus;
  currentStepIndex: number;
  startedAt?: string;
  completedAt?: string;
  hintsUsed: number;
  score?: number;
}

export interface MissionAttempt {
  id: string;
  missionId: string;
  missionVersion: string;
  stepId: string;
  blockId: string;
  answer: unknown;
  correct?: boolean;
  createdAt: string;
}

export type ObservationSignal = "positive" | "neutral" | "needs_support";

export interface SkillObservation {
  id: string;
  skillId: SkillId;
  missionId: string;
  missionVersion: string;
  signal: ObservationSignal;
  weight: number;
  createdAt: string;
}

export interface MasteryState {
  skillId: SkillId;
  level: number; // 0..1
  observationCount: number;
  updatedAt: string;
}

export interface TutorInteractionSummary {
  id: string;
  missionId: string;
  stepId: string;
  helpLevel: number;
  pedagogicalIntent: string;
  safetyStatus: SafetyStatus;
  createdAt: string;
}

export interface ProjectVersion {
  version: number;
  createdAt: string;
  whatAndyMade: string;
  whatAiHelpedWith: string;
  whatAndyLearned: string;
  whatToImprove: string;
  fields: Record<string, string>;
}

export interface Project {
  id: string;
  title: string;
  missionId: string;
  universeId: UniverseId;
  createdAt: string;
  currentVersion: number;
  versions: ProjectVersion[];
}

export type ParentRequestType = "extra_mission" | "publish_share";
export type ParentRequestStatus = "pending" | "approved" | "denied";

export interface ParentRequest {
  id: string;
  type: ParentRequestType;
  status: ParentRequestStatus;
  payload: Record<string, unknown>;
  createdAt: string;
  resolvedAt?: string;
}

export type SafetyStatus = "ok" | "caution" | "blocked";

export interface SafetyEvent {
  id: string;
  kind: string;
  detail: string;
  missionId?: string;
  createdAt: string;
  seenByParent: boolean;
}

export interface LearningEvent {
  id: string;
  type: string;
  missionId: string;
  missionVersion: string;
  data: Record<string, unknown>;
  createdAt: string;
}

export interface ChildProfile {
  id: string;
  displayName: string;
  universeId: UniverseId | null;
  createdAt: string;
  onboarded: boolean;
}

export interface ParentSettings {
  pinHash: string | null;
  tutorEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

/** The full persisted state (V1 local-first snapshot). */
export interface AppState {
  child: ChildProfile;
  parent: ParentSettings;
  progress: Record<string, MissionProgress>;
  attempts: MissionAttempt[];
  observations: SkillObservation[];
  mastery: Record<string, MasteryState>;
  tutorInteractions: TutorInteractionSummary[];
  projects: Project[];
  parentRequests: ParentRequest[];
  safetyEvents: SafetyEvent[];
  learningEvents: LearningEvent[];
}

// ---------------------------------------------------------------------------
// Tutor
// ---------------------------------------------------------------------------

export interface TutorContext {
  age: number;
  missionId: string;
  missionTitle: string;
  stepId: string;
  objective: string;
  skills: SkillId[];
  /** what Andy already tried / said, most recent last */
  previousAnswers: string[];
  hintsAlreadyGiven: number;
  masteryLevel: number; // 0..1 for the primary skill
  projectTitle?: string;
  /** Andy's latest message to the tutor */
  message: string;
  tutorEnabled: boolean;
}

export type PedagogicalIntent =
  | "ask_for_hypothesis"
  | "give_hint"
  | "give_example"
  | "explain_directly"
  | "ask_reformulation"
  | "check_transfer"
  | "encourage"
  | "safety_redirect";

export type RecommendedAction =
  | "await_attempt"
  | "await_reformulation"
  | "continue"
  | "talk_to_parent";

export interface TutorTurn {
  message: string;
  pedagogicalIntent: PedagogicalIntent;
  helpLevel: number; // position on the Socratic ladder (0..8)
  nextQuestion?: string;
  observedSkill?: SkillId;
  safetyStatus: SafetyStatus;
  recommendedAction: RecommendedAction;
}
