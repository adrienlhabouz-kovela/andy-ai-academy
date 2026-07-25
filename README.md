# Andy AI Academy

A personal app that teaches Andy (10) to **understand, use and direct** AI —
12 missions over four weeks, ending in a real project he built and can defend.

Built for iPad. Runs fully offline with a mock tutor: **no API key needed.**

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

That's it. The tutor runs in `mock` mode by default — the whole 12-mission
journey works with no keys, no backend and no network.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, strict |
| `npm test` | Unit tests (Vitest) — engine, tutor, safety, content |
| `npm run test:e2e` | Critical-path E2E (Playwright, iPad viewport) |
| `npm run screenshots` | Capture the main screens for a visual review |
| `npm run verify` | lint + typecheck + unit tests + build |

### Running the E2E tests

They need a Chromium build. If your environment already ships one, point at it:

```bash
PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e
```

Otherwise `npx playwright install chromium` once, then `npm run test:e2e`.

## Environment variables

None are required. Copy `.env.example` to `.env.local` only if you want a real
model instead of the mock tutor.

| Variable | Default | Meaning |
|---|---|---|
| `TUTOR_PROVIDER` | `mock` | `mock` \| `anthropic` \| `openai` |
| `ANTHROPIC_API_KEY` | — | Only if `TUTOR_PROVIDER=anthropic` |
| `OPENAI_API_KEY` | — | Only if `TUTOR_PROVIDER=openai` |

**Keys are server-side only.** The browser never sees them: all model calls go
through `POST /api/tutor`, which runs on the server.

## Architecture in one picture

```
UI (src/app, src/components)      ← renders blocks, holds no pedagogical logic
  ├── Engine (src/engine)         ← progression, mastery, answer evaluation
  ├── Tutor  (src/tutor)          ← provider interface + mock + safety
  └── Content (src/content)       ← 12 missions as versioned, Zod-validated data
      Store   (src/store)         ← Repository interface + localStorage impl
```

Four separated layers. The engine never depends on an AI provider; the model
never decides progression. Adding a mission is a content change, not an engine
change. Full detail in [`docs/architecture.md`](docs/architecture.md).

## Documentation

Start with the [product constitution](docs/product-constitution.md) — it decides
every trade-off in this repo.

| Doc | For |
|---|---|
| [product-constitution.md](docs/product-constitution.md) | The 9 non-negotiable principles |
| [product-brief.md](docs/product-brief.md) | Who this is for, what V1 is and isn't |
| [benchmark.md](docs/benchmark.md) | References, what we take/refuse/improve |
| [pedagogy.md](docs/pedagogy.md) | The learning model and why "think first" |
| [content-schema.md](docs/content-schema.md) | How to author a mission |
| [ai-tutor.md](docs/ai-tutor.md) | The Socratic ladder and provider seam |
| [safety.md](docs/safety.md) | What's blocked, and how it's enforced |
| [architecture.md](docs/architecture.md) | The four layers |
| [data-model.md](docs/data-model.md) | Entities and the persistence seam |
| [ux-system.md](docs/ux-system.md) | iPad rules, universes, accessibility |
| [acceptance-criteria.md](docs/acceptance-criteria.md) | The definition of done |
| [decision-log.md](docs/decision-log.md) | Decisions, trade-offs, self-scoring |
| [andy-test-protocol.md](docs/andy-test-protocol.md) | How to run the first 3 sessions |

## Adding a mission

1. Create `src/content/missions/mNN.ts` exporting a `Mission`.
2. Register it in `src/content/missions/index.ts`.

The catalogue is validated at load time (schema, gapless order, prerequisites
pointing backwards, unique block ids). A malformed mission fails loudly in
development rather than breaking a step in front of Andy. No engine change
needed — see [`docs/content-schema.md`](docs/content-schema.md).

## Known limitations (V1)

- **Local-only data.** Progress lives in `localStorage`, so it does not follow
  Andy across browsers or devices. The `Repository` interface is the seam for a
  future backend; nothing else would need to change.
- **The parent PIN is a local gate**, not a security boundary — it keeps a
  10-year-old out of the parent space. On a device someone else controls, the
  whole store is readable anyway. Real enforcement needs a server.
- **The mock tutor is rule-based.** It implements the full Socratic ladder and is
  deterministic and safe, but it cannot match a real model's nuance. Swapping in
  Anthropic or OpenAI is a config change; those adapters are written but were not
  exercised against live APIs in this build.
- **Not tested on physical iPad hardware.** E2E runs on Chromium at an iPad
  viewport with touch emulation, which validates layout and flow but not
  Safari-specific rendering.
- **Sharing is simulated.** "Share my project" creates a parent request; nothing
  ever leaves the device.
- **Benchmark is from general knowledge**, not live research — see the source
  note at the top of [`docs/benchmark.md`](docs/benchmark.md).

## Recommended next steps

1. Run the [Andy test protocol](docs/andy-test-protocol.md) for three sessions
   and log what actually happens before building anything new.
2. Test on a real iPad in both orientations.
3. Only then consider: a backend (`SupabaseRepository`), a real tutor provider,
   and mission 13+.

Propose the next level **after** observing real usage, not before.
