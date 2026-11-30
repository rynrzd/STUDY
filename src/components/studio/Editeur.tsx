"use client";

import { instantLisible, jourLisible } from "@/lib/horodatage";

import Link from "next/link";
import { Bold, ClipboardPen, FileUp, Heading2, Italic, Link2, List, ListChecks, ListOrdered, PencilLine, Quote, Sigma } from "lucide-react";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  ajouterBloc,
  deplacerBloc,
  majSeance,
  modifierBloc,
  publierSeance,
  republierSeance,
  supprimerBloc,
} from "@/app/studio/actions";
import { ETAT_STUDIO_INITIAL, type EtatStudio } from "@/app/studio/etats";
import { ACCEPT_SUPPORTS, FORMATS_ACCEPTES, tailleLisible } from "@/lib/formats-documents";
import { mettreEnForme, type CommandeFormatage } from "@/lib/mise-en-forme-studio";
import { FileSauvegarde } from "@/lib/sauvegarde-en-serie";
import { TexteRiche } from "@/components/seance/TexteRiche";
import type { Bloc, Chapitre, Seance } from "@/lib/studio";

/**
 * Éditeur de séance — cahier V2, §9.4 à §9.7.
 *
 * L'en-tête porte l'identité de la séance et son état ; le corps empile les
 * blocs ; la barre d'ajout propose les cinq types. Chaque geste est un
 * formulaire distinct, donc chaque geste fonctionne sans JavaScript.
 *
 * Le parti pris qui gouverne cet écran : **privilégier la vitesse à l'effet**
 * (§20). Pas d'animation de réordonnancement, pas de glisser-déposer — deux
 * flèches, qui marchent au clavier, sur mobile, et sans surprise.
 */

export function Editeur({
  seance,
  blocs,
  chapitres,
  libelleCours,
  differences = null,
}: {
  seance: Seance;
  blocs: Bloc[];
  chapitres: Chapitre[];
  libelleCours: string;
  /** Résumé des retouches depuis la publication (PUB-11) ; `null` : brouillon ou indisponible. */
  differences?: { texte: string; modifiee: boolean } | null;
}) {
  const publiee = seance.state === "publiee";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="space-y-6">
        <EnteteSeance seance={seance} chapitres={chapitres} libelleCours={libelleCours} />

        <section aria-label="Contenu de la séance" className="space-y-3">
          <div>
            <h2 className="titre-bloc m-0 font-bold">Contenu du cours</h2>
            <p className="m-0 mt-1 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
              Écris ton cours dans l&apos;ordre de lecture des élèves.
            </p>
          </div>
          {blocs.length > 0 && (
            <ul data-testid="blocs-liste" className="m-0 list-none space-y-3 p-0">
              {blocs.map((bloc, index) => (
                <li key={bloc.id}>
                  <BlocEditable
                    bloc={bloc}
                    seance={seance.id}
                    premier={index === 0}
                    dernier={index === blocs.length - 1}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <AjoutBloc key={seance.id} seance={seance.id} vide={blocs.length === 0} />
      </div>

      <aside className="space-y-5 lg:sticky lg:top-24">
        <nav data-testid="plan-seance" className="border-b border-[color:var(--color-bordure)] pb-4" aria-label="Plan de la séance">
          <h2 className="m-0 text-base font-bold">Dans cette séance</h2>
          {blocs.length === 0 ? <p className="mb-0 mt-3 text-sm text-[color:var(--color-encre-faible)]">Commence par ajouter une explication, un exercice ou un document.</p> : (
            <ol className="m-0 mt-3 list-none divide-y divide-[color:var(--color-bordure)] p-0">
              {blocs.map((bloc) => {
                const contenu = String(bloc.contenu.titre ?? bloc.contenu.nom ?? bloc.contenu.texte ?? bloc.contenu.consigne ?? LIBELLES[bloc.kind] ?? "Élément du cours");
                const libelle = contenu.split("\n")[0]?.slice(0, 70) || LIBELLES[bloc.kind] || "Élément du cours";
                return <li key={bloc.id}><a href={`#bloc-${bloc.id}`} className="flex min-h-11 items-center py-2 text-sm text-[color:var(--color-encre)] no-underline hover:text-[color:var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[color:var(--color-accent)]">
                  <span className="min-w-0 break-words">{libelle}</span>
                </a></li>;
              })}
            </ol>
          )}
          <a href="#ajouter-contenu" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[color:var(--color-accent)]">Ajouter du contenu</a>
        </nav>
        <div>
          <Link
            href={`/studio/${seance.id}/apercu`}
            className="bouton bouton-secondaire w-full"
          >
            Voir le cours côté élève
          </Link>
        </div>
        <Publication seance={seance} publiee={publiee} />
        {publiee && differences !== null ? <Republier seance={seance.id} differences={differences} /> : null}
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function EnteteSeance({
  seance,
  chapitres,
  libelleCours,
}: {
  seance: Seance;
  chapitres: Chapitre[];
  libelleCours: string;
}) {
  const [etat, action] = useActionState<EtatStudio, FormData>(majSeance, ETAT_STUDIO_INITIAL);
  const formulaire = useRef<HTMLFormElement>(null);
  const auto = useSauvegardeAuto(seance.updated_at, formulaire);

  return (
    <form
      action={action}
      ref={formulaire}
      onChange={auto.planifier}
      onSubmit={(event) => { event.preventDefault(); void auto.enregistrer(); }}
      data-testid="seance-entete"
      className="atelier-seance-entete panneau"
    >
      <input type="hidden" name="id" value={seance.id} />
      <input type="hidden" name="version" value={auto.version} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
          {libelleCours}
        </p>
        <span className="etiquette-etat" data-ton={seance.state === "publiee" ? "succes" : "attention"}>
          {seance.state === "publiee" ? "Publiée" : "Brouillon"}
        </span>
      </div>

      <label className="etiquette mt-4" htmlFor="titre-seance">
        Titre de la séance
      </label>
      <input
        id="titre-seance"
        name="titre"
        type="text"
        defaultValue={seance.title}
        maxLength={160}
        required
        placeholder="Ex. Comprendre le théorème de Pythagore"
        className="mt-1 w-full min-w-0 border-0 bg-transparent p-0 text-[length:var(--text-h1-app)] font-bold leading-[var(--text-h1-app--line-height)] tracking-[-0.02em] focus:outline-none focus-visible:outline-2 focus-visible:outline-[color:var(--color-accent)]"
      />

      <div className="mt-4">
        <label className="etiquette" htmlFor="objectif-seance">
          Que sauront faire tes élèves à la fin ?
        </label>
        <input
          id="objectif-seance"
          name="objectif"
          type="text"
          className="champ"
          maxLength={400}
          defaultValue={seance.objective ?? ""}
          placeholder="Ex. Calculer la longueur d'un côté d'un triangle rectangle"
        />
      </div>

      <details className="mt-4 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-3">
        <summary className="cursor-pointer font-semibold">Organisation : chapitre et date (facultatif)</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="etiquette" htmlFor="chapitre-seance">
              Chapitre
            </label>
            <select
              id="chapitre-seance"
              name="chapitre"
              className="champ"
              defaultValue={seance.chapter_id ?? ""}
            >
              <option value="">Sans chapitre</option>
              {chapitres.map((chapitre) => (
                <option key={chapitre.id} value={chapitre.id}>
                  {chapitre.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="etiquette" htmlFor="date-seance">
              Date
            </label>
            <input
              id="date-seance"
              name="date"
              type="date"
              className="champ"
              defaultValue={seance.scheduled_for?.slice(0, 10) ?? ""}
            />
          </div>
        </div>
      </details>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Bouton libelle="Enregistrer la séance" variante="secondaire" marque="seance-enregistrer" />
        <EtatSauvegarde auto={auto} />
        <p className="m-0 text-[length:var(--text-aide)] text-[color:var(--color-encre-tres-faible)]">
          Dernière modification {instantLisible(seance.updated_at)}
        </p>
      </div>

      <Retour etat={auto.dernier ?? etat} />
    </form>
  );
}

function Publication({ seance, publiee }: { seance: Seance; publiee: boolean }) {
  const [etat, action] = useActionState<EtatStudio, FormData>(publierSeance, ETAT_STUDIO_INITIAL);

  return (
    <form
      action={action}
      data-testid="publication"
      data-publiee={publiee ? "oui" : "non"}
      className="rounded-[var(--radius-carte)] bg-[color:var(--color-rose-clair)] p-5"
    >
      <input type="hidden" name="id" value={seance.id} />
      <input type="hidden" name="publier" value={publiee ? "non" : "oui"} />

      <h2 className="titre-bloc m-0 font-bold">
        Publication
      </h2>

      <p className="m-0 mt-2 text-[length:var(--text-aide)] leading-[var(--text-aide--line-height)] text-[color:var(--color-encre-faible)]">
        {publiee ? (
          <>
            Cette séance est visible par la classe depuis le{" "}
            {jourLisible(seance.published_at)}
            . Vos retouches restent privées jusqu&apos;à ce que vous les publiiez :
            la classe garde la version publiée.
          </>
        ) : (
          <>
            Tant qu&apos;elle est en brouillon, aucun élève ne la voit. Publier
            la rend visible à cette classe, et à elle seule.
          </>
        )}
      </p>

      <Bouton
        libelle={publiee ? "Dépublier" : "Publier la séance"}
        variante={publiee ? "secondaire" : "rose"}
        pleineLargeur
        marque="publication-basculer"
      />
      <Retour etat={etat} />
    </form>
  );
}

/* -------------------------------------------------------------------------- */

const LIBELLES: Record<string, string> = {
  texte: "Texte",
  document: "Document",
  lien: "Lien",
  exercice: "Exercice",
  devoir: "Devoir",
};

function BlocEditable({
  bloc,
  seance,
  premier,
  dernier,
}: {
  bloc: Bloc;
  seance: string;
  premier: boolean;
  dernier: boolean;
}) {
  const [edition, setEdition] = useState(false);
  const [etatModif, actionModif] = useActionState<EtatStudio, FormData>(
    modifierBloc,
    ETAT_STUDIO_INITIAL,
  );
  // EDIT-06 : le bloc en cours de modification s'enregistre seul, comme l'en-tête.
  const formulaireBloc = useRef<HTMLFormElement>(null);
  const autoBloc = useSauvegardeAuto(bloc.updated_at ?? "", formulaireBloc, modifierBloc);
  const [etatSuppr, actionSuppr] = useActionState<EtatStudio, FormData>(
    supprimerBloc,
    ETAT_STUDIO_INITIAL,
  );
  const [, actionDeplacer] = useActionState<EtatStudio, FormData>(
    deplacerBloc,
    ETAT_STUDIO_INITIAL,
  );

  // Les cinq types se modifient. Auparavant seuls « texte » et « exercice »
  // l'étaient, et corriger une faute dans l'intitulé d'un devoir imposait de le
  // supprimer puis de le recréer — ce qui emportait les remises des élèves.
  const texte = String(bloc.contenu.texte ?? bloc.contenu.consigne ?? "");

  return (
    <article
      id={`bloc-${bloc.id}`}
      data-testid="bloc"
      data-bloc-id={bloc.id}
      data-bloc-type={bloc.kind}
      data-bloc-position={bloc.position}
      className="bloc scroll-mt-28 border border-[color:var(--color-bordure)] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <span className="etiquette-etat" data-ton="rose">
          {LIBELLES[bloc.kind] ?? bloc.kind}
        </span>

        <div className="flex items-center gap-1">
          {/* Réordonner : deux flèches, utilisables au clavier et au doigt. */}
          <form action={actionDeplacer}>
            <input type="hidden" name="seance" value={seance} />
            <input type="hidden" name="id" value={bloc.id} />
            <input type="hidden" name="sens" value="haut" />
            <button
              type="submit"
              data-testid="bloc-monter"
              disabled={premier}
              aria-label="Déplacer ce bloc vers le haut"
              className="bouton bouton-discret bouton-compact px-2"
            >
              <span aria-hidden="true">↑</span>
            </button>
          </form>

          <form action={actionDeplacer}>
            <input type="hidden" name="seance" value={seance} />
            <input type="hidden" name="id" value={bloc.id} />
            <input type="hidden" name="sens" value="bas" />
            <button
              type="submit"
              data-testid="bloc-descendre"
              disabled={dernier}
              aria-label="Déplacer ce bloc vers le bas"
              className="bouton bouton-discret bouton-compact px-2"
            >
              <span aria-hidden="true">↓</span>
            </button>
          </form>

          <button
            type="button"
            data-testid="bloc-modifier"
            onClick={() => setEdition(!edition)}
            className="bouton bouton-discret bouton-compact"
          >
            {edition ? "Fermer" : "Modifier"}
          </button>
        </div>
      </div>

      <div className="mt-2">
        {edition ? (
          <form action={actionModif} ref={formulaireBloc} onChange={bloc.updated_at ? autoBloc.planifier : undefined}
            onSubmit={(event) => { event.preventDefault(); void autoBloc.enregistrer(); }} data-testid="bloc-edition">
            <input type="hidden" name="id" value={bloc.id} />
            <input type="hidden" name="seance" value={seance} />
            {bloc.updated_at ? <input type="hidden" name="version" value={autoBloc.version} /> : null}
            <ChampsDuType bloc={bloc} texte={texte} onMiseEnForme={autoBloc.planifier} />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Bouton libelle="Enregistrer ce bloc" variante="secondaire" marque="bloc-enregistrer" />
              <EtatSauvegarde auto={autoBloc} />
            </div>
            <Retour etat={autoBloc.dernier ?? etatModif} />
          </form>
        ) : (
          <Apercu bloc={bloc} texte={texte} />
        )}
      </div>

      {/* La suppression est une action séparée, avec confirmation du navigateur.
          Le cahier l'exige pour toute suppression destructive (§9.2). */}
      <form
        action={actionSuppr}
        className="mt-3 border-t border-[color:var(--color-bordure)] pt-3"
      >
        <input type="hidden" name="id" value={bloc.id} />
        <input type="hidden" name="seance" value={seance} />
        <BoutonSuppression estDevoir={bloc.kind === "devoir"} />
        <Retour etat={etatSuppr} />
      </form>
    </article>
  );
}

/**
 * Les champs modifiables d'un bloc, selon son type.
 *
 * Chaque type n'envoie que **ses** champs. Un formulaire unique qui posterait
 * tous les noms écraserait avec du vide ce qu'il n'affiche pas — l'URL d'un
 * lien disparaîtrait en corrigeant son intitulé.
 *
 * Le fichier d'un bloc « document » ne se remplace pas ici : seul son nom
 * affiché se corrige. Remplacer le fichier, c'est déposer un autre document,
 * et le cahier veut que cela se voie.
 */
function ChampsDuType({ bloc, texte, onMiseEnForme }: { bloc: Bloc; texte: string; onMiseEnForme?: () => void }) {
  if (bloc.kind === "lien") {
    return (
      <div className="space-y-3">
        <div>
          <label className="etiquette" htmlFor={`url-${bloc.id}`}>
            Adresse
          </label>
          <input
            id={`url-${bloc.id}`}
            data-testid="bloc-url"
            name="url"
            type="url"
            required
            defaultValue={String(bloc.contenu.url ?? "")}
            className="champ"
          />
        </div>
        <div>
          <label className="etiquette" htmlFor={`titre-${bloc.id}`}>
            Intitulé
          </label>
          <input
            id={`titre-${bloc.id}`}
            data-testid="bloc-titre"
            name="titre"
            type="text"
            maxLength={160}
            defaultValue={String(bloc.contenu.titre ?? "")}
            className="champ"
          />
        </div>
      </div>
    );
  }

  if (bloc.kind === "devoir") {
    return (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <label className="etiquette" htmlFor={`titre-${bloc.id}`}>
              Titre du devoir
            </label>
            <input
              id={`titre-${bloc.id}`}
              data-testid="bloc-titre"
              name="titre"
              type="text"
              required
              maxLength={160}
              defaultValue={String(bloc.contenu.titre ?? "")}
              className="champ"
            />
          </div>
          <div>
            <label className="etiquette" htmlFor={`echeance-${bloc.id}`}>
              À rendre le
            </label>
            <input
              id={`echeance-${bloc.id}`}
              data-testid="bloc-echeance"
              name="echeance"
              type="date"
              defaultValue={String(bloc.contenu.echeance ?? "")}
              className="champ"
            />
          </div>
        </div>
        <div>
          <label className="etiquette" htmlFor={`consigne-${bloc.id}`}>
            Consigne
          </label>
          <textarea
            id={`consigne-${bloc.id}`}
            data-testid="bloc-consigne"
            name="consigne"
            rows={3}
            maxLength={5000}
            defaultValue={String(bloc.contenu.consigne ?? "")}
            className="champ min-h-[5.5rem] py-2.5"
          />
        </div>
      </div>
    );
  }

  if (bloc.kind === "document") {
    return (
      <div>
        <label className="etiquette" htmlFor={`nom-${bloc.id}`}>
          Nom affiché
        </label>
        <input
          id={`nom-${bloc.id}`}
          data-testid="bloc-nom"
          name="nom"
          type="text"
          required
          maxLength={200}
          defaultValue={String(bloc.contenu.nom ?? "")}
          className="champ"
        />
        <p className="aide-champ">
          Le fichier lui-même ne change pas. Pour en mettre un autre, ajoutez un
          nouveau bloc « Document » et retirez celui-ci.
        </p>
        {String(bloc.contenu.format ?? "").startsWith("image") ? (
          <>
            <label className="etiquette mt-3" htmlFor={`legende-${bloc.id}`}>
              Légende (facultative)
            </label>
            <input id={`legende-${bloc.id}`} name="legende" type="text" maxLength={300} defaultValue={String(bloc.contenu.legende ?? "")} className="champ" />
            <label className="etiquette mt-3" htmlFor={`alt-${bloc.id}`}>
              Texte alternatif
            </label>
            <input id={`alt-${bloc.id}`} name="alt" type="text" maxLength={300} defaultValue={String(bloc.contenu.alt ?? "")} className="champ" />
            <p className="aide-champ">Ce que montre l&apos;image, pour un élève qui ne la voit pas : il est lu par les lecteurs d&apos;écran.</p>
          </>
        ) : null}
      </div>
    );
  }

  return <ChampTexteCours identifiant={`texte-${bloc.id}`} marque="bloc-texte" valeurInitiale={texte} onModification={onMiseEnForme} />;
}

/** Une surface d'écriture unique, avec aperçu identique au rendu élève. */
function ChampTexteCours({ identifiant, marque, valeurInitiale = "", obligatoire = false, focus = false, onModification }: {
  identifiant: string;
  marque: string;
  valeurInitiale?: string;
  obligatoire?: boolean;
  focus?: boolean;
  onModification?: () => void;
}) {
  const [texte, setTexte] = useState(valeurInitiale);
  const [montrerApercu, setMontrerApercu] = useState(false);

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-[color:var(--color-bordure)] bg-white focus-within:border-[color:var(--color-accent)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--color-bordure)] px-3 py-3 sm:px-4">
        <label htmlFor={identifiant} className="text-sm font-semibold text-[color:var(--color-encre)]">Ton texte</label>
        <button
          type="button"
          aria-expanded={montrerApercu}
          aria-controls={`${identifiant}-apercu`}
          onClick={() => setMontrerApercu((actuel) => !actuel)}
          className="min-h-10 px-2 text-sm font-semibold text-[color:var(--color-accent)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-[color:var(--color-accent)]"
        >
          {montrerApercu ? "Masquer l’aperçu" : "Voir le rendu élève"}
        </button>
      </div>
      <BarreMiseEnForme onModification={(nouveauTexte) => {
        setTexte(nouveauTexte);
        onModification?.();
      }} />
      <textarea
        id={identifiant}
        data-testid={marque}
        name="texte"
        rows={6}
        value={texte}
        onChange={(evenement) => setTexte(evenement.target.value)}
        maxLength={5000}
        required={obligatoire}
        autoFocus={focus}
        placeholder="Écris ici ton explication. Sélectionne un passage pour le mettre en forme."
        className="block min-h-[13rem] w-full resize-y border-0 bg-white px-4 py-3 text-base leading-relaxed text-[color:var(--color-encre)] outline-none placeholder:text-[color:var(--color-encre-tres-faible)]"
      />
      <div id={`${identifiant}-apercu`}>
        {montrerApercu ? (
          <section role="region" aria-label="Aperçu du cours côté élève" className="border-t border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] px-4 py-5">
            {texte.trim() ? <TexteRiche texte={texte} /> : <p className="m-0 text-sm text-[color:var(--color-encre-faible)]">Le rendu de ton cours apparaîtra ici.</p>}
          </section>
        ) : null}
      </div>
      <p className="m-0 border-t border-[color:var(--color-bordure)] px-4 py-2.5 text-sm text-[color:var(--color-encre-faible)]">
        Sélectionne un passage, puis utilise les outils ci-dessus.
      </p>
    </div>
  );
}

/** Outils accessibles au clavier et sur mobile. Le texte original est conservé. */
function BarreMiseEnForme({ onModification }: { onModification: (nouveauTexte: string) => void }) {
  const outils = [
    { cle: "titre", label: "Titre", Icone: Heading2 },
    { cle: "gras", label: "Gras", Icone: Bold },
    { cle: "italique", label: "Italique", Icone: Italic },
    { cle: "liste", label: "Liste", Icone: List },
    { cle: "etapes", label: "Étapes", Icone: ListOrdered },
    { cle: "citation", label: "À retenir", Icone: Quote },
    { cle: "formule", label: "Formule", Icone: Sigma },
  ] as const;
  return (
    <div className="flex flex-wrap gap-1 border-b border-[color:var(--color-bordure)] bg-white px-2 py-2" role="toolbar" aria-label="Mettre en forme le texte">
      {outils.map(({ cle, label, Icone }) => (
        <button key={cle} type="button" aria-label={label}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[color:var(--color-encre)] transition-colors hover:bg-[color:var(--color-rose-clair)] focus-visible:outline-2 focus-visible:outline-[color:var(--color-accent)]"
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            const champ = event.currentTarget.form?.elements.namedItem("texte");
            if (!(champ instanceof HTMLTextAreaElement)) return;
            const resultat = mettreEnForme(champ.value, champ.selectionStart, champ.selectionEnd, cle as CommandeFormatage, champ.maxLength);
            if (!resultat) return;
            champ.setRangeText(resultat.texte, 0, champ.value.length, "end");
            champ.focus();
            champ.setSelectionRange(resultat.selectionDebut, resultat.selectionFin);
            onModification(champ.value);
          }}>
          <Icone size={16} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

function Apercu({ bloc, texte }: { bloc: Bloc; texte: string }) {
  if (bloc.kind === "lien") {
    const url = String(bloc.contenu.url ?? "");
    return (
      <p className="m-0">
        <a
          href={url}
          target="_blank"
          rel="noreferrer noopener"
          className="text-[color:var(--color-accent)]"
        >
          {String(bloc.contenu.titre ?? url)}
        </a>
      </p>
    );
  }

  if (bloc.kind === "devoir") {
    return (
      <>
        <p className="m-0 font-medium">{String(bloc.contenu.titre ?? "Devoir")}</p>
        {bloc.contenu.consigne ? (
          <p className="m-0 mt-1 whitespace-pre-line text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
            {String(bloc.contenu.consigne)}
          </p>
        ) : null}
      </>
    );
  }

  if (bloc.kind === "document") {
    return (
      <p className="m-0 text-[length:var(--text-tableau)]">
        {bloc.file_id === null ? (
          String(bloc.contenu.nom ?? "Document joint")
        ) : (
          <a href={`/documents/${bloc.file_id}`} className="text-[color:var(--color-accent)]">
            {String(bloc.contenu.nom ?? "Document joint")}
          </a>
        )}
        {typeof bloc.contenu.taille === "number" ? (
          <span className="ml-2 text-[color:var(--color-encre-tres-faible)]">
            {tailleLisible(bloc.contenu.taille)}
          </span>
        ) : null}
      </p>
    );
  }

  return <TexteRiche texte={texte} />;
}

/* -------------------------------------------------------------------------- */

const TYPES = [
  { cle: "texte", libelle: "Explication", aide: "Écris ton cours, un résumé ou une consigne." },
  { cle: "exercice", libelle: "Consigne d'exercice", aide: "Donne du travail à faire, sans correction automatique." },
  { cle: "lien", libelle: "Lien ou vidéo", aide: "Partage une page ou une ressource en ligne." },
  { cle: "devoir", libelle: "Devoir à rendre", aide: "Demande un travail avec une date de remise." },
  { cle: "document", libelle: "Document", aide: `Joins un PDF ou un fichier (${FORMATS_ACCEPTES}, 4 Mo max).` },
] as const;

const ICONES_AJOUT = {
  texte: PencilLine,
  exercice: ListChecks,
  lien: Link2,
  devoir: ClipboardPen,
  document: FileUp,
} as const;

function AjoutBloc({ seance, vide }: { seance: string; vide: boolean }) {
  const [type, setType] = useState<string | null>(vide ? "texte" : null);
  const [etat, action] = useActionState<EtatStudio, FormData>(ajouterBloc, ETAT_STUDIO_INITIAL);

  // Après création, retrouver le choix de contenu avec un formulaire neuf.
  // Un champ contrôlé ne se vide pas automatiquement après une Server Action.
  useEffect(() => {
    if (etat.etat === "ok") setType(null);
  }, [etat]);

  // Le bloc ajouté, le formulaire se referme et rend la main à la barre de
  // choix. Sans cela il restait ouvert sur le type précédent, champs vidés :
  // pour ajouter un bloc d'un autre type, il fallait deviner qu'il faut
  // d'abord annuler.
  //
  // L'ajustement se fait pendant le rendu, pas dans un effet : React réexécute
  // alors le composant avant de peindre, et l'écran ne montre jamais l'état
  // intermédiaire. Un effet, lui, provoquerait un aller-retour visible.
  const [dernierEtat, setDernierEtat] = useState(etat);
  if (etat !== dernierEtat) {
    setDernierEtat(etat);
    if (etat.etat === "ok" && type !== null) setType(null);
  }

  if (type === null) {
    return (
      <div id="ajouter-contenu" className="bloc scroll-mt-24 border border-[color:var(--color-bordure)] p-4 sm:p-5">
        <h2 className="titre-bloc m-0 font-bold">Ajouter un bloc</h2>
        <p className="m-0 mt-1 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
          Qu&apos;est-ce que tu veux montrer ou demander à tes élèves ?
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {TYPES.map((entree) => {
            const Icone = ICONES_AJOUT[entree.cle];
            return (
            <button
              key={entree.cle}
              type="button"
              data-testid={`ajouter-${entree.cle}`}
              onClick={() => setType(entree.cle)}
              className="flex min-h-20 w-full min-w-0 flex-col items-start justify-center gap-2 rounded-xl border border-[color:var(--color-bordure)] bg-white p-3 text-left transition-colors hover:border-[color:var(--color-accent)] hover:bg-[color:var(--color-rose-clair)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-accent)]"
            >
              <Icone size={20} className="text-[color:var(--color-accent)]" aria-hidden="true" />
              <span className="text-sm font-semibold leading-snug">{entree.libelle}</span>
            </button>
          );})}
        </div>
        <Link href={`/studio/${seance}/exercices#creer-exercice`} className="mt-3 flex min-h-14 items-center justify-between gap-3 rounded-xl bg-[color:var(--color-rose-clair)] p-3 text-[color:var(--color-encre)] hover:underline focus-visible:outline-2 focus-visible:outline-[color:var(--color-accent)]">
          <span>
            <span className="block font-semibold">+ Exercice interactif</span>
            <span className="mt-1 block text-[length:var(--text-aide)]">QCM, vrai/faux, réponse chiffrée… Les élèves répondent en ligne.</span>
          </span>
          <span aria-hidden="true" className="shrink-0 text-xl">→</span>
        </Link>
      </div>
    );
  }

  const choisi = TYPES.find((entree) => entree.cle === type)!;

  return (
    <form
      action={action}
      encType="multipart/form-data"
      data-testid="bloc-nouveau"
      data-type-en-cours={type}
      className="bloc min-w-0 scroll-mt-24 border border-[color:var(--color-accent)] p-4"
      id="ajouter-contenu"
    >
      <input type="hidden" name="seance" value={seance} />
      <input type="hidden" name="type" value={type} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
          {type === "texte" ? "Écrire le cours" : choisi.libelle}
        </h2>
        <button
          type="button"
          data-testid="bloc-annuler"
          onClick={() => setType(null)}
          className="bouton bouton-discret bouton-compact"
        >
          Changer de contenu
        </button>
      </div>

      <p className="m-0 mt-1 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
        {choisi.aide}
      </p>

      <div className="mt-4 space-y-3">
        {(type === "texte" || type === "exercice") && (
          <div>
            <label className="etiquette" htmlFor="contenu-bloc">
              {type === "texte" ? "Texte" : "Consigne"}
            </label>
            <ChampTexteCours identifiant="contenu-bloc" marque="champ-texte" obligatoire focus={!vide} />
          </div>
        )}

        {type === "document" && (
          <div>
            <label className="etiquette" htmlFor="fichier-bloc">
              Fichier
            </label>
            <input
              id="fichier-bloc"
              data-testid="champ-fichier"
              name="fichier"
              type="file"
              required
              accept={ACCEPT_SUPPORTS}
              className="champ h-auto w-full min-w-0 py-2"
            />
            <p className="aide-champ">
              Le fichier est vérifié sur son contenu, pas sur son nom, et n&apos;est
              accessible qu&apos;aux élèves de ce cours — et seulement une fois la
              séance publiée.
            </p>
          </div>
        )}

        {type === "lien" && (
          <>
            <div>
              <label className="etiquette" htmlFor="url-bloc">
                Adresse
              </label>
              <input
                id="url-bloc"
                data-testid="champ-url"
                name="url"
                type="url"
                required
                autoFocus={!vide}
                placeholder="https://"
                className="champ"
              />
            </div>
            <div>
              <label className="etiquette" htmlFor="titre-lien">
                Intitulé
              </label>
              <input
                id="titre-lien"
                data-testid="champ-titre-lien"
                name="titre"
                type="text"
                maxLength={160}
                className="champ"
              />
            </div>
          </>
        )}

        {type === "devoir" && (
          <>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <div>
                <label className="etiquette" htmlFor="titre-devoir">
                  Titre du devoir
                </label>
                <input
                  id="titre-devoir"
                  data-testid="champ-titre-devoir"
                  name="titre"
                  type="text"
                  required
                  autoFocus={!vide}
                  maxLength={160}
                  placeholder="Devoir maison n° 2"
                  className="champ"
                />
              </div>
              <div>
                <label className="etiquette" htmlFor="echeance-devoir">
                  À rendre le
                </label>
                <input
                  id="echeance-devoir"
                  data-testid="champ-echeance"
                  name="echeance"
                  type="date"
                  className="champ"
                />
              </div>
            </div>
            <div>
              <label className="etiquette" htmlFor="consigne-devoir">
                Consigne
              </label>
              <textarea
                id="consigne-devoir"
                data-testid="champ-consigne"
                name="consigne"
                rows={3}
                maxLength={5000}
                className="champ min-h-[5.5rem] py-2.5"
              />
            </div>
          </>
        )}
      </div>

      <div className="mt-4">
        <Bouton libelle="Ajouter à la séance" variante="rose" marque="bloc-ajouter" />
      </div>
      <Retour etat={etat} />
    </form>
  );
}

/* -------------------------------------------------------------------------- */

function Bouton({
  libelle,
  variante = "rose",
  pleineLargeur = false,
  marque,
}: {
  libelle: string;
  variante?: "rose" | "secondaire";
  pleineLargeur?: boolean;
  /** Identifiant stable pour la recette : deux boutons « Enregistrer » ne se
      distinguent pas par leur texte, et un script qui prend « le premier »
      teste ce qu il trouve, pas ce qu il vise. */
  marque?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      data-testid={marque}
      disabled={pending}
      className={`bouton bouton-${variante} ${pleineLargeur ? "mt-3 w-full" : ""}`}
    >
      {pending ? "…" : libelle}
    </button>
  );
}

function BoutonSuppression({ estDevoir }: { estDevoir: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      data-testid="bloc-supprimer"
      disabled={pending}
      onClick={(evenement) => {
        const message = estDevoir
          ? "Supprimer ce bloc supprimera aussi le devoir, y compris chez les élèves. Continuer ?"
          : "Supprimer ce bloc ?";
        if (!window.confirm(message)) evenement.preventDefault();
      }}
      className="bouton bouton-discret bouton-compact text-[color:var(--color-erreur)]"
    >
      {pending ? "…" : "Supprimer ce bloc"}
    </button>
  );
}

function Retour({ etat }: { etat: EtatStudio }) {
  if (etat.etat === "vierge" || !etat.message) return null;
  return (
    <p
      role="status"
      data-testid="retour"
      data-etat={etat.etat}
      className={`m-0 mt-3 text-[length:var(--text-aide)] ${
        etat.etat === "ok"
          ? "text-[color:var(--color-succes)]"
          : "text-[color:var(--color-erreur)]"
      }`}
    >
      {etat.message}
      {etat.conflit ? (
        <span className="mt-2 block">
          <span className="block font-semibold text-[color:var(--color-encre)]">Votre saisie, à recopier après rechargement :</span>
          <textarea readOnly className="champ mt-1 min-h-[88px] w-full text-[0.875rem]" value={etat.conflit} aria-label="Votre saisie non enregistrée" />
        </span>
      ) : null}
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* Sauvegarde automatique — cahier des charges ch. 11 (EDIT-06)                */
/* -------------------------------------------------------------------------- */

type EtatAuto = "repos" | "en_attente" | "enregistrement" | "enregistre" | "echec";

/**
 * Enregistre l'en-tête 1,2 s après la dernière frappe. L'appel passe hors du
 * mécanisme de formulaire, qui viderait les champs à chaque envoi : ce qu'on
 * tape pendant l'enregistrement n'est jamais effacé. La version renvoyée par
 * le serveur est gardée ici : deux enregistrements rapprochés ne se prennent
 * pas pour un conflit, et un vrai conflit (autre onglet) n'écrase rien.
 */
function useSauvegardeAuto(versionInitiale: string, formulaire: React.RefObject<HTMLFormElement | null>, enregistreur: (p: EtatStudio, d: FormData) => Promise<EtatStudio> = majSeance) {
  const minuteur = useRef<number | null>(null);
  const file = useRef(new FileSauvegarde());
  const [version, setVersion] = useState(versionInitiale);
  const [etat, setEtat] = useState<EtatAuto>("repos");
  const [heure, setHeure] = useState<string | null>(null);
  const [dernier, setDernier] = useState<EtatStudio | null>(null);
  const versionRef = useRef(versionInitiale);
  const modificationsRef = useRef(0);

  // Une version plus récente arrivée du serveur (rechargement) prend le relais.
  useEffect(() => {
    if (versionInitiale > versionRef.current) {
      versionRef.current = versionInitiale;
      setVersion(versionInitiale);
    }
  }, [versionInitiale]);

  const enregistrer = useCallback(async () => {
    // Le clic manuel annule le délai automatique. Même si une requête est
    // déjà partie, la file attend sa réponse avant d'utiliser la version neuve.
    if (minuteur.current !== null) {
      window.clearTimeout(minuteur.current);
      minuteur.current = null;
    }
    await file.current.executer(async () => {
      const f = formulaire.current;
      if (f === null) return false;
      const donnees = new FormData(f);
      const modificationEnvoyee = modificationsRef.current;
      donnees.set("version", versionRef.current);
      setEtat("enregistrement");
      try {
        const r = await enregistreur(ETAT_STUDIO_INITIAL, donnees);
        if (r.etat === "ok") {
          if (r.version) {
            versionRef.current = r.version;
            setVersion(r.version);
          }
          // Une nouvelle frappe pendant la requête reste à enregistrer.
          setEtat(modificationsRef.current === modificationEnvoyee ? "enregistre" : "en_attente");
          if (modificationsRef.current === modificationEnvoyee) {
            setHeure(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
          }
          setDernier(null);
          return true;
        }
        setEtat("echec");
        setDernier(r);
        return false;
      } catch {
        setEtat("echec");
        setDernier({ etat: "erreur", message: "La connexion a été perdue. Rien n'est perdu ici : réessayez." });
        return false;
      }
    });
  }, [formulaire, enregistreur]);

  const planifier = useCallback(() => {
    if (minuteur.current !== null) window.clearTimeout(minuteur.current);
    modificationsRef.current += 1;
    setEtat("en_attente");
    minuteur.current = window.setTimeout(() => void enregistrer(), 1200);
  }, [enregistrer]);

  useEffect(() => () => {
    if (minuteur.current !== null) window.clearTimeout(minuteur.current);
  }, []);

  return { version, etat, heure, dernier, planifier, enregistrer };
}

function EtatSauvegarde({ auto }: { auto: ReturnType<typeof useSauvegardeAuto> }) {
  const texte =
    auto.etat === "en_attente"
      ? "Modifications en attente…"
      : auto.etat === "enregistrement"
        ? "Enregistrement…"
        : auto.etat === "enregistre"
          ? `Enregistré à ${auto.heure}`
          : auto.etat === "echec"
            ? "Échec de l'enregistrement"
            : null;
  if (texte === null) return null;
  return (
    <span role="status" className={`inline-flex items-center gap-2 text-[length:var(--text-aide)] ${auto.etat === "echec" ? "text-[color:var(--color-erreur)]" : "text-[color:var(--color-encre-faible)]"}`}>
      {texte}
      {auto.etat === "echec" && !auto.dernier?.conflit ? (
        <button type="button" className="font-semibold text-[color:var(--color-accent)] underline underline-offset-2" onClick={() => void auto.enregistrer()}>
          Réessayer
        </button>
      ) : null}
    </span>
  );
}

/** Retouches d'une séance publiée : ce qui a changé, et les publier (PUB-07, PUB-11). */
function Republier({ seance, differences }: { seance: string; differences: { texte: string; modifiee: boolean } }) {
  const [etat, action] = useActionState<EtatStudio, FormData>(republierSeance, ETAT_STUDIO_INITIAL);
  return (
    <form action={action} className="mt-3 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-4" data-testid="republication">
      <input type="hidden" name="id" value={seance} />
      <p className="m-0 text-[length:var(--text-aide)]" role="status">
        {differences.texte}
      </p>
      {differences.modifiee ? (
        <div className="mt-3">
          <Bouton libelle="Publier les modifications" variante="rose" pleineLargeur marque="republier" />
        </div>
      ) : null}
      <Retour etat={etat} />
    </form>
  );
}
