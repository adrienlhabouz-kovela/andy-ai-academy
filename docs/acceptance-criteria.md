# Acceptance Criteria

The V1 is done only if all of the following hold. Each maps to a check.

| # | Criterion | Where |
|---|---|---|
| 1 | Works on iPad (portrait + landscape, touch) | UI, responsive layout |
| 2 | Andy can start without a long explanation | onboarding + map |
| 3 | He must begin at mission 1 | `engine/progression.ts` |
| 4 | The essential order can't be bypassed | progression lock + route guard |
| 5 | All 12 missions are usable | `src/content/missions` |
| 6 | A session lasts ~20 minutes | `targetMinutes` 15–22 per mission |
| 7 | The tutor regularly asks for a prior thought | Socratic ladder, `reflection` gate |
| 8 | The tutor doesn't always give the answer | `helpLevel` ladder |
| 9 | Progress is recorded | `store` + `missionProgress` |
| 10 | Skills observed from real events | `skillObservations` from blocks |
| 11 | Parent has a PIN space | `/parent`, `lib/pin.ts` |
| 12 | No publishing without validation | `parentRequest` (publish_share) |
| 13 | A final project is produced | missions 10–12 `creation` blocks |
| 14 | The project joins the portfolio | `/portfolio`, `project` entity |
| 15 | Andy's vs AI's contribution distinguished | required project fields |
| 16 | Mock mode works | `tutor/mockProvider`, default |
| 17 | No key exposed | tutor calls server-side only |
| 18 | Production build succeeds | `npm run build` |
| 19 | Critical paths tested | `vitest` unit tests on engine |
| 20 | Error & loading states handled | UI states |
| 21 | No psychological diagnosis shown | phrasing rules, parent dashboard |
| 22 | Data can be exported or deleted | parent space |
| 23 | Docs let another dev take over | `/docs`, README |

## Quality bar (self-scored, observable only)
Targets: adaptation-to-Andy 9.5, UX clarity 9.5, safety 9.5, pedagogy 9, visual 9,
healthy engagement 9, technical simplicity 9, sensible evolvability 9,
maintainability 9, overall coherence 9. Never auto-assign 10/10. Below threshold →
fix, retest, or document why it's not currently possible. See `decision-log.md`
for the honest current scoring.
