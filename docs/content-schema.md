# Content Schema

Missions are **data**, validated at load time with Zod (`src/domain/schemas.ts`).
The learning engine reads this data; it never hard-codes a mission. A new mission
can be added by adding one content file — no engine change.

## Mission (top level)
| Field | Meaning |
|---|---|
| `id` | Stable string id, e.g. `m01-human-program-ai`. |
| `version` | Content version (semver-ish). Bump on meaningful edits. |
| `order` | 1..12. Enforces the fixed path. |
| `chapter` | 1..4. |
| `title` | Short, non-babyish. |
| `targetMinutes` | 15–22. |
| `objectives` | String list, learner-facing. |
| `skills` | Skill ids this mission targets. |
| `prerequisites` | Mission ids that must be complete first. |
| `steps` | Ordered list of steps (the mission body). |
| `successCriteria` | Human-readable completion criteria. |
| `reward` | Badge id + label granted on completion. |

## Step
A step groups one or more **blocks** and represents one screen-worth of activity.
`{ id, title?, blocks: Block[] }`.

## Block (discriminated union on `type`)
Supported in V1:

- `narration` — short story text (`text`, optional `speaker`).
- `explanation` — a small teaching card (`text`, optional `bullets`).
- `reflection` — **no-AI first thought**; open text Andy must write
  (`prompt`, `minChars`, `skill`). Gates progress.
- `choice` — single or multiple choice (`prompt`, `options[]`, `multiple`,
  `correct[]`, `explain`). Emits observation on correctness.
- `ordering` — arrange items in the right order (`prompt`, `items[]`,
  `correctOrder[]`).
- `openResponse` — free answer graded by simple rubric keywords
  (`prompt`, `minChars`, `rubricKeywords?`, `skill`).
- `comparison` — compare options against criteria to produce a decision
  (`prompt`, `optionLabels[]`, `criteria[]`).
- `tutor` — invites a tutor exchange for this objective (`prompt`,
  `objective`, `skill`). Uses the Socratic ladder.
- `creation` — a structured builder for the project (`fields[]`) whose result
  is stored on the project.
- `summary` — Andy writes what he learned (`prompt`, `minChars`).
- `reward` — closing celebration card (sober).

Every block may set `optional: true`. Blocks that gate progress
(`reflection`, required `choice`/`ordering`/`openResponse`/`summary`) must be
satisfied before the step can be completed.

## Emitted data
- `missionAttempts` / `missionProgress` — from the engine.
- `skillObservations` — from blocks that carry a `skill`.
- `learningEvents` — timestamped, linked to `missionId` + `missionVersion`.
- `projects` / `projectVersions` — from `creation` blocks (missions 10–12).

## Versioning rule
Every important event stores the mission `version` it was produced against, so a
later content edit never silently rewrites history.
