# UX System

Designed for a bright 10-year-old on an iPad. Not babyish, not school-ish, not
cluttered, not cold, not a professional dashboard. Target feel: **premium, clear,
narrative, lightly futuristic, warm, tactile, alive, credible, stimulating.**

## Interaction structure — built for a child, not a reader

The biggest UX lesson of this build: flat colour and a rounded font are not
enough. A page of stacked text cards with one "Valider" at the bottom is an
adult document, whatever colour it is. The structure had to change too.

- **One thing per screen.** A step may hold four questions; the runner shows
  them one at a time. Answer → immediate reaction → one next action.
- **Instant feedback, with a face.** Bit (the mascot) reacts before any text is
  read. Right and wrong are colour, icon and expression, not a sentence.
- **The path, not a list.** `/parcours` is a winding road of big circular nodes
  linked by solid segments. Position and shape say "you are here, that is next,
  those are locked" without reading.
- **One fixed action bar.** The primary button is always full width at the
  bottom of the mission screen, in the same place every time.
- **Icon-first bottom navigation.** Thumb-reachable, no text links in a header.
  Hidden during a mission so nothing competes with the activity.
- **Letter badges (A/B/C)** on answers: a bigger, more aimable target than a
  checkbox, and it gives Andy a way to name an answer out loud.

## Layout & touch (iPad-first)
- Touch-first; **portrait and landscape** both supported.
- Large, comfortable tap targets (min 44px, most ≥56px).
- **No hover-only interactions.** No tiny text (base ≥17px).
- One clear main action per screen.
- Simple navigation; keyboard handled properly (no covered inputs).
- Explicit **loading** and **error** states on every async surface.

## Accessibility
- Sufficient contrast (dark surfaces + bright accent, checked for AA on text).
- Respects `prefers-reduced-motion` (animations disabled when set).
- Focus-visible outlines; semantic buttons/labels; `aria-live` for tutor replies.

## Universes
Five: futuristic lab, science expedition, creation studio, entrepreneurs'
quarter, games & systems arena. Andy picks one; the **curriculum is identical**.
A universe only changes examples, some illustration/emoji, narration flavour,
reward wording, and the accent color (via CSS variables). Defined in
`src/content/universes.ts`.

## Color & typography — flat, light, warm
Fully specified in `design-benchmark.md`, which documents the research and the
measured contrast behind every value. Summary:

- **Flat only.** No gradients, no blur, no glow. Solid fills.
- **Light warm base** (`#FFFCF7`) with white cards — the dominant pattern in
  successful children's apps, and readable on a glossy screen in daylight.
- **Per-universe accent** as a solid colour via `--accent` / `--accent-deep` /
  `--accent-wash`. Every accent is verified >= 4.5:1 both as white-on-accent and
  accent-on-white.
- **Fredoka** for display, **Nunito** for reading, self-hosted at build time.
  Rounded and warm without the one-storey `a`/`g` of infant fonts, which would
  be condescending at 10.
- Base font size **18px**.

## Depth
One primitive: a **solid offset edge** (`0 4px 0`), never a blurred shadow.
Buttons physically press down onto that edge on touch. This reads as tactile on
a touch screen and removed two real iOS Safari risks along the way
(`background-attachment: fixed` and unprefixed `backdrop-filter`).

## Motion
Subtle: `pop-in` on cards, a 60ms press on buttons. Nothing that blocks
interaction. All motion gated behind reduced-motion preference.

## Components
Reusable primitives in `src/components/ui` (Button, Card, ProgressBar, Pill,
PinPad) and block renderers in `src/components/blocks`. Visual components hold no
critical pedagogical logic.

## Tone of copy
Direct, respectful, curious. Speaks *with* Andy, not *down* to him. Celebrates
mastery and creation, never manufactures urgency or guilt.
