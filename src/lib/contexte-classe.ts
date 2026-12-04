import { nomNormalise } from "./projet-professeur.ts";

/** Métadonnées légères partagées avec les formulaires ; aucun contenu du catalogue. */
export type NiveauBanque = "seconde" | "premiere" | "terminale" | "inconnu";
export type VoieBanque = "generale" | "technologique" | "professionnelle" | "inconnue";
export interface ContextePedagogique {
  readonly niveau: NiveauBanque;
  readonly voie: VoieBanque;
  readonly serie: string | null;
}

const SERIES_TECHNOLOGIQUES = ["sti2d", "stmg", "stl", "st2s", "std2a", "sthr", "s2tmd", "stav"];

export function contexteDeClasse(classe: string | null): ContextePedagogique {
  const cle = nomNormalise(classe ?? "");
  const serie = SERIES_TECHNOLOGIQUES.find((s) => cle.includes(s))?.toUpperCase() ?? null;
  const generaleCourte = /^(?:1g|tg)\d*$/u.test(cle);
  const professionnelle = cle.includes("professionnel") || /^(?:seconde|2nde|2de|premiere|1ere|1re|terminale|terminal|tale|2|1|t)(?:bac)?pro\d*$/u.test(cle);
  const voie: VoieBanque = professionnelle ? "professionnelle"
    : serie || cle.includes("technologique") ? "technologique"
    : generaleCourte || cle.includes("generale") || cle.includes("general") ? "generale" : "inconnue";
  // STI2D2 désigne un groupe, pas la seconde.
  const niveau: NiveauBanque = /^(terminal|tale)/u.test(cle) || /^tg\d*$/u.test(cle) || Boolean(serie && cle.startsWith("t" + serie.toLowerCase())) || cle.includes("terminale")
    ? "terminale"
    : /^(premiere|1ere|1re)/u.test(cle) || /^1g\d*$/u.test(cle) || Boolean(serie && cle.startsWith("1" + serie.toLowerCase()))
      ? "premiere"
      : /^(seconde|2nde|2de)/u.test(cle)
        ? "seconde"
        : "inconnu";
  return { niveau, voie, serie };
}

const LIBELLES_INSCRIPTION: Record<VoieBanque, string> = {
  generale: "programme général",
  technologique: "programme technologique",
  professionnelle: "voie professionnelle",
  inconnue: "voie à préciser",
};

export function libelleVoieInscription(classe: string): string {
  return LIBELLES_INSCRIPTION[contexteDeClasse(classe).voie];
}
