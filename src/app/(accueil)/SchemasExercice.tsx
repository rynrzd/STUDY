import s from "./accueil.module.css";

export function Triangle({ solution }: { solution: boolean }) {
  return (
    <svg
      className={s.schemaVisuel}
      data-solution={solution}
      aria-label={solution
        ? "Le côté adjacent à l’angle est en bas. L’hypoténuse est le côté oblique."
        : "Triangle rectangle : côté adjacent en bas, hypoténuse en diagonale et angle étudié en bas à gauche."}
      role="img"
      viewBox="0 0 390 180"
    >
      <path className={s.schemaTrait} d="M 46 141 H 308 V 26 Z" />
      <path className={s.schemaFin} d="M 294 141 V 127 H 308" />
      <path className={s.schemaFin} d="M 82 141 A 36 36 0 0 0 78 125" />
      <text x="96" y="132" className={s.schemaTexte}>θ</text>
      <text x="180" y="166" className={s.schemaTexte}>adjacent</text>
      <text x="156" y="65" className={s.schemaTexte} transform="rotate(-24 156 65)">hypoténuse</text>
    </svg>
  );
}

export function CircuitElectrique() {
  return (
    <svg
      className={s.schemaVisuel}
      aria-label="Circuit en série : résistance de 10 ohms, intensité de 0,2 ampère et tension inconnue aux bornes de la résistance."
      role="img"
      viewBox="0 0 440 195"
    >
      <path className={s.schemaTrait} d="M 75 78 V 34 H 362 V 146 H 268 M 180 146 H 75 V 108" />
      <path className={s.schemaTrait} d="M 60 78 H 90 M 66 108 H 84" />
      <rect className={s.schemaBloc} x="180" y="131" width="88" height="30" rx="2" />
      <path className={s.schemaFin} d="M 200 34 H 245 M 235 27 L 245 34 L 235 41" />
      <path className={s.schemaFin} d="M 180 122 V 115 H 268 V 122" />
      <text x="220" y="23" textAnchor="middle" className={s.schemaTexte}>I = 0,2 A</text>
      <text x="224" y="111" textAnchor="middle" className={s.schemaTexte}>U = ?</text>
      <text x="224" y="188" textAnchor="middle" className={s.schemaTexte}>R = 10 Ω</text>
      <text x="43" y="74" className={s.schemaTexte}>+</text>
      <text x="43" y="116" className={s.schemaTexte}>−</text>
    </svg>
  );
}

export function FluxEnergie() {
  return (
    <svg
      className={s.schemaVisuel}
      aria-label="Un dispositif reçoit 100 joules. Il fournit 80 joules d’énergie utile et perd 20 joules. L’énergie est conservée : 100 égale 80 plus 20."
      role="img"
      viewBox="0 0 500 218"
    >
      <text x="76" y="52" textAnchor="middle" className={s.schemaTexte}>100 J reçus</text>
      <path className={s.schemaFlux} d="M 18 88 H 157" />
      <path className={s.schemaFluxPointe} d="M 146 77 L 160 88 L 146 99" />
      <rect className={s.schemaBloc} x="161" y="54" width="178" height="76" rx="16" />
      <text x="250" y="100" textAnchor="middle" className={s.schemaTexteFort}>Dispositif</text>
      <text x="420" y="52" textAnchor="middle" className={s.schemaTexte}>80 J utiles</text>
      <path className={s.schemaFlux} d="M 339 88 H 483" />
      <path className={s.schemaFluxPointe} d="M 470 77 L 485 88 L 470 99" />
      <path className={s.schemaFlux} d="M 250 130 V 176" />
      <path className={s.schemaFluxPointe} d="M 239 164 L 250 179 L 261 164" />
      <text x="250" y="204" textAnchor="middle" className={s.schemaTexte}>20 J de pertes</text>
    </svg>
  );
}
