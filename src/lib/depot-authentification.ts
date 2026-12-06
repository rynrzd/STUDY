import "server-only";

import type {
  DepotAuthentification,
  IdentiteResolue,
  SessionACreer,
} from "./authentification.ts";
import { lireCles } from "./chiffrement.ts";
import { FENETRE_ECHECS_MINUTES } from "./authentification.ts";
import { clientExploitation } from "./supabase-serveur.ts";

/**
 * Dépôt d'authentification adossé à Supabase.
 *
 * Il ne fait aucune requête libre sur `study_prive` : il appelle les fonctions
 * `study.auth_*` de la migration 0015, dont l'exécution est réservée au rôle de
 * service. Le schéma privé reste donc inaccessible même si quelqu'un obtenait
 * la clé publiable.
 *
 * Aucune méthode ne journalise un identifiant saisi, un mot de passe ni un
 * jeton de session.
 */
export class DepotSupabase implements DepotAuthentification {
  protected client() {
    return clientExploitation("administration_des_comptes");
  }

  async resoudreIdentifiant(
    codeEtablissement: string,
    identifiant: string,
  ): Promise<IdentiteResolue | null> {
    const { data, error } = await this.client().rpc("auth_resoudre_identifiant", {
      p_code: codeEtablissement,
      p_identifiant: identifiant,
    });

    if (error !== null) {
      journaliser("resolution_identifiant", error.code);
      return null;
    }

    const ligne = Array.isArray(data) ? data[0] : null;
    if (ligne === null || ligne === undefined) return null;

    return {
      profileId: ligne.profile_id,
      organizationId: ligne.organization_id,
      alias: ligne.alias,
      mustChangePassword: ligne.must_change_password === true,
      accountState: ligne.account_state,
      membershipState: ligne.membership_state,
      mfaObligatoire: ligne.mfa_obligatoire === true,
      portee: ligne.portee === 'editeur' ? 'editeur' : 'etablissement',
    };
  }

  async compterEchecsRecents(profileId: string): Promise<number> {
    const { data, error } = await this.client().rpc("auth_compter_echecs", {
      p_profile: profileId,
      p_fenetre_minutes: FENETRE_ECHECS_MINUTES,
    });

    if (error !== null) {
      journaliser("comptage_echecs", error.code);
      // En cas de doute, on considère qu'il y a eu des échecs : mieux vaut
      // ralentir une personne légitime que d'ouvrir un compte au forçage.
      return Number.MAX_SAFE_INTEGER;
    }

    return typeof data === "number" ? data : 0;
  }

  async compterBalayage(codeEtablissement: string): Promise<number> {
    const { data, error } = await this.client().rpc("auth_balayage_etablissement", {
      p_code: codeEtablissement,
      p_fenetre_minutes: FENETRE_ECHECS_MINUTES,
    });

    if (error !== null) {
      journaliser("comptage_balayage", error.code);
      // Le doute penche ici dans l'autre sens que pour le compteur par compte,
      // et c'est voulu. Supposer un balayage abaisserait le seuil de tout
      // l'établissement sur une simple panne de lecture : une erreur technique
      // deviendrait une gêne pour huit cents personnes. Le compteur par compte,
      // lui, continue de protéger chaque compte séparément.
      return 0;
    }

    return typeof data === "number" ? data : 0;
  }

  async enregistrerEchec(profileId: string | null, codeEtablissement: string): Promise<void> {
    const { error } = await this.client().rpc("auth_enregistrer_echec", {
      p_profile: profileId,
      p_code: codeEtablissement,
    });
    if (error !== null) journaliser("enregistrement_echec", error.code);
  }

  async effacerEchecs(profileId: string): Promise<void> {
    const { error } = await this.client().rpc("auth_effacer_echecs", { p_profile: profileId });
    if (error !== null) journaliser("effacement_echecs", error.code);
  }

  async creerSession(session: SessionACreer): Promise<string> {
    const cles = lireCles();
    const versionCourante = cles[0]?.version ?? 1;

    const { data, error } = await this.client().rpc("auth_creer_session", {
      p_profile: session.profileId,
      p_organization: session.organizationId,
      // PostgREST attend du `bytea` en hexadécimal préfixé.
      p_empreinte: enHexa(session.tokenSha256),
      p_scope: session.scope,
      p_appareil: session.deviceKind,
      p_niveau_assurance: session.niveauAssurance,
      p_idle_expire: session.idleExpiresAt.toISOString(),
      p_absolu_expire: session.absoluteExpiresAt.toISOString(),
      p_jetons_chiffres: enHexa(Buffer.from(session.jetonsChiffres, "utf8")),
      p_cle_version: versionCourante,
    });

    if (error !== null) {
      journaliser("creation_session", error.code);
      throw new Error("La session n'a pas pu etre creee.");
    }

    return String(data);
  }

  async revoquerSessions(profileId: string, motif: string): Promise<void> {
    const { error } = await this.client().rpc("auth_revoquer_sessions_profil", {
      p_profile: profileId,
      p_motif: motif,
    });
    if (error !== null) {
      journaliser("revocation_sessions", error.code);
      throw new Error("La révocation de session n’a pas pu être confirmée.");
    }
  }

  /** Révoque une session précise, à partir de l'empreinte de son cookie. */
  async revoquerSession(empreinte: Buffer, motif: string): Promise<void> {
    const { error } = await this.client().rpc("auth_revoquer_session", {
      p_empreinte: enHexa(empreinte),
      p_motif: motif,
    });
    if (error !== null) {
      journaliser("revocation_session", error.code);
      throw new Error("La révocation de session n’a pas pu être confirmée.");
    }
  }

  async lireSession(empreinte: Buffer): Promise<LigneSession | null> {
    const debut = performance.now();
    const delai = AbortSignal.timeout(6_000);
    const { data, error } = await this.client().rpc("auth_lire_session_v2", {
      p_empreinte: enHexa(empreinte),
    }).abortSignal(delai);

    if (process.env.STUDY_MESURES_SESSION === "1" && process.env.APP_ENV === "recette") {
      console.info(JSON.stringify({ mesure: "lecture-session", instant: Date.now(), ms: Math.round(performance.now() - debut),
        code: error === null ? "OK" : delai.aborted ? "DELAI_DEPASSE" : error.code || "INDISPONIBLE" }));
    }
    if (error !== null) {
      journaliser("lecture_session", delai.aborted ? "DELAI_DEPASSE" : error.code);
      throw new Error("Vérification de session temporairement indisponible.");
    }

    const ligne = Array.isArray(data) ? data[0] : null;
    return ligne ?? null;
  }

  /**
   * Remplace les jetons du fournisseur sur une session vivante.
   *
   * Sert au renouvellement : le jeton d'accès expire au bout d'une heure, et
   * sans cela une personne au travail depuis plus longtemps verrait ses pages
   * cesser de charger sans explication.
   */
  async remplacerJetons(empreinte: Buffer, jetonsChiffres: string): Promise<void> {
    const cles = lireCles();
    const { error } = await this.client().rpc("auth_remplacer_jetons", {
      p_empreinte: enHexa(empreinte),
      p_jetons_chiffres: enHexa(Buffer.from(jetonsChiffres, "utf8")),
      p_cle_version: cles[0]?.version ?? 1,
    });
    if (error !== null) journaliser("remplacement_jetons", error.code);
  }

  async prolongerSession(empreinte: Buffer, nouvelleEcheance: Date): Promise<void> {
    const { error } = await this.client().rpc("auth_prolonger_session", {
      p_empreinte: enHexa(empreinte),
      p_nouvelle_idle: nouvelleEcheance.toISOString(),
    });
    if (error !== null) {
      journaliser("prolongation_session", error.code);
      throw new Error("La prolongation de session n’a pas pu être confirmée.");
    }
  }

  /**
   * L'alias technique de la personne, pour verifier son mot de passe actuel.
   *
   * Necessaire au changement de mot de passe depuis les parametres : le
   * fournisseur d'identite ne connait pas les identifiants locaux, il ne
   * connait que cet alias. Il ne sort d'ici que pour la personne elle-meme.
   */
  async aliasCourant(profileId: string, organizationId: string): Promise<string | null> {
    const { data, error } = await this.client().rpc("auth_alias_courant", {
      p_profile: profileId,
      p_organisation: organizationId,
    });

    if (error !== null) {
      journaliser("alias_courant", error.code);
      return null;
    }
    return typeof data === "string" && data !== "" ? data : null;
  }

  async activerCompte(
    profileId: string,
    organizationId: string,
    sessionConservee: Buffer,
  ): Promise<void> {
    const { error } = await this.client().rpc("auth_activer_compte", {
      p_profile: profileId,
      p_organization: organizationId,
      p_session_conservee: enHexa(sessionConservee),
    });

    if (error !== null) {
      journaliser("activation_compte", error.code);
      throw new Error("L'activation n'a pas pu etre enregistree.");
    }
  }
}

/** Résolution des nouveaux identifiants globaux, sans code établissement. */
export class DepotSupabaseDirect extends DepotSupabase {
  override async resoudreIdentifiant(
    _codeEtablissement: string,
    identifiant: string,
  ): Promise<IdentiteResolue | null> {
    const { data, error } = await this.client().rpc("auth_resoudre_direct", {
      p_identifiant: identifiant,
    });
    if (error !== null) {
      journaliser("resolution_identifiant_direct", error.code);
      return null;
    }
    const ligne = Array.isArray(data) ? data[0] : null;
    if (ligne == null || typeof ligne.alias !== "string") return null;
    return {
      profileId: ligne.profile_id,
      organizationId: ligne.organization_id,
      alias: ligne.alias,
      mustChangePassword: ligne.must_change_password === true,
      accountState: ligne.account_state,
      membershipState: ligne.membership_state,
      mfaObligatoire: ligne.mfa_obligatoire === true,
      portee: "etablissement",
    };
  }
}

export interface LigneSession {
  readonly mfa_obligatoire: boolean;
  readonly id: string;
  readonly profile_id: string;
  readonly organization_id: string | null;
  readonly scope: "etablissement" | "editeur" | "activation";
  readonly device_kind: "personnel" | "partage";
  readonly niveau_assurance: "aal1" | "aal2";
  readonly idle_expires_at: string;
  readonly absolute_expires_at: string;
  readonly revoked_at: string | null;
  readonly provider_tokens_chiffres: string | null;
  readonly cle_version: number | null;
  readonly must_change_password: boolean;
  readonly roles: string[];
  readonly prenom: string;
  readonly nom: string;
  readonly organisation: string | null;
}

/** `bytea` attend une chaîne hexadécimale préfixée par `\x`. */
function enHexa(valeur: Buffer): string {
  return `\\x${valeur.toString("hex")}`;
}

/** Journal technique : un contexte et un code, jamais une donnée. */
function journaliser(contexte: string, code: string | undefined): void {
  console.error(
    JSON.stringify({ niveau: "erreur", contexte: `auth.${contexte}`, code: code ?? "inconnu" }),
  );
}

/**
 * Purge les tentatives de connexion au-dela de la duree de conservation.
 *
 * Volontairement hors de `DepotSupabase` : ce n'est pas une operation de
 * connexion mais d'entretien, et elle est appelee par la tache planifiee, pas
 * par un parcours d'utilisateur. La duree — vingt-quatre heures — est fixee
 * dans `study.auth_purger_tentatives`, pour qu'il n'y ait qu'un seul endroit
 * ou elle soit ecrite.
 *
 * Constat F-09 du 23 septembre 2026 : cette fonction existait depuis la
 * migration 0015 et n'etait appelee de nulle part.
 *
 * @returns le nombre de lignes supprimees, ou `null` si la purge a echoue —
 *   auquel cas l'appelant continue : un entretien rate ne doit pas empecher la
 *   file de travaux de tourner.
 */
export async function purgerTentatives(): Promise<number | null> {
  const { data, error } = await clientExploitation("purge_des_tentatives").rpc(
    "auth_purger_tentatives",
  ).abortSignal(AbortSignal.timeout(2_000));

  if (error !== null) {
    journaliser("purge_tentatives", error.code);
    return null;
  }

  return typeof data === "number" ? data : null;
}
