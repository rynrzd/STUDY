"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { enregistrerRevision } from "@/app/professeur/studio/actions";
import {
  deplacerBloc,
  relireReglages,
  remplacerBloc,
  supprimerBloc,
  texteDuBloc,
  type BlocCours,
  type DocumentCours,
  type Modele,
  type ReglagesPresentation,
} from "@/lib/document-cours";
import { RenduDocument } from "./RenduDocument";
import { LecteurPdf } from "@/components/seance/LecteurPdf";
import { Columns2 } from "lucide-react";

/**
 * Éditeur du Studio — S07 à S12.
 *
 * Trois colonnes sur grand écran : l'original à gauche, le document mis en page
 * au centre, les réglages à droite. En dessous de 1 024 px, l'original et les
 * réglages passent en panneaux repliables, et le document garde toute la
 * largeur — réduire trois colonnes jusqu'à 300 px rendrait le texte illisible,
 * ce que le cahier interdit explicitement.
 *
 * Deux principes gouvernent tout le reste :
 *
 *  1. **Changer de présentation ne touche pas au texte.** Les réglages
 *     modifient `reglages`, jamais `document.blocs`. C'est structurel, pas une
 *     précaution : il n'existe aucun chemin par lequel un choix de modèle
 *     pourrait réécrire une formule.
 *  2. **Un changement de style ne coûte rien.** L'aperçu se recalcule dans le
 *     navigateur, sans requête et sans appel de modèle (O01, P03).
 */

export interface DocumentInitial {
  readonly id: string;
  readonly etat: string;
  readonly revision: number;
  readonly revisionId: string;
  readonly document: DocumentCours;
  readonly reglages: ReglagesPresentation;
  readonly fichierSource: string | null;
}

type EtatSauvegarde = "repos" | "enregistrement" | "enregistre" | "conflit" | "echec";

const MODELES: readonly { cle: Modele; libelle: string; aide: string }[] = [
  { cle: "manuel", libelle: "Manuel scolaire · recommandé", aide: "Vraie composition de manuel : textes en colonnes, documents illustrés, encadrés et activités colorées. Le contenu original reste entier." },
  { cle: "classique", libelle: "Cours élégant", aide: "Une page de lecture avec des titres à empattements et des encadrés poudrés." },
  { cle: "fiche", libelle: "Fiche de révision", aide: "Une composition compacte avec des repères en marge des encadrés." },
  { cle: "synthese", libelle: "Synthèse moderne", aide: "Un bandeau de titre et des sections délimitées pour retrouver chaque notion." },
  { cle: "projection", libelle: "Support de projection", aide: "Un PDF en paysage. Chaque grande partie commence sur une nouvelle page." },
  { cle: "aere", libelle: "Aéré", aide: "Texte plus grand et plus espacé." },
];

export function EditeurDocument({ initial }: { initial: DocumentInitial }) {
  const [document, setDocument] = useState(initial.document);
  const [reglages, setReglages] = useState(initial.reglages);
  const [revision, setRevision] = useState(initial.revision);
  const [revisionId, setRevisionId] = useState(initial.revisionId);
  const [sauvegarde, setSauvegarde] = useState<EtatSauvegarde>("repos");
  const [message, setMessage] = useState<string | null>(null);
  const [sale, setSale] = useState(false);
  const [panneau, setPanneau] = useState<"resultat" | "original" | "reglages">("resultat");
  const [comparaison, setComparaison] = useState(false);
  const [pageSource, setPageSource] = useState<number | null>(null);
  const pagesAVerifier = [...new Set(initial.document.rapport.alertes.flatMap(
    a => a.page !== undefined && a.page > 0 ? [a.page] : [],
  ))].sort((a, b) => a - b);
  const ouvrirSource = (page: number) => {
    setPanneau("original");
    setPageSource(page);
    requestAnimationFrame(() => documentSource.current?.focus());
  };
  const documentSource = useRef<HTMLElement>(null);

  // `modifie` distingue « rien n'a bougé » de « tout est enregistré » : sans
  // cela, l'alerte de sortie se déclencherait sur une page seulement consultée.
  const modifie = useRef(false);
  const generation = useRef(0);
  const sauvegardeEnCours = useRef(false);
  const minuteur = useRef<number | null>(null);

  const enregistrer = useCallback(async () => {
    if (!modifie.current || sauvegardeEnCours.current) return;
    sauvegardeEnCours.current = true;
    const versionLocale = generation.current;
    setSauvegarde("enregistrement");

    const donnees = new FormData();
    donnees.set("document", initial.id);
    donnees.set("attendue", String(revision));
    donnees.set("brouillon", JSON.stringify({ document, reglages }));

    let retour;
    try {
      retour = await enregistrerRevision({ etat: "vierge" }, donnees);
    } catch {
      setSauvegarde("echec");
      setMessage("L’enregistrement est indisponible. Réessayez avant de quitter.");
      return;
    } finally {
      sauvegardeEnCours.current = false;
    }

    if (retour.etat === "enregistre") {
      setRevision(retour.revision ?? revision);
      if (retour.revisionId) setRevisionId(retour.revisionId);
      setSauvegarde("enregistre");
      setMessage(null);
      modifie.current = versionLocale !== generation.current;
      setSale(modifie.current);
      return;
    }

    setSauvegarde(retour.etat === "conflit" ? "conflit" : "echec");
    setMessage(retour.message ?? "L'enregistrement a échoué.");
  }, [document, reglages, revision, initial.id]);

  /**
   * Sauvegarde 800 ms après la dernière frappe, et groupée : une phrase tapée
   * au clavier produit une révision, pas quarante.
   */
  useEffect(() => {
    if (!modifie.current) return;
    if (minuteur.current !== null) window.clearTimeout(minuteur.current);
    minuteur.current = window.setTimeout(() => void enregistrer(), 800);
    return () => {
      if (minuteur.current !== null) window.clearTimeout(minuteur.current);
    };
  }, [document, reglages, enregistrer]);

  // Rien ne se perd en fermant l'onglet sans s'en rendre compte.
  useEffect(() => {
    const avertir = (evenement: BeforeUnloadEvent) => {
      if (modifie.current) evenement.preventDefault();
    };
    window.addEventListener("beforeunload", avertir);
    return () => window.removeEventListener("beforeunload", avertir);
  }, []);

  const changerDocument = (suivant: DocumentCours) => {
    modifie.current = true;
    generation.current += 1;
    setSale(true);
    setDocument(suivant);
  };

  const changerReglages = (partiel: Partial<ReglagesPresentation>) => {
    modifie.current = true;
    generation.current += 1;
    setSale(true);
    setReglages((precedent) => relireReglages({ ...precedent, ...partiel }));
  };

  const original = useMemo(
    () => initial.document.blocs.map(texteDuBloc).join("\n\n"),
    [initial.document],
  );

  return (
    <div className="flex w-full min-w-0 max-w-full min-h-[calc(100dvh-108px)] flex-col overflow-x-clip">
      {/* ---- Barre de titre ------------------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--color-bordure)] pb-4">
        <div className="min-w-0 flex-[1_1_24rem]">
          <label className="sr-only" htmlFor="titre-document">
            Titre du cours
          </label>
          <textarea
            id="titre-document"
            value={document.titre}
            rows={2}
            maxLength={120}
            onKeyDown={(evenement) => {
              if (evenement.key === "Enter" && !evenement.nativeEvent.isComposing) evenement.preventDefault();
            }}
            onChange={(evenement) =>
              changerDocument({ ...document, titre: evenement.target.value.replace(/\r?\n/gu, " ") })
            }
            className="block min-h-11 w-full resize-none border-0 bg-transparent p-0 text-[length:var(--text-h1-app)] font-bold leading-[var(--text-h1-app--line-height)] tracking-[-0.02em] [field-sizing:content]"
          />
          <p className="m-0 mt-1 text-[length:var(--text-aide)] text-[color:var(--color-encre-tres-faible)]">
            <Indicateur etat={sauvegarde} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={comparaison}
            data-testid="studio-comparer"
            onClick={() => setComparaison((precedente) => !precedente)}
            className="bouton bouton-secondaire bouton-compact inline-flex items-center gap-2"
          >
            <Columns2 size={16} aria-hidden="true" />
            {comparaison ? "Quitter la comparaison" : "Comparer avant / après"}
          </button>
          <Link
            href={`/professeur/studio/${initial.id}/apercu?mode=a4`}
            aria-disabled={sale}
            onClick={(event) => { if (sale) event.preventDefault(); }}
            className="bouton bouton-secondaire bouton-compact"
          >
            Aperçu
          </Link>
          <Link
            href={`/professeur/studio/${initial.id}/publication`}
            aria-disabled={sale}
            onClick={(event) => { if (sale) event.preventDefault(); }}
            className="bouton bouton-primaire bouton-compact"
          >
            Continuer
            <span aria-hidden="true" className="fleche">→</span>
          </Link>
        </div>
      </div>

      {message !== null ? (
        <p
          role="alert"
          className="m-0 mt-4 rounded-[var(--radius-champ)] border border-[color:var(--color-erreur)] bg-[color:var(--color-erreur-fond)] p-3 text-[length:var(--text-tableau)] text-[color:var(--color-erreur)]"
        >
          {message}{" "}
          {sauvegarde === "conflit" ? null : (
            <button type="button" onClick={() => void enregistrer()} className="underline">
              Réessayer
            </button>
          )}
        </p>
      ) : null}

      {/* ---- Onglets de repli, sous 1024 px ---------------------------- */}
      {!comparaison ? <div role="group" aria-label="Panneaux du Studio" className="atelier-studio-onglets mt-4 flex flex-wrap gap-1 lg:hidden">
        {(
          [
            ["resultat", "Nouveau rendu"],
            ["original", "Original"],
            ["reglages", "Réglages"],
          ] as const
        ).map(([cle, libelle]) => (
          <button
            key={cle}
            type="button"
            aria-pressed={panneau === cle}
            aria-controls={`studio-panneau-${cle}`}
            onClick={() => setPanneau(cle)}
            className={`min-h-11 rounded-[var(--radius-champ)] px-3.5 text-[length:var(--text-tableau)] ${
              panneau === cle
                ? "bg-[color:var(--color-rose-clair)] font-semibold text-[color:var(--color-accent)]"
                : "text-[color:var(--color-encre-faible)]"
            }`}
          >
            {libelle}
          </button>
        ))}
      </div> : null}

      {initial.fichierSource && initial.document.format === "pdf" && pagesAVerifier.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          <strong>Vérifier avec le PDF original</strong>
          <select className="min-h-11 max-w-full rounded-lg bg-white px-3" aria-label="Page à comparer"
            value={pageSource ?? ""}
            onChange={event => { setComparaison(true); ouvrirSource(Number(event.target.value)); }}>
            <option value="" disabled>Choisir une page ({pagesAVerifier.length})</option>
            {pagesAVerifier.map(page => <option key={page} value={page}>Page {page}</option>)}
          </select>
          <button type="button" className="min-h-11 px-2 underline" onClick={() => {
            setComparaison(true);
            ouvrirSource(pagesAVerifier.find(page => page > (pageSource ?? 0)) ?? pagesAVerifier[0]!);
          }}>{pageSource && pagesAVerifier.length > 1 ? "Page suivante à vérifier" : "Comparer"}</button>
        </div>
      )}
      {comparaison ? (
        <p role="status" className="message-nouveau m-0 mt-4 rounded-xl bg-[color:var(--color-rose-clair)] px-4 py-3 text-sm text-[color:var(--color-accent)]">
          <strong>Comparaison en direct :</strong> la colonne « Original » reste inchangée ; la version de droite suit tes réglages sans modifier le texte source.
        </p>
      ) : null}

      {initial.document.format === "pdf" && reglages.modele !== "manuel" ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#a8c6b5] bg-[#eef6f0] px-4 py-3 text-sm text-[#345e49]">
          <p className="m-0 min-w-0 flex-1">Tu peux remaquetter ce PDF comme un manuel scolaire, avec des rubriques colorées, des colonnes et des illustrations.</p>
          <button type="button" className="min-h-11 rounded-full bg-[#416f59] px-4 py-2 font-semibold text-white" onClick={() => changerReglages({ modele: "manuel" })}>
            Créer ma maquette
          </button>
        </div>
      ) : null}

      {/* ---- Trois colonnes -------------------------------------------- */}
      <div className={`mt-5 grid min-w-0 w-full flex-1 grid-cols-[minmax(0,1fr)] gap-6 lg:items-start ${comparaison ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "lg:grid-cols-[220px_minmax(0,1fr)_240px]"}`}>
        {/* Original */}
        <aside
          id="studio-panneau-original"
          ref={documentSource}
          tabIndex={-1}
          className={`min-w-0 max-w-full lg:sticky lg:top-24 lg:max-h-[calc(100dvh-160px)] lg:overflow-y-auto ${!comparaison && panneau !== "original" ? "max-lg:hidden" : ""}`}
        >
          <h2 className="titre-bloc m-0 font-bold">
            Original {comparaison ? "· avant" : ""}
          </h2>
          {initial.fichierSource !== null ? (
            <p className="m-0 mt-2">
              <a
                href={`/documents/${initial.fichierSource}`}
                className="text-[length:var(--text-aide)] text-[color:var(--color-accent)]"
              >
                Ouvrir le fichier d&apos;origine
              </a>
            </p>
          ) : null}
          {initial.document.format === "pdf" && initial.fichierSource ? (
            pageSource === null && !comparaison
              ? <button type="button" className="bouton bouton-secondaire bouton-compact mt-2" onClick={() => ouvrirSource(1)}>Voir le PDF original</button>
              : <LecteurPdf key={pageSource ?? 1} fichier={initial.fichierSource} nom="PDF original" pageInitiale={pageSource ?? 1} />
          ) : null}
          {!comparaison || initial.document.format !== "pdf" || initial.fichierSource === null ? (
            <>
              <p className="m-0 mt-3 text-xs text-[color:var(--color-encre-faible)]">Texte récupéré à l&apos;import, avant toute correction.</p>
              <pre className="mt-2 whitespace-pre-wrap break-words rounded-[var(--radius-champ)] border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-3 font-mono text-[0.6875rem] leading-relaxed text-[color:var(--color-encre-faible)]">
                {original}
              </pre>
            </>
          ) : null}
        </aside>

        {/* Document mis en page */}
        <div id="studio-panneau-resultat" className={`min-w-0 ${!comparaison && panneau !== "resultat" ? "max-lg:hidden" : ""}`}>
          {comparaison ? <h2 className="titre-bloc m-0 mb-3 font-bold">Version AvecStudy · après</h2> : null}
          <div className="min-w-0 overflow-hidden rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-3 shadow-[var(--shadow-flottant)] sm:p-7">
            <div key={reglages.modele} className="studio-apercu-entree">
              <RenduDocument document={document} reglages={reglages} revisionId={revisionId} />
            </div>
          </div>

          <Blocs document={document} surChangement={changerDocument} />
        </div>

        {/* Présentation */}
        <aside
          id="studio-panneau-reglages"
          className={comparaison ? "hidden" : `lg:sticky lg:top-24 ${panneau !== "reglages" ? "max-lg:hidden" : ""}`}
        >
          <h2 className="titre-bloc m-0 font-bold">
            Présentation
          </h2>

          <div role="group" aria-label="Modèle de présentation" className="mt-3 grid gap-2">
            {MODELES.map((modele) => (
              <button
                key={modele.cle}
                type="button"
                aria-pressed={reglages.modele === modele.cle}
                title={modele.aide}
                onClick={() => changerReglages({ modele: modele.cle })}
                className={`min-h-11 rounded-[var(--radius-champ)] border px-3 py-2 text-left text-sm ${
                  reglages.modele === modele.cle
                    ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] font-semibold text-[color:var(--color-accent)]"
                    : "border-[color:var(--color-bordure)]"
                }`}
              >
                {modele.libelle}
              </button>
            ))}
          </div>
          <p className="m-0 mt-2 text-[length:var(--text-aide)] leading-[var(--text-aide--line-height)] text-[color:var(--color-encre-tres-faible)]">
            {MODELES.find((modele) => modele.cle === reglages.modele)?.aide}
          </p>

          <Curseur
            libelle="Taille de lecture"
            valeur={reglages.taille}
            min={0.9}
            max={1.4}
            pas={0.05}
            surChangement={(taille) => changerReglages({ taille })}
          />
          <Curseur
            libelle="Interligne"
            valeur={reglages.interligne}
            min={1.4}
            max={2}
            pas={0.1}
            surChangement={(interligne) => changerReglages({ interligne })}
          />

          <Bascule
            libelle="Numéros de page"
            actif={reglages.numerosDePage}
            surChangement={(numerosDePage) => changerReglages({ numerosDePage })}
          />
          <Bascule
            libelle="Sommaire"
            actif={reglages.sommaire}
            surChangement={(valeur) => changerReglages({ sommaire: valeur })}
          />

          <RapportConversion document={initial.document} etat={initial.etat} ouvrirSource={initial.fichierSource ? ouvrirSource : undefined} />
        </aside>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Indicateur({ etat }: { etat: EtatSauvegarde }) {
  const mots: Record<EtatSauvegarde, string> = {
    repos: "Brouillon",
    enregistrement: "Enregistrement…",
    enregistre: "Brouillon enregistré",
    conflit: "Non enregistré",
    echec: "Échec — réessayer",
  };
  return <span role="status">{mots[etat]}</span>;
}

function Curseur({
  libelle,
  valeur,
  min,
  max,
  pas,
  surChangement,
}: {
  libelle: string;
  valeur: number;
  min: number;
  max: number;
  pas: number;
  surChangement: (valeur: number) => void;
}) {
  return (
    <div className="mt-5">
      <label className="etiquette">
        {libelle}
        <input
          type="range"
          min={min}
          max={max}
          step={pas}
          value={valeur}
          onChange={(evenement) => surChangement(Number(evenement.target.value))}
          className="mt-1.5 w-full accent-[color:var(--color-accent)]"
        />
      </label>
    </div>
  );
}

function Bascule({
  libelle,
  actif,
  surChangement,
}: {
  libelle: string;
  actif: boolean;
  surChangement: (valeur: boolean) => void;
}) {
  return (
    <label className="mt-4 flex min-h-[var(--spacing-cible)] items-center justify-between gap-3 text-[length:var(--text-tableau)]">
      {libelle}
      <input
        type="checkbox"
        checked={actif}
        onChange={(evenement) => surChangement(evenement.target.checked)}
        className="size-4 accent-[color:var(--color-accent)]"
      />
    </label>
  );
}

/**
 * Rapport de conversion — S11.
 *
 * « Contenu à vérifier » tant que le professeur n'a pas confirmé, et
 * « Vérifié par vos soins » après. La nuance n'est pas cosmétique : rien dans
 * un traitement réussi ne prouve qu'aucun contenu n'a été perdu, et seul un
 * humain peut le dire.
 */
function RapportConversion({
  document,
  etat,
  ouvrirSource,
}: {
  document: DocumentCours;
  etat: string;
  ouvrirSource?: (page: number) => void;
}) {
  const alertes = document.rapport.alertes;
  const verifie = etat === "pret";

  return (
    <section className="mt-8 rounded-[var(--radius-champ)] border border-[color:var(--color-bordure)] p-3.5">
      <p
        className={`m-0 text-[length:var(--text-tableau)] font-semibold ${
          verifie ? "text-[color:var(--color-succes)]" : "text-[color:var(--color-attention)]"
        }`}
      >
        {verifie ? "Vérifié par vos soins" : "Contenu à vérifier"}
      </p>

      <dl className="m-0 mt-2 space-y-0.5 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
        {document.rapport.pagesLues > 0 ? (
          <div className="flex justify-between gap-2">
            <dt>Pages lues</dt>
            <dd className="m-0">{document.rapport.pagesLues}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-2">
          <dt>Blocs extraits</dt>
          <dd className="m-0">{document.rapport.blocsExtraits}</dd>
        </div>
      </dl>

      {alertes.length > 0 ? (
        <ul className="m-0 mt-3 list-none space-y-2 p-0">
          {alertes.map((alerte, index) => (
            <li
              key={index}
              className="text-[length:var(--text-aide)] leading-[var(--text-aide--line-height)] text-[color:var(--color-attention)]"
            >
              {alerte.message}
              {alerte.page !== undefined ? (
                ouvrirSource && document.format === "pdf"
                  ? <> <button type="button" className="underline" onClick={() => ouvrirSource(alerte.page!)}>Page source {alerte.page}</button></>
                  : ` (page ${alerte.page})`
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 mt-2 text-[length:var(--text-aide)] leading-[var(--text-aide--line-height)] text-[color:var(--color-encre-tres-faible)]">
          Aucune zone incertaine signalée. Relisez tout de même : ce contrôle
          porte sur la lecture du fichier, pas sur le sens du cours.
        </p>
      )}

    </section>
  );
}

/**
 * Liste d'édition des blocs — S09.
 *
 * Sous le document, pas par-dessus : on lit le résultat, puis on corrige. Le
 * réordonnancement se fait par boutons, jamais uniquement par glisser-déposer
 * (P07).
 */
function Blocs({
  document,
  surChangement,
}: {
  document: DocumentCours;
  surChangement: (suivant: DocumentCours) => void;
}) {
  const [ouvert, setOuvert] = useState(false);

  return (
    <section className="mt-6">
      <button
        type="button"
        onClick={() => setOuvert((valeur) => !valeur)}
        aria-expanded={ouvert}
        className="bouton bouton-secondaire bouton-compact"
      >
        {ouvert ? "Masquer" : "Corriger le contenu"}
      </button>

      <ul hidden={!ouvert} className="m-0 mt-4 list-none space-y-2 p-0">
        {document.blocs.map((bloc, index) => (
          <li
            key={index}
            className="rounded-[var(--radius-champ)] border border-[color:var(--color-bordure)] p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="etiquette-etat" data-ton="rose">
                {bloc.type}
                {bloc.origine ? ` · page ${bloc.origine.page}` : ""}
              </span>
              <span className="flex gap-1">
                <BoutonBloc
                  libelle="Monter"
                  desactive={index === 0}
                  onClick={() => surChangement(deplacerBloc(document, index, "haut"))}
                />
                <BoutonBloc
                  libelle="Descendre"
                  desactive={index === document.blocs.length - 1}
                  onClick={() => surChangement(deplacerBloc(document, index, "bas"))}
                />
                <BoutonBloc
                  libelle="Supprimer"
                  onClick={() => surChangement(supprimerBloc(document, index))}
                />
              </span>
            </div>

            <ChampBloc
              bloc={bloc}
              surChangement={(suivant) => surChangement(remplacerBloc(document, index, suivant))}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function BoutonBloc({
  libelle,
  onClick,
  desactive = false,
}: {
  libelle: string;
  onClick: () => void;
  desactive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desactive}
      className="min-h-8 rounded-[var(--rayon-s)] border border-[color:var(--color-bordure)] px-2 text-[length:var(--text-aide)] disabled:opacity-40"
    >
      {libelle}
    </button>
  );
}

function ChampBloc({
  bloc,
  surChangement,
}: {
  bloc: BlocCours;
  surChangement: (suivant: BlocCours) => void;
}) {
  if (bloc.type === "titre" || bloc.type === "paragraphe" || bloc.type === "brut") {
    return (
      <textarea
        value={bloc.texte}
        onChange={(evenement) => surChangement({ ...bloc, texte: evenement.target.value })}
        rows={bloc.type === "titre" ? 1 : 3}
        className="champ mt-2 min-h-0 py-2 font-mono text-[0.8125rem]"
      />
    );
  }

  if (bloc.type === "encadre") {
    return (
      <textarea
        value={bloc.texte}
        onChange={(evenement) => surChangement({ ...bloc, texte: evenement.target.value })}
        rows={2}
        className="champ mt-2 min-h-0 py-2 font-mono text-[0.8125rem]"
      />
    );
  }

  if (bloc.type === "liste") {
    return (
      <textarea
        value={bloc.elements.join("\n")}
        onChange={(evenement) =>
          surChangement({
            ...bloc,
            elements: evenement.target.value.split("\n").filter((ligne) => ligne.trim() !== ""),
          })
        }
        rows={Math.min(8, bloc.elements.length + 1)}
        className="champ mt-2 min-h-0 py-2 font-mono text-[0.8125rem]"
      />
    );
  }

  if (bloc.type === "image") {
    return (
      <input
        value={bloc.legende ?? ""}
        placeholder="Légende de l'image"
        onChange={(evenement) => surChangement({ ...bloc, legende: evenement.target.value })}
        className="champ mt-2"
      />
    );
  }

  return (
    <p className="m-0 mt-2 text-[length:var(--text-aide)] text-[color:var(--color-encre-tres-faible)]">
      Ce tableau se corrige à la main dans le document d&apos;origine, puis se
      réimporte.
    </p>
  );
}
