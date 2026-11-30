import { nomNormalise } from "./projet-professeur.ts";

/**
 * Les URL de banque doivent pointer vers un cours réellement autorisé, même
 * quand plusieurs groupes portent le même nom et la même matière.
 * `selection` reste pris en charge pour les anciens favoris.
 */
export interface EntreeBanque {
  readonly cle: string;
  readonly coursId: string | null;
}

export interface RequeteBanque {
  readonly cours?: string | string[];
  readonly selection?: string | string[];
}

export function choisirBanqueAutorisee<T extends EntreeBanque>(
  banques: readonly T[], requete: RequeteBanque,
): T | null {
  if (requete.cours !== undefined) {
    if (typeof requete.cours !== "string" || !requete.cours.trim()) return null;
    return banques.find((banque) => banque.coursId === requete.cours) ?? null;
  }
  if (requete.selection !== undefined) {
    if (typeof requete.selection !== "string" || !requete.selection.trim()) return null;
    return banques.find((banque) => banque.cle === requete.selection) ?? null;
  }
  return banques[0] ?? null;
}

export function parametresBanque(banque: EntreeBanque): URLSearchParams {
  return banque.coursId
    ? new URLSearchParams({ cours: banque.coursId })
    : new URLSearchParams({ selection: banque.cle });
}

export function lienBanque(banque: EntreeBanque, recherche?: string): string {
  const params = parametresBanque(banque);
  if (recherche?.trim()) params.set("q", recherche.trim());
  return `/app/banque?${params.toString()}`;
}

export function lienFicheBanque(banque: EntreeBanque, ficheId: string, exercices = false, recherche = ""): string {
  const params = parametresBanque(banque);
  if (exercices) params.set("onglet", "exercices");
  if (recherche.trim()) params.set("q", recherche.trim().slice(0, 100));
  return `/app/banque/chapitres/${encodeURIComponent(ficheId)}?${params.toString()}`;
}

export interface DevoirPourBanque {
  readonly cours: string;
  readonly etat: string;
  readonly titre: string;
  readonly chapitreNom?: string | null;
  readonly consigne: string;
}

/**
 * Deuxième barrière côté écran, après le filtre SQL et les politiques RLS :
 * jamais de brouillon, de devoir archivé ou d'une autre classe. Recherche
 * mot par mot, accents neutralisés, dans les seuls contenus autorisés.
 */
export function devoirsDuCoursDansLaBanque<T extends DevoirPourBanque>(
  devoirs: readonly T[], coursId: string | null, recherche = "",
): T[] {
  if (!coursId) return [];
  const mots = recherche.split(/\s+/u).map(nomNormalise).filter(Boolean);
  return devoirs.filter((devoir) => {
    if (devoir.cours !== coursId || !["publie", "publie_en_retard", "ferme"].includes(devoir.etat)) return false;
    if (!mots.length) return true;
    const contenu = nomNormalise([devoir.titre, devoir.chapitreNom ?? "", devoir.consigne].join(" "));
    return mots.every((mot) => contenu.includes(mot));
  });
}
