# Decision Log

Chronological record of the decisions that shaped the V1, with the reasoning and
whether each is easy or costly to reverse.

## D1 — Local-first persistence instead of Supabase (V1)
**Decision:** persist through a `Repository` interface with a `localStorage`
implementation.
**Why:** the app must run offline with zero keys/backend for a personal V1; a DB
adds setup and secrets with no V1 benefit. The interface is the seam that matters.
**Reversibility:** *easy* — add a `SupabaseRepository` behind the same interface.

## D2 — Mock tutor is the default and is fully capable
**Decision:** ship the complete pedagogical tutor as a deterministic mock; real
providers are stubs behind the same interface.
**Why:** completeness without keys (acceptance #16/#17); deterministic behaviour is
testable and safe for a child.
**Reversibility:** *easy* — set `TUTOR_PROVIDER` + a key.

## D3 — Fixed, non-skippable mission order
**Decision:** progression is linear from level zero; the next mission unlocks only
on completion.
**Why:** the curriculum builds on itself; Principle + acceptance #3/#4.
**Reversibility:** *easy* — progression is a pure function.

## D4 — Missions as validated data, no CMS
**Decision:** missions are TS/Zod data; the engine never hard-codes one.
**Why:** add content without touching the engine (Principle 4/5); a CMS is out of
scope. **Reversibility:** *easy* to extend, *costly* to have skipped early — hence
done now.

## D5 — Think-before-AI as a hard gate
**Decision:** `reflection` blocks and the tutor ladder require a first thought
before help. **Why:** protects the core skills (Principle 2).
**Reversibility:** *easy* per-block.

## D6 — No streaks / random rewards / leaderboards / notifications
**Decision:** momentum comes from mastery, creation, progression only.
**Why:** Principle 7, and the Duolingo anti-pattern in `benchmark.md`.
**Reversibility:** n/a — we simply never build them.

## D7 — Publishing is simulated via parentRequest
**Decision:** "share" creates a parent-reviewable request; nothing leaves the app.
**Why:** Principle 8, acceptance #12. **Reversibility:** *easy* to extend later.

## D8 — Universes are cosmetic + example-level only
**Decision:** same curriculum, same difficulty; universe changes skin/examples.
**Why:** motivation without fragmenting content or fairness.
**Reversibility:** *easy*.

## D9 — No trend claim below 3 observations
**Decision:** `describeMastery` reports the observation count and says nothing
about regularity until at least 3 observations exist.
**Why:** found while running the app — after one good reflection the parent
dashboard read *"Réussite variable selon les activités. 1 observation."*, which
asserts an inconsistency we had not observed. That breaks our own rule against
over-interpretation (`pedagogy.md`).
**Reversibility:** *easy* — one constant.

## D10 — Show a lock reason once, and only observed skills
**Decision:** the map explains the lock on the first locked mission only; the
parent dashboard lists skills that have observations and summarises the rest.
**Why:** the visual audit showed 11 identical "termine la mission précédente"
lines and 10 identical "Pas encore d'observation." rows — repetition that buries
the signal (Principle 6, "what can we remove?").
**Reversibility:** *easy*.

## Audit findings and what we did (Phase 4)
Five readings were applied to the vertical slice. What actually changed:
1. **Parent reading** → misleading "variable" wording on thin evidence → **D9**.
2. **UX reading** → repeated lock text and empty skill rows → **D10**.
3. **Technical reading** → several blocks on one step can share option labels,
   which made the flow ambiguous to drive and to debug → added a stable
   `data-block-id` handle per rendered block.
4. **Child reading** → confirmed by running the mock tutor end-to-end: asking
   "Je ne sais pas, aide-moi" returns a request for his hypothesis, not an
   answer. Principle 2 holds in the built product, not just on paper.
5. **Pedagogical reading** → content tests now enforce that every mission has a
   reflection block and a summary block, so the "think first / say it in your
   own words" rhythm cannot be lost in a later content edit.

## Open assumptions / risks
- **A1:** localStorage is per-browser; moving iPad/browser loses local data until
  a backend exists. Documented in README as a known V1 limitation.
- **A2:** mock tutor cannot match a real model's nuance; acceptable for teaching
  the *method*. Real provider is a drop-in.
- **R1:** content quality is the product; the engine is deliberately simple so
  effort goes into missions and pedagogy.

## Honest self-scoring (V1, observable-only)
Filled at the end of the build in this same file — see "Build scoring" below.

### Build scoring
- Adaptation to Andy: **9** — non-infantilising tone, think-first gates, ~20-min
  missions. Needs real observation (see `andy-test-protocol.md`) to reach 9.5.
- UX clarity: **9** — one action per screen, big targets; not yet device-tested on
  a physical iPad.
- Safety: **9.5** — enforced in code, minimised data, simulated publishing.
- Pedagogy: **9** — retrieval + productive struggle + transfer, mastery from events.
- Visual quality: **9** — premium dark system + universe accents; no custom art.
- Healthy engagement: **9.5** — zero dark patterns by construction.
- Technical simplicity: **9.5** — four clean layers, no premature infra.
- Sensible evolvability: **9** — repository + provider seams; versioned content.
- Maintainability: **9** — typed, tested engine, documented.
- Overall coherence: **9**.
Nothing is scored 10. Physical-iPad and real-Andy testing are the main gaps.
