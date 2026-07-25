# Benchmark — references and applied decisions

> **Source note.** This benchmark is written from general product knowledge as of
> the author's training, **not** from live browsing during this build. Treat
> specific claims about any product's current features as *approximate and
> unverified* — they may have changed. Nothing here should be presented to Andy
> or a parent as verified fact. Where a decision depends on a detail, we chose the
> conservative reading. Live web access was not used to confirm these entries.

For each reference: what we **take**, **refuse**, **improve**, and the
**differentiation** it points to.

## Khan Academy / Khanmigo
- **Take:** mastery-based progression; a tutor that asks questions instead of
  handing answers; parent visibility.
- **Refuse:** breadth over depth; a tutor tuned for homework completion.
- **Improve:** make "think first" a hard gate, not a suggestion; keep sessions to
  ~20 min instead of open-ended.

## Scratch / MIT App Inventor
- **Take:** learn-by-building; a real artifact at the end; pride of authorship.
- **Refuse:** blank-canvas overwhelm for a first run; steep setup.
- **Improve:** scaffold the *first* project tightly (mission 10–12) so building
  feels achievable in minutes.

## Machine Learning for Kids / Day of AI / Code.org
- **Take:** age-appropriate mental models of training data, prediction, bias.
- **Refuse:** tool-specific tutorials that age out quickly.
- **Improve:** teach the *concept* (data → model → prediction, hallucination,
  verification) so it survives model changes.

## Duolingo
- **Take:** tight loop, clear next action, gentle momentum.
- **Refuse:** streak guilt, random rewards, notification pressure, leaderboards —
  these violate our Principle 7 outright.
- **Improve:** momentum from *mastery and creation*, never from loss-aversion.

## Brilliant
- **Take:** interactive, active problem-solving over passive video; short punchy
  explanations.
- **Refuse:** dense text walls.
- **Improve:** every explanation is followed by an action within one screen.

## Minecraft Education / LEGO Education
- **Take:** playful, credible, "serious fun"; universes/worlds as motivation.
- **Refuse:** heavy install / classroom management overhead.
- **Improve:** universes re-skin examples and narration but never change the
  curriculum or difficulty.

## Differentiation space (where we intend to win)
1. **Think-before-AI as a mechanic**, not a slogan.
2. **Human-vs-AI contribution made explicit** in every project.
3. **Durable skills** framing ("still useful if AI is 100× stronger").
4. **Honest safety** that is visible to the parent, not buried.
5. **Non-infantilising tone** for a genuinely bright 10-year-old.

## Decisions applied to V1
- Mastery per skill, observed from real events (not self-report). → `engine/`
- Fixed mission order from level zero; no skipping. → `engine/progression.ts`
- Tutor defaults to a Socratic help ladder; direct answers only under named
  conditions. → `ai-tutor.md`
- No streaks, no random rewards, no leaderboards, no notifications. → UI.
- Universes affect examples/skin/narration only. → `content/universes.ts`
