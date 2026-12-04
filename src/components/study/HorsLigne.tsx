"use client";

import { CloudDownload, Trash2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { lireProprietaireLocal, useProprietaireLocal } from "./connexion/NettoyageLocal";

/**
 * Copies hors ligne, bornées (dossier V6, §10) : seulement des séances
 * choisies une à une, jamais sur un poste partagé, listées et effaçables.
 * Au retour du réseau, chaque copie est revalidée ; une séance retirée ou
 * devenue inaccessible est effacée de l'appareil. On ne promet pas plus :
 * ce qui a déjà été lu ou copié ailleurs ne s'efface pas à distance.
 */

function cleCopies(proprietaire: string | null): string | null {
  return proprietaire && lireProprietaireLocal() === proprietaire ? `study-hors-ligne-v2:${proprietaire}` : null;
}
const MAX = 30;

export interface CopieLocale {
  readonly id: string;
  readonly titre: string;
  readonly matiere: string | null;
  readonly version: number | null;
  readonly paragraphes: readonly string[];
  readonly enregistreeLe: string;
}

function lire(proprietaire: string | null): CopieLocale[] {
  const cle = cleCopies(proprietaire);
  if (!cle) return [];
  try {
    return JSON.parse(window.localStorage.getItem(cle) ?? "[]") as CopieLocale[];
  } catch {
    return [];
  }
}

function ecrire(proprietaire: string | null, copies: CopieLocale[]) {
  const cle = cleCopies(proprietaire);
  if (!cle) return;
  try {
    window.localStorage.setItem(cle, JSON.stringify(copies.slice(0, MAX)));
    window.dispatchEvent(new Event("study-hors-ligne"));
  } catch {
    /* stockage plein ou indisponible */
  }
}

function abonner(rappel: () => void) {
  window.addEventListener("study-hors-ligne", rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener("study-hors-ligne", rappel);
    window.removeEventListener("storage", rappel);
  };
}

function lireBrut(proprietaire: string | null) {
  const cle = cleCopies(proprietaire);
  if (!cle) return "[]";
  try {
    return window.localStorage.getItem(cle) ?? "[]";
  } catch {
    return "[]";
  }
}

function useCopies(proprietaire: string | null): CopieLocale[] {
  const brut = useSyncExternalStore(abonner, () => lireBrut(proprietaire), () => "[]");
  try {
    return JSON.parse(brut) as CopieLocale[];
  } catch {
    return [];
  }
}

export function ServiceHorsLigne({ autorise }: { autorise: boolean }) {
  const proprietaire = useProprietaireLocal();
  // Au retour du réseau : les copies sont revalidées sous les droits actuels.
  useEffect(() => {
    if (!autorise) return;
    const controle = new AbortController();
    const revalider = async () => {
      if (!cleCopies(proprietaire)) return;
      const copies = lire(proprietaire);
      const retirees = new Map<string, string>();
      for (const copie of copies) {
        if (controle.signal.aborted || lireProprietaireLocal() !== proprietaire) return;
        try {
          const reponse = await fetch(`/api/v6/seances/${copie.id}/texte`, {
            cache: "no-store",
            signal: controle.signal,
          });
          if (reponse.status === 404 || reponse.status === 403) {
            retirees.set(copie.id, copie.enregistreeLe);
          }
        } catch {
          // Un défaut réseau conserve les copies jusqu'à la prochaine vérification.
        }
      }
      if (!controle.signal.aborted && retirees.size && lireProprietaireLocal() === proprietaire) {
        // Relire pour conserver les nouvelles copies et les retraits manuels
        // effectués pendant les requêtes.
        ecrire(proprietaire, lire(proprietaire).filter((copie) => retirees.get(copie.id) !== copie.enregistreeLe));
      }
    };
    window.addEventListener("online", revalider);
    if (navigator.onLine) void revalider();
    return () => {
      controle.abort();
      window.removeEventListener("online", revalider);
    };
  }, [autorise, proprietaire]);
  return null;
}

export function BoutonHorsLigne({ seance, autorise }: { seance: string; autorise: boolean }) {
  const proprietaire = useProprietaireLocal();
  const copies = useCopies(proprietaire);
  const [etat, setEtat] = useState<"repos" | "envoi" | "erreur">("repos");
  if (!autorise) return null;
  const presente = copies.some((c) => c.id === seance);
  return (
    <button
      type="button"
      className="bouton bouton-discret w-full justify-start"
      disabled={etat === "envoi"}
      onClick={async () => {
        if (presente) {
          ecrire(proprietaire, lire(proprietaire).filter((c) => c.id !== seance));
          return;
        }
        setEtat("envoi");
        try {
          if (!cleCopies(proprietaire)) throw new Error("stockage indisponible");
          const r = await fetch(`/api/v6/seances/${seance}/texte`, { cache: "no-store" });
          if (!r.ok) throw new Error("refus");
          const d = (await r.json()) as Omit<CopieLocale, "enregistreeLe">;
          if (lireProprietaireLocal() !== proprietaire) throw new Error("compte changé");
          ecrire(proprietaire, [{ ...d, enregistreeLe: new Date().toISOString() }, ...lire(proprietaire).filter((c) => c.id !== seance)]);
          setEtat("repos");
        } catch {
          setEtat("erreur");
        }
      }}
    >
      <CloudDownload size={20} strokeWidth={1.75} aria-hidden="true" />
      {presente ? "Retirer la copie hors ligne" : etat === "envoi" ? "Copie…" : etat === "erreur" ? "Copie impossible, réessayer" : "Garder hors ligne"}
    </button>
  );
}

export function CopiesLocales() {
  const proprietaire = useProprietaireLocal();
  const copies = useCopies(proprietaire);
  const [ouverte, setOuverte] = useState<string | null>(null);
  if (copies.length === 0) {
    return <p className="m-0 text-[color:var(--color-encre-faible)]">Aucune copie sur cet appareil. Depuis une séance, choisis « Garder hors ligne ».</p>;
  }
  return (
    <div>
      <ul className="m-0 list-none p-0">
        {copies.map((c) => (
          <li key={c.id} className="ligne block">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-left font-semibold" aria-expanded={ouverte === c.id} onClick={() => setOuverte(ouverte === c.id ? null : c.id)}>
                {c.titre}
              </button>
              <button type="button" className="bouton bouton-discret bouton-compact" onClick={() => ecrire(proprietaire, lire(proprietaire).filter((x) => x.id !== c.id))}>
                <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" /> Retirer
              </button>
            </div>
            <p className="meta m-0">
              {c.matiere ?? "Cours"}
              {c.version ? ` · version ${c.version}` : ""} · copiée le {new Date(c.enregistreeLe).toLocaleDateString("fr-FR")}
            </p>
            {ouverte === c.id ? (
              <div className="lecture mt-3">
                {c.paragraphes.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="bouton bouton-danger mt-4"
        onClick={async () => {
          ecrire(proprietaire, []);
          try {
            const cle = cleCopies(proprietaire);
            if (!cle) return;
            window.localStorage.removeItem(cle);
            const cles = await caches.keys();
            await Promise.all(cles.filter((k) => k.startsWith("study-")).map((k) => caches.delete(k)));
          } catch {
            /* rien de plus à effacer */
          }
        }}
      >
        Effacer cet appareil
      </button>
    </div>
  );
}
