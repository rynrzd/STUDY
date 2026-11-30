"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Eye, EyeOff, LockKeyhole, Mail, Plus, UserRound, X } from "lucide-react";
import rose from "@/components/study/connexion/auth-maquette-mobile.module.css";
import { MATIERES_PROFESSEUR, MAX_MATIERES_PROFESSEUR } from "@/lib/matieres-professeur";
import { MAX_ENSEIGNEMENTS_SOUHAITES } from "@/lib/projet-professeur";
import { DemandeLien, UtiliserCode } from "./AccesCourriel";
import { inscrireProfesseur } from "./actions";
import { ETAT_INSCRIPTION_PROFESSEUR, type EtatInscriptionProfesseur } from "./etats";
import styles from "./inscription-etapes.module.css";

type NomChamp = "prenom" | "nom" | "email" | "motDePasse" | "confirmation";
type Etape = 1 | 2 | 3 | 4;

function ChampInscription({ nom, label, erreurs, valeur, type = "text", autoComplete }: { nom: NomChamp; label: string; erreurs?: EtatInscriptionProfesseur["champs"]; valeur?: string; type?: string; autoComplete?: string }) {
  const [visible, setVisible] = useState(false);
  const secret = type === "password";
  const Icone = secret ? LockKeyhole : nom === "email" ? Mail : UserRound;
  const exemple = nom === "prenom" ? "Votre prénom" : nom === "nom" ? "Votre nom" : nom === "email" ? "Votre adresse e-mail" : nom === "motDePasse" ? "Choisis un mot de passe" : "Répète ton mot de passe";
  return <div>
    <label className="etiquette" htmlFor={nom}>{label}</label>
    <div className="relative">
      <Icone size={18} strokeWidth={1.7} className={rose.inputIcon} aria-hidden="true" />
      <input className={`champ champ-acces ${rose.iconField}`} id={nom} name={nom} type={secret && visible ? "text" : type} autoComplete={autoComplete} defaultValue={valeur} placeholder={exemple} required minLength={secret ? 12 : undefined} maxLength={secret ? 200 : nom === "email" ? 180 : 80} aria-invalid={erreurs?.[nom] ? true : undefined} />
      {secret ? <button type="button" className={rose.eyeButton} aria-label={visible ? `Masquer : ${label}` : `Afficher : ${label}`} aria-controls={nom} aria-pressed={visible} onClick={() => setVisible((v) => !v)}>{visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}</button> : null}
    </div>
    {erreurs?.[nom] ? <p className="aide-champ font-semibold text-[color:var(--color-erreur)]">{erreurs[nom]}</p> : null}
  </div>;
}

function EtapesInscription({ etape }: { etape: Etape }) {
  return <ol className={styles.etapes} aria-label="Progression de l'inscription">
    {["Compte", "Matières", "Classes", "Vérification"].map((libelle, index) => {
      const numero = index + 1;
      return <li key={libelle} className={styles.etape} data-active={numero === etape} data-complete={numero < etape} aria-current={numero === etape ? "step" : undefined}>
        <span className={styles.numero} aria-hidden="true">{numero < etape ? <Check size={15} strokeWidth={2.6} /> : numero}</span>
        <span className={styles.libelle}>{libelle}</span>
      </li>;
    })}
  </ol>;
}

export function FormulaireInscriptionProfesseur() {
  const [etat, action, attente] = useActionState(inscrireProfesseur, ETAT_INSCRIPTION_PROFESSEUR);
  const [aCorriger, setACorriger] = useState<EtatInscriptionProfesseur | null>(null);
  const [etape, setEtape] = useState<1 | 2 | 3>(1);
  const [erreurNavigation, setErreurNavigation] = useState("");
  const formulaire = useRef<HTMLFormElement>(null);
  const ancreEtapes = useRef<HTMLDivElement>(null);
  const etapePrecedente = useRef<Etape>(1);
  // Les matières sont obligatoires ; les classes restent facultatives.
  const [classesPlusTard, setClassesPlusTard] = useState(false);
  const [matieresChoisies, setMatieresChoisies] = useState<string[]>([]);
  const [enseignements, setEnseignements] = useState([{ id: 0, classe: "", matiere: "" }]);

  useEffect(() => {
    if (etat.etat !== "refus") return;
    if (etat.champs?.prenom || etat.champs?.nom || etat.champs?.email || etat.champs?.motDePasse || etat.champs?.confirmation) setEtape(1);
    else if (etat.champs?.matieres) setEtape(2);
    else if (etat.champs?.projet) setEtape(3);
  }, [etat]);

  const allerEtape = (suivante: 1 | 2 | 3) => {
    setErreurNavigation("");
    setEtape(suivante);
  };
  const continuerCompte = () => {
    for (const nom of ["prenom", "nom", "email", "motDePasse", "confirmation"] as const) {
      const champ = formulaire.current?.elements.namedItem(nom);
      if (champ instanceof HTMLInputElement && !champ.reportValidity()) return;
    }
    const motDePasse = formulaire.current?.elements.namedItem("motDePasse");
    const confirmation = formulaire.current?.elements.namedItem("confirmation");
    if (motDePasse instanceof HTMLInputElement && confirmation instanceof HTMLInputElement && motDePasse.value !== confirmation.value) {
      setErreurNavigation("Les deux mots de passe doivent être identiques.");
      confirmation.focus();
      return;
    }
    allerEtape(2);
  };
  const continuerMatieres = () => {
    if (matieresChoisies.length === 0) {
      setErreurNavigation("Sélectionne au moins une matière avant de continuer.");
      return;
    }
    allerEtape(3);
  };
  const classesValides = () => {
    if (!classesPlusTard && enseignements.some(({ classe, matiere }) => Boolean(classe.trim()) !== Boolean(matiere.trim()))) {
      setErreurNavigation("Pour chaque classe renseignée, choisis aussi une de tes matières.");
      return false;
    }
    setErreurNavigation("");
    return true;
  };
  const soumettre = (evenement: FormEvent<HTMLFormElement>) => {
    if (etape === 1) { evenement.preventDefault(); continuerCompte(); }
    else if (etape === 2) { evenement.preventDefault(); continuerMatieres(); }
    else if (!classesValides()) evenement.preventDefault();
  };

  const ajouter = () => setEnseignements((actuels) => actuels.length >= MAX_ENSEIGNEMENTS_SOUHAITES
    ? actuels : [...actuels, { id: Math.max(...actuels.map((e) => e.id)) + 1, classe: "", matiere: "" }]);
  const changer = (id: number, cle: "classe" | "matiere", valeur: string) => setEnseignements((actuels) =>
    actuels.map((e) => e.id === id ? { ...e, [cle]: valeur } : e));
  const retirer = (id: number) => setEnseignements((actuels) => actuels.length === 1
    ? [{ id: actuels[0]!.id, classe: "", matiere: "" }]
    : actuels.filter((e) => e.id !== id));
  const basculerMatiere = (libelle: string, cochee: boolean) => {
    setMatieresChoisies((actuelles) => cochee
      ? actuelles.length < MAX_MATIERES_PROFESSEUR ? [...actuelles, libelle] : actuelles
      : actuelles.filter((matiere) => matiere !== libelle));
    if (!cochee) setEnseignements((actuels) => actuels.map((e) => e.matiere === libelle ? { ...e, matiere: "" } : e));
  };
  const casesMatieres = (liste: readonly string[]) => liste.map((libelle) => (
    <label key={libelle} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm leading-5 transition-colors ${matieresChoisies.includes(libelle) ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] font-semibold" : "border-[color:var(--color-bordure)] bg-[color:var(--color-surface)]"}`}>
      <input type="checkbox" name="matieresEnseignees" value={libelle} checked={matieresChoisies.includes(libelle)} onChange={(e) => basculerMatiere(libelle, e.target.checked)} disabled={!matieresChoisies.includes(libelle) && matieresChoisies.length >= MAX_MATIERES_PROFESSEUR} className="h-4 w-4 shrink-0 accent-[color:var(--color-accent)]" />
      <span>{libelle}</span>
    </label>
  ));

  const verification = etat.etat === "envoyee" && etat !== aCorriger;
  const etapeCourante: Etape = verification ? 4 : etape;
  const titres = { 1: "Crée ton espace professeur.", 2: "Quelles matières enseignes-tu ?", 3: "Dans quelles classes enseignes-tu ?", 4: "Vérifie ton adresse e-mail." };
  const descriptions = {
    1: "Aucun lycée ni code établissement n’est demandé.",
    2: "Choisis au moins une matière. Tu peux en enseigner plusieurs.",
    3: "Associe tes matières aux classes que tu connais déjà, ou fais-le plus tard.",
    4: "Entre le code à 6 chiffres envoyé à ton adresse.",
  };

  useEffect(() => {
    if (etapePrecedente.current === etapeCourante) return;
    etapePrecedente.current = etapeCourante;
    const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ancreEtapes.current?.scrollIntoView({ block: "start", behavior: mouvementReduit ? "instant" : "smooth" });
  }, [etapeCourante]);

  return <>
    <div ref={ancreEtapes} className={styles.ancreEtapes}><EtapesInscription etape={etapeCourante} /></div>
    <header className={styles.titreEtape} key={etapeCourante}>
      <h1>{titres[etapeCourante]}</h1>
      <p>{descriptions[etapeCourante]}</p>
    </header>
    {verification ? <>
      <p role="status" className="rounded bg-[color:var(--color-succes-fond)] p-3 text-sm">{etat.message}</p>
      <UtiliserCode adresse={etat.valeurs?.email} dansInscription />
      <details className={`${styles.secours} mt-4`}>
        <summary>Je n’ai pas reçu mon code</summary>
        <DemandeLien mode="confirmation" adresse={etat.valeurs?.email} />
      </details>
      <button type="button" className="bouton bouton-discret mt-3" onClick={() => { setACorriger(etat); allerEtape(1); }}>Corriger mon adresse</button>
    </> : <form ref={formulaire} action={action} onSubmit={soumettre} className={`grid gap-4 ${rose.signupForm}`} noValidate>
      {etat.etat === "refus" ? <p role="alert" className="m-0 rounded bg-[color:var(--color-attention-fond)] p-3">{etat.message}</p> : null}

      <section className={styles.panneau} hidden={etape !== 1} aria-label="Étape 1 : ton compte">
        <p className={styles.surtitre}>Étape 1 sur 4 · Ton compte</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ChampInscription nom="prenom" label="Prénom" autoComplete="given-name" erreurs={etat.champs} valeur={etat.valeurs?.prenom} />
          <ChampInscription nom="nom" label="Nom" autoComplete="family-name" erreurs={etat.champs} valeur={etat.valeurs?.nom} />
        </div>
        <ChampInscription nom="email" label="E-mail" type="email" autoComplete="email" erreurs={etat.champs} valeur={etat.valeurs?.email} />
        <ChampInscription nom="motDePasse" label="Mot de passe" type="password" autoComplete="new-password" erreurs={etat.champs} />
        <p className="aide-champ -mt-3">Au moins 12 caractères. Une phrase courte convient.</p>
        <ChampInscription nom="confirmation" label="Confirmer le mot de passe" type="password" autoComplete="new-password" erreurs={etat.champs} />
        {etape === 1 && erreurNavigation ? <p role="alert" className={styles.erreur}>{erreurNavigation}</p> : null}
        <button type="button" className="bouton bouton-primaire bouton-acces w-full" onClick={continuerCompte}>Continuer vers mes matières</button>
      </section>

      <section className={styles.panneau} hidden={etape !== 2} aria-label="Étape 2 : tes matières">
        <p className={styles.surtitre}>Étape 2 sur 4 · Ton enseignement</p>
        <p className="m-0 text-sm leading-6 text-[color:var(--color-encre-faible)]">Tu ne pourras créer des cours et des devoirs que dans les matières choisies ici.</p>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Matières enseignées, choix obligatoire">{casesMatieres(MATIERES_PROFESSEUR.slice(0, 15))}</div>
        <details className={styles.secours}>
          <summary>Voir les autres matières et spécialités</summary>
          <div className="mt-3 grid grid-cols-2 gap-2">{casesMatieres(MATIERES_PROFESSEUR.slice(15))}</div>
        </details>
        {etat.champs?.matieres ? <p role="alert" className={styles.erreur}>{etat.champs.matieres}</p> : null}
        <p className="aide-champ m-0">{matieresChoisies.length} matière{matieresChoisies.length > 1 ? "s" : ""} sélectionnée{matieresChoisies.length > 1 ? "s" : ""}</p>
        {etape === 2 && erreurNavigation ? <p role="alert" className={styles.erreur}>{erreurNavigation}</p> : null}
        <div className={styles.actions}>
          <button type="button" className="bouton bouton-secondaire" onClick={() => allerEtape(1)}>Retour</button>
          <button type="button" className="bouton bouton-primaire" onClick={continuerMatieres}>Continuer vers mes classes</button>
        </div>
      </section>

      <section className={styles.panneau} hidden={etape !== 3} aria-label="Étape 3 : tes classes">
        <p className={styles.surtitre}>Étape 3 sur 4 · Tes classes</p>
        <div className={styles.choixClasses} role="group" aria-label="Quand ajouter tes classes ?">
          <label className={styles.choix} data-selected={!classesPlusTard}>
            <input type="radio" name="momentClasses" checked={!classesPlusTard} onChange={() => setClassesPlusTard(false)} />
            <span>Je renseigne mes classes maintenant</span>
          </label>
          <label className={styles.choix} data-selected={classesPlusTard}>
            <input type="radio" name="momentClasses" checked={classesPlusTard} onChange={() => setClassesPlusTard(true)} />
            <span>Je les ajouterai plus tard</span>
          </label>
        </div>
        {!classesPlusTard ? <>
          <div className="grid gap-3">
            {enseignements.map((enseignement, index) => (
              <div key={enseignement.id} className="rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-fond)] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">Classe {index + 1}</span>
                  <button type="button" aria-label={`Retirer la classe ${index + 1}`} onClick={() => retirer(enseignement.id)} className="grid min-h-9 min-w-9 place-items-center rounded-lg text-[color:var(--color-encre-faible)] hover:bg-[color:var(--color-rose-clair)]"><X size={17} /></button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label className="etiquette" htmlFor={`classe-${enseignement.id}`}>Classe</label><input className="champ" id={`classe-${enseignement.id}`} name="classeSouhaitee" value={enseignement.classe} onChange={(e) => changer(enseignement.id, "classe", e.target.value)} maxLength={80} placeholder="1re STI2D" list="niveaux-enseignants" /></div>
                  <div><label className="etiquette" htmlFor={`matiere-${enseignement.id}`}>Matière</label><select className="champ" id={`matiere-${enseignement.id}`} name="matiereSouhaitee" value={enseignement.matiere} onChange={(e) => changer(enseignement.id, "matiere", e.target.value)}><option value="">Choisir une matière</option>{matieresChoisies.map((matiere) => <option key={matiere} value={matiere}>{matiere}</option>)}</select></div>
                </div>
              </div>
            ))}
            <datalist id="niveaux-enseignants"><option value="Seconde générale" /><option value="Première générale" /><option value="Terminale générale" /><option value="Première STI2D" /><option value="Terminale STI2D" /></datalist>
            {etat.champs?.projet ? <p role="alert" className={styles.erreur}>{etat.champs.projet}</p> : null}
            <button className="bouton bouton-secondaire justify-self-start" type="button" onClick={ajouter} disabled={enseignements.length >= MAX_ENSEIGNEMENTS_SOUHAITES}><Plus size={17} aria-hidden="true" /> Ajouter une classe</button>
          </div>
          <details className={styles.secours}>
            <summary>Mon établissement (facultatif)</summary>
            <label className="etiquette mt-3" htmlFor="etablissement">Nom de ton établissement</label>
            <input className="champ champ-acces" id="etablissement" name="etablissement" type="text" maxLength={120} placeholder="Ex. Lycée Raoul-Follereau" defaultValue={etat.valeurs?.etablissement} autoComplete="organization" />
            <p className="aide-champ mb-0">Le nom personnalise ton espace, sans donner automatiquement accès aux classes du lycée.</p>
          </details>
        </> : null}
        <p className="aide-champ m-0">Tu pourras toujours modifier tes classes après l’inscription.</p>
        {etape === 3 && erreurNavigation ? <p role="alert" className={styles.erreur}>{erreurNavigation}</p> : null}
        <div className={styles.actions}>
          <button type="button" className="bouton bouton-secondaire" onClick={() => allerEtape(2)}>Retour</button>
          <button type="submit" className="bouton bouton-primaire" disabled={attente}>{attente ? "Création…" : "Recevoir mon code de vérification"}</button>
        </div>
      </section>
      <Link href="/inscription/professeur/acces?mode=confirmation" className="text-center text-sm underline">J’ai déjà reçu un code de confirmation</Link>
    </form>}
  </>;
}
