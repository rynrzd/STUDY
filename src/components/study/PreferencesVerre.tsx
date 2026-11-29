"use client";

import { useEffect, useState } from "react";

type Finition = "subtil" | "leger" | "sans";

function enregistrerChoix(valeur: Finition) {
  const securise = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `study_verre=${valeur}; Path=/; Max-Age=31536000; SameSite=Lax${securise}`;
}

const CHOIX: { valeur: Finition; libelle: string; aide: string }[] = [
  { valeur: "subtil", libelle: "Verre doux", aide: "Reflets délicats et transparence, dans les couleurs de Study." },
  { valeur: "leger", libelle: "Plus sobre", aide: "Surfaces opaques et ombres discrètes, idéal sur un appareil modeste." },
  { valeur: "sans", libelle: "Sans transparence", aide: "Aucun flou ni effet de verre dans l’espace professeur." },
];

export function PreferencesVerre() {
  const [finition, setFinition] = useState<Finition>("subtil");
  const [confirme, setConfirme] = useState(false);

  useEffect(() => {
    const animation = window.requestAnimationFrame(() => {
      const valeur = /(?:^|; )study_verre=(subtil|leger|sans)(?:;|$)/.exec(document.cookie)?.[1];
      if (valeur === "leger" || valeur === "sans") setFinition(valeur);
    });
    return () => window.cancelAnimationFrame(animation);
  }, []);

  function choisir(valeur: Finition) {
    setFinition(valeur);
    setConfirme(true);
    document.querySelectorAll<HTMLElement>(".app-coque").forEach((noeud) => {
      noeud.dataset.verre = valeur;
    });
    enregistrerChoix(valeur);
  }

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="text-base font-bold">Aspect des surfaces</legend>
      <p className="meta mt-1">Le changement est immédiat et enregistré sur cet appareil.</p>
      <div className="mt-4 grid gap-2">
        {CHOIX.map((option) => (
          <label key={option.valeur} className={`atelier-ligne-matiere flex cursor-pointer items-start gap-3 p-4 ${finition === option.valeur ? "border-[color:var(--color-accent)]!" : ""}`}>
            <input type="radio" name="finition-verre" value={option.valeur} checked={finition === option.valeur} onChange={() => choisir(option.valeur)} className="mt-1 size-4 accent-[color:var(--color-accent)]" />
            <span><span className="block font-bold">{option.libelle}</span><span className="meta block">{option.aide}</span></span>
          </label>
        ))}
      </div>
      <p role="status" className="meta mt-2 min-h-5">{confirme ? "Préférence enregistrée." : ""}</p>
    </fieldset>
  );
}
