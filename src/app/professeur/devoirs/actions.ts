"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  archiverDevoir,
  creerDevoir,
  devoir as lireDevoir,
  enregistrerCorrectionCommune,
  enregistrerRetour,
  majDevoir,
  marquerPapier,
  notionsAssocieesAuDevoir,
  publierDevoir,
  publierCorrectionCommune,
  publierRetour,
} from "@/lib/devoirs";
import { deposerPieceJointe } from "@/lib/documents";
import { echeanceDevoirVersIso } from "@/lib/echeances-devoirs";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { chapitresDuCours, coursDuProfesseur } from "@/lib/studio";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { trouverChapitreDeBanque } from "@/lib/banque-devoir";
import { coursAvecNiveauxDeBanque } from "@/lib/niveaux-banque-serveur";
import { nomNormalise } from "@/lib/projet-professeur";

import { type EtatDevoirAction } from "./etats";

/**
 * Les gestes du professeur sur un devoir — cahier V5, §2, §4 et §5.
 *
 * Chaque action commence par revérifier la session **et** l'appartenance du
 * cours : une action serveur est une route, atteignable directement, et
 * masquer un bouton ne protège rien. Le second filet est RLS, qui refuse
 * d'écrire sur un devoir d'un cours qu'on n'enseigne pas — un identifiant
 * changé à la main ne rend pas un refus, il rend zéro ligne modifiée.
 */

const REFUS: EtatDevoirAction = { etat: "erreur", message: "Action refusée." };

export async function enregistrerNotions(_precedent: EtatDevoirAction, donnees: FormData): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (!session) return REFUS;
  const analyse = z.object({ devoir: z.string().uuid(), notions: z.array(z.string().uuid()).max(30) })
    .safeParse({ devoir: donnees.get("devoir"), notions: donnees.getAll("notion") });
  if (!analyse.success) return REFUS;
  const { data, error } = await clientUtilisateur(session.jeton).from("assignments")
    .update({ revision_notions: [...new Set(analyse.data.notions)] })
    .eq("id", analyse.data.devoir).select("id").maybeSingle();
  if (error || !data) return { etat: "erreur", message: "Les notions n'ont pas pu être enregistrées." };
  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/reviser");
  return { etat: "ok", message: "Notions enregistrées." };
}

/** La session d'un professeur, avec son jeton. */
async function professeur() {
  const personne = await sessionCourante();
  if (personne === null || personne.activationRequise) return null;
  if (!personne.roles.includes("professeur")) return null;

  const jeton = await jetonAccesDe(personne);
  if (jeton === null) return null;

  return { personne, jeton };
}

const SCHEMA_DEVOIR = z.object({
  titre: z.string().trim().min(1).max(160),
  consigne: z.string().trim().max(5000),
  date: z.string().trim().max(10),
  heure: z.string().trim().max(5),
  mode: z.enum(["numerique", "papier", "mixte", "aucune"]),
  remplacement: z.enum(["oui", "non"]),
  retard: z.enum(["accepter_avec_retard", "fermer"]),
});

const SCHEMA_NOUVEAU_DEVOIR = SCHEMA_DEVOIR.extend({
  cours: z.string().uuid(),
  seance: z.string().uuid().nullable(),
  chapitre: z.string().trim().max(140),
  idempotence: z.string().uuid(),
});

function lireSaisieNouveauDevoir(donnees: FormData) {
  return {
    cours: donnees.get("cours"),
    seance: donnees.get("seance") === "" || donnees.get("seance") === null ? null : donnees.get("seance"),
    chapitre: donnees.get("chapitre") ?? "",
    titre: donnees.get("titre"),
    consigne: donnees.get("consigne") ?? "",
    date: donnees.get("date") ?? "",
    heure: donnees.get("heure") ?? "",
    mode: donnees.get("mode") ?? "numerique",
    remplacement: donnees.get("remplacement") ?? "oui",
    retard: donnees.get("retard") ?? "accepter_avec_retard",
    idempotence: donnees.get("idempotence"),
  };
}

/**
 * Un brouillon automatique est un vrai devoir privé, jamais une donnée laissée
 * dans le navigateur d'un ordinateur scolaire partagé. La clé d'idempotence
 * reste la même jusqu'à la publication ; le dernier envoi reprend ce brouillon.
 */
async function sauvegarderSaisiePrivee(
  session: NonNullable<Awaited<ReturnType<typeof professeur>>>,
  saisie: z.infer<typeof SCHEMA_NOUVEAU_DEVOIR>,
): Promise<string | null> {
  const echeance = echeanceDevoirVersIso(saisie.date, saisie.heure);
  if (saisie.date !== "" && echeance === null) return null;

  const cours = await coursDuProfesseur(session.jeton);
  const coursAutorise = cours.find((c) => c.id === saisie.cours);
  if (!coursAutorise) return null;
  const organisation = session.personne.organizationId;
  if (!organisation) return null;

  const contexteCours = { id: coursAutorise.id, matiere: coursAutorise.matiere, classe: coursAutorise.classe ?? coursAutorise.groupe };
  const [coursBanque] = await coursAvecNiveauxDeBanque(session.jeton, [contexteCours]);
  const banqueId = trouverChapitreDeBanque(coursBanque ?? contexteCours, { titre: saisie.titre, consigne: saisie.consigne, chapitre: saisie.chapitre });
  const chapitrePrive = (await chapitresDuCours(session.jeton, coursAutorise.id))
    .find((chapitre) => nomNormalise(chapitre.label) === nomNormalise(saisie.chapitre) && saisie.chapitre !== "");
  const instructions = {
    consigne: saisie.consigne, chapitre_nom: saisie.chapitre || null,
    chapitre_id: chapitrePrive?.id ?? null, banque_id: banqueId,
  };

  const client = clientUtilisateur(session.jeton);
  if (saisie.seance) {
    const { data: lecon, error: erreurLecon } = await client.from("lessons").select("id")
      .eq("id", saisie.seance).eq("teaching_space_id", saisie.cours).maybeSingle();
    if (erreurLecon || !lecon) return null;
  }
  const { data: deja, error: erreurLecture } = await client.from("assignments")
    .select("id, state, created_by, teaching_space_id, lesson_id")
    .eq("id", saisie.idempotence).maybeSingle();
  if (erreurLecture) return null;

  if (deja) {
    if (deja.created_by !== session.personne.profileId || deja.state !== "brouillon") return null;
    const nouvelEnseignement = deja.teaching_space_id !== saisie.cours || deja.lesson_id !== saisie.seance;
    const notions = nouvelEnseignement
      ? await notionsAssocieesAuDevoir({ jeton: session.jeton, cours: saisie.cours, seance: saisie.seance })
      : undefined;
    if (notions === null) return null;
    const { data, error } = await client.from("assignments").update({
      teaching_space_id: saisie.cours,
      lesson_id: saisie.seance,
      ...(notions ? { revision_notions: notions } : {}),
      title: saisie.titre,
      instructions,
      due_at: echeance,
      submission_mode: saisie.mode,
      allow_replacement: saisie.remplacement === "oui",
      late_policy: saisie.retard,
      updated_at: new Date().toISOString(),
    }).eq("id", saisie.idempotence).eq("created_by", session.personne.profileId)
      .eq("state", "brouillon").select("id").maybeSingle();
    return !error && data ? data.id : null;
  }

  return creerDevoir({
    jeton: session.jeton,
    organisation,
    cours: saisie.cours,
    seance: saisie.seance,
    auteur: session.personne.profileId,
    titre: saisie.titre,
    consigne: saisie.consigne,
    banqueId,
    chapitreNom: saisie.chapitre || null,
    chapitreId: chapitrePrive?.id ?? null,
    echeance,
    mode: saisie.mode,
    remplacementAutorise: saisie.remplacement === "oui",
    politiqueRetard: saisie.retard,
    idempotence: saisie.idempotence,
  });
}

/** Déclenché à faible fréquence pendant la saisie ; ne publie jamais. */
export async function sauvegarderBrouillonAutomatique(donnees: FormData): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (!session) return REFUS;
  const analyse = SCHEMA_NOUVEAU_DEVOIR.safeParse(lireSaisieNouveauDevoir(donnees));
  if (!analyse.success) return { etat: "erreur", message: "Complète le titre et la date avant d'enregistrer le brouillon." };
  const identifiant = await sauvegarderSaisiePrivee(session, analyse.data);
  if (identifiant) revalidatePath("/professeur/devoirs");
  return identifiant
    ? { etat: "ok", message: "Brouillon enregistré. Tu le retrouveras dans Mes devoirs." }
    : { etat: "erreur", message: "La sauvegarde a échoué. Tu peux réessayer." };
}

/* -------------------------------------------------------------------------- */
/* Créer                                                                       */
/* -------------------------------------------------------------------------- */

export async function creerUnDevoir(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = SCHEMA_NOUVEAU_DEVOIR.extend({ publication: z.enum(["brouillon", "publier"]) })
    .safeParse({ ...lireSaisieNouveauDevoir(donnees), publication: donnees.get("publication") ?? "brouillon" });

  if (!analyse.success) {
    return { etat: "erreur", message: "Vérifiez le titre et la classe : ils sont obligatoires." };
  }
  if (analyse.data.date !== "" && echeanceDevoirVersIso(analyse.data.date, analyse.data.heure) === null) {
    return { etat: "erreur", message: "Vérifie la date et l'heure de remise : elles doivent exister à Paris." };
  }
  // Reprend le même devoir si le brouillon a déjà été enregistré en arrière-plan.
  const identifiant = await sauvegarderSaisiePrivee(session, analyse.data);

  if (identifiant === null) {
    return { etat: "erreur", message: "Le devoir n'a pas pu être créé." };
  }

  if (analyse.data.publication === "publier") {
    const publication = await publierDevoir({ jeton: session.jeton, devoir: identifiant, publier: true });
    revalidatePath("/professeur/devoirs");
    revalidatePath("/app/devoirs");
    revalidatePath("/app");
    // Le devoir existe deja si la publication echoue : toujours rediriger
    // dessus plutot que proposer un second envoi qui pourrait le dupliquer.
    redirect(`/professeur/devoirs/${identifiant}?publication=${publication.ok ? "publie" : "echec"}`);
  }

  redirect(`/professeur/devoirs/${identifiant}?publication=brouillon`);
}

/* -------------------------------------------------------------------------- */
/* Modifier, publier, archiver                                                 */
/* -------------------------------------------------------------------------- */

export async function modifierUnDevoir(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = SCHEMA_DEVOIR.extend({ devoir: z.string().uuid(), chapitre: z.string().trim().max(140) }).safeParse({
    devoir: donnees.get("devoir"),
    chapitre: donnees.get("chapitre") ?? "",
    titre: donnees.get("titre"),
    consigne: donnees.get("consigne") ?? "",
    date: donnees.get("date") ?? "",
    heure: donnees.get("heure") ?? "",
    mode: donnees.get("mode") ?? "numerique",
    remplacement: donnees.get("remplacement") ?? "oui",
    retard: donnees.get("retard") ?? "accepter_avec_retard",
  });

  if (!analyse.success) return { etat: "erreur", message: "Un titre est nécessaire." };
  const echeance = echeanceDevoirVersIso(analyse.data.date, analyse.data.heure);
  if (analyse.data.date !== "" && echeance === null) {
    return { etat: "erreur", message: "Vérifie la date et l'heure de remise : elles doivent exister à Paris." };
  }
  const [leDevoir, cours] = await Promise.all([lireDevoir(session.jeton, analyse.data.devoir), coursDuProfesseur(session.jeton)]);
  const coursAutorise = cours.find((c) => c.id === leDevoir?.cours);
  if (!leDevoir || !coursAutorise) return REFUS;
  const contexteCours = { id: coursAutorise.id, matiere: coursAutorise.matiere, classe: coursAutorise.classe ?? coursAutorise.groupe };
  const [coursBanque] = await coursAvecNiveauxDeBanque(session.jeton, [contexteCours]);
  const banqueId = trouverChapitreDeBanque(coursBanque ?? contexteCours, { titre: analyse.data.titre, consigne: analyse.data.consigne, chapitre: analyse.data.chapitre });
  const chapitrePrive = (await chapitresDuCours(session.jeton, coursAutorise.id))
    .find((chapitre) => nomNormalise(chapitre.label) === nomNormalise(analyse.data.chapitre) && analyse.data.chapitre !== "");

  const fait = await majDevoir({
    jeton: session.jeton,
    devoir: analyse.data.devoir,
    titre: analyse.data.titre,
    consigne: analyse.data.consigne,
    banqueId,
    chapitreNom: analyse.data.chapitre || null,
    chapitreId: chapitrePrive?.id ?? null,
    echeance,
    mode: analyse.data.mode,
    remplacementAutorise: analyse.data.remplacement === "oui",
    politiqueRetard: analyse.data.retard,
  });

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/devoirs");

  return fait
    ? { etat: "ok", message: "Devoir modifié." }
    : { etat: "erreur", message: "La modification a échoué." };
}

export async function basculerPublication(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({ devoir: z.string().uuid(), publier: z.enum(["oui", "non"]) })
    .safeParse({ devoir: donnees.get("devoir"), publier: donnees.get("publier") });

  if (!analyse.success) return REFUS;

  const resultat = await publierDevoir({
    jeton: session.jeton,
    devoir: analyse.data.devoir,
    publier: analyse.data.publier === "oui",
  });


  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/professeur/devoirs");
  revalidatePath("/app/devoirs");
  revalidatePath("/app");

  return resultat.ok
    ? {
        etat: "ok",
        message:
          analyse.data.publier === "oui"
            ? "Devoir publié : la classe le voit maintenant."
            : "Devoir remis en brouillon.",
      }
    : { etat: "erreur", message: resultat.message };
}

export async function basculerArchive(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({ devoir: z.string().uuid(), archiver: z.enum(["oui", "non"]) })
    .safeParse({ devoir: donnees.get("devoir"), archiver: donnees.get("archiver") });

  if (!analyse.success) return REFUS;

  const fait = await archiverDevoir(
    session.jeton,
    analyse.data.devoir,
    analyse.data.archiver === "oui",
  );

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/professeur/devoirs");
  revalidatePath("/app/devoirs");

  return fait
    ? {
        etat: "ok",
        message:
          analyse.data.archiver === "oui"
            ? "Devoir archivé : il sort des listes, les copies restent."
            : "Devoir sorti des archives.",
      }
    : { etat: "erreur", message: "L'archivage a échoué." };
}

/* -------------------------------------------------------------------------- */
/* Remise papier                                                               */
/* -------------------------------------------------------------------------- */

export async function constaterRemisePapier(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({
      devoir: z.string().uuid(),
      eleve: z.string().uuid(),
      etat: z.enum(["non_commence", "remis", "remis_en_retard"]),
    })
    .safeParse({
      devoir: donnees.get("devoir"),
      eleve: donnees.get("eleve"),
      etat: donnees.get("etatRemise"),
    });

  if (!analyse.success) return REFUS;

  const fait = await marquerPapier({
    professeur: session.personne.profileId,
    devoir: analyse.data.devoir,
    eleve: analyse.data.eleve,
    etat: analyse.data.etat,
  });

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/devoirs");

  return fait
    ? { etat: "ok", message: "État de remise enregistré." }
    : { etat: "erreur", message: "L'état n'a pas pu être enregistré." };
}

/* -------------------------------------------------------------------------- */
/* Correction                                                                  */
/* -------------------------------------------------------------------------- */

export async function enregistrerUneCorrection(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({
      devoir: z.string().uuid(),
      version: z.string().uuid(),
      organisation: z.string().uuid(),
      commentaire: z.string().trim().max(5000),
      publier: z.enum(["oui", "non"]),
    })
    .safeParse({
      devoir: donnees.get("devoir"),
      version: donnees.get("version"),
      organisation: donnees.get("organisation"),
      commentaire: donnees.get("commentaire") ?? "",
      publier: donnees.get("publier") ?? "non",
    });

  if (!analyse.success) return REFUS;

  // Le fichier corrigé est facultatif : un commentaire seul est une correction.
  let fichier: string | null = null;
  const depose = donnees.get("corrige");

  if (depose instanceof File && depose.size > 0) {
    const resultat = await deposerPieceJointe({
      jeton: session.jeton,
      organisation: analyse.data.organisation,
      proprietaire: session.personne.profileId,
      genre: "correction",
      rattachement: analyse.data.version,
      fichier: depose,
    });

    if (resultat.etat !== "ok") return { etat: "erreur", message: resultat.message };
    fichier = resultat.support.fileId;
  }

  if (analyse.data.commentaire === "" && fichier === null) {
    return {
      etat: "erreur",
      message: "Écrivez un commentaire, ou joignez un fichier corrigé.",
    };
  }

  const retour = await enregistrerRetour({
    jeton: session.jeton,
    organisation: analyse.data.organisation,
    version: analyse.data.version,
    auteur: session.personne.profileId,
    commentaire: analyse.data.commentaire,
    fichier,
    publier: analyse.data.publier === "oui",
  });

  if (retour === null) return { etat: "erreur", message: "La correction n'a pas pu être enregistrée." };

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/devoirs");
  revalidatePath("/app");

  return {
    etat: "ok",
    message:
      analyse.data.publier === "oui"
        ? "Correction publiée : l'élève la voit maintenant."
        : "Correction enregistrée en brouillon. L'élève ne la voit pas encore.",
  };
}

export async function retirerUneCorrection(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({ devoir: z.string().uuid(), retour: z.string().uuid() })
    .safeParse({ devoir: donnees.get("devoir"), retour: donnees.get("retour") });

  if (!analyse.success) return REFUS;

  const fait = await publierRetour(session.jeton, analyse.data.retour, false);

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/devoirs");

  return fait
    ? { etat: "ok", message: "Correction retirée : l'élève ne la voit plus." }
    : { etat: "erreur", message: "Le retrait a échoué." };
}

/* -------------------------------------------------------------------------- */
/* Correction commune — §5.2                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Enregistre la correction adressée à toute la classe.
 *
 * Le rattachement du fichier est le **devoir**, pas une version de copie : une
 * correction commune n'appartient à la copie de personne. C'est aussi ce qui
 * permet à la politique `files_correction_commune_eleve` de la faire descendre
 * à chaque destinataire du devoir, et à eux seuls.
 */
export async function enregistrerLaCorrectionCommune(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({
      devoir: z.string().uuid(),
      organisation: z.string().uuid(),
      texte: z.string().trim().max(10000),
      publier: z.enum(["oui", "non"]),
    })
    .safeParse({
      devoir: donnees.get("devoir"),
      organisation: donnees.get("organisation"),
      texte: donnees.get("texte") ?? "",
      publier: donnees.get("publier") ?? "non",
    });

  if (!analyse.success) return REFUS;

  // Le cours est relu : un identifiant de devoir changé à la main ne doit pas
  // suffire à écrire une correction chez quelqu'un d'autre. RLS refuserait de
  // toute façon, mais un refus explicite vaut mieux qu'un zéro ligne muet.
  const leDevoir = await lireDevoir(session.jeton, analyse.data.devoir);
  if (leDevoir === null) return REFUS;

  let fichier: string | null = null;
  const depose = donnees.get("corrige");

  if (depose instanceof File && depose.size > 0) {
    const resultat = await deposerPieceJointe({
      jeton: session.jeton,
      organisation: analyse.data.organisation,
      proprietaire: session.personne.profileId,
      genre: "correction",
      rattachement: analyse.data.devoir,
      fichier: depose,
    });

    if (resultat.etat !== "ok") return { etat: "erreur", message: resultat.message };
    fichier = resultat.support.fileId;
  }

  const enregistree = await enregistrerCorrectionCommune({
    jeton: session.jeton,
    organisation: analyse.data.organisation,
    devoir: analyse.data.devoir,
    auteur: session.personne.profileId,
    texte: analyse.data.texte,
    fichier,
    publier: analyse.data.publier === "oui",
  });

  if (!enregistree.ok) return { etat: "erreur", message: enregistree.message };

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath(`/app/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/devoirs");
  revalidatePath("/app");

  return {
    etat: "ok",
    message:
      analyse.data.publier === "oui"
        ? "Correction commune publiée : toute la classe la voit."
        : "Correction commune enregistrée en brouillon. Personne ne la voit encore.",
  };
}

/** Retire la correction commune de la vue de la classe, sans l'effacer. */
export async function retirerLaCorrectionCommune(
  _precedent: EtatDevoirAction,
  donnees: FormData,
): Promise<EtatDevoirAction> {
  const session = await professeur();
  if (session === null) return REFUS;

  const analyse = z
    .object({ devoir: z.string().uuid(), correction: z.string().uuid() })
    .safeParse({ devoir: donnees.get("devoir"), correction: donnees.get("correction") });

  if (!analyse.success) return REFUS;

  const fait = await publierCorrectionCommune(session.jeton, analyse.data.correction, false);

  revalidatePath(`/professeur/devoirs/${analyse.data.devoir}`);
  revalidatePath(`/app/devoirs/${analyse.data.devoir}`);
  revalidatePath("/app/devoirs");

  return fait
    ? {
        etat: "ok",
        message:
          "Correction commune retirée. Ceux qui l'avaient déjà lue l'ont lue — cela, rien ne le défait.",
      }
    : { etat: "erreur", message: "Le retrait a échoué." };
}
