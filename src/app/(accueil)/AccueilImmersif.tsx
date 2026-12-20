"use client";

import Link from "next/link";
import { Check, Search } from "lucide-react";
import { flushSync } from "react-dom";
import { ViewTransition, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { niveauEffets } from "@/components/study/mouvement";
import tissu from "@/components/site/bouton-tissu.module.css";
import { corrigerExercice, matieres, motsDe, trouverMatiere, type Exercice } from "./matieres";
import { RevisionPublique } from "./RevisionPublique";
import { ResultatsFrancais, trouverMethodeFrancais } from "./ResultatsFrancais";
import { CircuitElectrique, FluxEnergie, Triangle } from "./SchemasExercice";
import s from "./accueil.module.css";

const PRESENTATION_MATIERE: Record<string, { titre: ReactNode; description: string }> = {
  Mathématiques: {
    titre: <>On commence <em>par un exemple</em>&nbsp;?</>,
    description: "Tu peux essayer, même si tu hésites.",
  },
  "Physique-chimie": {
    titre: <>On met la théorie <em>en pratique</em>&nbsp;?</>,
    description: "Un calcul, une idée, puis tu progresses.",
  },
  STI2D: {
    titre: <>Comprendre ce qui se passe <em>vraiment.</em></>,
    description: "Teste une idée, regarde le résultat.",
  },
  Anglais: {
    titre: <>Et si on jouait avec <em>les mots</em>&nbsp;?</>,
    description: "Une phrase à construire, sans pression.",
  },
};

const PRESENTATION_PAR_DEFAUT = {
  titre: <>On commence <em>par un exemple</em>&nbsp;?</>,
  description: "Un exemple pour comprendre, puis à toi d’essayer.",
};

function ExerciceInteractif({ exercice, suivant }: {
  exercice: Exercice;
  suivant?: () => void;
}) {
  const [choix, setChoix] = useState("");
  const [saisie, setSaisie] = useState("");
  const [ordre, setOrdre] = useState<number[]>([]);
  const [indice, setIndice] = useState(false);
  const mots = exercice.mots ?? [];
  const phrase = ordre.map((index) => mots[index]).join(" ");
  const reponse = exercice.format === "ordre" ? phrase : choix;
  const tentativeComplete = exercice.format === "ordre" ? ordre.length === mots.length : choix !== "";
  const solution = tentativeComplete && corrigerExercice(exercice, reponse);
  const incorrecte = tentativeComplete && !solution;

  return (
    <section
      className={s.exercice}
      data-extrait={exercice.extrait ? "" : undefined}
      data-format={exercice.format ?? "choix"}
      aria-labelledby="question-exercice"
    >
      <p className={s.etiquetteExercice}>{exercice.etiquette ?? exercice.titre}</p>
      {exercice.figure === "triangle" && <Triangle solution={solution} />}
      {exercice.figure === "circuit" && <CircuitElectrique />}
      {exercice.figure === "energie" && <FluxEnergie />}
      {exercice.extrait && <blockquote className={s.extrait}>{exercice.extrait}</blockquote>}
      <h2 id="question-exercice">{exercice.question}</h2>
      {exercice.formule && <p className={s.formule}>{exercice.formule}</p>}
      {exercice.format === "ordre" ? (
        <div className={s.reconstituer}>
          <p className={s.aideExercice}>Touche les mots dans le bon ordre. Tu peux en retirer un pour corriger ta phrase.</p>
          <div className={s.phrase} role="group" aria-label="Ta phrase en anglais">
            {ordre.length === 0 ? <span className={s.emplacementVide}>Ta phrase apparaîtra ici…</span> : ordre.map((index, position) => (
              <button key={index} type="button" onClick={() => setOrdre((actuel) => actuel.filter((_, i) => i !== position))} aria-label={`Retirer ${mots[index]} de ta phrase`} title="Retirer ce mot">
                {mots[index]} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
          <div className={s.reponses} role="group" aria-label="Mots à placer">
            {mots.map((mot, index) => (
              <button key={index} type="button" disabled={ordre.includes(index)} onClick={() => setOrdre((actuel) => [...actuel, index])}>
                {mot}
              </button>
            ))}
          </div>
          {ordre.length > 0 && !solution ? <button className={s.recommencer} type="button" onClick={() => setOrdre([])}>Recommencer</button> : null}
        </div>
      ) : exercice.format === "numerique" ? (
        <form className={s.reponseNombre} onSubmit={(event) => { event.preventDefault(); setChoix(saisie.trim()); }}>
          <label htmlFor="nombre-exercice">Ta réponse</label>
          <div className={s.ligneNombre}>
            <div className={s.champNombre}>
              <input id="nombre-exercice" type="text" inputMode="decimal" required autoComplete="off" value={saisie} onChange={(event) => { setSaisie(event.target.value); setChoix(""); }} placeholder="Ex. 7" aria-describedby={exercice.unite ? "unite-exercice" : undefined} />
              {exercice.unite && <span id="unite-exercice">{exercice.unite}</span>}
            </div>
            <button type="submit">Vérifier</button>
          </div>
        </form>
      ) : (
        <div className={s.reponses} role="group" aria-labelledby="question-exercice">
          {exercice.choix.map((option) => (
            <button key={option} type="button" aria-pressed={choix === option} onClick={() => setChoix(option)}>
              {option}
            </button>
          ))}
        </div>
      )}
      <div className={s.retour} data-etat={solution ? "succes" : incorrecte ? "erreur" : undefined} aria-live="polite">
        {solution ? (
          <p><Check size={19} aria-hidden="true" />{exercice.explication}</p>
        ) : (
          <>
            {incorrecte && <p>Pas encore. Essaie à nouveau, ou prends un indice.</p>}
            {indice && <p>{exercice.indice}</p>}
          </>
        )}
      </div>
      {solution ? (
        <div className={s.suite}>
          <span>Tu as une invitation de ton établissement ?</span>
          <Link href="/activer">Activer mon accès</Link>
          {suivant && <button className={s.exerciceSuivant} type="button" onClick={suivant}>Exercice suivant</button>}
        </div>
      ) : (
        <button className={s.indice} type="button" onClick={() => setIndice(!indice)} aria-expanded={indice}>
          {indice ? "Masquer l’indice" : "Voir un indice"}
        </button>
      )}
    </section>
  );
}

export function AccueilImmersif() {
  const [saisie, setSaisie] = useState("");
  const [recherche, setRecherche] = useState("");
  const [apercu, setApercu] = useState<ReturnType<typeof trouverMatiere>>();
  const titre = useRef<HTMLHeadingElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const barreRecherche = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (recherche) titre.current?.focus();
  }, [recherche]);

  function animer(changement: () => void) {
    if (niveauEffets() !== "complet") {
      changement();
      return;
    }
    if (typeof document.startViewTransition === "function") {
      document.startViewTransition(() => flushSync(changement));
      return;
    }

    // Safari ancien / WebView : translation FLIP de la vraie barre, sans
    // recopier la page ni remplacer les éléments du site.
    const barre = barreRecherche.current;
    const depart = barre?.getBoundingClientRect();
    if (barre && typeof barre.animate === "function") barre.style.animation = "none";
    flushSync(changement);
    const arrivee = barre?.getBoundingClientRect();
    if (!barre || !depart || !arrivee || !depart.width || !arrivee.width || typeof barre.animate !== "function") return;
    const dx = depart.left - arrivee.left;
    const dy = depart.top - arrivee.top;
    const sx = depart.width / arrivee.width;
    const sy = depart.height / Math.max(arrivee.height, 1);
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(sx - 1) + Math.abs(sy - 1) < 1) return;
    barre.getAnimations().forEach((animation) => animation.cancel());
    barre.animate([
      { translate: `${dx}px ${dy}px`, scale: `${sx} ${sy}`, opacity: 0.87 },
      { translate: "0px 0px", scale: "1 1", opacity: 1 },
    ], { duration: 480, easing: "cubic-bezier(.22,1,.36,1)" });
  }

  function chercher(texte: string) {
    const requete = texte.trim();
    animer(() => {
      setSaisie(requete);
      setRecherche(requete);
      const local = requete ? trouverMatiere(requete) : undefined;
      const matiereSeule = local && [local.matiere.titre, ...local.matiere.motsCles].some(
        mot => mot.localeCompare(requete, "fr", { sensitivity: "base" }) === 0);
      // Ne pas substituer un aperçu générique à un sujet précis (« moteur à courant continu »).
      const demande = motsDe(requete).replace(/\b(j aimerais|je veux|comprendre|reviser|les|le|la|un|une|des|du|exercice|de|sur)\b/g, " ").replace(/ +/g, " ").trim();
      const notionSeule = local?.exercice.motsCles.includes(demande);
      setApercu(matiereSeule || notionSeule || local?.matiere.titre === "Français" ? local : undefined);
    });
  }

  function choisirExercice(exercice: Exercice) {
    if (apercu && exercice !== apercu.exercice) {
      animer(() => setApercu({ matiere: apercu.matiere, exercice }));
    }
  }

  const prochainExercice = apercu && apercu.matiere.exercices.length > 1
    ? apercu.matiere.exercices[
      (apercu.matiere.exercices.indexOf(apercu.exercice) + 1) % apercu.matiere.exercices.length
    ]
    : undefined;
  const presentation = apercu
    ? PRESENTATION_MATIERE[apercu.matiere.titre] ?? PRESENTATION_PAR_DEFAUT
    : PRESENTATION_PAR_DEFAUT;
  const methodeFrancais = trouverMethodeFrancais(recherche);
  const estFrancais = apercu?.matiere.titre === "Français";
  const afficherFrancais = Boolean(
    (estFrancais && apercu?.rechercheMatiere) || (methodeFrancais && (!apercu || estFrancais)),
  );

  function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    chercher(saisie);
  }

  return (
    <div className={s.page} data-mode={apercu || afficherFrancais || recherche ? "matiere" : "accueil"}>
      <header className={s.entete}>
        <Link className={s.marque} href="/" onNavigate={(event) => {
          event.preventDefault();
          chercher("");
          champ.current?.focus({ preventScroll: true });
        }}>
          AvecStudy<span>.</span>
        </Link>
        <ViewTransition name="study-auth-entry" share="study-auth-share" default="none">
          <Link className={`${tissu.tissu} ${s.connexion}`} href="/connexion" transitionTypes={["study-auth-open"]}>Se connecter</Link>
        </ViewTransition>
      </header>

      <main id="contenu" className={s.contenu}>
        <form ref={barreRecherche} className={s.recherche} onSubmit={soumettre} role="search">
          <input
            ref={champ}
            aria-label="Rechercher une matière ou une notion"
            autoComplete="off"
            maxLength={120}
            onChange={(event) => setSaisie(event.target.value)}
            placeholder="Tu peux écrire juste « maths »."
            type="search"
            value={saisie}
          />
          <button type="submit" aria-label="Rechercher"><Search size={22} aria-hidden="true" /></button>
        </form>

        {afficherFrancais ? (
          <ResultatsFrancais key={recherche} titre={titre} methode={methodeFrancais} chercher={chercher} />
        ) : apercu ? (
          <div className={s.matiere} key={apercu.matiere.titre}>
            <div className={s.intro}>
              <p className={s.nomMatiere}>{apercu.matiere.titre}</p>
              <h1 ref={titre} tabIndex={-1}>
                {apercu.exercice.extrait ? <>À toi de jouer <em>avec les mots.</em></> : presentation.titre}
              </h1>
              <p>{apercu.exercice.extrait ? "Lis la phrase, prends le temps de réfléchir." : presentation.description}</p>
              {estFrancais && (
                <button className={s.indice} type="button" onClick={() => chercher("français")}>
                  Revenir aux méthodes de français
                </button>
              )}
              <div className={s.chapitres} role="group" aria-label="Choisir une notion">
                {apercu.matiere.exercices.map((exercice) => (
                  <button
                    key={exercice.titre}
                    type="button"
                    aria-pressed={apercu.exercice === exercice}
                    onClick={() => choisirExercice(exercice)}
                  >
                    {exercice.titre}
                  </button>
                ))}
              </div>
              <p className={s.aideNotions}>Choisis une notion pour changer d’exercice.</p>
            </div>
            <ExerciceInteractif
              key={apercu.exercice.titre}
              exercice={apercu.exercice}
              suivant={prochainExercice && (() => choisirExercice(prochainExercice))}
            />
          </div>
        ) : recherche ? (
          <RevisionPublique key={recherche} recherche={recherche}>
              <div className={s.aideRecherche}>
                <p role="status">On n’a pas d’exemple pour « {recherche} ». Essaie une de ces matières.</p>
                <div className={`${s.chapitres} ${s.suggestionsToutes}`} role="group" aria-label="Matières à essayer">
                  {matieres.map((matiere) => (
                    <button type="button" key={matiere.titre} onClick={() => chercher(matiere.motsCles[0] ?? matiere.titre)}>{matiere.titre}</button>
                  ))}
                </div>
              </div>
          </RevisionPublique>
        ) : (
          <div className={s.accueil}>
            <h1 ref={titre} tabIndex={-1}>Tu veux travailler quoi <em className={s.heroAccent}>aujourd’hui&nbsp;?</em></h1>

              <div className={s.aideRecherche}>
                <p>Écris un chapitre ou choisis une matière.</p>
                <div className={s.suggestions} role="group" aria-label="Essayer une matière">
                  {matieres.filter((matiere) => ["Mathématiques", "Français", "Physique-chimie", "STI2D"].includes(matiere.titre)).map((matiere) => (
                    <button key={matiere.titre} type="button" onClick={() => chercher(matiere.motsCles[0] ?? matiere.titre)}>{matiere.titre}</button>
                  ))}
                </div>
                <div className={s.acces}>
                  <Link className={s.accesPrincipal} href="/activer">J’ai une invitation</Link>
                  <Link className={s.accesSecondaire} href="/inscription/professeur">Je suis professeur</Link>
                </div>
                <p className={s.noteAcces}>Élève : active l’accès donné par ton établissement. Professeur : crée ton espace.</p>
              </div>

          </div>
        )}
      </main>

      <footer className={s.pied}>
        <Link href="/produit">La plateforme</Link>
        <Link href="/inscription/professeur">Créer un compte prof</Link>
        <Link href="/exemple-pdf">Voir un avant/après</Link>
        <Link href="/etablissements">Établissements</Link>
        <Link href="/aide">Aide</Link>
        <Link href="/confidentialite">Confidentialité</Link>
        <Link href="/mentions-legales">Mentions légales</Link>
      </footer>
    </div>
  );
}
