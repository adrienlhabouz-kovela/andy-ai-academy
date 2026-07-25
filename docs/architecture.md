# Architecture

Four clearly separated layers. The point is a clean seam between **content**,
**engine**, **tutor**, and **UI**, so the product can grow through better content
and data rather than more infrastructure.

```
┌───────────────────────────────────────────────┐
│ UI (src/app, src/components)                    │  Next.js App Router, React, Tailwind
│  - renders blocks, reads progress               │
│  - holds NO critical pedagogical logic          │
└───────────────▲───────────────▲─────────────────┘
                │               │
        ┌───────┴──────┐ ┌──────┴───────────┐
        │ Engine        │ │ Tutor            │
        │ src/engine    │ │ src/tutor        │
        │  progression  │ │  provider iface  │
        │  mastery      │ │  mock/anthropic  │
        │  events       │ │  safety          │
        └───────▲───────┘ └──────▲───────────┘
                │                 │
        ┌───────┴─────────────────┴───────┐
        │ Content (src/content)            │  versioned mission data + Zod schemas
        │ Store (src/store)                │  repository interface + local impl
        └──────────────────────────────────┘
```

## Layer 1 — Learning engine (`src/engine`)
Missions, steps, answers, validation, hints, mastery, remediation, progression.
**No direct dependency on any AI provider.** Pure functions where possible, so it
is unit-testable in isolation (`src/engine/*.test.ts`).

## Layer 2 — Content (`src/content`)
Missions as versioned structured data validated by Zod. Adding/editing a mission
does not touch the engine. **No CMS in V1.**

## Layer 3 — Tutor (`src/tutor`)
Independent of content, engine, and model. A `TutorProvider` interface enables
Anthropic / OpenAI / mock. Pedagogical decisions and progression are **never**
delegated to the model.

## Layer 4 — UI (`src/app`, `src/components`)
Consumes engine, content, progress, and the tutor's framed replies. Critical
pedagogical logic does not live inside visual components.

## Persistence choice (V1)
V1 persists to the browser via a `Repository` interface with a `localStorage`
implementation (`src/store/localStore.ts`). This keeps the app **runnable with
zero backend and no keys**. The interface is the seam: swapping in Supabase later
is one implementation, no call-site changes. See `data-model.md`.

## What we deliberately did NOT build
Global scale, school management, full i18n, billing, millions of users, advanced
recommender, microservices, Kubernetes, complex role systems. Each abstraction
present must justify itself with a concrete <12-month need or a high future
migration cost (Principle 9).

## Request flow for the tutor
UI → `POST /api/tutor` (server) → `tutorService` → safety scan → provider →
schema validation → safe `TutorTurn` back to UI. Keys stay server-side.
