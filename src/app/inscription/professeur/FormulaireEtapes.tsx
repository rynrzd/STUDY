"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Eye, EyeOff, Plus, X } from "lucide-react";
import { MATIERES_PROFESSEUR, MAX_MATIERES_PROFESSEUR } from "@/lib/matieres-professeur";
import { MAX_ENSEIGNEMENTS_SOUHAITES } from "@/lib/projet-professeur";
import type { EtablissementInscription } from "@/lib/annuaire-inscription-professeur";
import { RenvoyerCode, UtiliserCode } from "./AccesCourriel";
import { inscrireProfesseur } from "./actions";
import { ETAT_INSCRIPTION_PROFESSEUR, type EtatInscriptionProfesseur } from "./etats";
import styles from "./inscription-fluide.module.css";

type NomChamp = "prenom" | "nom" | "email" | "motDePasse" | "confirmation";
type Etape = 0 | 1 | 2 | 3;
type Enseignement = { id: number; classe: string; matiere: string };
const ETAPES = ["Compte", "Matières", "Classes", "Vérification"] as const;
const INITIAL = { prenom: "", nom: "", email: "", motDePasse: "", confirmation: "" };

function Champ({ nom, label, valeur, changer, erreurs, type = "text", autoComplete }: {
  nom: NomChamp; label: string; valeur: string; changer: (valeur: string) => void;
  erreurs?: EtatInscriptionProfesseur["champs"]; type?: string; autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  const secret = type === "password";
  const placeholder = nom === "prenom" ? "Ton prénom" : nom === "nom" ? "Ton nom" : nom === "email" ? "tonadresse@exemple.fr" : nom === "motDePasse" ? "Au moins 12 caractères" : "Répète ton mot de passe";
  return <div className={styles.champGroupe}>
    <label className="etiquette" htmlFor={nom}>{label}</label>
    <div className={styles.champEnveloppe}>
      <input className={`champ champ-acces ${styles.champ}`} id={nom} name={nom}
        type={secret && visible ? "text" : type} autoComplete={autoComplete} value={valeur}
        placeholder={placeholder} onChange={(e) => changer(e.target.value)} required
        minLength={secret ? 12 : undefined} maxLength={secret ? 200 : nom === "email" ? 180 : 80}
        aria-invalid={Boolean(erreurs?.[nom]) || undefined} />
      {secret ? <button type="button" className={styles.voirSecret}
        aria-label={visible ? `Masquer ${label.toLowerCase()}` : `Afficher ${label.toLowerCase()}`}
        aria-pressed={visible} onClick={() => setVisible(!visible)}>
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button> : null}
    </div>
    {erreurs?.[nom] ? <p role="alert" className={styles.erreurChamp}>{erreurs[nom]}</p> : null}
  </div>;
}

export function FormulaireInscriptionEtapes({ etablissements }: { etablissements: readonly EtablissementInscription[] }) {
  const [etat, action, attente] = useActionState(inscrireProfesseur, ETAT_INSCRIPTION_PROFESSEUR);
  const [aCorriger, setACorriger] = useState<EtatInscriptionProfesseur | null>(null);
  const [erreurIgnoree, setErreurIgnoree] = useState<EtatInscriptionProfesseur | null>(null);
  const [etape, setEtape] = useState<Etape>(0);
  const [erreur, setErreur] = useState("");
  const [compte, setCompte] = useState(INITIAL);
  const [organisation, setOrganisation] = useState("");
  const [matieres, setMatieres] = useState<string[]>([]);
  const [enseignements, setEnseignements] = useState<Enseignement[]>([{ id: 0, classe: "", matiere: "" }]);
  const ecole = etablissements.find((entree) => entree.id === organisation);
  const formulaire = useRef<HTMLFormElement>(null);
  const verification = etat.etat === "envoyee" && etat !== aCorriger;
  const erreurActive = etat.etat === "refus" && etat !== erreurIgnoree;
  const etapeErreur: Etape | null = !erreurActive ? null
    : etat.champs?.prenom || etat.champs?.nom || etat.champs?.email || etat.champs?.motDePasse || etat.champs?.confirmation ? 0
    : etat.champs?.matieres ? 1 : etat.champs?.projet ? 2 : null;
  const etapeVisible: Etape = verification ? 3 : etapeErreur ?? etape;

  function compteValide() {
    for (const nom of ["prenom", "nom", "email", "motDePasse", "confirmation"] as NomChamp[]) {
      const champ = formulaire.current?.elements.namedItem(nom) as HTMLInputElement | null;
      if (champ && !champ.checkValidity()) { champ.reportValidity(); return false; }
    }
    if (compte.motDePasse !== compte.confirmation) {
      setErreur("Les deux mots de passe doivent être identiques."); return false;
    }
    return true;
  }
  function classesValides() {
    if (!ecole) { setErreur("Choisis ton établissement pour continuer."); return false; }
    if (enseignements.length === 0 || enseignements.some((e) => !ecole.classes.some((c) => c.id === e.classe) || !matieres.includes(e.matiere))) {
      setErreur("Sélectionne au moins une classe existante et une matière que tu enseignes."); return false;
    }
    if (new Set(enseignements.map((e) => `${e.classe}|${e.matiere}`)).size !== enseignements.length) {
      setErreur("Tu as sélectionné deux fois le même cours. Une seule sélection suffit."); return false;
    }
    return true;
  }
  function continuer() {
    if (attente) return;
    setErreur("");
    if (etapeVisible === 0 && !compteValide()) return;
    if (etapeVisible === 1 && matieres.length === 0) { setErreur("Sélectionne au moins une matière pour continuer."); return; }
    if (etapeVisible < 2) { setErreurIgnoree(etat); setEtape((etapeVisible + 1) as Etape); }
  }
  function revenir() {
    setErreur("");
    setErreurIgnoree(etat);
    if (verification) {
      // Le compte a déjà été créé : revenir à la saisie permet de corriger
      // les informations sans prétendre modifier un compte déjà envoyé.
      setACorriger(etat);
      setEtape(0);
    } else if (etapeVisible > 0) {
      setEtape((etapeVisible - 1) as Etape);
    }
  }
  function soumettre(event: FormEvent<HTMLFormElement>) {
    if (etapeVisible < 2) { event.preventDefault(); continuer(); return; }
    setErreur("");
    if (!classesValides()) event.preventDefault();
  }
  function basculerMatiere(libelle: string, cochee: boolean) {
    setMatieres((actuelles) => cochee
      ? actuelles.length < MAX_MATIERES_PROFESSEUR ? [...actuelles, libelle] : actuelles
      : actuelles.filter((m) => m !== libelle));
    if (!cochee) setEnseignements((actuels) => actuels.map((e) => e.matiere === libelle ? { ...e, matiere: "" } : e));
  }
  const casesMatieres = (liste: readonly string[]) => liste.map((libelle) => {
    const cochee = matieres.includes(libelle);
    return <label key={libelle} className={styles.caseMatiere} data-cochee={cochee || undefined}>
      <input type="checkbox" name="matieresEnseignees" value={libelle} checked={cochee}
        onChange={(e) => basculerMatiere(libelle, e.target.checked)}
        disabled={!cochee && matieres.length >= MAX_MATIERES_PROFESSEUR} />
      <span className={styles.caseCheck} aria-hidden="true">{cochee ? <Check size={14} strokeWidth={2.8} /> : null}</span>
      <span>{libelle}</span>
    </label>;
  });
  const position = (index: number) => index === etapeVisible ? "actif" : index < etapeVisible ? "avant" : "apres";

  return <div className={styles.inscription}>
    <div className={styles.enteteProgression}>
      <div className={styles.progressionRetour}>
        {etapeVisible === 0 ? <Link href="/connexion" className={styles.flecheRetour} aria-label="Revenir à la connexion" title="Retour à la connexion"><ArrowLeft size={20} strokeWidth={2} aria-hidden="true" /></Link>
          : <button type="button" className={styles.flecheRetour} onClick={revenir} aria-label={verification ? "Revenir aux informations du compte" : "Revenir à l'étape précédente"} title="Retour"><ArrowLeft size={20} strokeWidth={2} aria-hidden="true" /></button>}
        <span>INSCRIPTION PROFESSEUR</span>
      </div>
      <span>ÉTAPE {etapeVisible + 1} SUR 4</span>
    </div>
    {erreurActive && !verification ? <p role="alert" className={styles.alerte}>{etat.message}</p> : null}
    <div className={styles.fenetre}>
      <form ref={formulaire} id="inscription-professeur-etapes" action={action} onSubmit={soumettre} noValidate className={styles.formulaire}>
        <section className={styles.ecran} data-position={position(0)} inert={etapeVisible !== 0} aria-hidden={etapeVisible !== 0} aria-labelledby="titre-compte">
          <h1 id="titre-compte" className={styles.titre}>Crée ton espace professeur.</h1>
          <p className={styles.sousTitre}>Commençons par l’essentiel.</p>
          <div className={styles.corps}>
            <div className={styles.deuxColonnes}>
              <Champ nom="prenom" label="Prénom" valeur={compte.prenom} changer={(v) => setCompte((c) => ({ ...c, prenom: v }))} autoComplete="given-name" erreurs={etat.champs} />
              <Champ nom="nom" label="Nom" valeur={compte.nom} changer={(v) => setCompte((c) => ({ ...c, nom: v }))} autoComplete="family-name" erreurs={etat.champs} />
            </div>
            <Champ nom="email" label="Adresse e-mail" type="email" valeur={compte.email} changer={(v) => setCompte((c) => ({ ...c, email: v }))} autoComplete="email" erreurs={etat.champs} />
            <Champ nom="motDePasse" label="Mot de passe" type="password" valeur={compte.motDePasse} changer={(v) => setCompte((c) => ({ ...c, motDePasse: v }))} autoComplete="new-password" erreurs={etat.champs} />
            <Champ nom="confirmation" label="Confirmer le mot de passe" type="password" valeur={compte.confirmation} changer={(v) => setCompte((c) => ({ ...c, confirmation: v }))} autoComplete="new-password" erreurs={etat.champs} />
          </div>
        </section>

        <section className={styles.ecran} data-position={position(1)} inert={etapeVisible !== 1} aria-hidden={etapeVisible !== 1} aria-labelledby="titre-matieres">
          <h1 id="titre-matieres" className={styles.titre}>Quelles matières enseignes-tu ?</h1>
          <p className={styles.sousTitre}>Une ou plusieurs, c’est toi qui choisis.</p>
          <div className={styles.corps}>
            <div className={styles.grilleMatieres} role="group" aria-label="Matières enseignées, choix obligatoire">{casesMatieres(MATIERES_PROFESSEUR.slice(0, 8))}</div>
            <details className={styles.autresMatieres}><summary>Voir les autres matières et spécialités</summary><div className={styles.grilleMatieres}>{casesMatieres(MATIERES_PROFESSEUR.slice(8))}</div></details>
            <p className={styles.indication}>{matieres.length} matière{matieres.length > 1 ? "s" : ""} sélectionnée{matieres.length > 1 ? "s" : ""} · Seules ces matières seront accessibles pour tes cours et devoirs.</p>
            {etat.champs?.matieres ? <p role="alert" className={styles.erreurChamp}>{etat.champs.matieres}</p> : null}
          </div>
        </section>

        <section className={styles.ecran} data-position={position(2)} inert={etapeVisible !== 2} aria-hidden={etapeVisible !== 2} aria-labelledby="titre-classes">
          <h1 id="titre-classes" className={styles.titre}>Ton établissement et tes classes.</h1>
          <p className={styles.sousTitre}>Un lycée, des classes partagées entre professeurs. Aucun doublon.</p>
          <div className={styles.corps}>
            <div className={styles.champGroupe}><label className="etiquette" htmlFor="organisation">Ton lycée <span aria-hidden="true">*</span></label>
              <select className={`champ champ-acces ${styles.champ}`} id="organisation" name="organisation" required value={organisation} onChange={(e) => { setOrganisation(e.target.value); setEnseignements([{ id: 0, classe: "", matiere: "" }]); }}>
                <option value="">Choisir mon établissement</option>
                {etablissements.map((item) => <option key={item.id} value={item.id}>{item.nom}</option>)}
              </select></div>
            <p className={styles.note}>Tu rejoindras les classes de ce lycée après validation par leur responsable. Le choix d'un nom ne donne aucun droit d'accès.</p>
            <div className={styles.enseignements}>
              {enseignements.map((enseignement, index) => <div key={enseignement.id} className={styles.enseignement}>
                <div className={styles.ligneEnseignement}><strong>Enseignement {index + 1}</strong><button type="button" className={styles.retirer} onClick={() => setEnseignements((actuels) => actuels.length === 1 ? [{ id: enseignement.id, classe: "", matiere: "" }] : actuels.filter((e) => e.id !== enseignement.id))} aria-label={`Retirer l'enseignement ${index + 1}`}><X size={17} /></button></div>
                <div className={styles.deuxColonnes}>
                  <div className={styles.champGroupe}><label className="etiquette" htmlFor={`classe-${enseignement.id}`}>Classe</label><select className={`champ ${styles.champ}`} id={`classe-${enseignement.id}`} name="classeIdSouhaitee" required value={enseignement.classe} onChange={(e) => setEnseignements((actuels) => actuels.map((a) => a.id === enseignement.id ? { ...a, classe: e.target.value } : a))}><option value="">Choisir une classe</option>{ecole?.classes.map((classe) => <option key={classe.id} value={classe.id}>{classe.label}</option>)}</select></div>
                  <div className={styles.champGroupe}><label className="etiquette" htmlFor={`matiere-${enseignement.id}`}>Matière</label><select className={`champ ${styles.champ}`} id={`matiere-${enseignement.id}`} name="matiereSouhaitee" value={enseignement.matiere} onChange={(e) => setEnseignements((actuels) => actuels.map((a) => a.id === enseignement.id ? { ...a, matiere: e.target.value } : a))}><option value="">Choisir ma matière</option>{matieres.map((matiere) => <option key={matiere} value={matiere}>{matiere}</option>)}</select></div>
                </div>
              </div>)}
              <button type="button" className={styles.ajouter} disabled={!ecole?.classes.length || enseignements.length >= MAX_ENSEIGNEMENTS_SOUHAITES} onClick={() => setEnseignements((actuels) => [...actuels, { id: Math.max(...actuels.map((e) => e.id)) + 1, classe: "", matiere: "" }])}><Plus size={16} aria-hidden="true" /> Ajouter un autre enseignement</button>
            </div>
            {ecole && ecole.classes.length === 0 ? <p role="status" className={styles.note}>Aucune classe n'est encore enregistrée pour cette année. Demande à l'administration du lycée de les créer.</p> : null}
            <p className={styles.note}>Une classe manque ? Elle doit être ajoutée par l'administration : tu ne peux pas créer une deuxième « STI2D2 ».</p>
            {etat.champs?.projet ? <p role="alert" className={styles.erreurChamp}>{etat.champs.projet}</p> : null}
          </div>
        </section>
      </form>
      {verification ? <section className={`${styles.ecran} ${styles.entreeVerification}`} aria-label="Vérification de l'adresse e-mail">
        <UtiliserCode adresse={etat.valeurs?.email ?? compte.email} compact />
        <RenvoyerCode adresse={etat.valeurs?.email ?? compte.email} />
        <button type="button" className={styles.corrigerAdresse} onClick={() => { setACorriger(etat); setEtape(0); }}>Modifier mon adresse e-mail</button>
      </section> : null}
    </div>
    {!verification ? <div className={styles.actions}>
      {etapeVisible > 0 ? <button type="button" className={styles.retour} onClick={revenir}><ArrowLeft size={17} aria-hidden="true" /> Retour</button> : null}
      {etapeVisible < 2 ? <button type="button" className={styles.continuer} onClick={continuer}>Continuer</button>
        : <button type="submit" form="inscription-professeur-etapes" className={styles.continuer} disabled={attente}>{attente ? "Création du compte…" : "Continuer vers la vérification"}</button>}
    </div> : null}
    {erreur && !verification ? <p role="alert" className={styles.erreurLocale}>{erreur}</p> : null}
    <ol className={styles.points} aria-label="Progression de l'inscription">
      {ETAPES.map((titre, index) => <li key={titre} className={styles.point} data-actif={index === etapeVisible || undefined} aria-current={index === etapeVisible ? "step" : undefined}><span className="sr-only">Étape {index + 1} sur 4 : {titre}</span></li>)}
    </ol>
    {!verification ? <Link href="/inscription/professeur/acces?mode=confirmation" className={styles.codeDejaRecu}>J’ai déjà reçu un code</Link> : null}
  </div>;
}
