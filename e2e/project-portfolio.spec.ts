import { expect, test, type Page } from "@playwright/test";

/**
 * Acceptance criteria #13/#14/#15: a real project is produced, it reaches the
 * portfolio, and Andy's contribution is distinguishable from the AI's.
 *
 * Missions 1–9 are seeded directly into the store so the test exercises the
 * project chapter rather than re-walking the whole curriculum.
 */

const EARLIER_MISSIONS = [
  "m01-human-program-ai",
  "m02-how-ai-learns",
  "m03-confident-but-wrong",
  "m04-define-objective",
  "m05-give-context",
  "m06-iterate",
  "m07-source-detective",
  "m08-bias-and-fakes",
  "m09-decide-with-ai",
];

async function seedProgressThrough9(page: Page) {
  // Seed before the app boots. Writing after a navigation races the provider's
  // save-on-load, which would overwrite the seed with a fresh empty state.
  await page.addInitScript((missionIds: string[]) => {
    // addInitScript runs on every navigation — seed only when nothing is stored,
    // otherwise later page loads would wipe the project Andy just created.
    const KEY = "andy-ai-academy:v1";
    if (window.localStorage.getItem(KEY)) return;
    const now = new Date().toISOString();
    const progress: Record<string, unknown> = {};
    for (const id of missionIds) {
      progress[id] = {
        missionId: id,
        missionVersion: "1.0.0",
        status: "completed",
        currentStepIndex: 0,
        startedAt: now,
        completedAt: now,
        hintsUsed: 0,
      };
    }
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        child: {
          id: "andy",
          displayName: "Andy",
          universeId: "quarter",
          createdAt: now,
          onboarded: true,
        },
        parent: { pinHash: null, tutorEnabled: true, createdAt: now, updatedAt: now },
        progress,
      }),
    );
  }, EARLIER_MISSIONS);
  await page.goto("/parcours");
}

/** Fill every textarea in a creation block with enough text to satisfy it. */
async function fillCreation(page: Page, values: string[]) {
  const boxes = page.getByRole("textbox");
  for (let i = 0; i < values.length; i += 1) {
    await boxes.nth(i).fill(values[i]!);
  }
}

test("mission 10 sends a real project to the portfolio", async ({ page }) => {
  await seedProgressThrough9(page);

  // Mission 10 is the next one; earlier missions are done.
  await expect(page.getByText(/10\. Identifier un problème utile/)).toBeVisible();
  await page.getByRole("button", { name: /^Commencer$/ }).click();
  await expect(page).toHaveURL(/m10-find-a-problem/);

  // Step 1 — explanation + choose a project universe (any option is valid).
  await page.locator('[data-block-id="b3"]').getByRole("button", { name: "Sport" }).click();
  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.getByRole("button", { name: /Étape suivante/i }).click();

  // Step 2 — reflection.
  await page
    .getByRole("textbox")
    .first()
    .fill(
      "Mon petit frère veut s'entraîner au foot mais il ne sait jamais quoi faire, alors il arrête au bout de cinq minutes.",
    );
  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.getByRole("button", { name: /Étape suivante/i }).click();

  // Step 3 — pick the well-formed problem statement.
  await page.getByRole("button", { name: /Mon petit frère de 7 ans oublie/ }).click();
  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.getByRole("button", { name: /Étape suivante/i }).click();

  // Step 4 — tutor step, optional.
  await page.getByRole("button", { name: /Étape suivante/i }).click();

  // Step 5 — the creation block that builds the project, then the summary.
  await fillCreation(page, [
    "Coach Foot de Poche",
    "Mon frère de 7 ans qui débute le foot",
    "Il ne sait pas quoi faire à l'entraînement et se décourage très vite",
    "Une carte simple avec trois exercices du jour à cocher",
    "Il s'entraîne quinze minutes sans abandonner",
    "Je résous le problème de mon frère qui abandonne, avec une carte de trois exercices.",
  ]);
  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.getByRole("button", { name: /Terminer la mission/i }).click();
  await expect(page.getByRole("heading", { name: /Mission 10 terminée/i })).toBeVisible();

  // The project must now exist in the portfolio.
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { name: "Coach Foot de Poche" })).toBeVisible();
  await expect(page.getByText(/Ce que j'ai créé/)).toBeVisible();

  // And sharing it still requires a parent.
  await expect(page.getByText(/Rien n'est publié sans l'accord de ton parent/)).toBeVisible();
  await page.getByRole("button", { name: /Demander à mon parent/i }).click();
  await expect(page.getByText(/en attente/i)).toBeVisible();

  // The parent sees the request and can read the content before deciding.
  await page.goto("/parent");
  for (const digit of ["1", "2", "3", "4", "1", "2", "3", "4"]) {
    await page.getByRole("button", { name: digit, exact: true }).click();
  }
  await page.getByRole("button", { name: /Créer le code/i }).click();
  await expect(page.getByText(/Andy demande à partager son projet/)).toBeVisible();
  await expect(page.getByText(/Contenu à relire avant décision/)).toBeVisible();
  await expect(page.getByText(/Aucun partage réel n'a lieu/)).toBeVisible();
});
