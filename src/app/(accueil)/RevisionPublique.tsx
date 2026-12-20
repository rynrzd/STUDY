"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./accueil.module.css";

type Exercice = { id: string; niveau: string; enonce: string; indice: string; choix?: string[] };
type Fiche = { id: string; titre: string; matiere: string };
type Resultat = Fiche & { autres: Fiche[]; exercices: Exercice[] };

function Activite({ exercice, position, total, suivant }: {
  exercice: Exercice; position: number; total: number; suivant: () => void;
}) {
  const [indice, montrer] = useState(false);
  const [choix, choisir] = useState<number>();
  const [solution, corriger] = useState<{ correction: string; bonneReponse?: number }>();
  const [etat, changer] = useState<"pret" | "attente" | "erreur">("pret");
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titre.current?.focus({ preventScroll: !position }); }, [position]);
  async function verifier() {
    changer("attente");
    try {
      const r = await fetch("/api/revision?" + new URLSearchParams({ activite: exercice.id }));
      if (!r.ok) throw Error();
      corriger(await r.json());
      changer("pret");
    } catch { changer("erreur"); }
  }
  const correct = solution && exercice.choix && solution.bonneReponse === choix;
  return <section className={s.exercice} aria-labelledby="question-banque">
    <p className={s.etiquetteExercice}>{exercice.niveau} · {position + 1} / {total}</p>
    <h2 id="question-banque" ref={titre} tabIndex={-1}>{exercice.enonce}</h2>
    {exercice.choix ? <div className={s.reponses} role="group" aria-labelledby="question-banque">
      {exercice.choix.map((option, i) => <button key={i} type="button" aria-pressed={i === choix}
        disabled={!!solution || etat === "attente"} onClick={() => choisir(i)}>{option}</button>)}
    </div> : <label className={s.brouillon}>Ta réponse
      <textarea rows={3} maxLength={1500} placeholder="Note ton raisonnement ici. Il reste sur cet appareil." />
    </label>}
    <div aria-live="polite">
      {etat === "erreur" && <p>La correction est indisponible. Réessaie dans un instant.</p>}
      {solution ? <>
        {exercice.choix && <strong>{correct ? "Bonne réponse !" : "Réponse attendue : " + exercice.choix[solution.bonneReponse!]}</strong>}
        <p>{solution.correction}</p>
      </> : indice && <p>{exercice.indice}</p>}
    </div>
    {!solution ? <div className={s.commandes}>
      <button type="button" className={s.indice} onClick={() => montrer(!indice)} aria-expanded={indice}>{indice ? "Masquer l’indice" : "Voir un indice"}</button>
      <button type="button" className={s.valider} disabled={etat === "attente" || (!!exercice.choix && choix === undefined)}
        onClick={verifier}>{exercice.choix ? "Valider" : "Comparer au corrigé"}</button>
    </div> : <button type="button" className={s.valider} onClick={suivant}>{position + 1 === total ? "Recommencer" : "Exercice suivant"}</button>}
  </section>;
}

export function RevisionPublique({ recherche, children }: { recherche: string; children: ReactNode }) {
  const [chapitre, ouvrir] = useState("");
  const [essai, retenter] = useState(0);
  const [position, avancer] = useState(0);
  const [resultat, recevoir] = useState<Resultat | null | "erreur">();
  useEffect(() => {
    const controle = new AbortController();
    fetch("/api/revision?" + new URLSearchParams({ q: recherche, chapitre }), { signal: controle.signal })
      .then(r => { if (!r.ok) throw Error(); return r.json(); })
      .then(data => { if (!controle.signal.aborted) recevoir(data); })
      .catch(() => { if (!controle.signal.aborted) recevoir("erreur"); });
    return () => controle.abort();
  }, [recherche, chapitre, essai]);
  if (resultat === undefined) return <p role="status">Recherche dans les chapitres…</p>;
  if (resultat === "erreur") return <div role="alert">La banque est indisponible. <button className={s.indice} onClick={() => { recevoir(undefined); retenter(essai + 1); }}>Réessayer</button></div>;
  if (!resultat) return children;
  const exercice = resultat.exercices[position]!;
  return <div className={s.matiere}>
    <div className={s.intro}>
      <p className={s.nomMatiere}>{resultat.matiere}</p>
      <h1 className={s.titreBanque}>{resultat.titre}</h1>
      {resultat.autres.length > 1 && <label className={s.brouillon}>Changer de chapitre
        <select value={resultat.id} onChange={event => { recevoir(undefined); avancer(0); ouvrir(event.target.value); }}>
          {resultat.autres.map(c => <option key={c.id} value={c.id}>{c.matiere} · {c.titre}</option>)}
        </select>
      </label>}
    </div>
    <Activite key={exercice.id} exercice={exercice} position={position} total={resultat.exercices.length}
      suivant={() => avancer((position + 1) % resultat.exercices.length)} />
  </div>;
}
