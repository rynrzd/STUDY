import { parametresBanque, type EntreeBanque } from "./banque-navigation.ts";

export type VueBanqueEleve = "cours" | "devoirs" | "revisions";

/** Une valeur arbitraire dans l'URL ne doit jamais piloter l'accès aux données. */
export function choisirVueBanque(
  valeur: string | string[] | undefined,
  effectifs: { lecons: number; devoirs: number; ressources: number },
  recherche = "",
): VueBanqueEleve {
  if (valeur === "cours" || valeur === "devoirs" || valeur === "revisions") return valeur;
  if (recherche.trim()) {
    if (effectifs.lecons > 0) return "cours";
    if (effectifs.devoirs > 0) return "devoirs";
    return "revisions";
  }
  if (effectifs.lecons > 0) return "cours";
  if (effectifs.devoirs > 0) return "devoirs";
  return "revisions";
}

/** Le lien conserve le cours vérifié, jamais une matière arbitraire tirée de l'URL. */
export function lienVueBanque(banque: EntreeBanque, vue: VueBanqueEleve, recherche = ""): string {
  const params = parametresBanque(banque);
  params.set("vue", vue);
  if (recherche.trim()) params.set("q", recherche.trim().slice(0, 100));
  return `/app/banque?${params.toString()}`;
}
