import { test, expect, type Page } from "@playwright/test";

/**
 * Screen capture for human review. Not an assertion suite.
 *   PLAYWRIGHT_CHROMIUM_PATH=... npx playwright test capture
 *
 * Shots are viewport-sized, not fullPage: the point of this audit is what Andy
 * actually sees on an iPad without scrolling, which is where overload and weak
 * hierarchy show up.
 */

// iPad Air 10.9" logical resolution.
const PORTRAIT = { width: 820, height: 1180 };
const LANDSCAPE = { width: 1180, height: 820 };

const KEY = "andy-ai-academy:v1";
const NOW = "2026-07-20T10:00:00.000Z";

const MISSION_IDS = [
  "m01-human-program-ai",
  "m02-how-ai-learns",
  "m03-confident-but-wrong",
  "m04-define-objective",
  "m05-give-context",
  "m06-iterate",
  "m07-source-detective",
  "m08-bias-and-fakes",
  "m09-decide-with-ai",
  "m10-find-a-problem",
  "m11-build-prototype",
  "m12-present-and-defend",
];

interface SeedOptions {
  completedCount?: number;
  inProgress?: { missionId: string; stepIndex: number };
  withProject?: boolean;
  withPin?: boolean;
  withObservations?: boolean;
}

/** Seed a realistic state before the app boots. */
async function seed(page: Page, options: SeedOptions) {
  await page.addInitScript(
    ({ key, now, missionIds, opts }) => {
      if (window.localStorage.getItem(key)) return;

      const progress: Record<string, unknown> = {};
      for (let i = 0; i < (opts.completedCount ?? 0); i += 1) {
        const id = missionIds[i] as string;
        progress[id] = {
          missionId: id,
          missionVersion: "1.0.0",
          status: "completed",
          currentStepIndex: 5,
          startedAt: now,
          completedAt: now,
          hintsUsed: i % 3,
        };
      }
      if (opts.inProgress) {
        progress[opts.inProgress.missionId] = {
          missionId: opts.inProgress.missionId,
          missionVersion: "1.0.0",
          status: "in_progress",
          currentStepIndex: opts.inProgress.stepIndex,
          startedAt: now,
          hintsUsed: 1,
        };
      }

      const mastery: Record<string, unknown> = {};
      if (opts.withObservations) {
        const levels: [string, number, number][] = [
          ["understand_ai", 0.86, 9],
          ["reason_before_answering", 0.74, 7],
          ["verify_sources", 0.68, 5],
          ["define_objective", 0.81, 4],
          ["give_context", 0.55, 3],
        ];
        for (const [skillId, level, count] of levels) {
          mastery[skillId] = {
            skillId,
            level,
            observationCount: count,
            updatedAt: now,
          };
        }
      }

      const projects = opts.withProject
        ? [
            {
              id: "proj_demo",
              title: "Coach Foot de Poche",
              missionId: "m10-find-a-problem",
              universeId: "lab",
              createdAt: now,
              currentVersion: 2,
              versions: [
                {
                  version: 1,
                  createdAt: now,
                  whatAndyMade: "Une carte avec trois exercices du jour.",
                  whatAiHelpedWith: "Elle m'a proposé dix exercices.",
                  whatAndyLearned: "",
                  whatToImprove: "",
                  fields: {},
                },
                {
                  version: 2,
                  createdAt: now,
                  whatAndyMade:
                    "L'idée de la carte, le choix des trois exercices, les durées (2 min de jonglage, 5 min de passes, 5 min de tirs) et le format à cocher.",
                  whatAiHelpedWith:
                    "Elle m'a proposé une liste de dix exercices possibles. J'en ai gardé trois et j'ai changé toutes les durées.",
                  whatAndyLearned:
                    "Qu'il vaut mieux une petite chose qui marche qu'une grande idée qu'on ne teste jamais.",
                  whatToImprove:
                    "Tester avec trois enfants différents pour voir si les durées conviennent.",
                  fields: {},
                },
              ],
            },
          ]
        : [];

      window.localStorage.setItem(
        key,
        JSON.stringify({
          child: {
            id: "andy",
            displayName: "Andy",
            universeId: "lab",
            createdAt: now,
            onboarded: true,
          },
          parent: {
            // "1234" hashed with the app's salt, so the PIN pad is skippable.
            pinHash: opts.withPin ? "SEEDED" : null,
            tutorEnabled: true,
            createdAt: now,
            updatedAt: now,
          },
          progress,
          attempts: [],
          observations: [],
          mastery,
          tutorInteractions: opts.withObservations
            ? [
                {
                  id: "tut_1",
                  missionId: "m03-confident-but-wrong",
                  stepId: "s4",
                  helpLevel: 1,
                  pedagogicalIntent: "give_hint",
                  safetyStatus: "ok",
                  createdAt: now,
                },
                {
                  id: "tut_2",
                  missionId: "m02-how-ai-learns",
                  stepId: "s4",
                  helpLevel: 0,
                  pedagogicalIntent: "ask_for_hypothesis",
                  safetyStatus: "ok",
                  createdAt: now,
                },
              ]
            : [],
          projects,
          parentRequests: opts.withProject
            ? [
                {
                  id: "req_1",
                  type: "extra_mission",
                  status: "pending",
                  payload: {},
                  createdAt: now,
                },
              ]
            : [],
          safetyEvents: [],
          learningEvents: [],
        }),
      );
    },
    { key: KEY, now: NOW, missionIds: MISSION_IDS, opts: options },
  );
}

/** Capture the same screen in both orientations. */
async function bothOrientations(page: Page, name: string) {
  await page.setViewportSize(PORTRAIT);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `screenshots/${name}-portrait.png` });
  await page.setViewportSize(LANDSCAPE);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `screenshots/${name}-landscape.png` });
  await page.setViewportSize(PORTRAIT);
}

test("01 onboarding + universes", async ({ page }) => {
  await page.setViewportSize(PORTRAIT);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Salut Andy/i })).toBeVisible();
  await bothOrientations(page, "01-onboarding");

  await page.getByRole("button", { name: /Choisir mon univers/i }).click();
  await expect(page.getByRole("heading", { name: /Choisis ton univers/i })).toBeVisible();
  await bothOrientations(page, "02-univers");
});

test("03 mission map", async ({ page }) => {
  await seed(page, { completedCount: 3, withObservations: true });
  await page.setViewportSize(PORTRAIT);
  await page.goto("/parcours");
  await expect(page.getByRole("button", { name: /C.est parti/ })).toBeVisible();
  await bothOrientations(page, "03-parcours");
});

test("04 mission 1", async ({ page }) => {
  await seed(page, { inProgress: { missionId: "m01-human-program-ai", stepIndex: 0 } });
  await page.setViewportSize(PORTRAIT);
  await page.goto("/mission/m01-human-program-ai");
  await expect(page.getByRole("button", { name: /^Continuer$/ })).toBeVisible();
  await bothOrientations(page, "04-mission-intro");

  await page.getByRole("button", { name: /^Continuer$/ }).click();
  await page.getByRole("button", { name: /^Continuer$/ }).click();
  await expect(page.getByText(/Réfléchis d'abord/)).toBeVisible();
  await bothOrientations(page, "05-mission-reflexion");

  await page
    .getByRole("textbox")
    .first()
    .fill("Je pense qu'une IA apprend avec des exemples alors qu'un programme suit des règles fixes.");
  await page.getByRole("button", { name: /^Vérifier$/ }).click();
  await page.getByRole("button", { name: /^(Continuer|Suivant)$/ }).click();
  await expect(page.getByText(/Une calculatrice te donne/)).toBeVisible();
  await bothOrientations(page, "06-mission-question");

  // The reaction screen: instant, mascot-led feedback.
  await page.getByRole("button", { name: /Un logiciel classique/ }).click();
  await page.getByRole("button", { name: /^Vérifier$/ }).click();
  await expect(page.getByText(/Bien joué/)).toBeVisible();
  await bothOrientations(page, "06b-mission-feedback");
});

test("07 tutor", async ({ page }) => {
  await seed(page, { inProgress: { missionId: "m01-human-program-ai", stepIndex: 3 } });
  await page.setViewportSize(PORTRAIT);
  await page.goto("/mission/m01-human-program-ai");
  await expect(page.getByText(/Demande au tuteur/)).toBeVisible();
  await bothOrientations(page, "07-tuteur-vide");

  // Ask for the answer outright — the tutor must refuse and ask for a hypothesis.
  await page.getByRole("textbox").first().fill("Je ne sais pas, donne-moi la réponse");
  await page.getByRole("button", { name: /Envoyer/i }).click();
  await expect(page.getByText(/Avant que je t'aide/)).toBeVisible();
  await bothOrientations(page, "08-tuteur-reponse");
});

test("09 result", async ({ page }) => {
  await seed(page, { completedCount: 1, withObservations: true });
  await page.setViewportSize(PORTRAIT);
  await page.goto("/mission/m01-human-program-ai/resultat");
  await expect(page.getByRole("heading", { name: /Mission 1 terminée/i })).toBeVisible();
  await bothOrientations(page, "09-resultat");
});

test("10 portfolio", async ({ page }) => {
  await seed(page, { completedCount: 10, withProject: true, withObservations: true });
  await page.setViewportSize(PORTRAIT);
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { name: /Coach Foot de Poche/ })).toBeVisible();
  await bothOrientations(page, "10-portfolio");
});

test("11 parent dashboard", async ({ page }) => {
  await seed(page, { completedCount: 10, withProject: true, withObservations: true });
  await page.setViewportSize(PORTRAIT);
  await page.goto("/parent");
  await bothOrientations(page, "11-parent-pin");

  // Create the PIN to reach the dashboard itself.
  for (const digit of ["1", "2", "3", "4", "1", "2", "3", "4"]) {
    await page.getByRole("button", { name: digit, exact: true }).click();
  }
  await page.getByRole("button", { name: /Créer le code/i }).click();
  await expect(page.getByText(/Compétences observées/)).toBeVisible();
  await bothOrientations(page, "12-parent-dashboard");

  // The decision surface further down the page.
  await page.getByText(/Demandes en attente/).scrollIntoViewIfNeeded();
  await bothOrientations(page, "13-parent-demandes");
});
