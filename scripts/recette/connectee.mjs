#!/usr/bin/env node
// =============================================================================
// La recette connectée — `npm run recette:connectee`
//
// Elle joue, dans un vrai navigateur et contre le site déployé, ce qu'aucune
// vérification de balisage ne peut atteindre : le Studio, les devoirs, les
// remises, l'entraide, la case « fait », les fichiers.
//
// Elle bâtit son propre terrain — un lycée, deux classes, un professeur, trois
// élèves — l'utilise, puis le démonte. Le nettoyage est dans un `finally` : une
// interruption au milieu d'un scénario ne doit pas laisser des comptes en
// production.
//
// Aucun mot de passe, aucune clé TOTP, aucune URL signée n'est affichée ni
// écrite. Les identités vivent en mémoire le temps du processus.
// =============================================================================

import pg from "pg";
import { createClient } from "@supabase/supabase-js";
import { chargerEnv, titre, connexionPostgresSecurisee } from "../_commun.mjs";
import { connecter, contexteDe, ouvrirNavigateur } from "./navigateur.mjs";
import { balayer, residuDeRecette } from "./nettoyage.mjs";
import { marqueurUnique, preparerTerrain } from "./terrain.mjs";
import { scenarioStudio } from "./scenario-studio.mjs";
import { scenarioStudioDocuments } from "./scenario-studio-documents.mjs";
import { scenarioClasse } from "./scenario-classe.mjs";
import { scenarioImport } from "./scenario-import.mjs";
import { scenarioFichiers } from "./scenario-fichiers.mjs";
import { scenarioDemande } from "./scenario-demande.mjs";
import { scenarioResponsive } from "./scenario-responsive.mjs";
import { scenarioRemises } from "./scenario-remises.mjs";
import { scenarioModeration } from "./scenario-moderation.mjs";
import { scenarioRemisesIndividuelles } from "./scenario-remises-individuelles.mjs";
import { scenarioContraste } from "./scenario-contraste.mjs";
import { scenarioExploitation } from "./scenario-exploitation.mjs";
import { scenarioComptesLocaux } from "./scenario-comptes-locaux.mjs";

// Ce scénario crée et supprime des comptes : une exécution directe avec
// .env.local ne doit jamais atteindre le projet historique.
if (process.env.STUDY_ENV_ISOLE !== "1" || process.env.APP_ENV !== "recette") {
  console.error("Recette connectée refusée : utiliser scripts/recette-isolee/lancer.mjs avec .env.recette.");
  process.exit(1);
}
chargerEnv();

const BASE = (process.env.SITE_BASE ?? "").replace(/\/+$/, "");
const experience = process.argv.includes("--experience");
if (BASE === "") {
  console.log("SITE_BASE absente : la recette connectee ne sait pas quoi viser.");
  process.exit(1);
}

let echecs = 0;
const nonJoues = [];

function verifier(condition, texte, detail = "") {
  if (condition) {
    console.log(`  ok   ${texte}`);
    return true;
  }
  echecs += 1;
  console.log(`  NON  ${texte}${detail ? ` — ${detail}` : ""}`);
  return false;
}

function service() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
    db: { schema: "study" },
    global: {
      fetch: (url, options) => {
        const delai = AbortSignal.timeout(30_000);
        const signal = options?.signal ? AbortSignal.any([options.signal, delai]) : delai;
        return fetch(url, { ...options, signal });
      },
    },
  });
}

function connexionSql() {
  return new pg.Client({
    ...connexionPostgresSecurisee(process.env.WORKER_DATABASE_URL),
    application_name: "recette-connectee",
    connectionTimeoutMillis: 10_000,
    statement_timeout: 30_000,
    query_timeout: 35_000,
  });
}

/* -------------------------------------------------------------------------- */

titre(`AvecStudy — recette connectee\n${BASE}`);

const marqueur = marqueurUnique();
const sql = connexionSql();
await sql.connect();

const lib = {
  assurerAnnee: null,
  creerClasse: null,
  creerMatiere: null,
  creerCompte: null,
  affecterProfesseur: null,
};

{
  const etablissement = await import("../../src/lib/etablissement.ts");
  lib.assurerAnnee = etablissement.assurerAnnee;
  lib.creerClasse = etablissement.creerClasse;
  lib.creerMatiere = etablissement.creerMatiere;
  lib.creerCompte = etablissement.creerCompte;
  lib.affecterProfesseur = etablissement.affecterProfesseur;
}

const { rows: exploitants } = await sql.query(
  "select profile_id from study_prive.editor_staff where state = 'active' limit 1",
);
if (exploitants.length === 0) {
  console.log("Aucun exploitant actif : impossible de creer un etablissement de recette.");
  await sql.end();
  process.exit(1);
}

let terrain = null;
let navigateur = null;

try {
  console.log("\n0. Terrain de recette");
  navigateur = await ouvrirNavigateur();
  console.log("  Chromium prêt.");

  terrain = await preparerTerrain({
    service: service(),
    exploitant: exploitants[0].profile_id,
    marqueur,
    lib,
    observerEtape: (etape) => console.log("       terrain : " + etape),
    /**
     * L'activation de l'administrateur, jouée dans le navigateur.
     *
     * Ce n'est pas seulement une étape d'installation : c'est le seul moment
     * où l'on voit un administrateur traverser l'activation **et** l'enrôlement
     * du second facteur par l'interface. Ce qu'elle rend — mot de passe
     * définitif et clé TOTP — reste en mémoire.
     */
    activerAdministrateur: async (identite) => {
      console.log("  Établissement créé. Activation et MFA de l’administrateur synthétique.");
      const { contexte, page } = await contexteDe(navigateur);
      try {
        const session = await connecter(page, BASE, identite, {
          observerEtape: (etape) => console.log("       activation : " + etape),
        });
        if (!session.destination.startsWith("/admin")) {
          const titre = await page.locator("h1").first().innerText().catch(() => "(aucun h1)");
          console.log(`       diagnostic : arrive sur ${session.destination} — « ${titre} »`);
        }
        verifier(
          session.secretTotp !== null,
          "MFA_01 — l administrateur active son compte et enrole son second facteur",
        );
        verifier(
          session.destination.startsWith("/admin"),
          "il arrive bien dans son espace d administration",
          session.destination,
        );
        return session;
      } catch (erreur) {
        // Diagnostic sans valeur de cookie, mot de passe, JWT ou clé TOTP.
        const cookies = await contexte.cookies();
        console.log("       diagnostic cookies : " + JSON.stringify(cookies.map(({ name, secure, httpOnly, domain }) => ({ name, secure, httpOnly, domain }))));
        console.log("       diagnostic route : " + new URL(page.url()).pathname);
        const { rows } = await sql.query(`
          select count(*)::int nombre,
                 count(*) filter (where niveau_assurance = 'aal2')::int verifiees
            from study_prive.sessions
           where profile_id = (select profile_id from study.organization_memberships where local_login = $1 limit 1)
        `, [identite.login]);
        console.log(`       diagnostic sessions créées : ${rows[0].nombre}, MFA vérifiées : ${rows[0].verifiees}`);
        throw erreur;
      } finally {
        await contexte.close();
      }
    },
  });
  verifier(true, `etablissement ${terrain.code}, 2 classes, 1 professeur, 3 eleves`);

  // Chaque scénario est isolé : l'échec de l'un ne doit pas empêcher les
  // autres de se jouer. Un scénario qui n'a pas pu tourner est compté comme un
  // défaut **et** nommé à la fin — une section non jouée n'est pas une section
  // réussie, et la taire laisserait croire qu'elle l'était.
  const commun = { navigateur, base: BASE, terrain, sql, verifier };

  const scenarios = [
    ["§1 Studio", scenarioStudio, { ...commun, service: service() }],
    ["Studio import PDF et DOCX", scenarioStudioDocuments, commun],
    ["#106 exploitation, MFA et sonde", scenarioExploitation, commun],
    ["#106 changement de compte et données locales", scenarioComptesLocaux, commun],
    ["§2-§4 devoirs, entraide, case « fait »", scenarioClasse, commun],
    ["§5 imports .xlsx", scenarioImport, commun],
    ["CONTRASTE_01 contraste des ecrans connectes", scenarioContraste, commun],
    ["§8 responsive connecte et accessibilite", scenarioResponsive, commun],
    ["§6 fichiers et stockage", scenarioFichiers, commun],
    ["§7 formulaire de demonstration", scenarioDemande, { navigateur, base: BASE, sql, verifier }],
    ["§13 devoirs, remises et corrections", scenarioRemises, commun],
    ["§14 correction commune, signalement, nouveautes", scenarioModeration, commun],
    ["§15 remises et corrections individuelles", scenarioRemisesIndividuelles, commun],
  ];
  // La classe fournit la leçon publiée relue ensuite dans la banque professionnelle.
  const parcoursExperience = [scenarioStudioDocuments, scenarioClasse, scenarioContraste, scenarioResponsive];
  if (experience) console.log("Recette ciblée : imports Studio, classe, banque, deux thèmes et accessibilité.");

  for (const [nom, scenario, arguments_] of scenarios) {
    if (experience && !parcoursExperience.includes(scenario)) continue;
    try {
      await scenario(arguments_);
    } catch (erreur) {
      echecs += 1;
      nonJoues.push(`${nom} — ${erreur.message.split("\n")[0]}`);
      console.log(`  INTERROMPU ${nom} : ${erreur.message.split("\n")[0]}`);
    }
  }
} catch (erreur) {
  echecs += 1;
  console.log(`\n  ERREUR : ${erreur.message}`);
} finally {
  console.log("\nNettoyage du terrain");

  if (navigateur !== null) await navigateur.close().catch(() => {});

  try {
    // On balaie par marquage, jamais par liste : un terrain créé puis
    // abandonné par une erreur survenue trois lignes plus loin n'est dans
    // aucune liste — mais il porte son code `RECETTE`.
    const bilan = await balayer(sql, service(), { trace: (ligne) => console.log(ligne) });
    console.log(`  ${bilan.etablissements} etablissement(s), ${bilan.profils} compte(s) demontes.`);

    const restes = await residuDeRecette(sql);

    if (restes.length > 0) {
      echecs += 1;
      console.log("  CRITIQUE : la recette connectee a laisse des traces :");
      for (const reste of restes) console.log(`    - ${reste}`);
    } else {
      console.log("  terrain demonte, plus aucune trace.");
    }
  } catch (erreur) {
    echecs += 1;
    console.log(`  CRITIQUE : le nettoyage a echoue — ${erreur.message}`);
  } finally {
    await sql.end().catch(() => {});
  }
}

console.log("\n" + "-".repeat(72));
if (nonJoues.length > 0) {
  console.log(`${nonJoues.length} scenario(s) non joue(s) :`);
  for (const nom of nonJoues) console.log(`  - ${nom}`);
}
console.log(echecs === 0 ? "Recette connectee : aucun defaut." : `Recette connectee : ${echecs} defaut(s).`);
process.exitCode = echecs === 0 ? 0 : 1;
