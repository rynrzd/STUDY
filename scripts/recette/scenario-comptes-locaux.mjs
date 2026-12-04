import { connecter, contexteDe, exigerPage } from "./navigateur.mjs";

export async function scenarioComptesLocaux({ navigateur, base, terrain, verifier }) {
  console.log("\n#106 — changement de compte sur le même navigateur");
  const { contexte, page } = await contexteDe(navigateur);
  const ouvrir = async (compte, precedent = null) => {
    const { motDePasse } = await connecter(page, base, {
      code: terrain.code,
      login: compte.login,
      motDePasse: compte.motDePasse ?? compte.motDePasseTemporaire,
    });
    compte.motDePasse = motDePasse;
    await page.waitForFunction((avant) => {
      const actuel = localStorage.getItem("study-proprietaire");
      return actuel !== null && actuel !== avant;
    }, precedent);
    return page.evaluate(() => localStorage.getItem("study-proprietaire"));
  };

  const cle = "study-hors-ligne-v1";
  try {
    const proprietaireA = await ouvrir(terrain.comptes.eleveA);
    await page.evaluate((cle) => {
      localStorage.setItem(cle, JSON.stringify([{
        id: "00000000-0000-4000-8000-000000000106",
        titre: "Copie synthétique du compte A",
        paragraphes: ["Contenu de recette"],
        enregistreeLe: new Date().toISOString(),
      }]));
      sessionStorage.setItem("study-brouillon-recette", "donnée synthétique du compte A");
    }, cle);
    // Une expiration ne passe pas par le nettoyage explicite de déconnexion.
    await contexte.clearCookies({ name: /session/ });
    await exigerPage(page, base, "/connexion", { attendu: "/connexion" });
    verifier(await page.evaluate((cle) => localStorage.getItem(cle)?.includes("Copie synthétique du compte A") ?? false, cle),
      "Comptes locaux : la copie synthétique suit encore le compte après expiration");
    verifier(await ouvrir(terrain.comptes.eleveB, proprietaireA) !== proprietaireA,
      "Comptes locaux : la même fenêtre accueille le second compte");
    const efface = await page.evaluate((cle) => localStorage.getItem(cle) === null
      && sessionStorage.getItem("study-brouillon-recette") === null, cle);
    verifier(efface, "Comptes locaux : le second compte ne retrouve ni copies ni brouillons du premier");
  } finally {
    await contexte.close();
  }
}
