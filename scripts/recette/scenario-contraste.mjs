// =============================================================================
// CONTRASTE_01 — le contraste des écrans connectés.
//
// `verifier:contraste` mesure les pages publiques : elles s'atteignent sans
// compte. Or ce sont les écrans **fermés** qui portent les badges d'état, les
// compteurs, les tableaux de suivi et les messages d'erreur — c'est-à-dire
// presque toutes les couleurs que le produit utilise pour dire quelque chose.
//
// Les mesurer suppose un terrain, et le terrain n'existe que le temps d'une
// recette connectée. C'est donc ici, avec les comptes jetables, et nulle part
// ailleurs.
// =============================================================================

import { connecter, exigerPage } from "./navigateur.mjs";
import { sondeContraste } from "./sonde-contraste.mjs";
import { mkdir } from "node:fs/promises";

/** Les écrans connectés qui portent des couleurs porteuses de sens. */
const ECRANS = [
  ["eleveA", "/app"],
  ["eleveA", "/app/devoirs"],
  ["eleveA", "/app/cours"],
  ["professeur", "/professeur/devoirs"],
  ["professeur", "/professeur/classes"],
];

/**
 * Le plancher au-dessous duquel « aucun échec » ne rassure pas.
 *
 * Une page qui n'offre presque rien à mesurer n'a pas été rendue : c'est ainsi
 * qu'on s'est aperçu qu'un serveur périmé servait une coquille. Mieux vaut un
 * échec franc qu'un calme trompeur.
 */
const PLANCHER = 10;

export async function scenarioContraste({ navigateur, base, terrain, sql, verifier }) {
  console.log("\nCONTRASTE_01. Contraste des ecrans connectes");

  // **Un contexte par rôle, et non deux onglets d'un même contexte.** Les
  // cookies sont partagés à l'intérieur d'un contexte : la seconde connexion
  // écrasait la première, et la page qui croyait ouvrir `/connexion` se
  // retrouvait sur `/eleve` — déjà connectée sous une autre identité.
  //
  // `reducedMotion` : les blocs qui apparaissent au défilement restent sinon à
  // `opacity: 0`, et un élément transparent est exclu de la mesure — à juste
  // titre. Le composant respecte ce réglage et ne masque plus rien.
  const contextes = [];
  const vues = new Map();

  try {
    for (const cle of ["eleveA", "professeur"]) {
      const contexte = await navigateur.newContext({
        viewport: { width: 1280, height: 900 },
        reducedMotion: "reduce",
      });
      contextes.push(contexte);

      const page = await contexte.newPage();
      const compte = terrain.comptes[cle];
      const session = await connecter(page, base, {
        code: terrain.code,
        login: compte.login,
        motDePasse: compte.motDePasse ?? compte.motDePasseTemporaire,
      });
      compte.motDePasse = session.motDePasse;
      vues.set(cle, page);
    }

    let echecs = 0;
    let mesures = 0;

    for (const [cle, adresse] of ECRANS) {
      const page = vues.get(cle);

      // **Une page lente ne doit pas annuler les autres mesures.**
      //
      // Un écran connecté peut démarrer à froid — `/professeur/classes` a mis
      // deux secondes là où ses voisines en mettent une demie, et une fois
      // trente. Laisser l'exception remonter faisait perdre les quatre écrans
      // suivants, et la recette ne disait plus rien de leur contraste : ni
      // qu'il était bon, ni qu'il était mauvais.
      //
      // Chaque écran est donc mesuré pour lui-même. Celui qui n'a pas répondu
      // est compté en échec, nommément, et les autres sont mesurés quand même.
      const resultats = [];
      try {
        for (const scheme of ["light", "dark"]) {
          await page.emulateMedia({ colorScheme: scheme });
          await exigerPage(page, base, adresse, {});
          await page.waitForFunction((attendu) => getComputedStyle(document.documentElement).colorScheme === attendu, scheme);
          resultats.push([scheme, await page.evaluate(sondeContraste)]);
        }
      } catch (erreur) {
        echecs += 1;
        verifier(false, `CONTRASTE_01 — ${adresse} n a pas repondu`, erreur.message.split("\n")[0]);
        continue;
      }

      for (const [scheme, resultat] of resultats) {
        const ecran = `${adresse} (${scheme})`;
        mesures += resultat.mesures;

        if (resultat.mesures < PLANCHER) {
          echecs += 1;
          verifier(false, `CONTRASTE_01 — ${ecran} n a pas ete rendu en entier`, `${resultat.mesures} element(s)`);
          continue;
        }

        if (resultat.fautes.length === 0) {
          verifier(true, `CONTRASTE_01 — ${ecran}`, `${resultat.mesures} element(s) mesure(s)`);
          continue;
        }

        echecs += resultat.fautes.length;
        for (const faute of resultat.fautes.slice(0, 5)) {
          verifier(
            false,
            `CONTRASTE_01 — ${ecran} : ${faute.mesure}:1 < ${faute.exige}:1`,
            `${faute.genre} ${faute.ou} — ${faute.avant} sur ${faute.arriere}` +
              (faute.extrait ? ` « ${faute.extrait} »` : ""),
          );
        }
        if (resultat.fautes.length > 5) {
          console.log(`       (+${resultat.fautes.length - 5} autre(s) sur ${ecran})`);
        }
      }
    }

    verifier(
      echecs === 0,
      "CONTRASTE_01 — les mesures de contraste des ecrans connectes atteignent les seuils WCAG 2.2 AA",
      `${mesures} element(s) mesure(s), ${echecs} echec(s)`,
    );

    await verifierBanqueProfessionnelle({ vues, base, terrain, sql, verifier });
  } finally {
    for (const contexte of contextes) await contexte.close().catch(() => {});
  }
}

async function verifierBanqueProfessionnelle({ vues, base, terrain, sql, verifier }) {
  const classe = terrain.classes.cible;
  const cours = terrain.cours.cible;
  const dossier = "tests/.tmp/rapports/banque-professionnelle";
  await mkdir(dossier, { recursive: true });

  const { rowCount } = await sql.query(
    "update study.classes set label = $1 where id = $2 and organization_id = $3",
    ["Première professionnelle", classe.id, terrain.organisation],
  );
  if (!verifier(rowCount === 1, "Banque : niveau professionnel appliqué à la classe synthétique")) return;

  try {
    const professeur = vues.get("professeur");
    const eleve = vues.get("eleveA");
    await exigerPage(professeur, base, "/app/prof/banque", {});
    await professeur.getByRole("link", { name: /Première professionnelle/u }).click();
    await professeur.getByText("Pas encore de fiche pour cette sélection.").waitFor();
    verifier(await professeur.locator('a[href^="/app/prof/banque/chapitres/"]').count() === 0,
      "Banque professeur : aucune fiche générale ou technologique en voie professionnelle");
    verifier(await professeur.getByRole("heading", { name: "Déjà dans votre cours" }).isVisible(),
      "Banque professeur : les séances publiées de la classe restent visibles");

    await eleve.setViewportSize({ width: 390, height: 844 });
    await exigerPage(eleve, base, `/app/banque?cours=${cours}&vue=revisions`, {});
    await eleve.getByText("Aucune fiche correspondante pour le moment.").waitFor();
    verifier(await eleve.getByText(/Les cours et devoirs de ton professeur restent accessibles/u).isVisible() &&
      await eleve.locator('a[href^="/app/banque/chapitres/"]').count() === 0,
    "Banque élève : limite de la banque annoncée et aucune fiche hors filière");

    for (const [role, page] of [["professeur", professeur], ["eleve", eleve]]) {
      await page.getByRole("main").screenshot({
        path: `${dossier}/${role}.png`,
        mask: [page.locator('input, textarea, code, a[href*="jeton="], a[href*="token="]')],
        maskColor: "#29282e",
      });
    }

    await exigerPage(eleve, base, `/app/banque?cours=${cours}&vue=cours`, {});
    verifier(await eleve.getByText(`Seance classe RC${terrain.suffixe.toUpperCase()}`, { exact: true }).first().isVisible() &&
      await eleve.getByRole("link", { name: "Lire la leçon" }).first().isVisible(),
      "Banque élève : une leçon publiée reste visible en voie professionnelle");
  } finally {
    await sql.query("update study.classes set label = $1 where id = $2 and organization_id = $3",
      [classe.libelle, classe.id, terrain.organisation]);
  }
}
