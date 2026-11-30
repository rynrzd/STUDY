import { nomNormalise, type EnseignementSouhaite } from "./projet-professeur.ts";
import { texteRechercheParcours } from "./banque-parcours.ts";

/**
 * Référentiel public : une matière ne se déduit jamais de la série STI2D.
 * Le couple (discipline enseignée, classe) détermine les ressources affichées.
 * Les souhaits d'inscription personnalisent l'écran, mais ne confèrent AUCUN
 * droit sur des cours, élèves ou documents privés.
 */
export type NiveauBanque = "seconde" | "premiere" | "terminale" | "inconnu";
export type VoieBanque = "generale" | "technologique" | "inconnue";

export interface ContextePedagogique {
  readonly niveau: NiveauBanque;
  readonly voie: VoieBanque;
  readonly serie: string | null;
}

export interface AffectationBanque extends ContextePedagogique {
  readonly cle: string;
  readonly matiere: string;
  readonly classe: string | null;
  readonly coursId: string | null;
  readonly origine: "cours" | "inscription" | "declaration";
}

export interface RessourceInformation {
  readonly id: string;
  readonly matiere: string;
  readonly niveau: NiveauBanque | "tous";
  readonly voie: VoieBanque | "toutes";
  readonly serie?: string;
  readonly titre: string;
  readonly type: "histoire" | "geographie" | "technologie" | "physique" | "mathematiques" | "methode";
  readonly resume: string;
  readonly points: readonly string[];
  readonly question: string;
  readonly reponse: string;
  readonly source: string;
  readonly sourceTitre: string;
}

export const SOURCE_HISTOIRE = "https://eduscol.education.gouv.fr/5799/programmes-et-ressources-en-histoire-geographie-voie-gt";
export const SOURCE_STI2D = "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d";
export const SOURCE_FRANCAIS = "https://eduscol.education.gouv.fr/5793/programmes-et-ressources-en-francais-voie-gt";
export const SOURCE_LANGUES = "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt";
export const SOURCE_MATHS = "https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt";
export const SOURCE_PHYSIQUE = "https://eduscol.education.gouv.fr/5829/programmes-et-ressources-en-physique-chimie-voie-gt";

const SERIES_TECHNOLOGIQUES = ["sti2d", "stmg", "stl", "st2s", "std2a", "sthr", "s2tmd", "stav"];

export function contexteDeClasse(classe: string | null): ContextePedagogique {
  const cle = nomNormalise(classe ?? "");
  const serie = SERIES_TECHNOLOGIQUES.find((s) => cle.includes(s))?.toUpperCase() ?? null;
  const voie: VoieBanque = serie || cle.includes("technologique") ? "technologique"
    : cle.includes("generale") || cle.includes("general") ? "generale" : "inconnue";
  // Ne pas confondre « STI2D2 » (numéro de classe) avec « seconde ».
  const niveau: NiveauBanque = /^(terminal|tale|tsti|tstmg|tstl)/u.test(cle) || cle.includes("terminale")
    ? "terminale"
    : /^(premiere|1ere|1re|1sti|1stmg|1stl)/u.test(cle)
      ? "premiere"
      : /^(seconde|2nde|2de)/u.test(cle)
        ? "seconde"
        : "inconnu";
  return { niveau, voie, serie };
}

/** Associe « Histoire » et « Histoire-géographie » sans assimiler Français. */
export function cleMatiereBanque(matiere: string): string {
  const cle = nomNormalise(matiere);
  if (["histoire", "geographie", "histoiregeo", "histoiregeographie"].includes(cle)) return "histoiregeographie";
  if (["maths", "mathematique", "mathematiques"].includes(cle)) return "mathematiques";
  if (["physique", "chimie", "physiquechimie"].includes(cle)) return "physiquechimie";
  if (["sti2d", "i2d", "it", "2i2d", "ingenierieetdeveloppementdurable", "innovationtechnologique"].includes(cle)) return "sti2d";
  return cle;
}

export function cleSelectionBanque(matiere: string, classe: string | null): string {
  return `${cleMatiereBanque(matiere)}|${nomNormalise(classe ?? "")}`;
}

/**
 * Cours attribués en base d'abord, puis souhaits de l'inscription encore non
 * réalisés, enfin disciplines déclarées sans classe. Une URL ne peut ajouter
 * ni matière ni classe : la sélection est faite dans cette liste serveur.
 */
export function affectationsDeLaBanque(
  declarations: readonly string[],
  cours: readonly { id: string; matiere: string; classe: string | null; enseigne: boolean }[],
  souhaits: readonly EnseignementSouhaite[],
): AffectationBanque[] {
  const resultat: AffectationBanque[] = [];
  const vues = new Set<string>();
  const ajoute = (matiere: string, classe: string | null, coursId: string | null, origine: AffectationBanque["origine"]) => {
    const cleBase = cleSelectionBanque(matiere, classe);
    // Deux groupes distincts peuvent suivre la même matière sans nom de
    // classe (et deux années peuvent porter le même libellé). Ils ne doivent
    // jamais fusionner leurs banques privées sous une clé d'écran identique.
    const homonyme = coursId !== null && resultat.some((a) => a.cle === cleBase && a.coursId !== null && a.coursId !== coursId);
    const cle = homonyme ? `${cleBase}|${coursId}` : cleBase;
    if (vues.has(cle)) return;
    vues.add(cle);
    resultat.push({ cle, matiere, classe, coursId, origine, ...contexteDeClasse(classe) });
  };

  for (const coursAutorise of cours) {
    if (!coursAutorise.enseigne) continue;
    // Pour les professeurs d'établissement sans déclarations historiques, les
    // affectations authentifiées restent la source de vérité.
    if (declarations.length && !declarations.some((m) => cleMatiereBanque(m) === cleMatiereBanque(coursAutorise.matiere))) continue;
    ajoute(coursAutorise.matiere, coursAutorise.classe, coursAutorise.id, "cours");
  }
  for (const souhait of souhaits) {
    if (!declarations.some((m) => cleMatiereBanque(m) === cleMatiereBanque(souhait.matiere))) continue;
    ajoute(souhait.matiere, souhait.classe, null, "inscription");
  }
  for (const matiere of declarations) {
    if (!resultat.some((a) => cleMatiereBanque(a.matiere) === cleMatiereBanque(matiere))) {
      ajoute(matiere, null, null, "declaration");
    }
  }
  return resultat;
}

/**
 * Éléments visibles côté élève : exclusivement les enseignements remontés par
 * `mes_cours` après vérification serveur de l'inscription à la classe/groupe.
 * Une déclaration de matière du professeur n'ouvre JAMAIS une banque privée
 * à un élève qui n'a pas rejoint ce cours.
 */
export function banquesDesCoursSuivis(
  cours: readonly { id: string; matiere: string; classe: string | null; enseigne: boolean }[],
): AffectationBanque[] {
  const suivis = cours.filter((c) => !c.enseigne);
  return affectationsDeLaBanque([], suivis.map(({ id, matiere, classe }) => ({
    id, matiere, classe, enseigne: true,
  })), []);
}

/** Première sélection ciblée sans confondre les anciennes séries ni les voies. */
export function ressourcesPour(affectation: AffectationBanque, recherche = ""): RessourceInformation[] {
  const mots = recherche.trim().split(/\s+/u).map(nomNormalise).filter(Boolean);
  return RESSOURCES_BANQUE.filter((ressource) => {
    if (cleMatiereBanque(ressource.matiere) !== cleMatiereBanque(affectation.matiere)) return false;
    if (ressource.niveau !== "tous" && affectation.niveau !== "inconnu" && ressource.niveau !== affectation.niveau) return false;
    if (ressource.voie !== "toutes" && affectation.voie !== "inconnue" && ressource.voie !== affectation.voie) return false;
    if (ressource.serie && affectation.serie && ressource.serie !== affectation.serie) return false;
    const texte = nomNormalise([ressource.titre, ressource.resume, ...ressource.points, texteRechercheParcours(ressource.id)].join(" "));
    return mots.every((mot) => texte.includes(mot));
  }).sort((a, b) => {
    if (!mots.length) return 0;
    const poids = (ressource: RessourceInformation) => mots.reduce((score, mot) =>
      score + (nomNormalise(ressource.titre).includes(mot) ? 5 : 0)
      + (nomNormalise(ressource.resume).includes(mot) ? 2 : 0), 0);
    return poids(b) - poids(a);
  });
}

/**
 * Amorçage éditorial original et limité, aligné sur les ressources officielles.
 * Ce n'est pas une importation complète des programmes. Chaque fiche porte sa
 * référence et ne se présente jamais comme un cours rédigé par le professeur.
 */
export const RESSOURCES_BANQUE: readonly RessourceInformation[] = [
  {
    id: "histoire-gen-1-revolutions", matiere: "Histoire-géographie", niveau: "premiere", voie: "generale", type: "histoire",
    titre: "L'Europe face aux révolutions",
    resume: "À partir de 1789, la Révolution française et ses conséquences bouleversent les équilibres politiques européens.",
    points: ["La fin de l'Ancien Régime ouvre une nouvelle réflexion sur la citoyenneté.", "L'Empire napoléonien diffuse des transformations politiques et juridiques.", "Les monarchies européennes tentent de rétablir leur autorité après 1815."],
    question: "Pourquoi 1789 constitue-t-elle une rupture politique majeure ?",
    reponse: "La souveraineté n'est plus uniquement fondée sur le monarque : la nation et les droits des citoyens deviennent des principes essentiels.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première générale",
  },
  {
    id: "geo-gen-1-metropolisation", matiere: "Histoire-géographie", niveau: "premiere", voie: "generale", type: "geographie",
    titre: "La métropolisation à l'échelle mondiale",
    resume: "Les métropoles concentrent des fonctions de commandement, mais leur insertion dans les réseaux mondiaux est très différenciée.",
    points: ["Les métropoles organisent de nombreux flux de personnes, d'informations et de capitaux.", "Les quartiers et les populations profitent inégalement de cette concentration.", "La hiérarchie des métropoles est liée à leur rayonnement et à leurs connexions."],
    question: "Cite un indicateur du rayonnement international d'une métropole.",
    reponse: "Par exemple la présence de sièges de grandes entreprises et d'infrastructures de transport internationales.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première générale",
  },
  {
    id: "histoire-gen-t-1945", matiere: "Histoire-géographie", niveau: "terminale", voie: "generale", type: "histoire",
    titre: "Fragilités des démocraties, totalitarismes et Seconde Guerre mondiale",
    resume: "Les crises des années 1930 favorisent l'affirmation de régimes autoritaires et conduisent à un conflit mondial marqué par les violences de masse.",
    points: ["La crise économique et les tensions internationales fragilisent certains régimes démocratiques.", "Les totalitarismes visent un contrôle étendu de la société.", "La Seconde Guerre mondiale marque durablement les institutions et les mémoires."],
    question: "Comment distinguer un régime totalitaire d'une démocratie pluraliste ?",
    reponse: "Un régime totalitaire supprime le pluralisme politique et cherche à encadrer la société, contrairement à une démocratie fondée sur plusieurs libertés et contre-pouvoirs.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Terminale générale",
  },
  {
    id: "geo-gen-t-oceans", matiere: "Histoire-géographie", niveau: "terminale", voie: "generale", type: "geographie",
    titre: "Mers et océans au cœur de la mondialisation",
    resume: "Les espaces maritimes assurent une grande part des échanges de marchandises et concentrent des enjeux économiques, stratégiques et environnementaux.",
    points: ["Les routes maritimes connectent de grands pôles de production et de consommation.", "Les détroits et canaux constituent des passages stratégiques.", "L'exploitation des ressources et la protection des milieux marins suscitent des tensions."],
    question: "Pourquoi un détroit peut-il être un point stratégique de la mondialisation ?",
    reponse: "Parce qu'une part importante des flux maritimes peut s'y concentrer, ce qui en fait un passage essentiel et parfois vulnérable.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Terminale générale",
  },
  {
    id: "histoire-tech-1-revolution", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "histoire",
    titre: "L'Europe bouleversée par la Révolution française (1789-1815)",
    resume: "Entre 1789 et 1815, les principes de souveraineté nationale, de droits et de citoyenneté transforment la France et l'Europe.",
    points: ["1789 : rupture avec la monarchie absolue et Déclaration des droits de l'homme et du citoyen.", "1792 : proclamation de la République.", "Sous Napoléon, certaines réformes sont stabilisées, mais le pouvoir devient autoritaire."],
    question: "Cite un changement politique durable issu de la période révolutionnaire.",
    reponse: "Par exemple, l'affirmation de la souveraineté nationale ou l'égalité devant la loi.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique",
  },
  {
    id: "histoire-tech-1-1848", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "histoire",
    titre: "La France de 1848 à 1870 : République, Empire et industrialisation",
    resume: "Suffrage universel masculin, Deuxième République, Second Empire et transformations de la société industrielle.",
    points: ["1848 : suffrage universel masculin et abolition de l'esclavage dans les colonies françaises.", "Le Second Empire de Napoléon III conjugue pouvoir autoritaire et modernisation économique.", "Chemin de fer, usines et urbanisation transforment le travail et les villes."],
    question: "Comment le régime politique et la société française évoluent-ils entre 1848 et 1870 ?",
    reponse: "Le suffrage universel masculin s'affirme en 1848 ; le Second Empire restreint ensuite les libertés politiques tout en accompagnant l'industrialisation et l'urbanisation.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique, histoire, thème 2",
  },
  {
    id: "histoire-tech-1-troisieme-republique", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "histoire",
    titre: "La Troisième République, ses libertés et son empire colonial",
    resume: "L'affirmation républicaine avant 1914, les lois scolaires, la laïcité, l'affaire Dreyfus et les sociétés coloniales.",
    points: ["Les institutions républicaines se stabilisent et de nouvelles libertés sont affirmées.", "L'école publique, l'affaire Dreyfus et la séparation des Églises et de l'État marquent la période.", "L'expansion coloniale repose sur des rapports de domination et de fortes inégalités."],
    question: "Pourquoi faut-il étudier ensemble les progrès républicains et les limites de la Troisième République ?",
    reponse: "Les libertés et l'instruction progressent, alors que persistent l'antisémitisme et les inégalités, notamment dans les territoires colonisés.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique, histoire, thème 3",
  },
  {
    id: "histoire-tech-1-premiere-guerre", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "histoire",
    titre: "La Première Guerre mondiale et la fin des empires européens",
    resume: "Une guerre mondiale et industrielle de 1914 à 1918, de grandes violences et des traités qui redessinent l'Europe.",
    points: ["Les fronts mobilisent combattants, civils et ressources des empires coloniaux.", "Les violences frappent aussi les civils, notamment lors du génocide des Arméniens.", "Les traités de paix suivent l'effondrement de plusieurs empires multinationaux."],
    question: "Pourquoi la Première Guerre mondiale bouleverse-t-elle l'Europe ?",
    reponse: "Par la mobilisation et les destructions, la violence contre les populations et la disparition de plusieurs empires, suivie d'un nouvel ordre territorial difficile à stabiliser.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique, histoire, thème 4",
  },
  {
    id: "geo-tech-1-metropolisation", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "geographie",
    titre: "La métropolisation : un processus mondial différencié",
    resume: "Les grandes villes concentrent des populations, des emplois qualifiés et des fonctions de commandement, mais toutes les métropoles n'exercent pas la même influence.",
    points: ["Une métropole regroupe des fonctions de décision et des services spécialisés.", "Les réseaux de transport et de communication renforcent les liens entre métropoles.", "La métropolisation produit aussi des inégalités à l'intérieur des villes et entre territoires."],
    question: "Pourquoi une métropole est-elle plus qu'une ville très peuplée ?",
    reponse: "Elle concentre également des fonctions de commandement et exerce une influence sur d'autres territoires.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique",
  },
  {
    id: "geo-tech-1-production", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "geographie",
    titre: "La diversification des espaces et des acteurs de la production",
    resume: "Une production peut être répartie entre plusieurs territoires selon les compétences, les coûts, les infrastructures et les stratégies des entreprises.",
    points: ["La division internationale du processus productif répartit les étapes entre plusieurs pays.", "Les ports comme Rotterdam connectent les espaces productifs aux échanges mondiaux.", "Le choix d'une localisation dépend des ressources et des réseaux disponibles."],
    question: "Explique en une phrase le rôle d'un grand port dans la mondialisation.",
    reponse: "Il relie les espaces de production et de consommation au commerce international grâce à ses infrastructures et ses connexions logistiques.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique",
  },
  {
    id: "geo-tech-1-rotterdam", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "geographie",
    titre: "Rotterdam : un grand port au cœur de la mondialisation",
    resume: "Étude de cas complète : localisation du port néerlandais, conteneurs, hinterland européen, intermodalité, activités productives et enjeux environnementaux.",
    points: ["Au débouché du Rhin et de la Meuse, Rotterdam relie les échanges maritimes aux territoires européens.", "Les terminaux et la zone industrialo-portuaire organisent les flux de marchandises et de matières premières.", "Le transport par train, péniche et route dessert l'hinterland européen ; la transition environnementale constitue un enjeu majeur."],
    question: "Montre comment Rotterdam relie la mondialisation aux espaces productifs européens.",
    reponse: "Ce port reçoit des marchandises transportées par mer, accueille des activités industrielles et logistiques, puis les redistribue dans son arrière-pays par différents modes de transport.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Géographie, première technologique",
  },
  {
    id: "geo-tech-1-espaces-ruraux", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "geographie",
    titre: "Les espaces ruraux : des fonctions de plus en plus variées",
    resume: "Agriculture, périurbanisation, fonctions résidentielles, tourisme et nouveaux enjeux des campagnes.",
    points: ["Les campagnes restent agricoles tout en accueillant des habitants et des activités diverses.", "La périurbanisation transforme les paysages et les mobilités près des villes.", "L'agrotourisme peut soutenir les territoires mais soulève aussi des enjeux de préservation."],
    question: "Pourquoi parle-t-on de multifonctionnalité des espaces ruraux ?",
    reponse: "Parce que des usages agricoles, résidentiels, touristiques, industriels et environnementaux coexistent dans les mêmes territoires.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique, géographie, thème 3",
  },
  {
    id: "geo-tech-1-chine", matiere: "Histoire-géographie", niveau: "premiere", voie: "technologique", type: "geographie",
    titre: "La Chine : des recompositions spatiales multiples",
    resume: "Urbanisation rapide, littoralisation des activités, transformation des campagnes et fortes disparités territoriales.",
    points: ["Les grandes villes et les littoraux concentrent de nombreuses activités connectées aux échanges mondiaux.", "Les campagnes connaissent des mutations économiques et démographiques importantes.", "Les contrastes entre régions et entre habitants demeurent un enjeu majeur."],
    question: "Cite deux processus qui recomposent les territoires chinois.",
    reponse: "L'urbanisation et la littoralisation, auxquelles s'ajoutent les transformations des espaces ruraux.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Première technologique, géographie, thème conclusif",
  },
  {
    id: "histoire-tech-t-guerre", matiere: "Histoire-géographie", niveau: "terminale", voie: "technologique", type: "histoire",
    titre: "Totalitarismes et Seconde Guerre mondiale",
    resume: "Les régimes totalitaires et la guerre de 1939-1945 bouleversent l'Europe et le monde, avec des violences de masse contre civils et militaires.",
    points: ["Les régimes totalitaires cherchent à encadrer la société et à supprimer l'opposition.", "La Seconde Guerre mondiale est un conflit mondial et une guerre d'anéantissement.", "Après 1945, la justice internationale et la mémoire des crimes deviennent des enjeux majeurs."],
    question: "Quelle différence entre une guerre limitée et une guerre d'anéantissement ?",
    reponse: "La guerre d'anéantissement vise aussi la destruction de l'adversaire et peut impliquer des violences systématiques contre les populations civiles.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Terminale technologique",
  },
  {
    id: "geo-tech-t-mondialisation", matiere: "Histoire-géographie", niveau: "terminale", voie: "technologique", type: "geographie",
    titre: "Des territoires inégalement intégrés dans la mondialisation",
    resume: "Les échanges mondiaux relient les territoires de façon inégale, selon leurs activités, leurs infrastructures et leurs décisions publiques.",
    points: ["Les grands ports, métropoles et corridors concentrent une part importante des flux.", "Les entreprises et les États orientent les investissements.", "Des territoires restent en marge ou dépendent fortement de certaines activités."],
    question: "Donne deux facteurs expliquant pourquoi un territoire attire des entreprises.",
    reponse: "Par exemple des infrastructures de transport efficaces et une main-d'œuvre qualifiée.", source: SOURCE_HISTOIRE, sourceTitre: "Éduscol · Terminale technologique",
  },
  {
    id: "sti2d-chaine-energie", matiere: "STI2D", niveau: "tous", voie: "technologique", serie: "STI2D", type: "technologie",
    titre: "Identifier une chaîne d'énergie",
    resume: "Étudier comment un système reçoit, distribue, convertit et transmet l'énergie permet d'expliquer son fonctionnement.",
    points: ["Identifier la source d'énergie et la fonction alimenter.", "Repérer la distribution et les convertisseurs (par exemple un moteur électrique).", "Relier la transmission à l'action finale du système."],
    question: "Dans un ventilateur, quel élément convertit l'énergie électrique en mouvement ?",
    reponse: "Le moteur électrique.", source: SOURCE_STI2D, sourceTitre: "Éduscol · Série STI2D",
  },
  {
    id: "sti2d-pwm", matiere: "STI2D", niveau: "tous", voie: "technologique", serie: "STI2D", type: "technologie",
    titre: "Comprendre un signal PWM et son rapport cyclique",
    resume: "La modulation de largeur d'impulsion commande la proportion de temps pendant laquelle un signal est à l'état haut.",
    points: ["Le rapport cyclique vaut durée à l'état haut divisée par période totale.", "À période fixe, modifier le rapport cyclique modifie la valeur moyenne du signal.", "Pour une commande de moteur, on observe ensuite l'effet sur la vitesse en tenant compte du montage."],
    question: "Si le signal est haut 5 ms sur une période de 20 ms, quel est le rapport cyclique ?",
    reponse: "5 ÷ 20 = 0,25, soit 25 %.", source: SOURCE_STI2D, sourceTitre: "Éduscol · Série STI2D",
  },
  {
    id: "sti2d-rendement", matiere: "STI2D", niveau: "tous", voie: "technologique", serie: "STI2D", type: "technologie",
    titre: "Évaluer un rendement énergétique",
    resume: "Le rendement compare une énergie ou une puissance utile à celle qui est reçue par un système.",
    points: ["Pour des puissances comparables, η = puissance utile / puissance reçue.", "Le résultat s'exprime souvent en pourcentage.", "Les pertes expliquent qu'un rendement réel soit généralement inférieur à 100 %."],
    question: "Un moteur reçoit 100 W et fournit 80 W utiles. Quel est son rendement ?",
    reponse: "80 / 100 = 0,80, soit 80 %.", source: SOURCE_STI2D, sourceTitre: "Éduscol · Série STI2D",
  },
  {
    id: "maths-proportion", matiere: "Mathématiques", niveau: "tous", voie: "toutes", type: "mathematiques",
    titre: "Proportions et pourcentages",
    resume: "Une proportion exprime la part d'un ensemble par rapport au total. On peut la représenter par une fraction, un nombre décimal ou un pourcentage.",
    points: ["Proportion = partie / total.", "Pour convertir une proportion en pourcentage, multiplier par 100.", "Toujours vérifier que partie et total utilisent la même unité."],
    question: "Une classe compte 8 élèves sur 20 participant à un projet. Quelle proportion cela représente-t-il ?",
    reponse: "8/20 = 0,4 = 40 %.", source: SOURCE_MATHS, sourceTitre: "Éduscol · Mathématiques au lycée",
  },
  {
    id: "pc-puissance", matiere: "Physique-chimie", niveau: "tous", voie: "toutes", type: "physique",
    titre: "Puissance et énergie électrique",
    resume: "La puissance correspond au rythme de transfert ou de conversion de l'énergie. Dans certains circuits continus, P = U × I.",
    points: ["La puissance se mesure en watts (W).", "En courant continu, P = U × I si la tension et le courant sont définis de manière cohérente.", "L'énergie transférée pendant une durée t vaut E = P × t pour une puissance constante."],
    question: "Un dispositif reçoit 12 V sous 2 A. Quelle est sa puissance électrique ?",
    reponse: "P = 12 × 2 = 24 W.", source: SOURCE_PHYSIQUE, sourceTitre: "Éduscol · Physique-chimie au lycée",
  },
  {
    id: "francais-1-argumenter", matiere: "Français", niveau: "premiere", voie: "toutes", type: "methode",
    titre: "Construire une réponse argumentée",
    resume: "Une réponse argumentée formule une idée précise, s'appuie sur le texte étudié et explique le lien entre la preuve et l'interprétation.",
    points: ["Commencer par répondre clairement à la question.", "Choisir une courte citation ou un élément précis du texte.", "Expliquer ce que cet exemple montre, plutôt que le répéter."],
    question: "Quel élément manque si une réponse donne une citation sans expliquer son sens ?",
    reponse: "L'analyse de la citation : il faut montrer comment elle justifie l'idée avancée.", source: SOURCE_FRANCAIS, sourceTitre: "Éduscol · Français en première",
  },
  {
    id: "francais-1-commentaire", matiere: "Français", niveau: "premiere", voie: "toutes", type: "methode",
    titre: "Repérer un procédé dans un commentaire de texte",
    resume: "Le commentaire associe l'observation du texte à une interprétation, en évitant les listes de figures de style sans explication.",
    points: ["Identifier le mouvement ou la situation du passage.", "Repérer un choix d'écriture significatif : vocabulaire, image, rythme, syntaxe.", "Expliquer l'effet produit dans le contexte du texte."],
    question: "Pourquoi ne suffit-il pas de relever une métaphore ?",
    reponse: "Parce qu'il faut aussi expliquer ce qu'elle suggère et comment elle contribue au sens du passage.", source: SOURCE_FRANCAIS, sourceTitre: "Éduscol · Français en première",
  },
  {
    id: "anglais-comprehension", matiere: "Anglais", niveau: "tous", voie: "toutes", type: "methode",
    titre: "Comprendre un document en anglais",
    resume: "Pour analyser un document écrit ou oral, commence par identifier sa situation de communication avant de chercher les détails.",
    points: ["Identifier l'auteur ou le locuteur, le destinataire et le thème.", "Repérer les informations explicites : who, what, where, when, why.", "Distinguer ce qui est dit de ce que l'on peut seulement déduire."],
    question: "In an article, what is the difference between a fact and an opinion?",
    reponse: "A fact can be checked; an opinion expresses a personal judgment or belief.", source: SOURCE_LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée",
  },
  {
    id: "anglais-tech-systeme", matiere: "Anglais", niveau: "tous", voie: "technologique", type: "methode",
    titre: "Présenter un système technique en anglais",
    resume: "En voie technologique, la langue vivante permet aussi de décrire un système, son fonctionnement et son utilité.",
    points: ["Présenter le but : This device is designed to…", "Décrire une entrée et une sortie : It converts electrical energy into motion.", "Expliquer un bénéfice et une limite en phrases simples."],
    question: "Complete: This motor converts electrical energy into ____.",
    reponse: "motion (ou mechanical energy selon le contexte).", source: SOURCE_LANGUES, sourceTitre: "Éduscol · Langues vivantes et ETLV",
  },
] as const;
