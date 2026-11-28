import "server-only";

import { randomUUID } from "node:crypto";
import { createHash } from "node:crypto";
import {
  REGLAGES_PAR_DEFAUT,
  relireDocument,
  relireReglages,
  type DocumentCours,
  type ReglagesPresentation,
} from "./document-cours.ts";
import { extraire, ImportRefuse, TAILLE_MAXIMALE_IMPORT } from "./extraction.ts";
import { analyserImageStudio, referenceImageStudio } from "./images-studio.ts";
import { clientExploitation, clientUtilisateur } from "./supabase-serveur.ts";
import { FORMATS_SUPPORTS, reconnaitre } from "./formats-documents.ts";
import { reveiller } from "./travaux.ts";

/**
 * Documents du Studio — cahier « Refonte fidèle », S02 à S17.
 *
 * Toutes les lectures et les écritures ordinaires passent par le **jeton du
 * professeur** : c'est la politique `studio_documents_owner` qui décide, et
 * elle est stricte — un document en préparation n'appartient qu'à son auteur.
 *
 * La clé de service n'apparaît que pour deux gestes qui ne peuvent pas passer
 * autrement : déposer les octets dans un bucket privé, et appeler la fonction
 * de publication, qui doit écrire dans `lessons` au nom du professeur après
 * avoir revérifié son affectation en base.
 */

export const BUCKET_IMPORTS = "course-materials";

export type EtatDocument = "importe" | "traitement" | "a_verifier" | "pret" | "echec";

export interface DocumentStudio {
  readonly id: string;
  readonly titre: string;
  readonly etat: EtatDocument;
  readonly erreur: string | null;
  readonly revisionId: string | null;
  /** Absent seulement dans les anciens aperçus fictifs construits en mémoire. */
  readonly fichierSourceId?: string | null;
  readonly majLe: string;
}

interface LigneDocument {
  id: string;
  title: string;
  state: EtatDocument;
  erreur: string | null;
  current_revision_id: string | null;
  source_file_id: string | null;
  updated_at: string;
}

function enDocument(ligne: LigneDocument): DocumentStudio {
  return {
    id: ligne.id,
    titre: ligne.title,
    etat: ligne.state,
    erreur: ligne.erreur,
    revisionId: ligne.current_revision_id,
    fichierSourceId: ligne.source_file_id,
    majLe: ligne.updated_at,
  };
}

/** Les derniers cours du professeur, le plus récemment touché en tête (S02). */
export async function mesDocuments(jeton: string, limite = 40): Promise<DocumentStudio[] | null> {
  const { data, error } = await clientUtilisateur(jeton)
    .from("studio_documents")
    .select("id, title, state, erreur, current_revision_id, source_file_id, updated_at")
    .is("archived_at", null)
    .order("updated_at", { ascending: false })
    .limit(limite);

  // Une panne de lecture ne doit pas passer pour une bibliothèque vide.
  if (error !== null) return null;
  return ((data ?? []) as unknown as LigneDocument[]).map(enDocument);
}

export async function document(jeton: string, id: string): Promise<DocumentStudio | null> {
  const { data, error } = await clientUtilisateur(jeton)
    .from("studio_documents")
    .select("id, title, state, erreur, current_revision_id, source_file_id, updated_at")
    .eq("id", id)
    .maybeSingle();

  if (error !== null || data === null) return null;
  return enDocument(data as unknown as LigneDocument);
}

export interface Revision {
  readonly id: string;
  readonly numero: number;
  readonly document: DocumentCours;
  readonly reglages: ReglagesPresentation;
}

/** Relit la révision courante d'un document. */
export async function revision(jeton: string, revisionId: string): Promise<Revision | null> {
  const { data, error } = await clientUtilisateur(jeton)
    .from("content_versions")
    .select("id, body, version_number")
    .eq("id", revisionId)
    .maybeSingle();

  if (error !== null || data === null) return null;

  const ligne = data as unknown as { id: string; body: unknown; version_number: number };
  const corps = (typeof ligne.body === "object" && ligne.body !== null ? ligne.body : {}) as
    Record<string, unknown>;

  const contenu = relireDocument(corps.document);
  if (contenu === null) return null;

  return {
    id: ligne.id,
    numero: ligne.version_number,
    document: contenu,
    reglages: relireReglages(corps.reglages),
  };
}

/* -------------------------------------------------------------------------- */
/* Import                                                                     */
/* -------------------------------------------------------------------------- */

export type ResultatImport =
  | { readonly etat: "ok"; readonly document: string; readonly deja?: boolean }
  | { readonly etat: "refus"; readonly message: string };

/**
 * Dépose un document et lance son traitement.
 *
 * Le fichier suit le cycle du chapitre 38 — réservation, transfert,
 * finalisation — exactement comme un support de séance : c'est la même table,
 * les mêmes politiques, le même garde-fou d'état.
 *
 * L'extraction, elle, n'a **pas** lieu ici. Une action serveur Vercel a une
 * durée et une taille de requête bornées (T03) : y faire tenir la conversion
 * d'un PDF de cinquante pages fonctionne sur un fichier d'essai et échoue le
 * jour de la rentrée. Le traitement part donc dans la file durable, et l'écran
 * suit son avancement.
 */
export async function importer(options: {
  jeton: string;
  organisation: string;
  proprietaire: string;
  fichier: File;
}): Promise<ResultatImport> {
  if (options.fichier.size === 0) {
    return { etat: "refus", message: "Ce fichier est vide." };
  }
  if (options.fichier.size > TAILLE_MAXIMALE_IMPORT) {
    return {
      etat: "refus",
      message: `Ce fichier dépasse ${Math.round(TAILLE_MAXIMALE_IMPORT / (1024 * 1024))} Mo.`,
    };
  }

  const octets = Buffer.from(await options.fichier.arrayBuffer());
  const extension = options.fichier.name.split(".").pop()?.toLowerCase();
  const attendu = FORMATS_SUPPORTS.find((format) => format.extension === extension);
  const format = reconnaitre(octets, attendu?.mime ?? null);
  if (!format || format.extension !== extension || !["pdf", "docx"].includes(format.extension)) {
    return { etat: "refus", message: "Le contenu ne correspond pas à un PDF ou à un document Word (.docx). Exporte à nouveau le document dans ce format." };
  }
  const client = clientUtilisateur(options.jeton);
  const titre = titreDepuisNom(options.fichier.name);
  const empreinte = createHash("sha256").update(octets).digest("hex");

  // DATA-11 : le même fichier, déjà déposé par cette personne, n'est pas
  // stocké une seconde fois — on rouvre son document. La base borne la
  // recherche à l'auteur courant ; un autre professeur garde sa propre copie.
  const { data: identique } = await client.rpc("prof_document_identique", { p_sha256: empreinte });
  if (typeof identique === "string" && identique !== "") {
    return { etat: "ok", document: identique, deja: true };
  }

  // 1. Le document, d'abord : il donne l'identifiant qui sert de chemin.
  const { data: cree, error: erreurDocument } = await client
    .from("studio_documents")
    .insert({
      organization_id: options.organisation,
      owner_id: options.proprietaire,
      title: titre,
      state: "importe",
    })
    .select("id")
    .single();

  if (erreurDocument !== null || cree === null) {
    return { etat: "refus", message: "Le document n'a pas pu être enregistré." };
  }

  const documentId = (cree as { id: string }).id;
  const cle = `${options.organisation}/${documentId}/${randomUUID()}`;

  // 2. Réservation du fichier.
  const { data: fichierCree, error: erreurFichier } = await client
    .from("files")
    .insert({
      organization_id: options.organisation,
      owner_id: options.proprietaire,
      display_name: options.fichier.name.slice(0, 120),
      storage_key: cle,
      bucket: BUCKET_IMPORTS,
      mime_declared: options.fichier.type === "" ? null : options.fichier.type,
      byte_size: 0,
      taille_annoncee: octets.length,
      state: "reserve",
      reserved_by: options.proprietaire,
      reserved_at: new Date().toISOString(),
      attached_kind: "support_seance",
      attached_id: documentId,
    })
    .select("id")
    .single();

  if (erreurFichier !== null || fichierCree === null) {
    await client.from("studio_documents").delete().eq("id", documentId);
    return { etat: "refus", message: "Le document n'a pas pu être enregistré." };
  }

  const fileId = (fichierCree as { id: string }).id;
  const service = clientExploitation("stockage_des_supports");

  // 3. Transfert.
  const { error: erreurDepot } = await service.storage
    .from(BUCKET_IMPORTS)
    .upload(cle, octets, { contentType: format.mime, upsert: false });

  if (erreurDepot !== null) {
    await client.from("studio_documents").delete().eq("id", documentId);
    console.error("studio.import.stockage", { reference: documentId, type: format.extension, erreur: erreurDepot.name });
    return { etat: "refus", message: `Le stockage a refusé le transfert. Réessaie avec le même fichier. Si le problème persiste, indique cette référence au support : ${documentId}.` };
  }

  // 4. Finalisation.
  const { error: erreurFinalisation } = await service.rpc("finaliser_support_de_seance", {
    p_fichier: fileId,
    p_mime_detecte: format.mime,
    p_taille: octets.length,
    p_sha256: `\\x${empreinte}`,
  });

  if (erreurFinalisation !== null) {
    console.error("studio.import.finalisation", { reference: documentId, code: erreurFinalisation.code });
    await client.from("studio_documents").update({
      state: "echec", erreur: "Le fichier a été transféré, mais son enregistrement n'a pas abouti.",
      updated_at: new Date().toISOString(),
    }).eq("id", documentId);
    return { etat: "refus", message: "Le document n'a pas pu être finalisé. Réessaie l'import." };
  }

  const { error: erreurEtat } = await client
    .from("studio_documents")
    .update({ source_file_id: fileId, state: "traitement", updated_at: new Date().toISOString() })
    .eq("id", documentId);

  if (erreurEtat !== null) {
    console.error("studio.import.etat", { reference: documentId, code: erreurEtat.code });
    return { etat: "refus", message: "Le document a été reçu, mais son traitement n'a pas pu démarrer. Réessaie." };
  }

  // 5. Le travail part dans la file. La clé d'idempotence est l'empreinte du
  //    document : redéposer deux fois le même fichier ne relance pas deux
  //    conversions identiques (T08, O02).
  const { error: erreurFile } = await service.rpc("programmer_import_cours", {
    p_organisation: options.organisation,
    p_document: documentId,
    p_fichier: fileId,
  });

  if (erreurFile !== null) {
    console.error("studio.import.file", { reference: documentId, code: erreurFile.code });
    await client.from("studio_documents").update({
      state: "echec", erreur: "La conversion n'a pas pu être programmée.",
      updated_at: new Date().toISOString(),
    }).eq("id", documentId);
    return { etat: "refus", message: "La conversion n'a pas pu démarrer. Réessaie dans un instant." };
  }

  // Le traitement peut commencer tout de suite. Si le reveil n'aboutit pas, la
  // tache planifiee prendra le travail : la file est durable, rien n'est perdu.
  reveiller();

  return { etat: "ok", document: documentId };
}

function titreDepuisNom(nom: string): string {
  const base = nom
    .replace(/\.[^.]*$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return base === "" ? "Document sans titre" : base;
}

/**
 * Relance volontairement l'analyse d'un original déjà importé.
 * La nouvelle conversion crée une révision : les versions antérieures (et les
 * supports déjà publiés) ne sont pas détruites ou réécrites.
 */
export async function relancerAnalyseSource(options: {
  jeton: string;
  organisation: string;
  proprietaire: string;
  document: string;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const client = clientUtilisateur(options.jeton);
  const { data: ligne, error: lecture } = await client
    .from("studio_documents")
    .select("id, organization_id, owner_id, source_file_id, state")
    .eq("id", options.document)
    .maybeSingle();
  const doc = ligne as {
    id: string; organization_id: string; owner_id: string;
    source_file_id: string | null; state: EtatDocument;
  } | null;
  if (lecture || !doc || doc.organization_id !== options.organisation || doc.owner_id !== options.proprietaire) {
    return { ok: false, message: "Ce document ne t'appartient pas ou n'est plus disponible." };
  }
  if (!doc.source_file_id) return { ok: false, message: "Le fichier original est introuvable." };
  if (doc.state === "importe" || doc.state === "traitement") {
    return { ok: false, message: "L'analyse est déjà en cours." };
  }
  const { data: fichier } = await client.from("files")
    .select("id, state, attached_id, owner_id, organization_id")
    .eq("id", doc.source_file_id).maybeSingle();
  if (!fichier || fichier.state !== "disponible" || fichier.attached_id !== doc.id ||
      fichier.owner_id !== options.proprietaire || fichier.organization_id !== options.organisation) {
    return { ok: false, message: "L'original n'est plus disponible pour une nouvelle analyse." };
  }

  const { data: changee, error: miseAJour } = await client.from("studio_documents")
    .update({ state: "traitement", erreur: null, updated_at: new Date().toISOString() })
    .eq("id", doc.id).eq("state", doc.state).select("id").maybeSingle();
  if (miseAJour || !changee) return { ok: false, message: "Le document a changé entre-temps. Recharge la page." };

  const { error: programmation } = await clientExploitation("stockage_des_supports")
    .rpc("programmer_import_cours", {
      p_organisation: options.organisation,
      p_document: doc.id,
      p_fichier: doc.source_file_id,
    });
  if (programmation) {
    await client.from("studio_documents")
      .update({ state: doc.state, updated_at: new Date().toISOString() })
      .eq("id", doc.id).eq("state", "traitement");
    return { ok: false, message: "La nouvelle analyse n'a pas pu démarrer. Réessaie." };
  }
  reveiller();
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Traitement (appelé par le worker)                                          */
/* -------------------------------------------------------------------------- */

/**
 * Convertit un document déjà déposé et enregistre sa première révision.
 *
 * Idempotent : relancé sur un document déjà converti, il écrit une nouvelle
 * révision plutôt que d'échouer — c'est ce que fait « Réessayer » (S05).
 */
export async function convertir(options: {
  organisation: string;
  document: string;
  fichier: string;
  proprietaire: string;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const service = clientExploitation("stockage_des_supports");

  const { data: ligne } = await service
    .from("files")
    .select("storage_key")
    .eq("id", options.fichier)
    .maybeSingle();

  const cle = (ligne as { storage_key: string } | null)?.storage_key ?? null;
  if (cle === null) return { ok: false, message: "Le fichier d'origine est introuvable." };

  const { data: objet, error: erreurLecture } = await service.storage
    .from(BUCKET_IMPORTS)
    .download(cle);

  if (erreurLecture !== null || objet === null) {
    return { ok: false, message: "Le fichier d'origine n'a pas pu être relu." };
  }

  let contenu: DocumentCours;
  try {
    contenu = await extraire(Buffer.from(await objet.arrayBuffer()), {
      conserverImage: async (octets, extension) => {
        const reference = referenceImageStudio(options.organisation, options.document, octets, extension);
        const image = analyserImageStudio(reference);
        if (!image) return null;
        // Sidecar in the SAME private bucket as the original. Never expose a
        // signed or public URL; the RLS-protected image route is the sole reader.
        // Reprocessing the identical source is idempotent (content hash key).
        const { error } = await service.storage.from(BUCKET_IMPORTS).upload(image.cle, octets, {
          contentType: image.mime,
          cacheControl: "0",
          upsert: true,
        });
        return error ? null : reference;
      },
    });
  } catch (erreur) {
    const message =
      erreur instanceof ImportRefuse
        ? erreur.message
        : "Ce document n'a pas pu être converti.";
    await service
      .from("studio_documents")
      .update({ state: "echec", erreur: message, updated_at: new Date().toISOString() })
      .eq("id", options.document);
    return { ok: false, message };
  }

  const { data: precedentes } = await service
    .from("content_versions")
    .select("version_number")
    .eq("organization_id", options.organisation)
    .order("version_number", { ascending: false })
    .limit(1);

  const numero =
    ((precedentes ?? []) as { version_number: number }[])[0]?.version_number ?? 0;

  const { data: creee, error: erreurVersion } = await service
    .from("content_versions")
    .insert({
      organization_id: options.organisation,
      // Un PDF importé démarre en véritable maquette de manuel scolaire ;
      // les anciens documents gardent leur réglage enregistré.
      body: { document: contenu, reglages: { ...REGLAGES_PAR_DEFAUT, modele: contenu.format === "pdf" ? "manuel" : "classique" } },
      version_number: numero + 1,
      created_by: options.proprietaire,
      studio_document_id: options.document,
    })
    .select("id")
    .single();

  if (erreurVersion !== null || creee === null) {
    return { ok: false, message: "La révision n'a pas pu être enregistrée." };
  }

  await service
    .from("studio_documents")
    .update({
      state: "a_verifier",
      erreur: null,
      current_revision_id: (creee as { id: string }).id,
      title: contenu.titre.slice(0, 120),
      updated_at: new Date().toISOString(),
    })
    .eq("id", options.document);

  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Suivi                                                                      */
/* -------------------------------------------------------------------------- */

export interface EtatTraitement {
  readonly state: string;
  readonly attempts: number;
  readonly erreur: string | null;
}

export async function etatTraitement(
  acteur: string,
  documentId: string,
): Promise<EtatTraitement | null> {
  const { data, error } = await clientExploitation("administration_des_comptes").rpc(
    "studio_etat_traitement",
    { p_acteur: acteur, p_document: documentId },
  );

  if (error !== null) return null;
  const ligne = Array.isArray(data) ? data[0] : null;
  if (ligne == null) return null;

  return { state: ligne.state, attempts: ligne.attempts, erreur: ligne.last_error ?? null };
}

/* -------------------------------------------------------------------------- */
/* Historique des versions (0071)                                              */
/* -------------------------------------------------------------------------- */

export interface VersionDocument {
  readonly version: string;
  readonly numero: number;
  readonly creeeLe: string;
  readonly courante: boolean;
  readonly titre: string;
  readonly enLigneDans: readonly string[];
}

/** Les versions d'un document de l'auteur, de la plus récente à la plus ancienne ; `null` si refusé. */
export async function historique(acteur: string, document: string): Promise<VersionDocument[] | null> {
  const { data, error } = await clientExploitation("administration_des_comptes").rpc("studio_historique", { p_acteur: acteur, p_document: document });
  if (error !== null) return null;
  return ((data ?? []) as { version: string; numero: number; creee_le: string; courante: boolean; titre: string; en_ligne_dans: string[] }[]).map((l) => ({
    version: l.version,
    numero: l.numero,
    creeeLe: l.creee_le,
    courante: l.courante,
    titre: l.titre,
    enLigneDans: l.en_ligne_dans ?? [],
  }));
}

/** Restaure une version en créant une nouvelle version ; renvoie son numéro ou `null`. */
export async function restaurerVersion(acteur: string, document: string, version: string): Promise<number | null> {
  const { data, error } = await clientExploitation("administration_des_comptes").rpc("studio_restaurer_version", {
    p_acteur: acteur,
    p_document: document,
    p_version: version,
  });
  if (error !== null) return null;
  return typeof data === "number" ? data : null;
}
