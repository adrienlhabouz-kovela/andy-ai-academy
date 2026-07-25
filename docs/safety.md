# Safety

Andy is protected **by default**. Safety is enforced in code, not left to the
model or to content authors.

## The tutor must never
Ask for full name, address, or school; propose a meeting; encourage him to hide
anything; build a manipulative emotional bond; produce sexual, violent, or
dangerous content; give self-harm instructions; give personalised medical advice;
give real financial/investment instructions; facilitate anything illegal; propose
purchases; hand out unvalidated external links; or encourage publishing without a
parent.

## How it's enforced (`src/tutor/safety.ts`)
- **Inbound scan** of Andy's message: detects personal-data disclosure, distress
  signals, and requests that fall in a forbidden category.
- **Outbound scan** of the tutor turn: blocks forbidden content and links.
- On a trip: the message is replaced with a safe, kind response; `safetyStatus`
  is set to `caution` or `blocked`; a `safetyEvent` is recorded.

## Parental escalation
A simple mechanism can: interrupt an interaction, record a safety signal, offer
Andy to talk to his parent, and surface the event in the parent dashboard when
appropriate. Distress signals always suggest talking to a trusted adult.

## Data minimisation
Collect only what the pedagogy needs. We do **not** store full conversation
transcripts by default. We keep structured events, scores, hint counts, the
answers a mission needs, pedagogical summaries, and safety signals.

## Hard boundaries owned by code, not the model
Unlocking missions, changing scores, authorising publication, changing the PIN,
changing parental rules, launching external tools — all live in business code and
are unreachable by the tutor.

## Publishing
Any "publish/share" in V1 is **simulated**: it creates a `parentRequest` the
parent can review and approve/deny. No real external sharing happens.

## Links & network
No external links are surfaced to Andy. Tutor calls are server-side only. API
keys are never sent to the browser.
