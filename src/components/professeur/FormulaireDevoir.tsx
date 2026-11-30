"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowLeft, CheckCircle2, CloudUpload, LoaderCircle } from "lucide-react";
import { creerUnDevoir, modifierUnDevoir, sauvegarderBrouillonAutomatique } from "@/app/professeur/devoirs/actions";
import { ETAT_DEVOIR_INITIAL, type EtatDevoirAction } from "@/app/professeur/devoirs/etats";
import { ApercuDevoirEleve } from "@/components/devoirs/ApercuDevoirEleve";
import { EtapesParcours } from "@/components/study/EtapesParcours";
import { dateDeRemiseRapide, selectionInitialeDevoir } from "@/lib/parcours-devoir";
import styles from "./creation-devoir.module.css";

/**
 * Créer ou modifier un devoir — cahier V5, §2.1.
 *
 * Un seul formulaire pour les deux gestes : ce sont les mêmes champs, et deux
 * écrans distincts finiraient par diverger sur un détail.
 *
 * Le mode de remise commande le reste de l'écran. Choisir « à rendre sur
 * papier » ou « rien à rendre » masque le remplacement et la politique de
 * retard : ces réglages ne veulent rien dire sans fichier, et les laisser
 * visibles laisserait croire qu'ils s'appliquent.
 */
export interface CoursDisponible {
  readonly id: string;
  readonly libelle: string;
  readonly matiere?: string;
  readonly classe?: string | null;
}

export interface SeanceDisponible {
  readonly id: string;
  readonly titre: string;
  readonly cours: string;
}

export interface ValeursDevoir {
  readonly id: string;
  readonly titre: string;
  readonly consigne: string;
  readonly date: string;
  readonly heure: string;
  readonly mode: string;
  readonly remplacement: boolean;
  readonly retard: string;
}

export function FormulaireDevoir({
  cours,
  seances,
  valeurs,
  coursInitial,
  idempotenceCreation,
}: {
  cours: readonly CoursDisponible[];
  seances: readonly SeanceDisponible[];
  /** Absent : on crée. Présent : on modifie. */
  valeurs?: ValeursDevoir;
  coursInitial?: string;
  /** Cle creee par la page serveur, stable pour toute tentative de creation. */
  idempotenceCreation?: string;
}) {
  const modification = valeurs !== undefined;

  const [etat, action] = useActionState<EtatDevoirAction, FormData>(
    modification ? modifierUnDevoir : creerUnDevoir,
    ETAT_DEVOIR_INITIAL,
  );

  const base = useId();
  const selectionDepart = selectionInitialeDevoir(cours.map((unCours) => unCours.id), coursInitial);
  const [coursChoisi, setCoursChoisi] = useState(selectionDepart.cours);
  const [mode, setMode] = useState(valeurs?.mode ?? "numerique");
  const [etape, setEtape] = useState<1 | 2 | 3>(!modification && selectionDepart.passerChoixClasse ? 2 : 1);
  const [sens, setSens] = useState<"avant" | "arriere">("avant");
  const [titre, setTitre] = useState(valeurs?.titre ?? "");
  const [consigne, setConsigne] = useState(valeurs?.consigne ?? "");
  const [date, setDate] = useState(valeurs?.date ?? "");
  const [heure, setHeure] = useState(valeurs?.heure ?? "");
  const [seanceChoisie, setSeanceChoisie] = useState("");
  const [remplacement, setRemplacement] = useState(valeurs === undefined || valeurs.remplacement ? "oui" : "non");
  const [retard, setRetard] = useState(valeurs?.retard ?? "accepter_avec_retard");
  const [sauvegarde, setSauvegarde] = useState<"attente" | "en_cours" | "ok" | "erreur">("attente");
  const [saisieSauvee, setSaisieSauvee] = useState("");
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);
  const derniereSauvegarde = useRef("");
  const dernierEssai = useRef("");
  const formulaire = useRef<HTMLFormElement>(null);
  const champTitre = useRef<HTMLInputElement>(null);
  const etapePrecedente = useRef(etape);

  const empreinteBrouillon = JSON.stringify({ coursChoisi, titre, consigne, date, heure, mode, seanceChoisie, remplacement, retard });
  useEffect(() => {
    if (modification || !titre.trim() || !coursChoisi || sauvegardeEnCours) return;
    if (empreinteBrouillon === derniereSauvegarde.current || empreinteBrouillon === dernierEssai.current) return;

    const minuteur = window.setTimeout(async () => {
      if (!formulaire.current) return;
      dernierEssai.current = empreinteBrouillon;
      setSauvegarde("en_cours");
      setSauvegardeEnCours(true);
      try {
        const resultat = await sauvegarderBrouillonAutomatique(new FormData(formulaire.current));
        if (resultat.etat === "ok") {
          derniereSauvegarde.current = empreinteBrouillon;
          setSaisieSauvee(empreinteBrouillon);
          setSauvegarde("ok");
        } else setSauvegarde("erreur");
      } catch {
        setSauvegarde("erreur");
      } finally {
        setSauvegardeEnCours(false);
      }
    }, 1400);
    return () => window.clearTimeout(minuteur);
  }, [modification, etape, coursChoisi, titre, empreinteBrouillon, sauvegardeEnCours, sauvegarde]);

  useEffect(() => {
    if (modification || etapePrecedente.current === etape) return;
    etapePrecedente.current = etape;
    document.getElementById(`${base}-etape-${etape}`)?.focus();
  }, [base, etape, modification]);

  const attendUnFichier = mode === "numerique" || mode === "mixte";
  const seancesDuCours = seances.filter((seance) => seance.cours === coursChoisi);
  const libelleCours = cours.find((unCours) => unCours.id === coursChoisi)?.libelle ?? "Classe non choisie";
  const matiereCours = cours.find((unCours) => unCours.id === coursChoisi)?.matiere;
  const nomClasse = cours.find((unCours) => unCours.id === coursChoisi)?.classe;
  const destination = nomClasse && matiereCours ? `${nomClasse} · ${matiereCours}` : libelleCours;
  const libellesRemise: Record<string, string> = {
    numerique: "Fichier en ligne",
    papier: "Sur papier",
    mixte: "Papier ou fichier",
    aucune: "Rien à rendre",
  };
  const apercu = (
    <ApercuDevoirEleve
      classe={libelleCours}
      titre={titre.trim()}
      consigne={consigne}
      mode={mode}
      echeance={date ? `${date.split("-").reverse().join("/")} à ${heure || "23 h 59"} (heure de Paris)` : "Sans date limite"}
      etat="Pas encore remis"
      simulation
    />
  );

  function allerA(suivante: 1 | 2 | 3) {
    setSens(suivante < etape ? "arriere" : "avant");
    setEtape(suivante);
  }

  function avancer() {
    if (etape === 2) {
      champTitre.current?.setCustomValidity(titre.trim() ? "" : "Indique un titre pour le devoir.");
      if (!champTitre.current?.reportValidity()) return;
    }
    allerA(etape === 1 ? 2 : 3);
  }

  const animationEtape = sens === "arriere" ? styles.entreeArriere : styles.entreeAvant;
  const etatSauvegarde = sauvegarde === "ok" && saisieSauvee !== empreinteBrouillon ? "attente" : sauvegarde;

  return (
    <form
      ref={formulaire}
      action={action}
      noValidate={!modification}
      onSubmit={(evenement) => {
        if (!modification && etape !== 3) {
          evenement.preventDefault();
          avancer();
        }
      }}
      data-testid="devoir-formulaire"
      className={`carte w-full min-w-0 p-4 sm:p-6 ${modification ? "max-w-3xl" : "max-w-[1250px]"}`}
    >
      {modification ? <input type="hidden" name="devoir" value={valeurs.id} /> : null}
      {!modification ? <input type="hidden" name="idempotence" value={idempotenceCreation ?? ""} /> : null}

      {!modification ? (
        <div className="atelier-devoir-entete mb-6 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 text-sm font-medium text-[color:var(--color-accent)]">Étape {etape} sur 3</p>
            {etape > 1 ? <button type="button" className={styles.retourEtape} onClick={() => allerA(etape === 3 ? 2 : 1)} aria-label="Revenir à l'étape précédente"><ArrowLeft size={18} aria-hidden="true" /> Retour</button> : null}
          </div>
          <h3 className="m-0 mt-1 text-xl font-bold sm:text-2xl">{etape === 1 ? "Classe et matière" : etape === 2 ? "Préparer le travail" : "Vérifier avant de publier"}</h3>
          <p className="m-0 mt-1 text-sm text-[color:var(--color-encre-faible)]">Un devoir clair pour les élèves, en quelques minutes.</p>
          <div className="mt-5">
            <EtapesParcours etapes={["Classe et matière", "Consignes", "Vérification"]} active={etape - 1} titre="Progression du devoir" compact />
          </div>
        </div>
      ) : null}

      <div className={!modification ? "atelier-devoir-colonnes" : ""}>
      <div className="min-w-0">
      {!modification ? (
        <section aria-label="Choisir les destinataires" className={etape === 1 ? animationEtape : "hidden"}>
        <h4 id={`${base}-etape-1`} tabIndex={-1} className="m-0 mb-4 text-lg font-bold">À qui donner ce devoir ?</h4>
        <div className="grid gap-4">
          <div>
            <label className="etiquette" htmlFor={`${base}-cours`}>
              Classe
            </label>
            <select
              id={`${base}-cours`}
              data-testid="devoir-cours"
              name="cours"
              required
              className="champ"
              value={coursChoisi}
              onChange={(evenement) => { setCoursChoisi(evenement.target.value); setSeanceChoisie(""); }}
            >
              {cours.map((unCours) => (
                <option key={unCours.id} value={unCours.id}>
                  {unCours.classe && unCours.matiere ? `${unCours.classe} · ${unCours.matiere}` : unCours.libelle}
                </option>
              ))}
            </select>
          </div>

          {matiereCours ? <div>
            <span className="etiquette">Matière enseignée</span>
            <p className="m-0 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-fond)] px-4 py-3 font-semibold">{matiereCours}</p>
            <p className="aide-champ">Seules les matières qui te sont attribuées sont disponibles.</p>
          </div> : null}
        </div>
        </section>
      ) : null}

      <section aria-label="Décrire le travail" className={!modification && etape !== 2 ? "hidden" : !modification ? animationEtape : ""}>
      {!modification ? <h4 id={`${base}-etape-2`} tabIndex={-1} className="m-0 mb-4 text-lg font-bold">Quel travail donner ?</h4> : null}
      {!modification ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-fond)] px-4 py-3">
          <div className="min-w-0">
            <p className="m-0 text-sm text-[color:var(--color-encre-faible)]">Pour la classe</p>
            <p className="m-0 break-words font-semibold">{destination}</p>
          </div>
          {cours.length > 1 ? <button type="button" className="bouton bouton-discret bouton-compact" onClick={() => allerA(1)}>Changer</button> : null}
        </div>
      ) : null}
      <div className={modification ? "" : "mt-2"}>
        <label className="etiquette" htmlFor={`${base}-titre`}>
          Titre du devoir
        </label>
        <input
          id={`${base}-titre`}
          data-testid="devoir-titre-champ"
          name="titre"
          type="text"
          required
          maxLength={160}
          ref={champTitre}
          value={titre}
          onChange={(evenement) => {
            evenement.target.setCustomValidity("");
            setTitre(evenement.target.value);
          }}
          placeholder="Devoir maison n° 2"
          className="champ"
        />
      </div>
      {!modification && titre.trim() ? (
        <div className={styles.sauvegardeEtat} role="status" aria-live="polite" data-testid="devoir-sauvegarde-auto">
          {etatSauvegarde === "en_cours" ? <LoaderCircle className={styles.tourne} size={17} aria-hidden="true" />
            : etatSauvegarde === "ok" ? <CheckCircle2 size={17} aria-hidden="true" />
              : <CloudUpload size={17} aria-hidden="true" />}
          <span>{etatSauvegarde === "en_cours" ? "Sauvegarde du brouillon…" : etatSauvegarde === "ok"
            ? "Brouillon enregistré — visible seulement par toi."
            : etatSauvegarde === "erreur" ? "Sauvegarde interrompue. Ton texte est toujours ici."
              : "Sauvegarde automatique après ta saisie."}</span>
          {etatSauvegarde === "erreur" ? <button type="button" className={styles.relancer} onClick={() => { dernierEssai.current = ""; setSauvegarde("attente"); }}>Réessayer</button> : null}
        </div>
      ) : null}

      <div className="mt-4">
        <label className="etiquette" htmlFor={`${base}-consigne`}>
          Consigne
        </label>
        <textarea
          id={`${base}-consigne`}
          data-testid="devoir-consigne"
          name="consigne"
          rows={4}
          maxLength={5000}
          value={consigne}
          onChange={(evenement) => setConsigne(evenement.target.value)}
          className="champ min-h-[7rem] py-2.5"
        />
      </div>
      {!modification ? (
        seancesDuCours.length > 0 ? (
          <details className="mt-4 rounded-xl border border-[color:var(--color-bordure)] p-4">
            <summary className="cursor-pointer font-semibold">Rattacher à une séance (facultatif)</summary>
            <label className="etiquette mt-4" htmlFor={`${base}-seance`}>Séance</label>
            <select key={coursChoisi} id={`${base}-seance`} data-testid="devoir-seance" name="seance" className="champ" value={seanceChoisie} onChange={(evenement) => setSeanceChoisie(evenement.target.value)}>
              <option value="">Sans séance</option>
              {seancesDuCours.map((seance) => <option key={seance.id} value={seance.id}>{seance.titre}</option>)}
            </select>
          </details>
        ) : <input type="hidden" name="seance" value="" />
      ) : null}
      {!modification ? (
        <div className="mt-5 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-fond)] p-4">
          <h5 className="m-0 mb-3 text-base font-bold">Date de remise <span className="font-normal text-[color:var(--color-encre-faible)]">(facultatif)</span></h5>
          <div className="mb-4 flex flex-wrap gap-2" aria-label="Choisir rapidement une date de remise">
            <button type="button" className="bouton bouton-secondaire bouton-compact" onClick={() => setDate(dateDeRemiseRapide(1))}>Demain</button>
            <button type="button" className="bouton bouton-secondaire bouton-compact" onClick={() => setDate(dateDeRemiseRapide(7))}>Dans 7 jours</button>
            {date ? <button type="button" className="bouton bouton-discret bouton-compact" onClick={() => { setDate(""); setHeure(""); }}>Sans date limite</button> : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="etiquette" htmlFor={`${base}-date`}>À rendre le</label>
              <input id={`${base}-date`} data-testid="devoir-date" name="date" type="date" value={date} onChange={(evenement) => { setDate(evenement.target.value); if (!evenement.target.value) setHeure(""); }} className="champ" />
            </div>
            <div>
              <label className="etiquette" htmlFor={`${base}-heure`}>À quelle heure</label>
              <input id={`${base}-heure`} data-testid="devoir-heure" name="heure" type="time" value={heure} onChange={(evenement) => setHeure(evenement.target.value)} disabled={!date} className="champ" />
            </div>
          </div>
          <p className="aide-champ">Sans heure, le devoir est à rendre à 23 h 59 (heure de Paris).</p>
        </div>
      ) : null}
      </section>

      <section aria-label="Organiser la remise" className={!modification && etape !== 2 ? "hidden" : !modification ? animationEtape : ""}>
      <fieldset className="m-0 mt-5 border-0 p-0">
        <legend className="mb-2 text-base font-bold">Comment les élèves rendent-ils le travail ?</legend>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            ["numerique", "Fichier en ligne", "Les élèves déposent leur copie en ligne."],
            ["papier", "Sur papier", "La copie est remise en classe."],
            ["mixte", "Papier ou fichier", "Papier ou fichier, selon l’élève."],
            ["aucune", "Rien à rendre", "Un travail à faire, sans dépôt de copie."],
          ].map(([valeur, libelle]) => (
            <label key={valeur} className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors ${mode === valeur ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)]" : "border-[color:var(--color-bordure)] hover:border-[color:var(--color-accent)]"}`}>
              <input
                type="radio"
                name="mode"
                value={valeur}
                data-testid={`mode-${valeur}`}
                checked={mode === valeur}
                onChange={() => setMode(valeur!)}
                className="mt-1 size-4 shrink-0 accent-[color:var(--color-accent)]"
              />
              <span className="min-w-0"><span className="block font-bold">{libelle}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      {modification ? <details open={Boolean(valeurs?.date)} className="mt-4 rounded-xl border border-[color:var(--color-bordure)] p-4">
        <summary className="cursor-pointer font-semibold">Date de remise (facultatif)</summary>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiquette" htmlFor={`${base}-date`}>
            À rendre le
          </label>
          <input
            id={`${base}-date`}
            data-testid="devoir-date"
            name="date"
            type="date"
            value={date}
            onChange={(evenement) => setDate(evenement.target.value)}
            className="champ"
          />
        </div>
        <div>
          <label className="etiquette" htmlFor={`${base}-heure`}>
            À quelle heure
          </label>
          <input
            id={`${base}-heure`}
            data-testid="devoir-heure"
            name="heure"
            type="time"
            value={heure}
            onChange={(evenement) => setHeure(evenement.target.value)}
            className="champ"
          />
          <p className="aide-champ">
            Heure de Paris. Sans précision, l&apos;échéance tombe à 23 h 59.
          </p>
        </div>
      </div>

      </details> : null}
      {attendUnFichier ? (
        <details className="mt-6 rounded-xl border border-[color:var(--color-bordure)] p-4">
          <summary className="cursor-pointer text-sm font-bold text-[color:var(--color-accent)]">Options de remise (facultatif)</summary>
          <div className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
          <div>
            <label className="etiquette" htmlFor={`${base}-remplacement`}>
              Remplacer sa copie
            </label>
            <select
              id={`${base}-remplacement`}
              data-testid="devoir-remplacement"
              name="remplacement"
              className="champ"
              value={remplacement}
              onChange={(evenement) => setRemplacement(evenement.target.value)}
            >
              <option value="oui">Autorisé jusqu&apos;à l&apos;échéance</option>
              <option value="non">Une seule remise</option>
            </select>
          </div>

          <div>
            <label className="etiquette" htmlFor={`${base}-retard`}>
              Après l&apos;échéance
            </label>
            <select
              id={`${base}-retard`}
              data-testid="devoir-retard"
              name="retard"
              className="champ"
              value={retard}
              onChange={(evenement) => setRetard(evenement.target.value)}
            >
              <option value="accepter_avec_retard">Accepter, en notant le retard</option>
              <option value="fermer">Fermer la remise</option>
            </select>
          </div>
          </div>
        </details>
      ) : (
        <>
          <input type="hidden" name="remplacement" value="oui" />
          <input type="hidden" name="retard" value="accepter_avec_retard" />
        </>
      )}

      </section>

      {!modification ? (
        <section aria-label="Vérifier le devoir" className={etape === 3 ? animationEtape : "hidden"}>
          <h4 id={`${base}-etape-3`} tabIndex={-1} className="m-0 mb-4 text-lg font-bold">Prêt à donner ce devoir ?</h4>
          <p role="status" className="mb-4 mt-0 flex items-center gap-2 text-sm text-[color:var(--color-encre-faible)]">
            {sauvegardeEnCours ? <LoaderCircle size={17} className={styles.tourne} aria-hidden="true" /> : <CloudUpload size={17} aria-hidden="true" />}
            {sauvegardeEnCours ? "Le brouillon se sauvegarde…" : sauvegarde === "ok" && saisieSauvee === empreinteBrouillon ? "Une copie privée de ton devoir est enregistrée." : "Ton devoir reste privé jusqu’à sa publication."}
          </p>
          <dl className="m-0 grid gap-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-fond)] p-4">
            <div>
              <dt className="text-sm text-[color:var(--color-encre-faible)]">Classe et matière</dt>
              <dd className="m-0 font-semibold">{destination}</dd>
            </div>
            <div>
              <dt className="text-sm text-[color:var(--color-encre-faible)]">Travail demandé</dt>
              <dd className="m-0 break-words font-semibold">{titre.trim()}</dd>
            </div>
            <div>
              <dt className="text-sm text-[color:var(--color-encre-faible)]">À rendre</dt>
              <dd className="m-0 font-semibold">{date ? `${date.split("-").reverse().join("/")} à ${heure || "23 h 59"}` : "Sans date limite"}</dd>
            </div>
            <div>
              <dt className="text-sm text-[color:var(--color-encre-faible)]">Mode de remise</dt>
              <dd className="m-0 font-semibold">{libellesRemise[mode]}</dd>
            </div>
          </dl>
          <button type="button" className="bouton bouton-discret bouton-compact mt-4" onClick={() => allerA(2)}>Modifier les consignes ou la remise</button>
        </section>
      ) : null}

      {etat.etat !== "vierge" ? (
        <p
          role={etat.etat === "erreur" ? "alert" : "status"}
          data-testid="devoir-retour"
          className={`m-0 mt-4 rounded-[var(--radius-champ)] p-3 text-[length:var(--text-tableau)] ${
            etat.etat === "erreur"
              ? "border border-[color:var(--color-erreur)] bg-[color:var(--color-erreur-fond)] text-[color:var(--color-erreur)]"
              : "border border-[color:var(--color-succes)] bg-[color:var(--color-succes-fond)] text-[color:var(--color-succes)]"
          }`}
        >
          {etat.message}
        </p>
      ) : null}

      {!modification && etape !== 3 ? (
        <div className="atelier-devoir-actions mt-6 flex flex-wrap items-center gap-3 border-t border-[color:var(--color-bordure)] pt-4">
          {etape === 2 && cours.length > 1 ? <button type="button" data-testid="devoir-precedent" className="bouton bouton-secondaire" onClick={() => allerA(1)}>Changer de classe</button> : null}
          <button type="button" data-testid="devoir-suivant" className="bouton bouton-primaire ml-auto" onClick={avancer}>{etape === 1 ? "Écrire les consignes" : "Vérifier le devoir"}</button>
        </div>
      ) : null}
      {modification ? <Bouton libelle="Enregistrer le devoir" /> : null}
      </div>
      {!modification ? (
        <aside className={`atelier-devoir-apercu ${etape === 1 ? "hidden lg:block" : ""}`} data-testid="devoir-recapitulatif">
          {etape === 2 ? (
            <details className={`${styles.apercuMobile} lg:hidden`}>
              <summary>Voir l’aperçu élève en direct</summary>
              <div className="mt-4">{apercu}</div>
            </details>
          ) : null}
          <div className={etape === 2 ? "hidden lg:block" : ""}>
            <h4 className="mb-3 mt-0 text-base font-bold text-[color:var(--color-accent)]">Aperçu côté élève</h4>
            {apercu}
            <p className="m-0 mt-3 text-sm font-semibold text-[color:var(--color-accent)]">
              Les élèves ne verront le devoir que si tu choisis « Publier le devoir ».
            </p>
          </div>
        </aside>
      ) : null}
      </div>
      {!modification && etape === 3 ? (
        <div className="atelier-devoir-actions mt-6 flex flex-col gap-3 border-t border-[color:var(--color-bordure)] pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button type="button" data-testid="devoir-precedent" className="bouton bouton-discret" onClick={() => allerA(2)}>Modifier</button>
          <Bouton libelle="Garder en brouillon" publication="brouillon" bloque={sauvegardeEnCours} />
          <Bouton libelle="Publier le devoir" publication="publier" accentue bloque={sauvegardeEnCours} />
        </div>
      ) : null}
      {!modification && etape === 3 ? (
        <p className="m-0 mt-3 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
          « Garder en brouillon » reste privé. « Publier » rend le devoir visible par la classe choisie. Tu peux encore le modifier ensuite.
        </p>
      ) : null}
    </form>
  );
}

function Bouton({ libelle, publication, accentue = false, bloque = false }: { libelle: string; publication?: "brouillon" | "publier"; accentue?: boolean; bloque?: boolean }) {
  const { pending, data } = useFormStatus();
  const actionCourante = data?.get("publication");
  return (
    <button
      type="submit"
      data-testid={publication === "brouillon" ? "devoir-garder-brouillon" : "devoir-valider"}
      name={publication === undefined ? undefined : "publication"}
      value={publication}
      disabled={pending || bloque}
      className={`bouton ${accentue || publication === undefined ? "bouton-primaire" : "bouton-secondaire"} w-full min-w-0 whitespace-normal py-3 text-center leading-5 sm:w-auto ${publication === undefined ? "mt-5" : ""}`}
    >
      {pending && (publication === undefined || actionCourante === publication) ? "Enregistrement…" : libelle}
    </button>
  );
}
