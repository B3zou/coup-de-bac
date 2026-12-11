import { expect, test } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const accueil = pathToFileURL(resolve("index.html")).href;
const bouton = (page, name) => page.getByRole("button", { name, exact: true });

test.beforeEach(async ({ page }) => {
  // Les heures limites des créneaux sont exprimées en heure locale.
  await page.clock.setFixedTime(new Date("2026-12-11T09:00:00+01:00"));
  await page.route("https://fonts.**/*", (route) => route.abort());
  await page.goto(accueil);
});

async function inscrire(page, role) {
  await page.locator(`.hero [data-door="${role}"]`).click();
  await bouton(page, "Continuer").click();
  await bouton(page, "Continuer").click();
  await page.getByRole("link", { name: "Mon compte" }).click();
}

async function ouvrirCreneau(page) {
  await inscrire(page, "besoin");
  await page.getByRole("link", { name: "Je veux de l'aide" }).click();
}

test("Étant donné une inscription, quand l’adresse e-mail est invalide, alors le formulaire explique l’erreur et cible le champ", async ({
  page,
}) => {
  await page.locator('.hero [data-door="besoin"]').click();
  const email = page.getByLabel("E-mail");
  await email.fill("invalide");
  await bouton(page, "Continuer").click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(/Indiquez un e-mail valide/);
  await expect(page).toHaveURL(/#inscription$/);
});

test("Étant donné un matin écoulé, quand on ouvre le sélecteur, alors seul l’après-midi est disponible pour aujourd’hui", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-11T12:00:00+01:00"));
  await ouvrirCreneau(page);
  await expect(bouton(page, "vendredi 11 décembre, matin")).toBeDisabled();
  await expect(
    bouton(page, "vendredi 11 décembre, après-midi"),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(bouton(page, "samedi 12 décembre, matin")).toBeEnabled();
});

test("Étant donné un créneau choisi, quand je confirme, alors la sélection est verrouillée et ma demande garde ce créneau", async ({
  page,
}) => {
  await ouvrirCreneau(page);
  await bouton(page, "Jour suivant").click();
  const matin = bouton(page, "samedi 12 décembre, matin");
  await expect(matin).toHaveAttribute("aria-pressed", "true");
  await bouton(page, "samedi 12 décembre, après-midi").click();
  await bouton(page, "Confirmer").click();
  await expect(bouton(page, "Jour suivant")).toBeDisabled({ timeout: 800 });
  await expect(bouton(page, "Jour précédent")).toBeDisabled({ timeout: 800 });
  await page.getByRole("link", { name: "Voir ma demande" }).click();
  await expect(
    page.getByText("Samedi 12 décembre, après-midi", { exact: true }),
  ).toBeVisible();
  await bouton(page, "Annuler la demande").click();
  await bouton(page, "Oui, annuler").click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Demande annulée" }),
  ).toBeVisible();
});

test("Étant donné une demande en attente, quand un voisin accepte, alors la confirmation reste visible après rechargement", async ({
  page,
}) => {
  await ouvrirCreneau(page);
  await bouton(page, "Confirmer").click();
  await page.getByRole("link", { name: "Voir ma demande" }).click();
  await expect(page).toHaveURL(/#attente$/);
  await expect(
    page.getByRole("heading", { name: "Un voisin a accepté" }),
  ).toBeVisible({ timeout: 21000 });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Un voisin a accepté" }),
  ).toBeVisible();
});

test("Étant donné une demande de voisin, quand je reviens sur un refus puis termine la collecte, alors la validation persiste", async ({
  page,
}) => {
  await inscrire(page, "aider");
  await bouton(page, "Refuser la demande de Mme Lucienne Martin").click();
  await expect(
    bouton(page, "Accepter la demande de Mme Lucienne Martin"),
  ).toHaveCount(0);
  await bouton(page, "Revenir").click();
  await bouton(page, "Accepter la demande de Mme Lucienne Martin").click();
  const demande = page
    .locator(".req-c")
    .filter({ hasText: "Mme Lucienne Martin" });
  await bouton(demande, "Je suis sur place").click();
  await bouton(demande, "Poubelles récupérées").click();
  await page.reload();
  await expect(demande.getByRole("status")).toHaveText(
    "Récolte validée. Merci !",
  );
});

test("Étant donné le sélecteur mobile, quand je touche le bac trois fois, alors le lutin apparaît puis disparaît", async ({
  page,
  isMobile,
}, testInfo) => {
  test.skip(!isMobile, "Interaction tactile");
  await ouvrirCreneau(page);
  await expect(bouton(page, "Jour précédent")).toBeDisabled();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize().width);
  const bac = page.locator("#hit");
  const lutin = page.locator("#elf");
  await expect(lutin).toBeHidden();
  await bac.scrollIntoViewIfNeeded();
  const box = await bac.boundingBox();
  for (let i = 0; i < 3; i++)
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(lutin).toBeVisible();
  await expect(lutin).toBeHidden({ timeout: 6000 });
  const capture = testInfo.outputPath("creneau-mobile.png");
  await page.screenshot({ path: capture, fullPage: true, scale: "css" });
  await testInfo.attach("Sélecteur sur mobile", {
    path: capture,
    contentType: "image/png",
  });
});
