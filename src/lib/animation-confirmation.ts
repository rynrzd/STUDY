/** Temps nécessaire à la convergence puis à l'apparition du noyau. */
export const DUREE_CONFIRMATION_CODE_MS = 960;

export function delaiRestantConfirmation(debut: number, maintenant: number): number {
  return Math.max(0, DUREE_CONFIRMATION_CODE_MS - Math.max(0, maintenant - debut));
}
