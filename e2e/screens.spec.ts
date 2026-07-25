import { expect, test, type Page } from "@playwright/test";

/**
 * Visual audit helper — captures the main screens in both iPad orientations.
 * Not an assertion suite; run it when reviewing the UI.
 *   npx playwright test screens
 */

const PORTRAIT = { width: 810, height: 1080 };
const LANDSCAPE = { width: 1080, height: 810 };

async function onboard(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Choisir mon univers/i }).click();
  await page.getByRole("button", { name: /Laboratoire futuriste/i }).click();
  await page.getByRole("button", { name: /Commencer la mission 1/i }).click();
  await expect(page).toHaveURL(/\/parcours/);
}

test("capture main screens", async ({ page }) => {
  await page.goto("/");
  await page.setViewportSize(PORTRAIT);
  await expect(page.getByRole("heading", { name: /Salut Andy/i })).toBeVisible();
  await page.screenshot({ path: "screenshots/01-welcome.png", fullPage: true });

  await page.getByRole("button", { name: /Choisir mon univers/i }).click();
  await page.screenshot({ path: "screenshots/02-universes.png", fullPage: true });

  await page.getByRole("button", { name: /Laboratoire futuriste/i }).click();
  await page.getByRole("button", { name: /Commencer la mission 1/i }).click();
  await expect(page).toHaveURL(/\/parcours/);
  await page.screenshot({ path: "screenshots/03-map.png", fullPage: true });

  await page.setViewportSize(LANDSCAPE);
  await page.screenshot({ path: "screenshots/03b-map-landscape.png", fullPage: true });
  await page.setViewportSize(PORTRAIT);

  await page.getByRole("button", { name: /^Commencer$/ }).click();
  await expect(page).toHaveURL(/mission/);
  await page.screenshot({ path: "screenshots/04-mission-step1.png", fullPage: true });

  await page.getByRole("button", { name: /Étape suivante/i }).click();
  await page.screenshot({ path: "screenshots/05-reflection.png", fullPage: true });

  await page
    .getByRole("textbox")
    .first()
    .fill("Je pense qu'une IA apprend avec des exemples alors qu'un programme suit des règles fixes.");
  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.getByRole("button", { name: /Étape suivante/i }).click();
  await page.screenshot({ path: "screenshots/06-choices.png", fullPage: true });

  const block = (id: string) => page.locator(`[data-block-id="${id}"]`);
  await block("b4").getByRole("button", { name: /Un logiciel classique/ }).click();
  await block("b5").getByRole("button", { name: /^Une IA$/ }).click();
  await block("b6").getByRole("button", { name: /^Un humain$/ }).click();
  await block("b7").getByRole("button", { name: /Elle apprend à partir de données/ }).click();
  await block("b7").getByRole("button", { name: /Elle fait des prédictions/ }).click();
  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.screenshot({ path: "screenshots/07-feedback.png", fullPage: true });

  await page.getByRole("button", { name: /Étape suivante/i }).click();
  await page.screenshot({ path: "screenshots/08-tutor.png", fullPage: true });

  // Exercise the tutor's first rung (mock provider, no key needed).
  await page.getByRole("textbox").first().fill("Je ne sais pas, aide-moi");
  await page.getByRole("button", { name: /Envoyer/i }).click();
  await expect(page.getByText(/Avant que je t'aide/)).toBeVisible();
  await page.screenshot({ path: "screenshots/09-tutor-reply.png", fullPage: true });
});

test("capture parent dashboard", async ({ page }) => {
  await page.setViewportSize(PORTRAIT);
  await onboard(page);
  await page.getByRole("link", { name: /Espace parent/i }).first().click();
  await page.screenshot({ path: "screenshots/10-pin.png", fullPage: true });

  for (const digit of ["1", "2", "3", "4", "1", "2", "3", "4"]) {
    await page.getByRole("button", { name: digit, exact: true }).click();
  }
  await page.getByRole("button", { name: /Créer le code/i }).click();
  await expect(page.getByText(/Compétences observées/)).toBeVisible();
  await page.screenshot({ path: "screenshots/11-parent.png", fullPage: true });
});
