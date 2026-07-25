# Pedagogy

## Learning model
The V1 uses a simple, defensible loop grounded in well-established ideas:
**retrieval + productive struggle + immediate feedback + transfer.**

Every mission follows the same rhythm (see `content-schema.md` for the block
types that implement it):

1. Short narrative hook.
2. Stated objective.
3. A situation / problem.
4. **First thinking with no AI** — a hypothesis Andy writes himself.
5. Interactive explanation (small, then act).
6. Practice activity.
7. Tutor interaction (Socratic by default).
8. Autonomous attempt.
9. Feedback.
10. Mini-check.
11. **Transfer** to a new case.
12. Andy writes the summary in his own words.
13. Progress recorded.
14. Invitation to stop or request one more mission.

Not every mission should feel identical — the engine supports many block types,
and universes vary the examples and narration.

## Why "think first"
The single most important pedagogical stance: **AI must not replace intellectual
effort that produces learning.** So the tutor asks for a hypothesis before it
helps, and several missions gate the "ask AI" step behind a written first thought.
This protects the very skills the product exists to build (Principle 2 & 4).

## Mastery, not completion
A skill is *observed*, not claimed. Each activity can emit `skillObservations`
(e.g. `verifies_before_trusting`, `reasons_before_answering`). Mastery is a
rolling estimate per skill (see `engine/mastery.ts`) that rises with successful,
low-hint, self-corrected performance and is dampened by answering too fast or
needing many hints. Mastery is used for gentle remediation, never for labelling.

## Feedback design
Feedback is specific, forward-looking, and tied to the skill: *what worked, one
thing to improve, and why it matters.* Never generic praise, never shaming.

## Skills taught in V1
Defined in `content/skills.ts`. Core set:
`understand_ai`, `reason_before_answering`, `define_objective`, `give_context`,
`iterate`, `verify_sources`, `spot_bias_and_fakes`, `decide_with_options`,
`build_project`, `explain_and_defend`.

## Anti-goals
No abstract quiz marathons. No infantilising tone. No "one true prompt formula" —
we teach a *method of thinking* that transfers, not a template.

## Assessment honesty
Observations are phrased factually (see `learning-events` and the parent
dashboard). We never produce a diagnosis, IQ measure, medical conclusion, or
psychological label. Acceptable: *"Andy checks his answers more often when a
checklist is offered."* Forbidden: *"Andy has a superior analytical profile."*
