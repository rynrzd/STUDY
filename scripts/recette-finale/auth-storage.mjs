#!/usr/bin/env node
// Complément HTTP réel de la recette navigateur. Supabase local uniquement ;
// aucune simulation GoTrue, PostgREST ou Storage et aucun fichier .env chargé.
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";
import { demonterEtablissement, demonterProfils } from "../recette/nettoyage.mjs";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const local = (valeur, protocoles) => {
  try {
    const url = new URL(valeur);
    return protocoles.includes(url.protocol) && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  } catch { return false; }
};
if (process.env.STUDY_ENV_ISOLE !== "1" || process.env.APP_ENV !== "recette" ||
    !local(process.env.SUPABASE_URL, ["http:"]) ||
    !local(process.env.WORKER_DATABASE_URL, ["postgres:", "postgresql:"]) ||
    !process.env.SUPABASE_PUBLISHABLE_KEY || !process.env.SUPABASE_SECRET_KEY) {
  console.error("Auth/Storage refusé : environnement recette explicitement isolé et endpoints locaux requis.");
  process.exit(1);
}

// Les modules applicatifs ne sont chargés qu'après le garde-fou, et utilisent
// exactement les mêmes variables locales que les clients de cette recette.
const { deposerSupport, lireSupport, BUCKET_SUPPORTS } = await import("../../src/lib/documents.ts");
const { FournisseurSupabase } = await import("../../src/lib/fournisseur-supabase.ts");
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const service = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { ...options, db: { schema: "study" } });
const publicClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, { ...options, db: { schema: "study" } });
const clientPour = (jeton) => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
  ...options, db: { schema: "study" }, global: { headers: { Authorization: `Bearer ${jeton}` } },
});
const sql = new pg.Client({ connectionString: process.env.WORKER_DATABASE_URL, application_name: "recette-auth-storage-isolee" });
const profils = [];
const organisations = [];
const objets = [];
const resultats = [];
let phase = "connexion SQL locale";
let diagnostic = null;
let connecte = false;
let parcoursTermine = false;
const debut = Date.now();
function verifier(condition, libelle, erreur = null) {
  if (!condition) {
    diagnostic = {
      controle: libelle,
      // Codes techniques bornés seulement : aucun message, URL ou en-tête.
      ...(typeof erreur?.code === "string" && /^[a-z0-9_]{1,60}$/iu.test(erreur.code) ? { code: erreur.code } : {}),
      ...(Number.isInteger(erreur?.status) ? { statut: erreur.status } : {}),
    };
    throw new Error(libelle);
  }
  resultats.push({ controle: libelle, reussi: true });
  console.log(`ok ${libelle}`);
}

try {
  await sql.connect(); connecte = true;
  phase = "configuration du bucket privé";
  const bucket = await service.storage.getBucket(BUCKET_SUPPORTS);
  verifier(!bucket.error && bucket.data?.public === false, "bucket course-materials existant et privé", bucket.error);

  const comptes = [];
  for (const lettre of ["a", "b"]) {
    phase = `création Auth du professeur synthétique ${lettre}`;
    const email = `auth-storage-${Date.now()}-${randomBytes(6).toString("hex")}@example.test`;
    const password = `Test-${randomBytes(24).toString("base64url")}!`;
    const creation = await service.auth.admin.createUser({ email, password, email_confirm: true });
    verifier(!creation.error && Boolean(creation.data.user?.id), `compte Auth synthétique ${lettre} créé sans courrier`, creation.error);
    const id = creation.data.user.id;
    profils.push(id);
    const clientAuth = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, options);
    const connexion = await clientAuth.auth.signInWithPassword({ email, password });
    verifier(!connexion.error && Boolean(connexion.data.session?.access_token), `mot de passe vérifié par GoTrue pour ${lettre}`, connexion.error);
    const session = connexion.data.session;
    const client = clientPour(session.access_token);
    const preparation = await service.rpc("professeur_autonome_preparer", {
      p_profile: id, p_prenom: "Synthétique", p_nom: `Recette ${lettre}`,
      p_email: email, p_matieres: ["Mathématiques"],
    });
    verifier(!preparation.error && typeof preparation.data === "string", `profil et matières ${lettre} provisionnés par la RPC réelle`, preparation.error);
    organisations.push(preparation.data);
    comptes.push({ id, organisation: preparation.data, client, session });
  }

  const [a, b] = comptes;
  phase = "création de classe HTTP et contrôle matière";
  const classe = await a.client.rpc("classe_autonome_creer", {
    p_organisation: a.organisation, p_libelle: "Première générale 1", p_matiere: "Mathématiques",
  });
  const cours = Array.isArray(classe.data) ? classe.data[0] : classe.data;
  verifier(!classe.error && Boolean(cours?.espace), "classe et cours créés sous le JWT du professeur A", classe.error);
  const interdit = await a.client.rpc("classe_autonome_creer", {
    p_organisation: a.organisation, p_libelle: "Première générale 2", p_matiere: "Français",
  });
  verifier(Boolean(interdit.error), "création d'un cours de français refusée au professeur de maths via HTTP");

  phase = "leçon privée réelle";
  const lecon = await a.client.from("lessons").insert({
    organization_id: a.organisation, teaching_space_id: cours.espace,
    title: "Support synthétique de recette Auth Storage", created_by: a.id,
  }).select("id").single();
  verifier(!lecon.error && Boolean(lecon.data?.id), "brouillon de leçon créé par PostgREST sous RLS", lecon.error);
  const autre = await b.client.from("lessons").select("id").eq("id", lecon.data.id);
  verifier(!autre.error && autre.data.length === 0, "professeur B exclu du brouillon du professeur A via HTTP");

  phase = "dépôt BFF avec réservation RLS et transfert Storage";
  // PDF synthétique d'une page produit par la même bibliothèque que le Studio.
  const { default: PDFDocument } = await import("pdfkit");
  const pdf = new PDFDocument({ size: "A4" });
  const morceaux = [];
  pdf.on("data", (morceau) => morceaux.push(morceau));
  const fini = new Promise((resolve, reject) => { pdf.on("end", resolve); pdf.on("error", reject); });
  pdf.text("AvecStudy : fichier synthetique de recette Auth et Storage."); pdf.end();
  await fini;
  const octets = Buffer.concat(morceaux);
  const depot = await deposerSupport({
    jeton: a.session.access_token, organisation: a.organisation, seance: lecon.data.id,
    proprietaire: a.id, fichier: new File([octets], "recette.pdf", { type: "application/pdf" }),
  });
  verifier(depot.etat === "ok", "dépôt réel du support par la fonction de production");
  const fichier = await service.from("files").select("storage_key,state,byte_size").eq("id", depot.support.fileId).single();
  verifier(!fichier.error && fichier.data?.state === "disponible" && fichier.data.byte_size === octets.length,
    "finalisation de fichier constatée en base avec taille exacte");
  objets.push(fichier.data.storage_key);
  const lu = await lireSupport(a.session.access_token, depot.support.fileId);
  verifier(lu?.octets.equals(octets), "propriétaire : téléchargement BFF identique octet pour octet");
  verifier(await lireSupport(b.session.access_token, depot.support.fileId) === null,
    "autre professeur : téléchargement BFF refusé par RLS");
  const direct = await b.client.storage.from(BUCKET_SUPPORTS).download(fichier.data.storage_key);
  verifier(Boolean(direct.error) && !direct.data, "autre professeur : accès direct Storage refusé");
  const anonyme = await publicClient.storage.from(BUCKET_SUPPORTS).download(fichier.data.storage_key);
  verifier(Boolean(anonyme.error) && !anonyme.data, "visiteur anonyme : accès direct Storage refusé");
  const uploadInterdit = await b.client.storage.from(BUCKET_SUPPORTS).upload(fichier.data.storage_key, octets, { upsert: true });
  verifier(Boolean(uploadInterdit.error), "autre professeur : remplacement direct du fichier refusé");
  const intact = await lireSupport(a.session.access_token, depot.support.fileId);
  verifier(intact?.octets.equals(octets), "fichier propriétaire intact après tentative de remplacement");

  phase = "URL signée courte et expiration réelle";
  const signee = await service.storage.from(BUCKET_SUPPORTS).createSignedUrl(fichier.data.storage_key, 3);
  verifier(!signee.error && Boolean(signee.data?.signedUrl), "URL signée émise par Storage local");
  const avant = await fetch(signee.data.signedUrl);
  verifier(avant.ok && Buffer.from(await avant.arrayBuffer()).equals(octets), "URL signée valide : octets attendus reçus");
  await new Promise((resolve) => setTimeout(resolve, 4000));
  const apres = await fetch(signee.data.signedUrl, { cache: "no-store" });
  verifier(!apres.ok, "URL signée expirée : accès refusé par Storage");

  phase = "révocation GoTrue réelle et refus du refresh token";
  await new FournisseurSupabase().revoquerSessions({
    accessToken: a.session.access_token, refreshToken: a.session.refresh_token,
    expireLe: new Date(a.session.expires_at * 1000), niveauAssurance: "aal1",
  });
  const renouvellement = await createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, options)
    .auth.refreshSession({ refresh_token: a.session.refresh_token });
  verifier(Boolean(renouvellement.error) && !renouvellement.data.session,
    "révocation globale réelle : ancien jeton de renouvellement refusé");
  parcoursTermine = true;
} catch {
  // Ne jamais sérialiser l'erreur brute d'un SDK : elle peut porter une URL
  // signée ou une valeur d'en-tête. Le dernier contrôle nommé suffit à rejouer.
  resultats.push({ controle: phase, reussi: false, ...(diagnostic ? { diagnostic } : {}) });
  console.error(`ECHEC : ${phase}`);
  if (diagnostic) console.error(JSON.stringify(diagnostic));
  process.exitCode = 1;
} finally {
  try {
    // Récupérer aussi un objet déposé juste avant un échec intermédiaire.
    if (connecte && organisations.length) {
      const fichiers = await sql.query("select storage_key from study.files where organization_id=any($1::uuid[])", [organisations]);
      for (const { storage_key: cle } of fichiers.rows) if (!objets.includes(cle)) objets.push(cle);
    }
    if (objets.length) {
      const retrait = await service.storage.from(BUCKET_SUPPORTS).remove(objets);
      verifier(!retrait.error, "objets synthétiques retirés de Storage");
    }
    if (connecte) {
      for (const organisation of organisations) await demonterEtablissement(sql, organisation);
      await demonterProfils(sql, profils);
      const restes = await sql.query("select count(*)::int n from study.profiles where id=any($1::uuid[])", [profils]);
      verifier(restes.rows[0].n === 0, "profils synthétiques retirés de la base applicative");
    }
    for (const profil of profils) {
      const retrait = await service.auth.admin.deleteUser(profil);
      verifier(!retrait.error, "compte Auth synthétique retiré");
    }
  } catch {
    resultats.push({ controle: "nettoyage synthétique", reussi: false });
    console.error("ECHEC : nettoyage synthétique");
    process.exitCode = 1;
  } finally {
    if (connecte) await sql.end();
  }
  const dossier = path.join(racine, "docs/recette-finale/preuves/reprise");
  await mkdir(dossier, { recursive: true });
  await writeFile(path.join(dossier, "auth-storage.json"), JSON.stringify({
    horodatage: new Date().toISOString(), environnement: "Supabase local réel", dureeMs: Date.now() - debut,
    sha: process.env.GITHUB_SHA ?? null,
    complet: parcoursTermine && resultats.every((r) => r.reussi),
    resultats, reussis: resultats.filter((r) => r.reussi).length, echecs: resultats.filter((r) => !r.reussi).length,
    limite: "Complément HTTP ; ne valide ni SMTP externe, ni Google OAuth, ni les parcours navigateur.",
  }, null, 2) + "\n");
}
