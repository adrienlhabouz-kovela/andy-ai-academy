# AI Tutor

The tutor is a **coach**, not a search engine, not a general chatbot, not a human
friend, not an authoritarian teacher, and not an assistant that does the work for
Andy. It is an independent layer, decoupled from content, engine, and model
provider (`src/tutor/`).

## Provider abstraction
`TutorProvider` is an interface with one method, `respond(context) → TutorTurn`.
Implementations:
- **`mockProvider`** (default): deterministic, rule-based, offline, no key. Ships
  the full pedagogical behaviour so the app is complete without any API.
- **`anthropicProvider`** / **`openaiProvider`**: server-side stubs behind the
  same interface + schema. Wiring a real key is a later, isolated change.

`TUTOR_PROVIDER` env var selects the provider; calls happen only in the
`/api/tutor` route (server), so **keys never reach the browser**.

## The Socratic help ladder (default)
When Andy asks for help, the tutor:
1. checks what he already tried,
2. asks for his hypothesis,
3. pinpoints the blocker,
4. gives a first hint,
5. waits for an attempt,
6. offers a *different* example if needed,
7. explains directly only once that becomes useful,
8. asks him to reformulate,
9. checks transfer.

`helpLevel` advances along this ladder and is tracked per step so the tutor never
jumps straight to the answer on the first ask.

## When a direct answer is allowed
Simple definition; no prior thinking would help; Andy has already tried enough;
an immediate correction prevents a lasting confusion; or safety requires it.

## Context the tutor receives
age, mission, step, objective, target skills, useful previous answers, hints
already given, mastery level, current project, safety rules, expected format.

## Structured, schema-validated output (`TutorTurn`)
`message`, `pedagogicalIntent`, `helpLevel`, `nextQuestion?`, `observedSkill?`,
`safetyStatus`, `recommendedAction`. Output is validated with Zod; malformed
output is rejected and replaced by a safe fallback.

## What the model can never do
The model **cannot** unlock a mission, permanently change a score, authorise a
publication, change the PIN, change parental rules, or launch an external tool.
Those decisions belong to business code (`src/engine/`, `src/store/`). The tutor
only advises; the engine decides.

## Safety inside the tutor
Every inbound message and every generated turn passes through `tutor/safety.ts`
(see `safety.md`). A tripped rule downgrades `safetyStatus`, replaces the message
with a safe response, and records a `safetyEvent` for the parent.
