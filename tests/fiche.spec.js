import { expect, test } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const lien = (page, name) => page.getByRole("link", { name, exact: true });
const bouton = (page, name) => page.getByRole("button", { name, exact: true });

async function ouvrirFiche(page, url = "/") {
  await page.goto(url);
  await page.locator('.hero [data-door="aider"]').click();
  await bouton(page, "Continuer").click();
  await bouton(page, "Continuer").click();
  await lien(page, "Mon compte").click();
  const inscription = lien(page, "Inscrire un voisin sans téléphone");
  await expect(inscription).toBeVisible();
  await inscription.click();
}

test("Étant donné la fiche de Jacqueline, quand le référent vérifie et corrige la lecture, alors le voisin reste dans son compte", async ({
  page,
}) => {
  await ouvrirFiche(page);
  const pdf = lien(page, "Imprimer une fiche vierge");
  const fichier = await page.request.get(await pdf.getAttribute("href"));
  expect((await fichier.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await bouton(page, "Essayer avec une fiche d'exemple").click();
  await expect(page.getByText("QR code lu : fiche n° 0042")).toBeVisible();
  await expect(page.locator("#i-prenom")).toHaveValue("Jacqueline", {
    timeout: 30000,
  });
  await expect(page.locator("#i-nom")).toHaveValue("Moreau");
  await expect(page.locator("#i-cp")).toHaveValue("13440");
  await page.locator("#i-rue").fill("8 chemin des Oliviers");
  await bouton(page, "Créer son compte").click();
  await expect(
    page.getByRole("heading", { name: "Compte créé pour Jacqueline Moreau" }),
  ).toBeVisible();
  await lien(page, "Retour à mes demandes").click();
  await page.reload();
  await expect(page.getByText("Voisins dont je suis référent")).toBeVisible();
  await expect(page.getByText("Fiche n° 0042")).toHaveCount(1);
  await expect(page.getByText(/8 chemin des Oliviers/)).toBeVisible();
});

test("Étant donné une photo sans QR code, quand elle est importée, alors le référent peut reprendre la photo", async ({
  page,
}) => {
  await ouvrirFiche(page);
  await page.locator("#photo").setInputFiles(resolve("s-1.png"));
  await expect(page.getByText("QR code introuvable")).toBeVisible();
  await lien(page, "Reprendre la photo").click();
  await expect(bouton(page, "Scanner le QR code de la fiche")).toBeVisible();
});

test("Étant donné une fiche reconnue, quand l’OCR est indisponible, alors le formulaire permet la saisie manuelle", async ({
  page,
}) => {
  await ouvrirFiche(page);
  await page.route("**/vendor/tesseract/tesseract.min.js", (route) =>
    route.abort(),
  );
  await page
    .locator("#photo")
    .setInputFiles(resolve("fiche/exemple-jacqueline.jpg"));
  await expect(
    page.getByText("Fiche n° 0042. Recopiez les informations de la fiche."),
  ).toBeVisible();
  await expect(page.locator("#i-prenom")).toHaveValue("");
  await bouton(page, "Créer son compte").click();
  await expect(page.locator("#i-nom")).toBeFocused();
});

test("Étant donné la démo ouverte en fichier local hors ligne, quand le référent choisit l’exemple, alors il peut remplir la fiche identifiée", async ({
  page,
  context,
}) => {
  await ouvrirFiche(page, pathToFileURL(resolve("index.html")).href);
  await context.setOffline(true);
  await bouton(page, "Essayer avec une fiche d'exemple").click();
  await expect(page.getByText("QR code lu : fiche n° 0042")).toBeVisible();
  await expect(page.locator("#i-nom")).toBeVisible();
});

test("Étant donné un compte aidé, quand il ouvre une ancre du référent, alors il retrouve son propre accueil", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('.hero [data-door="besoin"]').click();
  await bouton(page, "Continuer").click();
  await bouton(page, "Continuer").click();
  await lien(page, "Mon compte").click();
  for (const route of ["sans-tel", "lecture", "fiche", "inscrit"]) {
    await page.goto("/#" + route);
    await expect(page).toHaveURL(/#accueil$/);
  }
});
