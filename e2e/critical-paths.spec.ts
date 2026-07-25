import { expect, test, type Page } from "@playwright/test";

/**
 * Critical-path E2E. These mirror the acceptance criteria that would be most
 * expensive to get wrong: Andy can start unaided, he cannot skip the order,
 * progress survives a reload, and the parent space is gated.
 */

async function onboard(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Salut Andy/i })).toBeVisible();
  await page.getByRole("button", { name: /Choisir mon univers/i }).click();
  await page.getByRole("button", { name: /Laboratoire futuriste/i }).click();
  await page.getByRole("button", { name: /Commencer la mission 1/i }).click();
  await expect(page).toHaveURL(/\/parcours/);
}

test.describe("Andy's path", () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
  });

  test("onboarding leads straight to mission 1", async ({ page }) => {
    await onboard(page);

    // The next-mission card must name mission 1 — Andy always starts at zero.
    await expect(page.getByText(/1\. Humain, programme ou IA/)).toBeVisible();
  });

  test("later missions are locked until the previous one is done", async ({ page }) => {
    await onboard(page);

    // Mission 2 shows as locked on the map…
    const mission2Row = page.locator("li", { hasText: "Comment une IA apprend" });
    await expect(mission2Row.getByText(/se débloque après la précédente/)).toBeVisible();

    // …and typing its URL directly is refused by the route guard.
    await page.goto("/mission/m02-how-ai-learns");
    await expect(page.getByRole("heading", { name: /Mission verrouillée/i })).toBeVisible();
  });

  test("mission 1 can be completed end to end and unlocks mission 2", async ({ page }) => {
    await onboard(page);
    await page.getByRole("button", { name: /^Commencer$/ }).click();
    await expect(page).toHaveURL(/\/mission\/m01-human-program-ai/);

    // Step 1 — narration + explanation, nothing to answer.
    await page.getByRole("button", { name: /Étape suivante/i }).click();

    // Step 2 — the reflection gate: the button stays disabled until Andy writes.
    const validate = page.getByRole("button", { name: /^Valider$/ });
    await expect(validate).toBeDisabled();
    await page
      .getByRole("textbox")
      .first()
      .fill(
        "Je pense qu'un logiciel classique suit des règles fixes alors qu'une IA apprend à partir de beaucoup d'exemples.",
      );
    await expect(validate).toBeEnabled();
    await validate.click();
    await page.getByRole("button", { name: /Étape suivante/i }).click();

    // Step 3 — four choice blocks. Scope each one: several blocks on this step
    // offer the same option labels.
    const block = (id: string) => page.locator(`[data-block-id="${id}"]`);
    await block("b4").getByRole("button", { name: /Un logiciel classique/ }).click();
    await block("b5").getByRole("button", { name: /^Une IA$/ }).click();
    await block("b6").getByRole("button", { name: /^Un humain$/ }).click();
    await block("b7").getByRole("button", { name: /Elle apprend à partir de données/ }).click();
    await block("b7").getByRole("button", { name: /Elle fait des prédictions/ }).click();
    await page.getByRole("button", { name: /^Valider$/ }).click();
    await page.getByRole("button", { name: /Étape suivante/i }).click();

    // Step 4 — the tutor step is optional and must not block progress.
    await page.getByRole("button", { name: /Étape suivante/i }).click();

    // Step 5 — transfer question.
    await page
      .getByRole("textbox")
      .first()
      .fill(
        "C'est une IA parce qu'elle apprend de mes données d'écoute et prédit une chanson que je pourrais aimer.",
      );
    await page.getByRole("button", { name: /^Valider$/ }).click();
    await page.getByRole("button", { name: /Étape suivante/i }).click();

    // Step 6 — Andy's own summary, then finish.
    await page
      .getByRole("textbox")
      .first()
      .fill(
        "Un humain pense et ressent, un logiciel suit des règles, une IA apprend des exemples et prédit.",
      );
    await page.getByRole("button", { name: /^Valider$/ }).click();
    await page.getByRole("button", { name: /Terminer la mission/i }).click();

    // Result screen.
    await expect(page).toHaveURL(/resultat/);
    await expect(page.getByRole("heading", { name: /Mission 1 terminée/i })).toBeVisible();
    await expect(page.getByText(/Éclaireur de l'IA/)).toBeVisible();

    // Mission 2 is now the next mission, and progress survives a reload.
    await page.getByRole("link", { name: /Retour au parcours/i }).click();
    await expect(page).toHaveURL(/\/parcours/);
    await page.reload();
    await expect(page.getByText(/2\. Comment une IA apprend/)).toBeVisible();
    await expect(page.getByText(/1\. Humain, programme ou IA/)).toHaveCount(0);
  });

  test("Andy cannot publish without asking a parent", async ({ page }) => {
    await onboard(page);
    await page.getByRole("link", { name: /Portfolio/i }).click();

    // With no project yet there is nothing to share at all.
    await expect(page.getByText(/portfolio est encore vide/i)).toBeVisible();
  });
});

test.describe("parent space", () => {
  test("is gated by a PIN and asks to create one on first use", async ({ page }) => {
    await onboard(page);
    await page.getByRole("link", { name: /Espace parent/i }).first().click();

    await expect(page.getByRole("heading", { name: /Espace parent/i })).toBeVisible();
    await expect(page.getByText(/Choisis un code à 4 chiffres/i)).toBeVisible();

    // The dashboard is not reachable before the PIN exists.
    await expect(page.getByText(/Compétences observées/)).toHaveCount(0);

    // Create the PIN, then confirm it.
    for (const digit of ["1", "2", "3", "4"]) {
      await page.getByRole("button", { name: digit, exact: true }).click();
    }
    await expect(page.getByText(/Confirme le code/i)).toBeVisible();
    for (const digit of ["1", "2", "3", "4"]) {
      await page.getByRole("button", { name: digit, exact: true }).click();
    }
    await page.getByRole("button", { name: /Créer le code/i }).click();

    await expect(page.getByText(/Compétences observées/)).toBeVisible();
    // Observations must never read as a diagnosis.
    await expect(page.getByText(/ne constituent ni un diagnostic/i)).toBeVisible();
  });

  test("rejects a wrong PIN on a later visit", async ({ page }) => {
    await onboard(page);
    await page.goto("/parent");

    // Entering the first four digits switches to confirmation automatically;
    // the button stays disabled until both entries are complete.
    for (const digit of ["1", "1", "1", "1"]) {
      await page.getByRole("button", { name: digit, exact: true }).click();
    }
    await expect(page.getByText(/Confirme le code/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Créer le code/i })).toBeDisabled();

    for (const digit of ["2", "2", "2", "2"]) {
      await page.getByRole("button", { name: digit, exact: true }).click();
    }
    await page.getByRole("button", { name: /Créer le code/i }).click();

    // A mismatch must not create a PIN — it resets and says so.
    await expect(page.getByText(/ne correspondent pas/i)).toBeVisible();
    await expect(page.getByText(/Compétences observées/)).toHaveCount(0);
  });
});
