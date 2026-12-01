"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ArrowLeft, BookOpenText, CalendarDays, Check, CheckCircle2, ChevronRight, CloudUpload, FileText, Laptop, LoaderCircle, NotebookPen, ShieldCheck } from "lucide-react";
import { creerUnDevoir, modifierUnDevoir, sauvegarderBrouillonAutomatique } from "@/app/professeur/devoirs/actions";
import { ETAT_DEVOIR_INITIAL, type EtatDevoirAction } from "@/app/professeur/devoirs/etats";
import { ApercuDevoirEleve } from "@/components/devoirs/ApercuDevoirEleve";
import { dateDeRemiseRapide, selectionInitialeDevoir } from "@/lib/parcours-devoir";
import styles from "./creation-devoir.module.css";
import { echeanceDevoirVersIso } from "@/lib/echeances-devoirs";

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
  readonly banqueId?: string | null;
  readonly chapitreNom?: string | null;
}

export interface ChapitreDisponibleDevoir {
  readonly cours: string;
  readonly titre: string;
}

export function FormulaireDevoir({
  cours,
  seances,
  valeurs,
  coursInitial,
  chapitresParCours = [],
  chapitreInitial = "",
  idempotenceCreation,
  demonstration = false,
}: {
  cours: readonly CoursDisponible[];
  seances: readonly SeanceDisponible[];
  /** Absent : on crée. Présent : on modifie. */
  valeurs?: ValeursDevoir;
  coursInitial?: string;
  chapitresParCours?: readonly ChapitreDisponibleDevoir[];
  chapitreInitial?: string;
  /** Cle creee par la page serveur, stable pour toute tentative de creation. */
  idempotenceCreation?: string;
  /** Parcours cliquable avec des données fictives, sans écriture serveur. */
  demonstration?: boolean;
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
  const [etape, setEtape] = useState<1 | 2 | 3>(demonstration ? 2 : !modification && selectionDepart.passerChoixClasse ? 2 : 1);
  const [sens, setSens] = useState<"avant" | "arriere">("avant");
  const [titre, setTitre] = useState(valeurs?.titre ?? (demonstration ? "Exercices sur les fonctions" : ""));
  const [consigne, setConsigne] = useState(valeurs?.consigne ?? (demonstration ? "Terminer les exercices 3, 4 et 5 de la fiche. Justifie tes réponses et pense à présenter les calculs." : ""));
  const [date, setDate] = useState(valeurs?.date ?? "");
  // Ne pas conserver une heure isolée si l'enseignant a supprimé la date.
  const [heure, setHeure] = useState(valeurs?.date ? valeurs.heure : "");
  const [seanceChoisie, setSeanceChoisie] = useState("");
  const [chapitreNom, setChapitreNom] = useState(valeurs?.chapitreNom ?? chapitreInitial);
  const [remplacement, setRemplacement] = useState(valeurs === undefined || valeurs.remplacement ? "oui" : "non");
  const [retard, setRetard] = useState(valeurs?.retard ?? "accepter_avec_retard");
  const [sauvegarde, setSauvegarde] = useState<"attente" | "en_cours" | "ok" | "erreur">("attente");
  const [saisieSauvee, setSaisieSauvee] = useState("");
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);
  const [issueDemonstration, setIssueDemonstration] = useState<"publie" | "brouillon" | null>(null);
  const derniereSauvegarde = useRef("");
  const dernierEssai = useRef("");
  const formulaire = useRef<HTMLFormElement>(null);
  const champTitre = useRef<HTMLInputElement>(null);
  const etapePrecedente = useRef(etape);

  const empreinteBrouillon = JSON.stringify({ coursChoisi, titre, consigne, date, heure, mode, seanceChoisie, chapitreNom, remplacement, retard });
  useEffect(() => {
    if (modification || demonstration || !titre.trim() || !coursChoisi || sauvegardeEnCours) return;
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
  }, [modification, demonstration, etape, coursChoisi, titre, empreinteBrouillon, sauvegardeEnCours, sauvegarde]);

  useEffect(() => {
    if (modification || etapePrecedente.current === etape) return;
    etapePrecedente.current = etape;
    document.getElementById(`${base}-etape-${etape}`)?.focus();
  }, [base, etape, modification]);

  const attendUnFichier = mode === "numerique" || mode === "mixte";
  const seancesDuCours = seances.filter((seance) => seance.cours === coursChoisi);
  const chapitresDuCours = chapitresParCours.filter((chapitre) => chapitre.cours === coursChoisi);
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
  const dateInvalide = date !== "" && echeanceDevoirVersIso(date, heure) === null;

  function avancer() {
    if (etape === 1 && !cours.some((unCours) => unCours.id === coursChoisi)) return;
    if (etape === 2) {
      champTitre.current?.setCustomValidity(titre.trim() ? "" : "Indique un titre pour le devoir.");
      if (!champTitre.current?.reportValidity()) return;
      if (dateInvalide) {
        document.getElementById(`${base}-date`)?.focus();
        return;
      }
    }
    allerA(etape === 1 ? 2 : 3);
  }

  const animationEtape = sens === "arriere" ? styles.entreeArriere : styles.entreeAvant;
  const etatSauvegarde = sauvegarde === "ok" && saisieSauvee !== empreinteBrouillon ? "attente" : sauvegarde;
  const titresEtapes = ["La classe", "Le travail", "La vérification"] as const;
  const titresPrincipaux = ["À quelle classe s’adresse ce devoir ?", "Préparons un beau devoir.", "Tout est prêt, ou presque."] as const;
  const sousTitres = ["Choisis l’enseignement concerné. Rien ne sera envoyé pour l’instant.", "Des consignes simples, une date si besoin. Le reste se fait tout seul.", "Un dernier regard sur ce que tes élèves vont recevoir."] as const;

  if (demonstration && issueDemonstration) {
    return <div className={`carte ${styles.atelierDevoir}`}>
      <div className={styles.succesDemo} role="status">
        <CheckCircle2 size={57} aria-hidden="true" />
        <h3>{issueDemonstration === "publie" ? "Et voilà, c’est publié !" : "Ton brouillon est prêt."}</h3>
        <p>{issueDemonstration === "publie" ? `Les élèves de ${destination} peuvent maintenant consulter « ${titre} ». C’est une simulation : personne n’a réellement reçu de devoir.` : "Ce devoir est enregistré en privé dans cette démonstration. Rien n’a été envoyé."}</p>
        <button type="button" className={styles.continuer} onClick={() => { setIssueDemonstration(null); allerA(2); }}>Recommencer la démonstration</button>
      </div>
    </div>;
  }

  function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    if (demonstration) {
      evenement.preventDefault();
      if (etape !== 3) avancer();
      return;
    }
    if (!modification && etape !== 3) {
      evenement.preventDefault();
      avancer();
      return;
    }
    if (dateInvalide) {
      evenement.preventDefault();
      if (!modification) allerA(2);
      window.requestAnimationFrame(() => document.getElementById(`${base}-date`)?.focus());
    }
  }

  return (
    <form
      ref={formulaire}
      action={demonstration ? undefined : action}
      noValidate={!modification}
      onSubmit={soumettre}
      data-testid="devoir-formulaire"
      className={`carte w-full min-w-0 ${modification ? "max-w-3xl p-4 sm:p-6" : `max-w-[1250px] ${styles.atelierDevoir}`}`}
    >
      {modification ? <input type="hidden" name="devoir" value={valeurs.id} /> : null}
      {!modification ? <input type="hidden" name="idempotence" value={idempotenceCreation ?? ""} /> : null}

      {!modification ? (
        <div className={`atelier-devoir-entete ${styles.hero}`}>
          <div className={styles.heroTop}>
            <span className={styles.eyebrow}><BookOpenText size={16} aria-hidden="true" /> ATELIER DEVOIRS</span>
            <span className={styles.compteur}>ÉTAPE 0{etape} <span aria-hidden="true">/</span> 03</span>
          </div>
          <div className={styles.titresHero} key={`titre-${etape}`}>
            <h3>{titresPrincipaux[etape - 1]}</h3>
            <p>{sousTitres[etape - 1]}</p>
          </div>
          <nav aria-label="Progression de la création du devoir" className={styles.progression}>
            {titresEtapes.map((libelle, index) => {
              const numero = index + 1;
              return (
                <button key={libelle} type="button" aria-current={etape === numero ? "step" : undefined}
                  disabled={numero > etape}
                  onClick={() => allerA(numero as 1 | 2 | 3)}
                  className={`${styles.etapePiste} ${etape === numero ? styles.etapeActive : ""} ${numero < etape ? styles.etapeFaite : ""}`}>
                  <span className={styles.numeroEtape}>{numero < etape ? <Check size={14} aria-hidden="true" /> : numero}</span>
                  <span>{libelle}</span>
                  <span className={styles.segmentEtape} aria-hidden="true"><span /></span>
                </button>
              );
            })}
          </nav>
        </div>
      ) : null}

      <div className={!modification ? `atelier-devoir-colonnes ${styles.colonnes}` : ""}>
      <div className={`min-w-0 ${!modification ? styles.corps : ""}`}>
      {!modification ? (
        <section aria-label="Choisir les destinataires" className={etape === 1 ? animationEtape : "hidden"}>
        <h4 id={`${base}-etape-1`} tabIndex={-1} className={styles.sectionTitle}>Choisis ton enseignement</h4>
        <p className={styles.sectionSubtitle}>Chaque devoir appartient à une classe et à une matière précises.</p>
        {cours.length === 0 ? (
          <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-5 text-sm leading-6" role="status">
            Aucun enseignement n&apos;est encore disponible sur ton compte. Ajoute d&apos;abord ta classe et ta matière pour pouvoir lui donner un devoir.
            <Link href="/professeur/classes" className="bouton bouton-secondaire mt-4 w-fit">Gérer mes classes</Link>
          </div>
        ) : cours.length <= 8 ? (
          <div className={styles.choixCours} role="radiogroup" aria-label="Classe et matière" data-testid="devoir-cours-cartes">
            {cours.map((unCours) => (
              <label key={unCours.id} className={`${styles.carteCours} ${coursChoisi === unCours.id ? styles.carteCoursActive : ""}`}>
                <input type="radio" name="cours" value={unCours.id} required checked={coursChoisi === unCours.id}
                  onChange={() => { setCoursChoisi(unCours.id); setSeanceChoisie(""); setChapitreNom(""); }} />
                <span className={styles.iconeCours}><BookOpenText size={22} aria-hidden="true" /></span>
                <span className={styles.libelleCarteCours}><strong>{unCours.classe ?? unCours.libelle}</strong><small>{unCours.matiere ?? "Cours de la classe"}</small></span>
                <span className={styles.cocheCours}><Check size={17} aria-hidden="true" /></span>
              </label>
            ))}
          </div>
        ) : (
          <div>
            <label className="etiquette" htmlFor={`${base}-cours`}>Classe et matière</label>
            <select id={`${base}-cours`} data-testid="devoir-cours" name="cours" required className={`champ ${styles.inputSerein}`}
              value={coursChoisi} onChange={(evenement) => { setCoursChoisi(evenement.target.value); setSeanceChoisie(""); setChapitreNom(""); }}>
              {cours.map((unCours) => <option key={unCours.id} value={unCours.id}>{unCours.classe && unCours.matiere ? `${unCours.classe} · ${unCours.matiere}` : unCours.libelle}</option>)}
            </select>
          </div>
        )}
        <div className={styles.rappelPrive}><ShieldCheck size={17} aria-hidden="true" /> Tu ne peux donner un devoir que dans tes matières enseignées.</div>
        </section>
      ) : null}

      <section aria-label="Décrire le travail" className={!modification && etape !== 2 ? "hidden" : !modification ? animationEtape : ""}>
      {!modification ? <h4 id={`${base}-etape-2`} tabIndex={-1} className={styles.sectionTitle}>Le travail à faire</h4> : null}
      {!modification ? (
        <div className={styles.destinataires}>
          <span className={styles.destinatairesLabel}><BookOpenText size={19} aria-hidden="true" /> {destination}</span>
          {cours.length > 1 ? <button type="button" className={styles.modifClasse} onClick={() => allerA(1)}>Changer</button> : null}
        </div>
      ) : null}
      <div className={modification ? "" : styles.blocChamp}>
        <label className={modification ? "etiquette" : styles.grandeEtiquette} htmlFor={`${base}-titre`}>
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
          placeholder="Ex. Les fonctions — exercices 3 à 5"
          className="champ"
        />
      </div>
      {!modification && !demonstration && titre.trim() ? (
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

      <div className={modification ? "mt-4" : styles.blocChamp}>
        <label className={modification ? "etiquette" : styles.grandeEtiquette} htmlFor={`${base}-consigne`}>
          Ce que les élèves doivent faire
        </label>
        <textarea
          id={`${base}-consigne`}
          data-testid="devoir-consigne"
          name="consigne"
          rows={4}
          maxLength={5000}
          value={consigne}
          onChange={(evenement) => setConsigne(evenement.target.value)}
          placeholder="Écris ta consigne comme tu la dirais en classe…"
          className="champ min-h-[7rem] py-2.5"
        />
      </div>
      <section className="mt-5 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-4 sm:p-5">
        <label htmlFor={`${base}-chapitre`} className="mb-2 block text-sm font-bold">Sur quel chapitre porte ce devoir ?</label>
        <input id={`${base}-chapitre`} data-testid="devoir-chapitre" list={`${base}-chapitres`} name="chapitre" value={chapitreNom} maxLength={140}
          onChange={(evenement) => setChapitreNom(evenement.target.value)} className="champ w-full" placeholder="Ex. Rotterdam et la mondialisation" />
        <datalist id={`${base}-chapitres`}>
          {[...new Set(chapitresDuCours.map((chapitre) => chapitre.titre))].map((titreChapitre) => <option key={titreChapitre} value={titreChapitre} />)}
        </datalist>
        <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">Choisis un chapitre de la classe ou écris librement le tien. Tu gardes tes propres consignes : AvecStudy cherchera les leçons et exercices qui correspondent réellement au sujet.</p>
      </section>
      {!modification ? (
        seancesDuCours.length > 0 ? (
          <details open className={styles.optionsSouples}>
            <summary>Relier le devoir à une leçon (conseillé)</summary>
            <label className="etiquette mt-4" htmlFor={`${base}-seance`}>Leçon déjà publiée ou en préparation</label>
            <select key={coursChoisi} id={`${base}-seance`} data-testid="devoir-seance" name="seance" className="champ" value={seanceChoisie} onChange={(evenement) => setSeanceChoisie(evenement.target.value)}>
              <option value="">Aucune leçon liée — devoir autonome</option>
              {seancesDuCours.map((seance) => <option key={seance.id} value={seance.id}>{seance.titre}</option>)}
            </select>
            <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">Si tu choisis une leçon, les élèves retrouveront ses explications et exercices dès qu&apos;elle sera publiée. Tu peux aussi garder un devoir totalement indépendant.</p>
          </details>
        ) : <div className="mt-3 rounded-xl border border-[color:var(--color-bordure)] p-4 text-sm leading-6">
          <input type="hidden" name="seance" value="" />
          Aucune leçon n&apos;est encore préparée dans cette classe. Tu peux donner ce devoir seul, puis ajouter une leçon plus tard.
        </div>
      ) : null}
      {!modification ? (
        <div className={styles.dateCarte}>
          <div className={styles.titreLigne}><CalendarDays size={19} aria-hidden="true" /><h5>Date de remise <span>(facultatif)</span></h5></div>
          <div className={styles.raccourciDate} aria-label="Choisir rapidement une date de remise">
            <button type="button" onClick={() => setDate(dateDeRemiseRapide(1))}>Demain</button>
            <button type="button" onClick={() => setDate(dateDeRemiseRapide(7))}>Dans une semaine</button>
            {date ? <button type="button" onClick={() => { setDate(""); setHeure(""); }}>Sans date limite</button> : null}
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
          <p className={styles.petitIndice}>Si tu ne choisis pas d’heure, la remise est fixée à 23 h 59.</p>
          {dateInvalide ? <p role="alert" className="mt-3 text-sm font-semibold text-[color:var(--color-erreur)]">Cette date ou cette heure n&apos;existe pas dans le fuseau de Paris. Corrige-la avant de continuer.</p> : null}
        </div>
      ) : null}
      </section>

      <section aria-label="Organiser la remise" className={!modification && etape !== 2 ? "hidden" : !modification ? animationEtape : ""}>
      <fieldset className={`m-0 border-0 p-0 ${modification ? "mt-5" : "mt-7"}`}>
        <legend className={modification ? "mb-2 text-base font-bold" : styles.remiseTitre}>Comment rendre le devoir ?</legend>

        <div className={modification ? "mt-2 grid grid-cols-2 gap-2" : styles.remiseGrille}>
          {[
            ["numerique", "Fichier en ligne", "Les élèves déposent leur copie en ligne."],
            ["papier", "Sur papier", "La copie est remise en classe."],
            ["mixte", "Papier ou fichier", "Papier ou fichier, selon l’élève."],
            ["aucune", "Rien à rendre", "Un travail à faire, sans dépôt de copie."],
          ].map(([valeur, libelle]) => (
            <label key={valeur} className={modification
              ? `flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors ${mode === valeur ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)]" : "border-[color:var(--color-bordure)] hover:border-[color:var(--color-accent)]"}`
              : `${styles.remiseOption} ${mode === valeur ? styles.remiseActive : ""}`}>
              <input
                type="radio"
                name="mode"
                value={valeur}
                data-testid={`mode-${valeur}`}
                checked={mode === valeur}
                onChange={() => setMode(valeur!)}
                className="mt-1 size-4 shrink-0 accent-[color:var(--color-accent)]"
              />
              {!modification ? valeur === "numerique" ? <Laptop size={18} aria-hidden="true" /> : valeur === "papier" ? <NotebookPen size={18} aria-hidden="true" /> : valeur === "mixte" ? <FileText size={18} aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" /> : null}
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
            onChange={(evenement) => { setDate(evenement.target.value); if (!evenement.target.value) setHeure(""); }}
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
            disabled={!date}
            className="champ"
          />
          <p className="aide-champ">
            Heure de Paris. Sans précision, l&apos;échéance tombe à 23 h 59.
          </p>
        </div>
      </div>

      {dateInvalide ? (
        <p role="alert" className="m-0 mt-3 text-sm font-semibold text-[color:var(--color-erreur)]">
          Cette date ou cette heure n&apos;existe pas dans le fuseau de Paris. Corrige l&apos;échéance avant d&apos;enregistrer.
        </p>
      ) : null}
      </details> : null}
      {attendUnFichier ? (
        <details className={modification ? "mt-6 rounded-xl border border-[color:var(--color-bordure)] p-4" : styles.optionsSouples}>
          <summary>Options de remise (facultatif)</summary>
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
          <h4 id={`${base}-etape-3`} tabIndex={-1} className={styles.sectionTitle}>Un dernier coup d’œil</h4>
          <p role="status" className="mt-3 mb-4 flex items-center gap-2 text-sm text-[color:var(--color-encre-faible)]">
            {sauvegardeEnCours ? <LoaderCircle size={17} className={styles.tourne} aria-hidden="true" /> : <CloudUpload size={17} aria-hidden="true" />}
            {demonstration ? "Démonstration · aucune donnée envoyée" : sauvegardeEnCours ? "Le brouillon se sauvegarde…" : sauvegarde === "ok" && saisieSauvee === empreinteBrouillon ? "Une copie privée de ton devoir est enregistrée." : "Ton devoir reste privé jusqu’à sa publication."}
          </p>
          <dl className={styles.recapitulatif}>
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
            {chapitreNom.trim() ? <div>
              <dt className="text-sm text-[color:var(--color-encre-faible)]">Chapitre</dt>
              <dd className="m-0 font-semibold">{chapitreNom.trim()}</dd>
            </div> : null}
            {seanceChoisie ? <div>
              <dt className="text-sm text-[color:var(--color-encre-faible)]">Leçon liée</dt>
              <dd className="m-0 font-semibold">{seancesDuCours.find((s) => s.id === seanceChoisie)?.titre ?? "Leçon sélectionnée"}</dd>
            </div> : null}
          </dl>
          <button type="button" className={styles.precedent} onClick={() => allerA(2)}><ArrowLeft size={16} aria-hidden="true" /> Modifier le travail</button>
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
        <div className={`atelier-devoir-actions ${styles.actions}`}>
          {etape === 2 && cours.length > 1 ? <button type="button" data-testid="devoir-precedent" className={styles.precedent} onClick={() => allerA(1)}><ArrowLeft size={17} aria-hidden="true" /> Revenir</button> : null}
          <button type="button" data-testid="devoir-suivant" className={`${styles.continuer} ml-auto`} onClick={avancer} disabled={etape === 1 && !cours.some((unCours) => unCours.id === coursChoisi)}>{etape === 1 ? "Continuer" : "Vérifier le devoir"} <ChevronRight size={18} aria-hidden="true" /></button>
        </div>
      ) : null}
      {modification ? <Bouton libelle="Enregistrer le devoir" /> : null}
      </div>
      {!modification ? (
        <aside className={`atelier-devoir-apercu ${styles.apercu} ${etape === 1 ? "hidden lg:block" : ""}`} data-testid="devoir-recapitulatif">
          {etape === 2 ? (
            <details className={`${styles.apercuMobile} lg:hidden`}>
              <summary>Voir ce que verront les élèves</summary>
              <div className="mt-4">{apercu}</div>
            </details>
          ) : null}
          <div className={etape === 2 ? "hidden lg:block" : ""}>
            <div className={styles.apercuEntete}><strong>Vue élève</strong><span><i className={styles.pastilleDirect} /> En direct</span></div>
            <div className={styles.apercuContenu}>{apercu}</div>
            <div className={styles.apercuNote}><ShieldCheck size={15} aria-hidden="true" /> Visible par la classe seulement après publication.</div>
          </div>
        </aside>
      ) : null}
      </div>
      {!modification && etape === 3 ? (
        <div className={`atelier-devoir-actions ${styles.boutonsFin}`}>
          <button type="button" data-testid="devoir-precedent" className={styles.precedent} onClick={() => allerA(2)}><ArrowLeft size={16} aria-hidden="true" /> Retour</button>
          {demonstration ? <>
            <button type="button" className="bouton bouton-secondaire ml-auto" onClick={() => setIssueDemonstration("brouillon")}>Garder en brouillon</button>
            <button type="button" className={styles.continuer} onClick={() => setIssueDemonstration("publie")}>Publier le devoir <Check size={18} aria-hidden="true" /></button>
          </> : <>
            <Bouton libelle="Garder en brouillon" publication="brouillon" bloque={sauvegardeEnCours} />
            <Bouton libelle="Publier le devoir" publication="publier" accentue bloque={sauvegardeEnCours} />
          </>}
        </div>
      ) : null}
      {!modification && etape === 3 ? (
        <p className={styles.finNote}>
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
