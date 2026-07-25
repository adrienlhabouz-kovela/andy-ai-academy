# Data Model

Logical separation matters more than table count. V1 stores everything locally
through a `Repository` interface (`src/store/repository.ts`); the shapes below map
1:1 to a future Supabase schema without changing call sites.

## Entities (V1)
- **childProfile** — `{ id, displayName, universeId, createdAt }`. One profile
  (Andy) in V1; the shape already supports several later.
- **parentSettings** — `{ pinHash, tutorEnabled, createdAt, updatedAt }`.
- **missionProgress** — per mission: `{ missionId, missionVersion, status
  (locked|available|in_progress|completed), currentStepIndex, startedAt?,
  completedAt?, hintsUsed, score? }`.
- **missionAttempt** — per step interaction: `{ id, missionId, missionVersion,
  stepId, blockId, answer, correct?, createdAt }`.
- **skillObservation** — `{ id, skillId, missionId, missionVersion, signal
  (positive|neutral|needs_support), weight, createdAt }`.
- **masteryState** — per skill: `{ skillId, level (0..1), observationCount,
  updatedAt }` (derived, cached).
- **tutorInteraction** — `{ id, missionId, stepId, helpLevel, pedagogicalIntent,
  safetyStatus, createdAt }` — **summary only, not full transcript**.
- **project** + **projectVersion** — the portfolio artifact (see below).
- **parentRequest** — `{ id, type (extra_mission|publish_share), status
  (pending|approved|denied), payload, createdAt, resolvedAt? }`.
- **safetyEvent** — `{ id, kind, detail, missionId?, createdAt, seenByParent }`.
- **learningEvent** — `{ id, type, missionId, missionVersion, data, createdAt }`
  — the append-only pedagogical journal.

## Static/config data (not user rows)
- **missions** / **missionVersions** — code-defined content (`src/content`).
- **skillDefinitions** — `src/content/skills.ts`.

## Project shape (portfolio)
`project { id, title, missionId, universeId, createdAt, currentVersion }`
`projectVersion { version, createdAt, whatAndyMade, whatAiHelpedWith,
whatAndyLearned, whatToImprove, fields }`.
The **human vs AI contribution is a first-class, required distinction.**

## Rules
- Every important event is timestamped and linked to a mission **version**.
- No psychological diagnosis, IQ, medical conclusion, or label is ever stored or
  derived.
- Data can be fully **exported** (JSON) or **deleted** from the parent space.

## Why local-first in V1
Zero-config, zero-key, private-by-default, and honest about scope. The repository
seam is the only thing that must be right now; the backend can follow.
