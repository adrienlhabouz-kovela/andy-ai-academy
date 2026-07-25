# UX System

Designed for a bright 10-year-old on an iPad. Not babyish, not school-ish, not
cluttered, not cold, not a professional dashboard. Target feel: **premium, clear,
narrative, lightly futuristic, warm, tactile, alive, credible, stimulating.**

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

## Color & theme
A dark, premium base with a per-universe accent applied through
`--accent` / `--accent-soft` CSS variables. This keeps one design system while
letting the world feel personal.

## Motion
Subtle: `pop-in` on cards, gentle transitions. Nothing that blocks interaction.
All motion gated behind reduced-motion preference.

## Components
Reusable primitives in `src/components/ui` (Button, Card, ProgressBar, Pill,
PinPad) and block renderers in `src/components/blocks`. Visual components hold no
critical pedagogical logic.

## Tone of copy
Direct, respectful, curious. Speaks *with* Andy, not *down* to him. Celebrates
mastery and creation, never manufactures urgency or guilt.
