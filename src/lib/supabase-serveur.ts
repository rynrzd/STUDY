import "server-only";

import { createClient } from "@supabase/supabase-js";
import { lireGroupe } from "./config.ts";

/**
 * Accès Supabase côté serveur — deux clients, deux usages, jamais confondus.
 *
 * `clientUtilisateur(jeton)` parle à PostgREST avec le jeton d'accès de la
 * personne connectée. Les politiques RLS s'appliquent : `study.current_user_id()`
 * lit le `sub` du jeton. C'est le client à utiliser pour toute donnée scolaire.
 *
 * `clientExploitation()` utilise la clé privilégiée, qui **contourne RLS**.
 * Elle ne sert qu'aux cas où il n'y a pas d'utilisateur à représenter :
 *
 *   - le dépôt d'une demande commerciale par un visiteur anonyme ;
 *   - l'amorçage du compte propriétaire ;
 *   - les opérations d'administration des comptes chez le fournisseur.
 *
 * Toute autre utilisation est un contournement d'autorisation. C'est écrit ici
 * parce que la différence ne se voit pas à l'appel : les deux clients ont la
 * même interface, et seule la clé change.
 *
 * `server-only` fait échouer la compilation si un composant client importe ce
 * fichier : la clé privilégiée ne peut pas partir dans le bundle par accident.
 *
 * Prérequis côté Supabase : le schéma `study` doit être déclaré dans
 * « Exposed schemas » (Settings → API). Sans cela, PostgREST répond 404 sur
 * toutes les tables. Voir docs/05-branchement-supabase.md.
 */

const SCHEMA = "study";

/** Client agissant au nom d'une personne : RLS s'applique. */
export function clientUtilisateur(jetonAcces: string) {
  const config = lireGroupe("donnees");
  return createClient(config.SUPABASE_URL!, config.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    db: { schema: SCHEMA },
    global: { headers: { Authorization: `Bearer ${jetonAcces}` } },
  });
}

/**
 * Client privilégié : RLS est contournée.
 *
 * Le paramètre `motif` n'est pas décoratif : il oblige l'appelant à écrire
 * pourquoi il lui faut ce niveau d'accès. Une revue de code repère alors un
 * usage abusif en cherchant les appels — `grep clientExploitation` suffit —
 * sans avoir à relire toute la fonction. Il n'est volontairement pas
 * journalisé : une ligne par requête noierait les journaux sans rien apprendre.
 */
export function clientExploitation(motif: MotifPrivilegie) {
  const config = lireGroupe("donnees");
  return createClient(config.SUPABASE_URL!, config.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    db: { schema: SCHEMA },
    ...(motif === "stockage_des_supports" && { global: { fetch: fetchStockage } }),
  });
}

const fetchStockage: typeof fetch = (entree, init) => {
  const requete = new Request(entree, init);
  if (!new URL(requete.url).pathname.startsWith("/storage/v1/")) return fetch(requete);
  // Même délai pour les en-têtes et le corps de la réponse.
  const signal = AbortSignal.any([requete.signal, AbortSignal.timeout(8_000)]);
  return fetch(requete, { signal });
};

export async function telechargerObjetPrive(
  client: ReturnType<typeof clientExploitation>, bucket: string, cle: string,
): Promise<Blob | null> {
  try {
    const { data, error } = await client.storage.from(bucket).download(cle);
    if (error === null) return data;
  } catch {
    // Le SDK peut lever une exception si la réponse s’interrompt à mi-transfert.
  }
  console.error(JSON.stringify({ niveau: "erreur", contexte: "stockage.telechargement" }));
  return null;
}

/** Les seuls motifs admis pour contourner RLS. */
export type MotifPrivilegie =
  | "demande_commerciale_publique"
  | "amorcage_proprietaire"
  | "administration_des_comptes"
  | "stockage_des_supports"
  | "duplication_de_seance"
  | "tache_planifiee"
  // La purge des tentatives de connexion. `study_prive` n accorde rien a un
  // role de session : l entretien de cette table ne peut passer que par la.
  | "purge_des_tentatives"
  // Le moderateur n assiste pas au cours et ne l enseigne pas : RLS ne lui
  // montre donc rien de l entraide, et c est voulu. Il doit pourtant voir ce
  // qui a ete signale, sans quoi il tranche a l aveugle. La lecture est bornee
  // aux contenus vises par un signalement de son propre etablissement.
  | "moderation_des_signalements"
  // Dossier V6 : une invitation se lit et se consomme avant toute connexion,
  // et une demande de recuperation vient d un visiteur anonyme. Les fonctions
  // appelees ne rendent rien qu un lien valable ne justifie.
  | "invitation_et_recuperation"
  // Connexion simplifiée (0058) : le nom d’un établissement à partir de son
  // code public, avant toute session. Rien d’autre n’est lu.
  | "decouverte_etablissement";

/**
 * Client d'authentification : parle à l'API Auth du fournisseur, pas aux
 * tables. Il utilise la clé publiable, celle prévue pour un navigateur — c'est
 * suffisant pour vérifier un mot de passe, et cela évite qu'un échec de
 * connexion passe par la clé privilégiée.
 */
export function clientAuthentification() {
  const config = lireGroupe("donnees");
  const delai = AbortSignal.timeout(5_000);
  return createClient(config.SUPABASE_URL!, config.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, init) => fetch(url, {
      ...init,
      signal: init?.signal ? AbortSignal.any([delai, init.signal]) : delai,
    }) },
  });
}

/**
 * La base est-elle joignable avec la configuration présente ?
 *
 * Utilisé par les écrans qui doivent annoncer une indisponibilité franche
 * plutôt que d'afficher un formulaire qui échouera à la validation.
 */
export function baseConfiguree(source: Record<string, string | undefined> = process.env): boolean {
  return (
    typeof source.SUPABASE_URL === "string" &&
    typeof source.SUPABASE_PUBLISHABLE_KEY === "string" &&
    typeof source.SUPABASE_SECRET_KEY === "string" &&
    source.SUPABASE_URL.length > 0 &&
    source.SUPABASE_PUBLISHABLE_KEY.length > 0 &&
    source.SUPABASE_SECRET_KEY.length > 0
  );
}
