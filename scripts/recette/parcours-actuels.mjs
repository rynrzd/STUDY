import { exigerPage, soumettre } from "./navigateur.mjs";

/** Le Studio ouvre déjà l'explication d'une séance vide. */
export async function ouvrirAjoutBloc(page, type) {
  if (!["texte", "exercice", "lien", "devoir", "document"].includes(type)) {
    throw new Error("Type de bloc de recette invalide");
  }
  const ouvert = page.locator('[data-testid="bloc-nouveau"]');
  if (await ouvert.count()) {
    if (await ouvert.getAttribute("data-type-en-cours") === type) return;
    await page.click('[data-testid="bloc-annuler"]');
  }
  await page.click(`[data-testid="ajouter-${type}"]`);
  await page.waitForSelector(`[data-testid="bloc-nouveau"][data-type-en-cours="${type}"]`);
}

/** Parcourt les trois étapes réelles, puis conserve le brouillon privé. */
export async function creerBrouillonDevoir(page, base, {
  cours, titre, consigne = "", mode = "numerique", date = "", heure = "",
}) {
  if (!/^[0-9a-f-]{36}$/iu.test(cours)) throw new Error("Cours synthétique invalide");
  await exigerPage(page, base, "/professeur/devoirs/nouveau", {
    attendu: "/professeur/devoirs/nouveau", marqueur: '[data-testid="devoir-formulaire"]',
  });
  // Jusqu'à huit cours, le produit présente des cartes radio ; au-delà, un select.
  const carte = page.locator(`input[type="radio"][name="cours"][value="${cours}"]`);
  if (await carte.count()) {
    await carte.locator("..").click();
    if (!(await carte.isChecked())) throw new Error("Le cours demandé n'a pas été sélectionné");
  } else {
    await page.selectOption('[data-testid="devoir-cours"]', cours);
  }
  await page.click('[data-testid="devoir-suivant"]');
  await page.fill('[data-testid="devoir-titre-champ"]', titre);
  await page.fill('[data-testid="devoir-consigne"]', consigne);
  await page.check(`[data-testid="mode-${mode}"]`);
  if (date) await page.fill('[data-testid="devoir-date"]', date);
  if (heure) await page.fill('[data-testid="devoir-heure"]', heure);
  await page.click('[data-testid="devoir-suivant"]');
  // « Publier » n'est pas le geste demandé ici : les assertions de brouillon
  // et de publication séparée restent exécutées par chaque scénario.
  await soumettre(page, '[data-testid="devoir-garder-brouillon"]');
}
