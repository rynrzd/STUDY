"use client";

import { useState, type Ref } from "react";
import { motsDe } from "./matieres";
import s from "./accueil.module.css";

const METHODES = [
  {
    titre: "Commentaire de texte",
    description: "Partir d’une citation pour construire une analyse.",
    motsCles: ["commentaire", "commentaires"],
    methode: "Choisis quelques mots du texte. Repère le procédé utilisé, puis explique ce qu’il fait ressentir au lecteur.",
    consigne: "« La nuit avalait les rues. » Quelle impression donne le verbe « avalait » ?",
    exemple: "« Avalait » personnifie la nuit. Elle semble se refermer sur la ville et crée une impression d’inquiétude.",
  },
  {
    titre: "Dissertation",
    description: "Transformer un sujet en question à discuter.",
    motsCles: ["dissertation", "dissertations"],
    methode: "Repère les mots du sujet à interroger. Trouve deux réponses possibles avant de chercher tes exemples dans l’œuvre.",
    consigne: "« Le rire sert-il seulement à divertir ? » Quel mot invite à nuancer la réponse ?",
    exemple: "« Seulement » invite à chercher d’autres fonctions du rire : divertir, mais aussi critiquer ou dénoncer une injustice.",
  },
  {
    titre: "Oral du bac",
    description: "Défendre une lecture avec un exemple précis.",
    motsCles: ["oral", "presentation de l oeuvre", "bac francais"],
    methode: "Choisis un passage marquant. Situe-le en une phrase, puis explique pourquoi il a retenu ton attention.",
    consigne: "Prends une œuvre étudiée. Quel passage aimerais-tu défendre devant l’examinateur ?",
    exemple: "Dans Les Fausses Confidences, la scène de la lettre dictée par Araminte m’a marqué : elle révèle sa façon de mettre Dorante à l’épreuve.",
  },
] as const;

export function trouverMethodeFrancais(recherche: string) {
  const mots = ` ${motsDe(recherche)} `;
  return METHODES.find(({ motsCles }) => motsCles.some((mot) => mots.includes(` ${mot} `)));
}

export function ResultatsFrancais({ titre, methode, chercher }: {
  titre: Ref<HTMLHeadingElement>;
  methode: ReturnType<typeof trouverMethodeFrancais>;
  chercher: (recherche: string) => void;
}) {
  const [selection, setSelection] = useState<(typeof METHODES)[number]>(methode ?? METHODES[0]);

  return (
    <section className={s.matiere} aria-labelledby="titre-francais">
      <div className={s.intro}>
        <p className={s.nomMatiere}>Français · lycée</p>
        <h1 id="titre-francais" ref={titre} tabIndex={-1}>Qu’est-ce que tu veux travailler&nbsp;?</h1>
        <p>Une méthode claire, un exemple, puis à toi d’essayer.</p>
        <div className={s.chapitres} role="group" aria-label="Choisir une méthode de français">
          {METHODES.map((item) => (
            <button key={item.titre} type="button" aria-pressed={selection === item} onClick={() => setSelection(item)}>
              {item.titre}
            </button>
          ))}
        </div>
      </div>

      <div className={`${s.exercice} ${s.ficheMethode}`}>
        <p className={s.etiquetteFiche}>La méthode en pratique</p>
        <h2>{selection.titre}</h2>
        <p className={s.resumeMethode}>{selection.description}</p>
        <p>{selection.methode}</p>
        <blockquote>{selection.consigne}</blockquote>
        <details className={s.correction} key={selection.titre}>
          <summary>Voir un exemple de réponse</summary>
          <p>{selection.exemple}</p>
        </details>
        <div className={s.entrainement}>
          <p>Envie d’essayer un exercice ?</p>
          <div>
            {(["Figures de style", "Argumentation"] as const).map((exercice) => (
              <button key={exercice} type="button" onClick={() => chercher(exercice)}>{exercice}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
