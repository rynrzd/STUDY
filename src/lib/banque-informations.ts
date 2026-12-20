import { PREMIERE } from "./banque-premiere.ts";
import { ATELIERS_SYSTEMES } from "./banque-ateliers-systemes.ts";
import { ATELIERS_SCIENCES } from "./banque-ateliers-sciences.ts";
import { ATELIERS_SOCIETE } from "./banque-ateliers-societe.ts";
import { ATELIERS_LANGUES } from "./banque-ateliers-langues.ts";
import { nomNormalise, type EnseignementSouhaite } from "./projet-professeur.ts";
import { contexteDeClasse, type ContextePedagogique, type NiveauBanque, type VoieBanque } from "./contexte-classe.ts";
export { contexteDeClasse, type ContextePedagogique, type NiveauBanque, type VoieBanque } from "./contexte-classe.ts";
import { parcoursPourRessource, texteRechercheParcours } from "./banque-parcours.ts";
import { indexerRechercheBanque, scoreRechercheBanque, termesRechercheBanque, type IndexRechercheBanque } from "./banque-recherche.ts";
import { RESSOURCES_COMPLEMENTAIRES } from "./banque-contenus-etendus.ts";
import { NOUVELLES_LANGUES } from "./banque-nouvelles-langues.ts";
import { NOUVELLES_TECH } from "./banque-nouvelles-tech.ts";
import { CHAPITRES_RENFORCES } from "./banque-chapitres-renforcement.ts";
import { CHAPITRES_CIBLES } from "./banque-ajouts-cibles.ts";
import { ENRICHISSEMENT_SCIENCES } from "./banque-enrichissement-sciences.ts";
import { ENRICHISSEMENT_HUMANITES } from "./banque-enrichissement-humanites.ts";
import { ENRICHISSEMENT_TECHNOLOGIES } from "./banque-enrichissement-technologies.ts";
import { ENRICHISSEMENT_TRANSVERSAUX } from "./banque-enrichissement-transversaux.ts";
import { ENRICHISSEMENT_CYCLE_TERMINAL } from "./banque-enrichissement-cycle-terminal.ts";
import { ENRICHISSEMENT_DISCIPLINES } from "./banque-enrichissement-disciplines.ts";
import { ENRICHISSEMENT_PROGRAMMES } from "./banque-enrichissement-programmes.ts";
import { ENRICHISSEMENT_NIVEAUX } from "./banque-enrichissement-niveaux.ts";
import { DIX_ECO } from "./banque-dix-eco.ts";
import { DIX_MANAGEMENT } from "./banque-dix-management.ts";
import { DIX_TECH } from "./banque-dix-tech.ts";
import { DIX_EPS } from "./banque-dix-eps.ts";
import { DIX_ETLV } from "./banque-dix-etlv.ts";
import { DIX_HGGSP } from "./banque-dix-hggsp.ts";
import { DIX_AR } from "./banque-dix-ar.ts";
import { DIX_LL } from "./banque-dix-ll.ts";
import { DIX_HLP } from "./banque-dix-hlp.ts";
import { DIX_PH } from "./banque-dix-ph.ts";
import { DIX_FR } from "./banque-dix-fr.ts";
import { DIX_SC } from "./banque-dix-sc.ts";
import { DIX_SES } from "./banque-dix-ses.ts";
import { DIX_NSI } from "./banque-dix-nsi.ts";
import { DIX_SVT } from "./banque-dix-svt.ts";
import { DIX_PC } from "./banque-dix-pc.ts";
import { DIX_SIN } from "./banque-dix-sin.ts";
import { DIX_ITEC } from "./banque-dix-itec.ts";
import { DIX_EE } from "./banque-dix-ee.ts";
import { DIX_AC } from "./banque-dix-ac.ts";
import { DIX_GR } from "./banque-dix-gr.ts";
import { DIX_LA } from "./banque-dix-la.ts";
import { DIX_ZH } from "./banque-dix-zh.ts";
import { DIX_IT } from "./banque-dix-it.ts";
import { DIX_DE } from "./banque-dix-de.ts";
import { DIX_ES } from "./banque-dix-es.ts";
import { DIX_EN } from "./banque-dix-en.ts";
import { DIX_SNT } from "./banque-dix-snt.ts";
import { DIX_SI } from "./banque-dix-si.ts";
import { DIX_STI2D } from "./banque-dix-sti2d.ts";

/**
 * Référentiel public : une matière ne se déduit jamais de la série STI2D.
 * Le couple (discipline enseignée, classe) détermine les ressources affichées.
 * Les souhaits d'inscription personnalisent l'écran, mais ne confèrent AUCUN
 * droit sur des cours, élèves ou documents privés.
 */
export interface AffectationBanque extends ContextePedagogique {
  readonly cle: string;
  readonly matiere: string;
  readonly classe: string | null;
  readonly coursId: string | null;
  readonly origine: "cours" | "inscription" | "declaration";
  /** Niveau vérifié pour toute la classe, prioritaire sur les préférences privées. */
  readonly niveauCommun?: boolean;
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
export const SOURCE_SVT = "https://eduscol.education.gouv.fr/5835/programmes-et-ressources-en-sciences-de-la-vie-et-de-la-terre-voie-gt";
export const SOURCE_NSI = "https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g";
export const SOURCE_SES = "https://eduscol.education.gouv.fr/5838/programmes-et-ressources-en-sciences-economiques-et-sociales-voie-gt";
export const SOURCE_PHILOSOPHIE = "https://eduscol.education.gouv.fr/5826/programmes-et-ressources-en-philosophie-voie-gt";
export const SOURCE_SI = "https://eduscol.education.gouv.fr/5832/programmes-et-ressources-en-sciences-de-l-ingenieur-voie-gt";
export const SOURCE_EPS = "https://eduscol.education.gouv.fr/5784/programmes-et-ressources-en-education-physique-et-sportive-eps-voie-gt";
export const SOURCE_ARTS = "https://eduscol.education.gouv.fr/5772/programmes-et-ressources-en-arts-plastiques-voie-gt";
export const SOURCE_ETLV = "https://eduscol.education.gouv.fr/5868/ressources-en-enseignement-technologique-en-langue-vivante-etlv-au-cycle-terminal-de-la-voie-technologique";
export const SOURCE_HGGSP = "https://eduscol.education.gouv.fr/5802/programmes-et-ressources-en-histoire-geographie-geopolitique-et-sciences-politiques-voie-g";

/** Associe « Histoire » et « Histoire-géographie » sans assimiler Français. */
export function cleMatiereBanque(matiere: string): string {
  const cle = nomNormalise(matiere);
  if (["histoire", "geographie", "histoiregeo", "histoiregeographie", "histoireetgeographie", "hg"].includes(cle)) return "histoiregeographie";
  if (["maths", "mathematique", "mathematiques"].includes(cle)) return "mathematiques";
  if (["physique", "chimie", "physiquechimie", "physiqueetchimie", "pc"].includes(cle)) return "physiquechimie";
  if (["sti2d", "i2d", "it", "2i2d", "ingenierieetdeveloppementdurable", "innovationtechnologique"].includes(cle)) return "sti2d";
  if (["svt", "sciencesdelavieetdelaterre", "sciencesdelavieterre"].includes(cle)) return "svt";
  if (["nsi", "numeriqueetsciencesinformatiques", "numeriqueetscienceinformatique"].includes(cle)) return "nsi";
  if (["ses", "scienceseconomiquesetsociales"].includes(cle)) return "ses";
  if (["si", "sciencesdelingenieur", "sciencesdelingenierie"].includes(cle)) return "si";
  if (["eps", "educationphysiqueetsportive"].includes(cle)) return "eps";
  if (["hggsp", "histoiregeographiegeopolitiqueetsciencespolitiques"].includes(cle)) return "hggsp";
  if (["etlv", "enseignementtechnologiqueenlanguevivante"].includes(cle)) return "etlv";
  if (["arts", "artsplastiques"].includes(cle)) return "arts";
  if (["economiegestion", "ecogestion"].includes(cle)) return "economiegestion";
  return cle;
}

export function cleSelectionBanque(matiere: string, classe: string | null): string {
  return `${cleMatiereBanque(matiere)}|${nomNormalise(classe ?? "")}`;
}

/** Un niveau explicitement choisi prime sur un libellé ambigu (STI2D2).
 * Il ne crée jamais une affectation ni un droit sur la classe. */
export function niveauDeBanque(
  affectation: AffectationBanque,
  preferences: ReadonlyMap<string, NiveauBanque>,
): AffectationBanque {
  if (affectation.niveauCommun && affectation.niveau !== "inconnu") return affectation;
  const niveau = preferences.get(affectation.cle);
  return niveau && niveau !== "inconnu" ? { ...affectation, niveau } : affectation;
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

// Catalogue éditorial immuable : une normalisation par fiche, pas une par frappe et par classe.
const indexRecherche = new Map<string, IndexRechercheBanque>();

/** Première sélection ciblée sans confondre les anciennes séries ni les voies. */
export function ressourcesPour(affectation: AffectationBanque, recherche = ""): RessourceInformation[] {
  // Le catalogue actuel n'est pas validé pour la voie professionnelle.
  if (affectation.voie === "professionnelle") return [];
  const mots = termesRechercheBanque(recherche);
  const scores = new Map<string, number>();
  if (recherche.trim() && mots.length === 0) return [];
  return RESSOURCES_BANQUE.filter((ressource) => {
    if (cleMatiereBanque(ressource.matiere) !== cleMatiereBanque(affectation.matiere)) return false;
    if (ressource.niveau !== "tous" && affectation.niveau !== "inconnu" && ressource.niveau !== affectation.niveau) return false;
    // Une série technologique identifiée commence en première, même si le niveau est encore inconnu.
    if (affectation.serie && affectation.niveau === "inconnu" && ressource.niveau === "seconde") return false;
    if (ressource.voie !== "toutes" && affectation.voie !== "inconnue" && ressource.voie !== affectation.voie) return false;
    if (ressource.serie && affectation.serie && ressource.serie !== affectation.serie) return false;
    if (!mots.length) return true;
    let index = indexRecherche.get(ressource.id);
    if (!index) {
      index = indexerRechercheBanque(ressource.titre, ressource.resume,
        parcoursPourRessource(ressource.id)?.motsCles ?? [],
        [ressource.matiere, ...ressource.points, texteRechercheParcours(ressource.id)].join(" "));
      indexRecherche.set(ressource.id, index);
    }
    const score = scoreRechercheBanque(index, mots);
    if (score === null) return false;
    scores.set(ressource.id, score);
    return true;
  }).sort((a, b) => {
    return (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0);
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
  {
    id: "maths-trigonometrie", matiere: "Mathématiques", niveau: "tous", voie: "toutes", type: "mathematiques",
    titre: "Trigonométrie : sinus, cosinus et tangente",
    resume: "Dans un triangle rectangle, les rapports trigonométriques relient les longueurs des côtés aux mesures des angles aigus.",
    points: ["sinus = côté opposé / hypoténuse ; cosinus = côté adjacent / hypoténuse.", "tangente = côté opposé / côté adjacent, pour un angle aigu du triangle rectangle.", "Identifier les côtés par rapport à l'angle choisi avant de remplacer les données."],
    question: "Dans un triangle rectangle, si le côté opposé mesure 3 cm et l'hypoténuse 5 cm, quel est le sinus de l'angle ?",
    reponse: "sinus = 3/5 = 0,6.", source: SOURCE_MATHS, sourceTitre: "Éduscol · Mathématiques au lycée",
  },
  {
    id: "maths-fonctions-affines", matiere: "Mathématiques", niveau: "tous", voie: "toutes", type: "mathematiques",
    titre: "Fonctions affines et lecture graphique",
    resume: "Une fonction affine s'écrit f(x) = ax + b. Sa représentation graphique est une droite dont le coefficient directeur est a.",
    points: ["b est l'ordonnée à l'origine : f(0) = b.", "a décrit la variation de f(x) lorsque x augmente d'une unité.", "Pour calculer une image, remplacer x dans l'expression puis effectuer les opérations."],
    question: "Pour f(x) = 2x + 3, quelle est l'image de 4 ?",
    reponse: "f(4) = 2 × 4 + 3 = 11.", source: SOURCE_MATHS, sourceTitre: "Éduscol · Mathématiques au lycée",
  },
  {
    id: "maths-statistiques", matiere: "Mathématiques", niveau: "tous", voie: "toutes", type: "mathematiques",
    titre: "Moyenne, médiane et dispersion",
    resume: "La moyenne décrit une valeur représentative, tandis que la médiane partage une série ordonnée en deux parties d'effectif comparable.",
    points: ["La moyenne est la somme des valeurs divisée par leur nombre si chaque valeur est comptée une fois.", "Pour une série de taille impaire, la médiane est la valeur centrale après classement.", "Une valeur extrême peut déplacer fortement la moyenne sans déplacer autant la médiane."],
    question: "Quelle est la médiane des valeurs 2, 4, 5, 6, 12 ?",
    reponse: "5, car c'est la valeur centrale des cinq données rangées.", source: SOURCE_MATHS, sourceTitre: "Éduscol · Mathématiques au lycée",
  },
  {
    id: "pc-ohm", matiere: "Physique-chimie", niveau: "tous", voie: "toutes", type: "physique",
    titre: "Loi d'Ohm : tension, résistance et intensité",
    resume: "Pour un conducteur ohmique, la tension U à ses bornes est proportionnelle à l'intensité I qui le traverse : U = R × I.",
    points: ["U s'exprime en volts, R en ohms et I en ampères.", "La relation U = R × I concerne un conducteur ohmique dans des conditions adaptées.", "Vérifier la cohérence des unités avant de calculer."],
    question: "Une résistance de 10 Ω est parcourue par 0,2 A. Quelle est la tension ?",
    reponse: "U = 10 × 0,2 = 2 V.", source: SOURCE_PHYSIQUE, sourceTitre: "Éduscol · Physique-chimie au lycée",
  },
  {
    id: "pc-periode-frequence", matiere: "Physique-chimie", niveau: "tous", voie: "toutes", type: "physique",
    titre: "Signaux périodiques : période et fréquence",
    resume: "La période T est la durée d'un motif qui se répète. La fréquence f est le nombre de répétitions par seconde.",
    points: ["Pour un signal périodique : f = 1/T et T = 1/f.", "T est en secondes et f en hertz.", "Pour 50 Hz, la période vaut 0,02 s, soit 20 ms."],
    question: "Quelle est la période d'un signal de fréquence 100 Hz ?",
    reponse: "T = 1/100 = 0,01 s = 10 ms.", source: SOURCE_PHYSIQUE, sourceTitre: "Éduscol · Physique-chimie au lycée",
  },
  {
    id: "svt-cellules", matiere: "SVT", niveau: "seconde", voie: "toutes", type: "methode",
    titre: "La cellule, unité du vivant",
    resume: "Les êtres vivants sont constitués d'une ou plusieurs cellules. Selon les organismes, les cellules présentent des structures différentes.",
    points: ["La membrane plasmique délimite la cellule et permet des échanges avec son environnement.", "Le cytoplasme contient différents constituants cellulaires.", "Un microscope permet d'observer des structures qu'on ne distingue pas à l'œil nu."],
    question: "Quelle structure délimite une cellule et participe aux échanges avec son milieu ?",
    reponse: "La membrane plasmique.", source: SOURCE_SVT, sourceTitre: "Éduscol · SVT, lycée",
  },
  {
    id: "svt-biodiversite", matiere: "SVT", niveau: "seconde", voie: "toutes", type: "methode",
    titre: "Biodiversité : observer, comparer, expliquer",
    resume: "La biodiversité concerne la diversité des écosystèmes, des espèces et des individus d'une même espèce.",
    points: ["Une espèce n'est pas la même chose qu'un individu observé.", "La diversité génétique contribue à la variation entre individus d'une espèce.", "Pour comparer deux milieux, préciser la méthode d'échantillonnage et les limites des observations."],
    question: "Cite les trois niveaux fréquemment utilisés pour décrire la biodiversité.",
    reponse: "Diversité des écosystèmes, des espèces et diversité génétique au sein des espèces.", source: SOURCE_SVT, sourceTitre: "Éduscol · SVT, seconde",
  },
  {
    id: "nsi-algorithmique", matiere: "NSI", niveau: "premiere", voie: "generale", type: "methode",
    titre: "Algorithmique : variables, conditions et boucles",
    resume: "Un algorithme décrit une suite finie et précise d'opérations. Les variables mémorisent des valeurs et les structures de contrôle organisent l'exécution.",
    points: ["Une condition permet de choisir entre plusieurs traitements.", "Une boucle répète un traitement selon un nombre d'itérations ou un critère d'arrêt.", "Tester un algorithme exige de considérer les cas ordinaires et les cas limites."],
    question: "Quel est le rôle d'une boucle dans un programme ?",
    reponse: "Répéter un bloc d'instructions selon la règle de boucle choisie.", source: SOURCE_NSI, sourceTitre: "Éduscol · NSI, voie générale",
  },
  {
    id: "nsi-structures", matiere: "NSI", niveau: "premiere", voie: "generale", type: "methode",
    titre: "Données : listes et dictionnaires",
    resume: "On peut représenter un ensemble de données par une liste ordonnée ou par un dictionnaire reliant des clés à des valeurs.",
    points: ["Une liste permet de parcourir des éléments et d'accéder à une position.", "Un dictionnaire associe une clé à une valeur ; les clés sont uniques au sein du dictionnaire.", "Le choix de structure dépend des opérations utiles : parcours, accès par clé ou modification."],
    question: "Quelle structure choisir pour retrouver la note d'un élève à partir de son identifiant ?",
    reponse: "Un dictionnaire dont les clés sont des identifiants uniques et les valeurs les notes correspondantes.", source: SOURCE_NSI, sourceTitre: "Éduscol · NSI, voie générale",
  },
  {
    id: "ses-marche", matiere: "SES", niveau: "premiere", voie: "generale", type: "methode",
    titre: "Comment un marché concurrentiel fonctionne-t-il ?",
    resume: "Sur un marché, l'offre et la demande décrivent des comportements de vendeurs et d'acheteurs ; leur rencontre contribue à déterminer un prix.",
    points: ["En général, une hausse du prix réduit les quantités demandées, toutes choses égales par ailleurs.", "En général, un prix plus élevé peut inciter les vendeurs à offrir davantage.", "Un modèle de marché simplifie la réalité : il faut préciser ses hypothèses."],
    question: "Quelle différence entre offre et demande ?",
    reponse: "L'offre décrit ce que les vendeurs proposent à un prix donné ; la demande ce que les acheteurs souhaitent acquérir.", source: SOURCE_SES, sourceTitre: "Éduscol · SES, première générale",
  },
  {
    id: "ses-socialisation", matiere: "SES", niveau: "premiere", voie: "generale", type: "methode",
    titre: "La socialisation et la diversité des parcours",
    resume: "La socialisation est un processus par lequel un individu intériorise des normes, des valeurs et des façons d'agir au contact de groupes et d'institutions.",
    points: ["La famille, l'école, les pairs et les médias jouent des rôles différents selon les situations.", "Les normes orientent les comportements, tandis que les valeurs désignent des idéaux jugés importants.", "Les expériences de socialisation varient selon les milieux sociaux et les trajectoires individuelles."],
    question: "Pourquoi deux personnes n'ont-elles pas forcément les mêmes habitudes sociales ?",
    reponse: "Leurs environnements et expériences de socialisation peuvent être différents.", source: SOURCE_SES, sourceTitre: "Éduscol · SES, première générale",
  },
  {
    id: "philo-dissertation", matiere: "Philosophie", niveau: "terminale", voie: "toutes", type: "methode",
    titre: "Construire une dissertation philosophique",
    resume: "La dissertation examine une difficulté posée par une question, au lieu de juxtaposer des opinions ou des citations.",
    points: ["Définir les termes de la question et faire apparaître ce qui fait problème.", "Présenter des arguments et des objections articulés, avec des exemples pertinents.", "La conclusion répond à la question en tenant compte des distinctions acquises."],
    question: "À quoi sert une problématique dans une dissertation ?",
    reponse: "À faire apparaître la difficulté réelle que l'argumentation doit examiner.", source: SOURCE_PHILOSOPHIE, sourceTitre: "Éduscol · Philosophie, terminale",
  },
  {
    id: "philo-liberte", matiere: "Philosophie", niveau: "terminale", voie: "toutes", type: "methode",
    titre: "Liberté : distinguer choix, contrainte et responsabilité",
    resume: "Réfléchir à la liberté conduit à distinguer pouvoir choisir, agir sans contrainte et répondre de ses actes.",
    points: ["La liberté d'agir ne signifie pas automatiquement absence de toute règle.", "Une contrainte extérieure peut réduire les possibilités d'action.", "Pour argumenter, préciser le sens de « liberté » que l'on examine et envisager des objections."],
    question: "Pourquoi faut-il définir le mot « liberté » avant de répondre à un sujet ?",
    reponse: "Parce que liberté de choix, liberté d'action et autonomie ne renvoient pas exactement à la même question.", source: SOURCE_PHILOSOPHIE, sourceTitre: "Éduscol · Philosophie, terminale",
  },
  {
    id: "espagnol-document", matiere: "Espagnol", niveau: "tous", voie: "toutes", type: "methode",
    titre: "Comprender un documento en español",
    resume: "Pour comprendre un texte ou une image en espagnol, identifier d'abord le type de document, son sujet et son contexte.",
    points: ["¿Quién habla? ¿A quién se dirige? ¿De qué trata el documento?", "Séparer les informations explicitement présentes des interprétations.", "Appuyer sa réponse sur un mot, une phrase ou un élément visuel précis."],
    question: "Que signifie « ¿De qué trata el documento? » ?",
    reponse: "« De quoi parle le document ? »", source: SOURCE_LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée, espagnol",
  },
  {
    id: "espagnol-argumenter", matiere: "Espagnol", niveau: "tous", voie: "toutes", type: "methode",
    titre: "Expresar una opinión y justificarla",
    resume: "Pour argumenter en espagnol, annoncer une idée, la justifier puis nuancer si nécessaire.",
    points: ["Creo que… / Pienso que… introduisent une opinion.", "Porque… apporte une justification ; por ejemplo… introduit un exemple.", "Sin embargo… permet d'opposer ou de nuancer une idée."],
    question: "Quel connecteur espagnol signifie « cependant » ?",
    reponse: "Sin embargo.", source: SOURCE_LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée, espagnol",
  },
  {
    id: "allemand-document", matiere: "Allemand", niveau: "tous", voie: "toutes", type: "methode",
    titre: "Ein Dokument auf Deutsch verstehen",
    resume: "Comprendre un document allemand commence par le contexte, les personnes concernées et la recherche d'indices explicites.",
    points: ["Wer? signifie « qui ? » ; was? signifie « quoi ? ».", "Wann? demande « quand ? », wo? demande « où ? ».", "Pour vérifier une hypothèse, relire la phrase du document qui la soutient."],
    question: "Que signifie « Wann? » en allemand ?",
    reponse: "« Quand ? »", source: SOURCE_LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée, allemand",
  },
  {
    id: "allemand-argumenter", matiere: "Allemand", niveau: "tous", voie: "toutes", type: "methode",
    titre: "Begründen : exprimer et justifier une opinion",
    resume: "En allemand, une réponse argumentée doit être compréhensible et reliée aux éléments du document.",
    points: ["Ich denke, dass… annonce ce que l'on pense ; le verbe conjugué est à la fin de la subordonnée.", "Weil… introduit une cause et place généralement le verbe conjugué en fin de proposition subordonnée.", "Zum Beispiel… permet d'appuyer une idée sur un exemple."],
    question: "Quel mot allemand peut introduire une cause ?",
    reponse: "Weil.", source: SOURCE_LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée, allemand",
  },
  {
    id: "si-demarche", matiere: "Sciences de l'ingénieur", niveau: "premiere", voie: "generale", type: "technologie",
    titre: "Démarche de l'ingénieur : analyser, modéliser, vérifier",
    resume: "L'étude d'un système technique mobilise un besoin, des exigences, un modèle, des essais et une comparaison entre résultats attendus et observés.",
    points: ["Décrire la fonction de service et les contraintes du système.", "Construire un modèle en explicitant les hypothèses et grandeurs considérées.", "Comparer simulation, mesure et exigence pour identifier les écarts."],
    question: "Pourquoi une simulation doit-elle être confrontée à des mesures ?",
    reponse: "Pour vérifier si le modèle représente suffisamment le système réel dans les conditions étudiées.", source: SOURCE_SI, sourceTitre: "Éduscol · Sciences de l'ingénieur, voie générale",
  },
  {
    id: "etlv-systeme", matiere: "ETLV", niveau: "tous", voie: "technologique", type: "methode",
    titre: "ETLV : présenter un projet technologique en langue vivante",
    resume: "L'ETLV relie une situation technique à une communication dans une langue vivante, en co-enseignement.",
    points: ["Décrire à qui le système s'adresse et à quoi il sert.", "Préciser ses entrées, ses transformations et ses sorties avec des termes techniques simples.", "Distinguer ce qui est mesuré de ce qui relève d'une promesse ou d'un avis."],
    question: "Dans la présentation d'un produit, pourquoi décrire le public visé ?",
    reponse: "Pour expliquer le besoin concret auquel répond le système.", source: SOURCE_ETLV, sourceTitre: "Éduscol · ETLV, voie technologique",
  },
  {
    id: "eps-effort", matiere: "EPS", niveau: "tous", voie: "toutes", type: "methode",
    titre: "Analyser son effort et progresser en sécurité",
    resume: "En EPS, observer son effort et ses sensations aide à adapter un projet d'entraînement aux objectifs et aux consignes données par l'enseignant.",
    points: ["Définir un objectif réaliste et mesurable pour la séance.", "Prendre en compte l'échauffement, les règles de sécurité et le temps de récupération.", "Noter les résultats et le ressenti pour comparer les séances, sans confondre progrès et performance absolue."],
    question: "Pourquoi conserver une trace des résultats de plusieurs séances ?",
    reponse: "Pour observer une évolution en tenant compte des conditions d'effort et adapter le projet d'entraînement.", source: SOURCE_EPS, sourceTitre: "Éduscol · EPS au lycée",
  },
  {
    id: "arts-composition", matiere: "Arts plastiques", niveau: "tous", voie: "generale", type: "methode",
    titre: "Composition, cadrage et intention artistique",
    resume: "L'analyse d'une image relie les choix de composition, de matériaux et de cadrage à l'effet ressenti et à l'intention de création.",
    points: ["Identifier ce que montre l'œuvre, sans interpréter trop vite.", "Observer cadrage, échelle, couleurs, matériaux et organisation de l'espace.", "Proposer une interprétation en citant un choix plastique précis."],
    question: "Quelle différence entre décrire et interpréter une image ?",
    reponse: "Décrire relève les éléments observables ; interpréter propose un sens en s'appuyant sur ces observations.", source: SOURCE_ARTS, sourceTitre: "Éduscol · Arts plastiques, lycée",
  },
  {
    id: "hggsp-information", matiere: "HGGSP", niveau: "premiere", voie: "generale", type: "histoire",
    titre: "S'informer : analyser les sources et leur fiabilité",
    resume: "Étudier l'information suppose d'identifier producteurs, supports, publics et méthodes de vérification, avant d'interpréter un fait.",
    points: ["Distinguer le fait documenté, l'opinion et l'hypothèse.", "Comparer plusieurs sources indépendantes et repérer leur contexte de production.", "Un titre accrocheur ne suffit pas pour établir qu'une information est exacte."],
    question: "Pourquoi croiser des sources différentes ?",
    reponse: "Pour confronter les affirmations à des preuves et repérer leurs limites ou contradictions.", source: SOURCE_HGGSP, sourceTitre: "Éduscol · HGGSP, première générale",
  },
  {
    id: "hggsp-environnement", matiere: "HGGSP", niveau: "terminale", voie: "generale", type: "geographie",
    titre: "L'environnement : exploiter, préserver et coopérer",
    resume: "Les enjeux environnementaux combinent des décisions politiques, des connaissances scientifiques et des intérêts parfois divergents.",
    points: ["Définir l'échelle spatiale et temporelle du problème étudié.", "Identifier les acteurs : États, entreprises, habitants et organisations.", "Évaluer une décision à partir de ses effets, de ses limites et de ses conditions de mise en œuvre."],
    question: "Pourquoi une question environnementale peut-elle susciter des conflits d'usage ?",
    reponse: "Parce que plusieurs acteurs peuvent rechercher des usages différents d'une même ressource ou d'un même territoire.", source: SOURCE_HGGSP, sourceTitre: "Éduscol · HGGSP, terminale générale",
  },
  {
    id: "technologie-systemes", matiere: "Technologie", niveau: "tous", voie: "toutes", type: "technologie",
    titre: "Analyser un système technique : fonction, entrées et sorties",
    resume: "Une méthode transversale pour décrire le besoin, le fonctionnement et la validation d'un objet technique, sans l'assimiler à un programme de lycée autonome.",
    points: ["Décrire la fonction d'usage indépendamment de la solution technique.", "Repérer les entrées d'énergie et de commande ainsi que les sorties utiles et les pertes.", "Vérifier une exigence par un essai documenté et garder les incertitudes visibles."],
    question: "Quelle est la fonction d'usage d'une lampe de bureau ?", reponse: "Éclairer une zone de travail ; la LED éventuelle est un composant, pas le service demandé.",
    source: SOURCE_STI2D, sourceTitre: "Éduscol · Référence technologique interdisciplinaire (chapitre original transversal)",
  },
  ...RESSOURCES_COMPLEMENTAIRES,
  ...NOUVELLES_LANGUES.map((entree) => entree.fiche),
  ...NOUVELLES_TECH.map((entree) => entree.fiche),
  ...CHAPITRES_RENFORCES.map((entree) => entree.fiche),
  ...CHAPITRES_CIBLES.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_SCIENCES.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_HUMANITES.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_TECHNOLOGIES.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_TRANSVERSAUX.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_CYCLE_TERMINAL.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_DISCIPLINES.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_PROGRAMMES.map((entree) => entree.fiche),
  ...ENRICHISSEMENT_NIVEAUX.map((entree) => entree.fiche),
  ...DIX_ECO.map((entree) => entree.fiche),
  ...DIX_MANAGEMENT.map((entree) => entree.fiche),
  ...DIX_TECH.map((entree) => entree.fiche),
  ...DIX_EPS.map((entree) => entree.fiche),
  ...DIX_ETLV.map((entree) => entree.fiche),
  ...DIX_HGGSP.map((entree) => entree.fiche),
  ...DIX_AR.map((entree) => entree.fiche),
  ...DIX_LL.map((entree) => entree.fiche),
  ...DIX_HLP.map((entree) => entree.fiche),
  ...DIX_PH.map((entree) => entree.fiche),
  ...DIX_FR.map((entree) => entree.fiche),
  ...DIX_SC.map((entree) => entree.fiche),
  ...DIX_SES.map((entree) => entree.fiche),
  ...DIX_NSI.map((entree) => entree.fiche),
  ...DIX_SVT.map((entree) => entree.fiche),
  ...DIX_PC.map((entree) => entree.fiche),
  ...DIX_SIN.map((entree) => entree.fiche),
  ...DIX_ITEC.map((entree) => entree.fiche),
  ...DIX_EE.map((entree) => entree.fiche),
  ...DIX_AC.map((entree) => entree.fiche),
  ...DIX_GR.map((entree) => entree.fiche),
  ...DIX_LA.map((entree) => entree.fiche),
  ...DIX_ZH.map((entree) => entree.fiche),
  ...DIX_IT.map((entree) => entree.fiche),
  ...DIX_DE.map((entree) => entree.fiche),
  ...DIX_ES.map((entree) => entree.fiche),
  ...DIX_EN.map((entree) => entree.fiche),
  ...DIX_SNT.map((entree) => entree.fiche),
  ...DIX_SI.map((entree) => entree.fiche),
  ...DIX_STI2D.map((entree) => entree.fiche),
  ...ATELIERS_SYSTEMES.map((atelier) => atelier.fiche),
  ...PREMIERE.map((chapitre) => chapitre.fiche),
  ...ATELIERS_SCIENCES.map((atelier) => atelier.fiche),
  ...ATELIERS_SOCIETE.map((atelier) => atelier.fiche),
  ...ATELIERS_LANGUES.map((atelier) => atelier.fiche),
] as const;
