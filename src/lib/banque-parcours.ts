import { PREMIERE } from "./banque-premiere.ts";
import { ATELIERS_SYSTEMES } from "./banque-ateliers-systemes.ts";
import { ATELIERS_SCIENCES } from "./banque-ateliers-sciences.ts";
import { ATELIERS_SOCIETE } from "./banque-ateliers-societe.ts";
import { ATELIERS_LANGUES } from "./banque-ateliers-langues.ts";
/**
 * Chapitres éditoriaux vérifiables de la banque publique AvecStudy.
 * Chaque exercice appartient à un chapitre et renvoie à une leçon précise.
 * Aucun contenu n'est présenté comme une publication d'un professeur.
 */
import { PARCOURS_COMPLEMENTAIRES } from "./banque-contenus-etendus.ts";
import { CHAPITRES_TRANSVERSAUX } from "./banque-chapitres-transversaux.ts";
import { CHAPITRES_SPECIALITES } from "./banque-chapitres-specialites.ts";
import { CHAPITRES_SCIENCES } from "./banque-chapitres-sciences.ts";
import { CHAPITRES_HISTOIRE } from "./banque-chapitres-histoire.ts";
import { CHAPITRES_LANGUES } from "./banque-chapitres-langues.ts";
import { CHAPITRES_SOCIETE } from "./banque-chapitres-societe.ts";
import { contientRepereBanque, motsRechercheBanque, singulierPrudentBanque, SIGLES_PEDAGOGIQUES } from "./banque-recherche.ts";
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
import { enrichirComplements } from "./banque-complements.ts";
import { enrichirExercicesMaths } from "./banque-exercices-maths.ts";
import { enrichirExercicesPhysique } from "./banque-exercices-physique.ts";
import { enrichirExercicesHistoire } from "./banque-exercices-histoire.ts";
import { enrichirExercicesGeographie } from "./banque-exercices-geographie.ts";
import { enrichirExercicesNsi } from "./banque-exercices-nsi.ts";
import { enrichirExercicesFrancais } from "./banque-exercices-francais.ts";
import { enrichirExercicesAnglais } from "./banque-exercices-anglais.ts";
import { enrichirExercicesSvt } from "./banque-exercices-svt.ts";
import { enrichirExercicesSes } from "./banque-exercices-ses.ts";
import { enrichirExercicesPhilosophie } from "./banque-exercices-philosophie.ts";
export interface PartieLecon {
  readonly id: string;
  readonly titre: string;
  readonly paragraphes: readonly string[];
}

export interface ExerciceBanque {
  readonly id: string;
  readonly partieId: string;
  readonly rubrique: string;
  readonly niveau: "Découvrir" | "Appliquer" | "Approfondir";
  readonly type: "qcm" | "redaction" | "calcul";
  readonly enonce: string;
  readonly choix?: readonly string[];
  readonly bonneReponse?: number;
  readonly indice: string;
  readonly correction: string;
}

export interface ParcoursBanque {
  readonly ressourceId: string;
  readonly motsCles: readonly string[];
  readonly objectifs: readonly string[];
  readonly parties: readonly PartieLecon[];
  readonly vocabulaire: readonly { terme: string; definition: string }[];
  readonly exercices: readonly ExerciceBanque[];
  readonly precisionSource: string;
}

const PARCOURS_INITIAUX: readonly ParcoursBanque[] = [
  {
    ressourceId: "histoire-tech-1-1848",
    motsCles: ["1848", "Deuxième République", "Second Empire", "Napoléon III", "suffrage universel", "industrialisation", "chemin de fer", "Creusot"],
    objectifs: ["Identifier les avancées démocratiques de 1848", "Distinguer Deuxième République et Second Empire", "Relier industrialisation et changements sociaux"],
    parties: [
      { id: "regimes", titre: "De 1848 à 1852 : l'espoir républicain et ses limites", paragraphes: [
        "La révolution de février 1848 met fin à la monarchie de Juillet et ouvre la Deuxième République. Le suffrage universel masculin est instauré : tous les hommes adultes peuvent participer aux élections, mais les femmes restent exclues du vote. L'abolition de l'esclavage dans les colonies françaises est décrétée la même année.",
        "Les tensions sociales demeurent fortes, comme le révèlent les journées de Juin 1848 à Paris. Louis-Napoléon Bonaparte est élu président de la République en décembre 1848 ; son coup d'État du 2 décembre 1851 ouvre la voie au Second Empire, proclamé en 1852.",
      ] },
      { id: "societe", titre: "Le Second Empire et les transformations du travail", paragraphes: [
        "Sous Napoléon III, le pouvoir est d'abord autoritaire : l'opposition et la presse sont étroitement contrôlées. Le régime accompagne pourtant une modernisation économique, illustrée par l'extension du chemin de fer, l'essor des banques et le développement des usines.",
        "L'industrialisation transforme les métiers et accélère l'urbanisation. Les conditions de vie et de travail restent difficiles pour de nombreux ouvriers. La défaite française contre la Prusse en 1870 entraîne la chute du Second Empire et ouvre une nouvelle période républicaine.",
      ] },
    ],
    vocabulaire: [{ terme: "Suffrage universel masculin", definition: "Droit de vote accordé à tous les hommes adultes, indépendamment de leur fortune." }, { terme: "Industrialisation", definition: "Développement de la production mécanisée et des activités industrielles." }, { terme: "Régime autoritaire", definition: "Régime dans lequel le pouvoir est concentré et les libertés politiques limitées." }],
    exercices: [
      { id: "1848-1", partieId: "regimes", rubrique: "Repères", niveau: "Découvrir", type: "qcm", enonce: "Quelle mesure politique majeure est prise en France en 1848 ?", choix: ["Le droit de vote des femmes", "Le suffrage universel masculin", "L'instauration du Second Empire"], bonneReponse: 1, indice: "Cherche qui obtient le droit de voter à partir de 1848.", correction: "En 1848, la Deuxième République instaure le suffrage universel masculin. Les femmes ne votent pas encore et le Second Empire ne commence qu'en 1852." },
      { id: "1848-2", partieId: "regimes", rubrique: "Chronologie", niveau: "Appliquer", type: "redaction", enonce: "Remets dans l'ordre la révolution de Février, le coup d'État de Louis-Napoléon Bonaparte et le début du Second Empire, avec leurs années.", indice: "Les dates sont 1848, 1851 et 1852.", correction: "Février 1848 : chute de la monarchie et proclamation de la Deuxième République. 2 décembre 1851 : coup d'État de Louis-Napoléon Bonaparte. 1852 : proclamation du Second Empire." },
      { id: "1848-3", partieId: "societe", rubrique: "Expliquer", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi le Second Empire peut être décrit à la fois comme autoritaire et comme une période de modernisation.", indice: "Distingue les libertés politiques et les transformations économiques.", correction: "Le pouvoir de Napoléon III limite d'abord l'opposition et la liberté de la presse. Dans le même temps, l'économie se modernise avec l'industrie, les chemins de fer, les banques et l'extension des villes." },
    ],
    precisionSource: "Synthèse originale alignée sur le thème 2 d'histoire de première technologique, programme officiel Éduscol ; à compléter par les documents choisis par le professeur.",
  },
  {
    ressourceId: "histoire-tech-1-troisieme-republique",
    motsCles: ["Troisième République", "République", "colonisation", "Dreyfus", "laïcité", "1905", "école", "Jules Ferry", "empire colonial"],
    objectifs: ["Comprendre la stabilisation républicaine", "Expliquer le rôle de l'école et de la laïcité", "Identifier les contradictions de l'expansion coloniale"],
    parties: [
      { id: "republique", titre: "Affirmer les institutions et les libertés républicaines", paragraphes: [
        "La Troisième République s'installe à partir de 1870 et se consolide au fil des décennies. Elle développe des libertés publiques et fait de l'école un lieu majeur de formation des citoyens. Les lois scolaires de 1881-1882 rendent l'enseignement primaire public gratuit et obligatoire, et posent le cadre de sa laïcisation.",
        "L'affaire Dreyfus révèle à partir de 1894 des tensions profondes liées à l'antisémitisme et au rôle de l'armée et de la justice. La loi de 1905 établit la séparation des Églises et de l'État. Ces débats interrogent la mise en pratique des valeurs républicaines.",
      ] },
      { id: "colonies", titre: "Un régime républicain et un empire colonial", paragraphes: [
        "La Troisième République participe à l'expansion coloniale française en Afrique et en Asie. Dans les territoires colonisés, la domination repose sur des conquêtes, des administrations inégalitaires et des rapports de pouvoir qui contredisent souvent les principes d'égalité affirmés en métropole.",
        "Étudier une société coloniale impose de distinguer les groupes d'habitants, leurs droits, leurs conditions de vie et les formes de résistance. On peut ainsi expliquer pourquoi l'histoire républicaine ne se résume pas à une succession de progrès sans contradictions.",
      ] },
    ],
    vocabulaire: [{ terme: "Laïcité", definition: "Principe d'organisation de l'État qui garantit la liberté de conscience et la neutralité des pouvoirs publics à l'égard des cultes." }, { terme: "Antisémitisme", definition: "Hostilité, discrimination ou haine visant les personnes juives." }, { terme: "Colonisation", definition: "Prise de contrôle et domination d'un territoire par une puissance extérieure." }],
    exercices: [
      { id: "rep-1", partieId: "republique", rubrique: "Dates", niveau: "Découvrir", type: "qcm", enonce: "Quelle loi marque la séparation des Églises et de l'État en France ?", choix: ["La loi de 1848", "La loi de 1905", "La loi de 1918"], bonneReponse: 1, indice: "Elle est adoptée quelques années après l'affaire Dreyfus.", correction: "La loi du 9 décembre 1905 organise la séparation des Églises et de l'État et constitue un repère fondamental de la laïcité française." },
      { id: "rep-2", partieId: "republique", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "En quoi l'école publique joue-t-elle un rôle dans le projet de la Troisième République ?", indice: "Pense à l'instruction et à la formation des futurs citoyens.", correction: "L'école publique vise à étendre l'instruction et à former des citoyens connaissant des valeurs et des institutions communes. Les lois scolaires renforcent ce projet tout en révélant les débats de l'époque." },
      { id: "rep-3", partieId: "colonies", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Explique une contradiction entre les principes républicains et les réalités de l'empire colonial.", indice: "Compare le principe d'égalité avec le statut des populations colonisées.", correction: "La République affirme l'égalité en droit, mais la colonisation soumet de nombreuses populations à une domination politique et à des statuts inégalitaires. Il faut nommer cette contradiction, sans présenter la colonisation comme un simple progrès." },
    ],
    precisionSource: "Synthèse originale alignée sur le thème 3 d'histoire de première technologique, programme officiel Éduscol ; l'histoire coloniale est présentée avec ses rapports de domination.",
  },
  {
    ressourceId: "histoire-tech-1-premiere-guerre",
    motsCles: ["Première Guerre mondiale", "1914", "1918", "1916", "Somme", "tranchées", "génocide arménien", "empires", "Versailles", "front"],
    objectifs: ["Situer la guerre dans le temps", "Distinguer la mobilisation des militaires et des civils", "Expliquer les transformations politiques après le conflit"],
    parties: [
      { id: "conflit", titre: "1914-1918 : une guerre industrielle et mondiale", paragraphes: [
        "Déclenchée en Europe en 1914, la Première Guerre mondiale mobilise des puissances et leurs empires sur plusieurs continents. Les fronts s'étendent et les combats utilisent massivement l'artillerie et des armes industrielles. Les tranchées symbolisent la guerre de position sur une partie du front occidental.",
        "La mobilisation touche les soldats, mais également les économies et les populations civiles : usines, transports, approvisionnements et propagande participent à l'effort de guerre. Des combattants et travailleurs venus des empires coloniaux contribuent au conflit. Le génocide des Arméniens, engagé en 1915 dans l'Empire ottoman, appartient à l'histoire des violences massives contre les civils.",
      ] },
      { id: "paix", titre: "La fin des empires et une paix difficile", paragraphes: [
        "L'armistice du 11 novembre 1918 met fin aux combats sur le front occidental, mais les traités qui suivent réorganisent durablement l'Europe. Les empires allemand, austro-hongrois, russe et ottoman s'effondrent ou se transforment profondément au cours de cette période.",
        "Les nouveaux tracés frontaliers et les choix des vainqueurs ne résolvent pas toutes les tensions. La Société des Nations, créée après la guerre, cherche à favoriser la coopération internationale, tandis que les sociétés doivent affronter les pertes humaines et les destructions.",
      ] },
    ],
    vocabulaire: [{ terme: "Mobilisation", definition: "Mise en œuvre des personnes, ressources et moyens d'une société pour un conflit." }, { terme: "Front", definition: "Zone où les armées adverses se font face et combattent." }, { terme: "Armistice", definition: "Accord qui suspend les combats, distinct d'un traité de paix." }],
    exercices: [
      { id: "pgm-1", partieId: "conflit", rubrique: "Repères", niveau: "Découvrir", type: "qcm", enonce: "Quelles dates encadrent la Première Guerre mondiale ?", choix: ["1789-1815", "1914-1918", "1939-1945"], bonneReponse: 1, indice: "Ne la confonds pas avec la Seconde Guerre mondiale.", correction: "La Première Guerre mondiale commence en 1914 et s'achève en 1918. Le 11 novembre 1918 est la date de l'armistice sur le front occidental." },
      { id: "pgm-2", partieId: "conflit", rubrique: "Argumenter", niveau: "Appliquer", type: "redaction", enonce: "Montre en trois phrases que le conflit mobilise des acteurs bien au-delà des soldats au front.", indice: "Appuie-toi sur les usines, les civils et les empires coloniaux.", correction: "La production industrielle et les transports sont mobilisés pour approvisionner les armées. Les civils subissent des pénuries et des violences. Des soldats et des travailleurs provenant des empires coloniaux participent également à l'effort de guerre." },
      { id: "pgm-3", partieId: "paix", rubrique: "Expliquer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi l'armistice de 1918 ne suffit-il pas à garantir une paix durable en Europe ?", indice: "Distingue la fin des combats et les conséquences des traités.", correction: "Un armistice suspend les combats, mais les traités doivent redessiner des frontières et définir des relations entre États après l'effondrement des empires. Ils suscitent de nouveaux désaccords, et les sociétés portent les traces des destructions et des pertes." },
    ],
    precisionSource: "Synthèse originale alignée sur le thème 4 d'histoire de première technologique, programme officiel Éduscol ; les victimes et le génocide arménien sont mentionnés explicitement.",
  },
  {
    ressourceId: "geo-tech-1-espaces-ruraux",
    motsCles: ["espaces ruraux", "campagnes", "périurbanisation", "multifonctionnalité", "agrotourisme", "agriculture", "tourisme rural"],
    objectifs: ["Définir la multifonctionnalité rurale", "Identifier les effets de la périurbanisation", "Comparer les usages d'un espace rural"],
    parties: [
      { id: "fonctions", titre: "Des campagnes qui ne sont pas seulement agricoles", paragraphes: [
        "Les espaces ruraux restent marqués par des activités agricoles, mais ils accueillent aussi des logements, des entreprises, des loisirs, des espaces naturels protégés et des services. On parle de multifonctionnalité lorsque plusieurs usages coexistent sur un même territoire.",
        "Ces usages peuvent se compléter ou entrer en concurrence : une activité touristique peut soutenir l'économie locale, tandis que des constructions nouvelles peuvent réduire des terres agricoles ou modifier les paysages.",
      ] },
      { id: "transformations", titre: "Périurbanisation, mobilités et nouvelles activités", paragraphes: [
        "La périurbanisation correspond à l'extension des espaces urbanisés autour des villes. Des habitants s'installent dans des communes auparavant rurales tout en se déplaçant vers les pôles d'emploi et de services. Les mobilités quotidiennes et l'aménagement des routes prennent alors de l'importance.",
        "L'agrotourisme valorise des activités et des produits agricoles auprès des visiteurs. Il peut créer des revenus supplémentaires et renforcer l'intérêt pour le patrimoine local, mais demande de prendre en compte la préservation des paysages et des ressources.",
      ] },
    ],
    vocabulaire: [{ terme: "Multifonctionnalité", definition: "Coexistence de fonctions agricoles, résidentielles, touristiques, économiques et environnementales." }, { terme: "Périurbanisation", definition: "Extension de l'habitat et des activités urbaines dans les espaces proches des villes." }, { terme: "Agrotourisme", definition: "Activité touristique liée aux exploitations, aux produits ou aux savoir-faire agricoles." }],
    exercices: [
      { id: "rural-1", partieId: "fonctions", rubrique: "Définir", niveau: "Découvrir", type: "qcm", enonce: "Quel exemple illustre la multifonctionnalité d'une campagne ?", choix: ["Un territoire où seule l'agriculture est possible", "Un territoire combinant agriculture, logement et tourisme", "Un espace entièrement recouvert de bureaux"], bonneReponse: 1, indice: "Cherche plusieurs fonctions réunies dans le même espace.", correction: "La multifonctionnalité rurale désigne la coexistence de plusieurs usages : agriculture, habitat, tourisme, activités économiques et protection des milieux." },
      { id: "rural-2", partieId: "transformations", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "Pourquoi la périurbanisation peut-elle augmenter les déplacements quotidiens ?", indice: "Pense au lieu d'habitation et au lieu de travail.", correction: "Des personnes habitent plus loin du centre-ville tout en travaillant ou utilisant des services dans les pôles urbains. Elles effectuent donc des déplacements entre leurs communes de résidence et les villes proches." },
      { id: "rural-3", partieId: "transformations", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Donne un avantage et une limite du développement de l'agrotourisme dans une commune rurale.", indice: "Compare les revenus et la préservation des paysages.", correction: "L'agrotourisme peut diversifier les revenus des exploitations et faire connaître des produits locaux. Il peut aussi augmenter les pressions sur les milieux, les circulations ou les équipements : son développement doit être organisé." },
    ],
    precisionSource: "Synthèse originale alignée sur le thème 3 de géographie de première technologique, programme officiel Éduscol.",
  },
  {
    ressourceId: "geo-tech-1-chine",
    motsCles: ["Chine", "recompositions spatiales", "urbanisation chinoise", "littoral chinois", "campagnes chinoises", "Shenzhen", "mondialisation chinoise"],
    objectifs: ["Comprendre les transformations spatiales de la Chine", "Distinguer littoraux, métropoles et espaces intérieurs", "Expliquer les disparités territoriales"],
    parties: [
      { id: "littoraux", titre: "Urbanisation et ouverture des territoires", paragraphes: [
        "La Chine a connu une industrialisation et une urbanisation rapides. De grandes métropoles se sont développées, notamment sur la façade littorale, grâce aux investissements, aux infrastructures de transport et aux échanges internationaux.",
        "La littoralisation concentre des habitants et des activités près des côtes, mais elle ne signifie pas que tous les territoires chinois évoluent au même rythme. Les espaces de l'intérieur et les campagnes participent aussi aux transformations du pays.",
      ] },
      { id: "contrastes", titre: "Des campagnes transformées et des inégalités spatiales", paragraphes: [
        "Les campagnes connaissent une diversification des activités et des mobilités vers les villes. Les infrastructures, l'emploi et l'accès aux services restent cependant très différents d'une région à l'autre et d'un milieu social à l'autre.",
        "Étudier la Chine à plusieurs échelles permet de relier les réseaux de production mondiaux, les décisions d'aménagement, la croissance des villes et les enjeux environnementaux. Une réponse juste doit expliquer à la fois les dynamiques et les contrastes.",
      ] },
    ],
    vocabulaire: [{ terme: "Recomposition spatiale", definition: "Transformation de l'organisation d'un territoire, de ses activités ou de ses populations." }, { terme: "Littoralisation", definition: "Concentration de populations et d'activités sur certains littoraux." }, { terme: "Urbanisation", definition: "Croissance des villes et de la part de la population vivant dans les espaces urbains." }],
    exercices: [
      { id: "chine-1", partieId: "littoraux", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Quel processus concentre des activités sur les façades maritimes chinoises ?", choix: ["La désertification", "La littoralisation", "La déforestation"], bonneReponse: 1, indice: "Le mot contient la racine « littoral ».", correction: "La littoralisation décrit la concentration de populations et d'activités sur certains littoraux. Elle contribue au dynamisme des façades maritimes chinoises." },
      { id: "chine-2", partieId: "littoraux", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "Relie l'urbanisation et l'insertion de la Chine dans les échanges mondiaux.", indice: "Appuie-toi sur les villes, l'industrie et les transports.", correction: "Le développement industriel et commercial a favorisé la croissance de grandes villes et la construction de réseaux de transport. Les métropoles et les ports participent à l'organisation des échanges mondiaux." },
      { id: "chine-3", partieId: "contrastes", rubrique: "Comparer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi ne peut-on pas dire que tous les territoires chinois se sont transformés de la même façon ?", indice: "Compare les littoraux, les régions de l'intérieur et les campagnes.", correction: "Les métropoles littorales concentrent de nombreuses activités et infrastructures, tandis que les espaces intérieurs et ruraux présentent d'autres dynamiques. Les inégalités d'accès à l'emploi et aux services montrent des recompositions spatiales différenciées." },
    ],
    precisionSource: "Synthèse originale alignée sur le thème conclusif de géographie de première technologique, programme officiel Éduscol.",
  },
  {
    ressourceId: "geo-tech-1-rotterdam",
    motsCles: ["Rotterdam", "Pays-Bas", "port", "hinterland", "littoralisation", "conteneurs", "delta", "mondialisation", "Rhin", "Meuse", "logistique", "ZIP"],
    objectifs: ["Localiser Rotterdam et expliquer les atouts de sa situation", "Relier le port, les flux mondiaux et l'arrière-pays européen", "Analyser les effets économiques et environnementaux d'un espace industrialo-portuaire"],
    parties: [
      {
        id: "localiser", titre: "1. Rotterdam, une porte d'entrée sur l'Europe",
        paragraphes: [
          "Rotterdam se situe aux Pays-Bas, à proximité de la mer du Nord et de l'embouchure des grands axes fluviaux du Rhin et de la Meuse. Cette situation relie la façade maritime européenne aux régions intérieures densément peuplées et industrialisées.",
          "Un port n'est pas seulement un quai : il regroupe des terminaux, des entrepôts, des zones industrielles et des réseaux de transport. Les navires assurent les échanges maritimes ; les trains, péniches et camions acheminent ensuite les marchandises vers leurs destinations.",
        ],
      },
      {
        id: "flux", titre: "2. Du navire au consommateur : organiser les flux",
        paragraphes: [
          "Les porte-conteneurs transportent des marchandises fabriquées dans différents pays. À Rotterdam, les terminaux permettent de décharger, stocker, trier et réexpédier ces conteneurs. Une même marchandise peut ensuite circuler par le rail, la route ou la voie fluviale : c'est l'intermodalité.",
          "L'hinterland, ou arrière-pays, est l'espace intérieur desservi par le port. Le Rhin facilite notamment les relations avec l'Allemagne et d'autres territoires d'Europe. La performance du port dépend donc autant de ses liaisons terrestres que de l'accueil des navires.",
        ],
      },
      {
        id: "production", titre: "3. Un espace productif connecté à la mondialisation",
        paragraphes: [
          "Rotterdam est aussi une zone industrialo-portuaire (ZIP) : des activités industrielles, énergétiques et logistiques se concentrent près des terminaux. L'accès aux matières premières et aux marchés favorise cette implantation. Les entreprises, les autorités portuaires et les pouvoirs publics participent à son organisation.",
          "Cet exemple éclaire la littoralisation : une partie des activités et des hommes se concentre sur les littoraux qui offrent des connexions aux réseaux maritimes. Il montre également la division internationale des processus productifs : des étapes de fabrication, de transport et de distribution peuvent avoir lieu dans des pays différents.",
        ],
      },
      {
        id: "limites", titre: "4. Des opportunités, mais aussi des défis",
        paragraphes: [
          "Les activités portuaires créent des emplois, des échanges et des infrastructures. Mais le trafic maritime, les installations industrielles et les transports terrestres peuvent générer des émissions, du bruit et des pressions sur les milieux.",
          "Étudier Rotterdam demande donc de confronter plusieurs objectifs : fluidifier les flux, maintenir l'activité économique et réduire les impacts environnementaux. Une réponse argumentée doit citer un atout de localisation, un réseau de transport et au moins un enjeu de durabilité.",
        ],
      },
    ],
    vocabulaire: [
      { terme: "Hinterland", definition: "Arrière-pays d'un port : territoires intérieurs qu'il dessert par ses réseaux de transport." },
      { terme: "Intermodalité", definition: "Utilisation complémentaire de plusieurs modes de transport pour un même trajet de marchandises." },
      { terme: "ZIP", definition: "Zone industrialo-portuaire : ensemble d'infrastructures portuaires et d'activités industrielles et logistiques proches." },
      { terme: "Littoralisation", definition: "Concentration des populations et des activités sur certains littoraux." },
      { terme: "Flux", definition: "Déplacement de marchandises, de personnes, de capitaux ou d'informations entre territoires." },
    ],
    exercices: [
      { id: "rot-1", partieId: "localiser", rubrique: "Se repérer", niveau: "Découvrir", type: "qcm", enonce: "Dans quel pays se situe le port de Rotterdam ?", choix: ["En Allemagne", "Aux Pays-Bas", "En Belgique", "Au Danemark"], bonneReponse: 1, indice: "Cherche le pays situé à l'embouchure du Rhin et de la Meuse.", correction: "Rotterdam est situé aux Pays-Bas, près de la mer du Nord." },
      { id: "rot-2", partieId: "flux", rubrique: "Comprendre les flux", niveau: "Découvrir", type: "qcm", enonce: "Qu'est-ce que l'hinterland d'un port ?", choix: ["La zone de pêche devant le port", "L'espace intérieur desservi par le port", "La partie réservée aux touristes"], bonneReponse: 1, indice: "Traduis littéralement « arrière-pays ».", correction: "L'hinterland correspond aux territoires intérieurs reliés au port, par exemple grâce au Rhin, au rail et à la route." },
      { id: "rot-3", partieId: "flux", rubrique: "Raisonner", niveau: "Appliquer", type: "redaction", enonce: "Un conteneur arrive par bateau à Rotterdam puis repart en train vers l'Allemagne. Explique pourquoi il s'agit d'un transport intermodal.", indice: "Nomme les deux modes de transport utilisés.", correction: "Le conteneur utilise successivement le transport maritime et le transport ferroviaire : plusieurs modes de transport se complètent sur une même chaîne logistique." },
      { id: "rot-4", partieId: "production", rubrique: "Définir et expliquer", niveau: "Appliquer", type: "redaction", enonce: "En 3 ou 4 phrases, montre en quoi Rotterdam est un espace productif mondialisé. Utilise les mots « ZIP », « flux » et « hinterland ».", indice: "Relie les entreprises implantées sur le port, les échanges mondiaux et les régions desservies.", correction: "Rotterdam est une ZIP où se concentrent des terminaux et des activités industrielles et logistiques. Le port reçoit et redistribue des flux mondiaux. Son hinterland européen est relié par voies fluviales, ferroviaires et routières. Ces connexions insèrent le territoire dans la mondialisation." },
      { id: "rot-5", partieId: "production", rubrique: "Analyser", niveau: "Approfondir", type: "qcm", enonce: "Quelle situation illustre le mieux la littoralisation ?", choix: ["La fermeture d'une ligne de bus rurale", "L'installation d'entreprises logistiques et industrielles près d'un grand port maritime", "L'ouverture d'un collège en montagne"], bonneReponse: 1, indice: "Repère l'exemple qui concentre les activités sur le littoral.", correction: "La littoralisation correspond à une concentration d'activités et de populations sur certains littoraux, notamment autour des ports." },
      { id: "rot-6", partieId: "limites", rubrique: "Argumenter", niveau: "Approfondir", type: "redaction", enonce: "Le port doit accroître ses échanges tout en réduisant son impact environnemental. Propose deux pistes et explique leur intérêt.", indice: "Pense aux émissions, aux modes de transport et à l'énergie des installations.", correction: "Exemple : développer le transport ferroviaire et fluvial pour limiter certains trajets routiers ; améliorer l'efficacité énergétique et la décarbonation des installations portuaires. Il faut discuter les effets réels et les contraintes de chaque solution." },
    ],
    precisionSource: "Étude de cas originale adossée aux notions de géographie de première technologique ; les exemples et corrections sont des contenus éditoriaux AvecStudy, non des extraits d'Éduscol.",
  },
  {
    ressourceId: "sti2d-pwm",
    motsCles: ["PWM", "MLI", "modulation de largeur d'impulsion", "rapport cyclique", "moteur", "signal"],
    objectifs: ["Identifier période et durée à l'état haut", "Calculer un rapport cyclique", "Interpréter l'influence du rapport cyclique sur une commande"],
    parties: [
      { id: "signal", titre: "1. Lire le signal", paragraphes: ["Un signal PWM (modulation de largeur d'impulsion) alterne un état haut et un état bas. Sa période T correspond à la durée d'un cycle complet. On note tₕ la durée passée à l'état haut.", "Le rapport cyclique α = tₕ / T est compris entre 0 et 1. Pour l'exprimer en pourcentage, on multiplie par 100. Les deux durées doivent être exprimées dans la même unité."] },
      { id: "application", titre: "2. Commander un système", paragraphes: ["À fréquence et amplitude fixées, faire varier α permet de modifier la valeur moyenne du signal. Par exemple, pour T = 20 ms et tₕ = 5 ms, α = 5/20 = 0,25 = 25 %.", "Une commande PWM peut piloter un moteur ou une LED, mais le comportement réel dépend du circuit, de la charge et du système. Ne confonds pas rapport cyclique et rendement énergétique."] },
    ],
    vocabulaire: [{ terme: "Période T", definition: "Durée d'un cycle complet du signal." }, { terme: "Rapport cyclique α", definition: "Proportion de la période pendant laquelle le signal reste à l'état haut." }],
    exercices: [
      { id: "pwm-1", partieId: "signal", rubrique: "Calculer", niveau: "Découvrir", type: "qcm", enonce: "Un signal est haut 4 ms pendant une période de 10 ms. Quel est son rapport cyclique ?", choix: ["4 %", "40 %", "60 %", "250 %"], bonneReponse: 1, indice: "Divise 4 par 10, puis multiplie par 100.", correction: "Le rapport cyclique est la durée haute divisée par la période : α = 4 ms / 10 ms = 0,4, donc 40 %." },
      { id: "pwm-2", partieId: "application", rubrique: "Appliquer", niveau: "Appliquer", type: "redaction", enonce: "Pour une période de 8 ms, calcule la durée à l'état haut correspondant à un rapport cyclique de 75 %.", indice: "tₕ = α × T, avec α = 0,75.", correction: "On convertit 75 % en 0,75 puis on multiplie par la période : tₕ = 0,75 × 8 ms = 6 ms." },
      { id: "pwm-3", partieId: "application", rubrique: "Expliquer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi ne peut-on pas déduire exactement la vitesse d'un moteur de son seul rapport cyclique ?", indice: "Pense au circuit, à la charge et au moteur.", correction: "Le rapport cyclique renseigne sur la commande électrique. La vitesse réelle dépend aussi du moteur, de la charge mécanique, de l'alimentation et de l'électronique de puissance." },
    ],
    precisionSource: "Exemples originaux d'application des notions de commande de systèmes STI2D.",
  },
  {
    ressourceId: "sti2d-rendement",
    motsCles: ["rendement", "énergie", "puissance", "pertes", "moteur", "efficacité"],
    objectifs: ["Distinguer puissance reçue et puissance utile", "Calculer un rendement", "Interpréter les pertes"],
    parties: [
      { id: "principe", titre: "1. Où va l'énergie ?", paragraphes: ["Un système convertit une énergie reçue en énergie utile, mais une partie est dissipée, souvent sous forme thermique ou sonore. À durée comparable, on peut raisonner sur les puissances.", "Le rendement η est le quotient de la puissance utile par la puissance reçue : η = P utile / P reçue. On le multiplie par 100 pour obtenir un pourcentage."] },
      { id: "bilan", titre: "2. Interpréter le résultat", paragraphes: ["Un moteur qui reçoit 200 W et fournit 150 W utiles a un rendement de 150/200 = 0,75, soit 75 %. La différence de 50 W correspond aux pertes dans ce bilan simplifié.", "Pour comparer des solutions techniques, il faut préciser les conditions de fonctionnement et vérifier que les mesures de puissance portent sur le même intervalle."] },
    ],
    vocabulaire: [{ terme: "Puissance utile", definition: "Puissance effectivement disponible pour l'action recherchée." }, { terme: "Pertes", definition: "Part de la puissance reçue qui n'est pas convertie en puissance utile." }],
    exercices: [
      { id: "rend-1", partieId: "principe", rubrique: "Calculer", niveau: "Découvrir", type: "qcm", enonce: "Un système reçoit 100 W et fournit 80 W utiles. Son rendement est…", choix: ["20 %", "80 %", "125 %"], bonneReponse: 1, indice: "Puissance utile divisée par puissance reçue.", correction: "Le rendement vaut puissance utile divisée par puissance reçue : 80 W / 100 W = 0,8, soit 80 %." },
      { id: "rend-2", partieId: "bilan", rubrique: "Appliquer", niveau: "Appliquer", type: "redaction", enonce: "Une machine reçoit 500 W et possède un rendement de 60 %. Calcule la puissance utile et les pertes dans ce bilan simplifié.", indice: "P utile = rendement × P reçue.", correction: "P utile = 0,60 × 500 = 300 W. Les pertes sont de 500 − 300 = 200 W." },
      { id: "rend-3", partieId: "bilan", rubrique: "Interpréter", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi le rendement d'une machine réelle ne dépasse-t-il normalement pas 100 % ?", indice: "Pense à la conservation de l'énergie.", correction: "La machine ne peut pas fournir plus d'énergie utile qu'elle n'en reçoit. Dans une conversion réelle, il existe en outre des pertes ; le rendement est donc inférieur à 100 %." },
    ],
    precisionSource: "Bilan énergétique simplifié, à adapter aux systèmes et conditions de mesure étudiés en classe.",
  },
  {
    ressourceId: "histoire-tech-1-revolution",
    motsCles: ["Révolution française", "1789", "1792", "Napoléon", "citoyenneté", "souveraineté", "droits"],
    objectifs: ["Identifier les ruptures de 1789", "Situer la République et le Consulat dans le temps", "Nuancer les héritages de la période napoléonienne"],
    parties: [
      { id: "rupture", titre: "1. L'année 1789", paragraphes: ["La contestation de l'Ancien Régime conduit à une transformation profonde de la souveraineté. La Déclaration des droits de l'homme et du citoyen affirme notamment la liberté et l'égalité en droits.", "La Révolution n'efface pas immédiatement toutes les inégalités. Les droits proclamés, leur application et les exclusions doivent être distingués."] },
      { id: "republiques", titre: "2. De la République à l'Empire", paragraphes: ["La République est proclamée en septembre 1792. Les années suivantes sont marquées par des conflits politiques intenses et des guerres européennes.", "Napoléon Bonaparte prend le pouvoir en 1799 puis devient empereur en 1804. Certaines réformes juridiques perdurent, tandis que le régime concentre le pouvoir et limite des libertés."] },
    ],
    vocabulaire: [{ terme: "Souveraineté nationale", definition: "Principe selon lequel l'autorité politique appartient à la nation." }, { terme: "Citoyenneté", definition: "Appartenance à une communauté politique impliquant des droits et des devoirs." }],
    exercices: [
      { id: "rev-1", partieId: "rupture", rubrique: "Se repérer", niveau: "Découvrir", type: "qcm", enonce: "Quel texte de 1789 affirme les droits et libertés fondamentaux ?", choix: ["Le Code civil", "La Déclaration des droits de l'homme et du citoyen", "Le traité de Versailles"], bonneReponse: 1, indice: "Son nom mentionne l'homme et le citoyen.", correction: "La Déclaration des droits de l'homme et du citoyen est adoptée en août 1789." },
      { id: "rev-2", partieId: "republiques", rubrique: "Chronologie", niveau: "Appliquer", type: "redaction", enonce: "Classe dans l'ordre : proclamation de la République, Déclaration des droits, début de l'Empire.", indice: "Associe les dates 1789, 1792 et 1804.", correction: "1789 : Déclaration des droits ; 1792 : proclamation de la République ; 1804 : début de l'Empire." },
      { id: "rev-3", partieId: "republiques", rubrique: "Argumenter", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi la période napoléonienne prolonge certains acquis révolutionnaires tout en limitant les libertés politiques.", indice: "Distingue les réformes juridiques et la concentration du pouvoir.", correction: "Le Code civil stabilise notamment le principe d'égalité civile masculine et d'autres réformes, mais le pouvoir personnel de Napoléon, la censure et le contrôle politique limitent les libertés. Les acquis et les reculs doivent être présentés ensemble." },
    ],
    precisionSource: "Synthèse originale des repères de la période 1789-1815 pour la voie technologique.",
  },
  {
    ressourceId: "geo-tech-1-metropolisation",
    motsCles: ["métropolisation", "métropole", "ville mondiale", "commandement", "mobilités", "inégalités urbaines"],
    objectifs: ["Définir la métropolisation", "Identifier les fonctions de commandement", "Comprendre les disparités entre quartiers et métropoles"],
    parties: [
      { id: "fonctions", titre: "1. Pourquoi les métropoles attirent-elles ?", paragraphes: ["La métropolisation est la concentration croissante des populations, des activités et des fonctions de commandement dans les grandes villes. Les sièges d'entreprises, les universités, les services spécialisés et les connexions internationales y jouent un rôle majeur.", "Une ville très peuplée n'est pas forcément une métropole mondiale : son influence dépend aussi de ses décisions économiques, politiques et culturelles et de son insertion dans les réseaux."] },
      { id: "inegalites", titre: "2. Une influence inégale", paragraphes: ["Les métropoles sont reliées entre elles, mais leur rayonnement diffère. Au sein d'une même métropole, les quartiers et les habitants n'accèdent pas de façon égale aux emplois, au logement et aux transports.", "Étudier la métropolisation suppose de comparer les échelles : monde, pays, agglomération et quartier. Les cartes de flux, de densités et de fonctions aident à justifier une réponse."] },
    ],
    vocabulaire: [{ terme: "Fonctions de commandement", definition: "Activités de décision et de direction qui exercent une influence sur d'autres espaces." }, { terme: "Métropolisation", definition: "Concentration des activités, des populations et des fonctions de commandement dans les métropoles." }],
    exercices: [
      { id: "metro-1", partieId: "fonctions", rubrique: "Définir", niveau: "Découvrir", type: "qcm", enonce: "Quel élément distingue une métropole d'une ville simplement très peuplée ?", choix: ["La présence de fonctions de commandement", "Le nombre de parcs publics", "Une température élevée"], bonneReponse: 0, indice: "Pense aux lieux où se prennent les grandes décisions.", correction: "Les fonctions de commandement et la connexion aux réseaux donnent à une métropole une influence qui dépasse ses limites." },
      { id: "metro-2", partieId: "inegalites", rubrique: "Comparer", niveau: "Appliquer", type: "redaction", enonce: "Pourquoi une métropole peut-elle être attractive tout en présentant de fortes inégalités ?", indice: "Compare opportunités d'emploi et accès au logement ou aux transports.", correction: "Une métropole attire entreprises, emplois et services, mais les revenus et l'accès aux ressources peuvent être très inégaux selon les quartiers et les habitants." },
      { id: "metro-3", partieId: "inegalites", rubrique: "Méthode", niveau: "Approfondir", type: "redaction", enonce: "Cite deux indicateurs qui permettraient de comparer le rayonnement de deux métropoles.", indice: "Réfléchis aux décisions et aux connexions internationales.", correction: "On peut comparer le nombre de sièges d'entreprises à portée internationale, l'importance des liaisons aériennes ou ferroviaires, l'offre de services spécialisés et les activités culturelles." },
    ],
    precisionSource: "Synthèse pédagogique originale des notions de métropolisation en première technologique.",
  },
  {
    ressourceId: "histoire-tech-t-guerre",
    motsCles: ["Seconde Guerre mondiale", "1939", "1945", "totalitarisme", "génocide", "guerre d'anéantissement", "Shoah"],
    objectifs: ["Situer la guerre dans le temps", "Distinguer totalitarisme et démocratie", "Expliquer le caractère d'anéantissement du conflit"],
    parties: [
      { id: "regimes", titre: "1. Des régimes totalitaires à la guerre", paragraphes: ["Dans les années 1930, plusieurs régimes totalitaires cherchent à contrôler la société, utilisent la propagande et répriment les oppositions. L'Allemagne nazie mène une politique de persécution raciale et d'expansion.", "La guerre débute en Europe en septembre 1939 avec l'invasion de la Pologne par l'Allemagne. Elle devient un conflit mondial impliquant de nombreux fronts et des populations civiles."] },
      { id: "aneantissement", titre: "2. Une guerre d'anéantissement", paragraphes: ["La Seconde Guerre mondiale se caractérise par l'ampleur des violences contre les militaires et les civils : bombardements, massacres, déplacements forcés et exploitation de populations.", "La Shoah désigne le génocide des Juifs d'Europe organisé par les nazis et leurs complices. L'étude historique exige de distinguer sources, témoignages et interprétations, et de nommer précisément les responsabilités."] },
      { id: "sortie", titre: "3. Après 1945 : juger et reconstruire", paragraphes: ["La fin du conflit en 1945 laisse des destructions et de nombreuses victimes. Les procès internationaux, notamment à Nuremberg, cherchent à juger les principaux responsables de crimes nazis.", "La création de l'Organisation des Nations unies vise à renforcer la coopération internationale. Les mémoires de la guerre évoluent ensuite selon les pays et les groupes." ] },
    ],
    vocabulaire: [{ terme: "Totalitarisme", definition: "Régime qui cherche à imposer son idéologie et à encadrer l'ensemble de la société par la contrainte et la propagande." }, { terme: "Génocide", definition: "Crime visant la destruction intentionnelle, totale ou partielle, d'un groupe national, ethnique, racial ou religieux." }],
    exercices: [
      { id: "guerre-1", partieId: "regimes", rubrique: "Chronologie", niveau: "Découvrir", type: "qcm", enonce: "En quelle année commence la Seconde Guerre mondiale en Europe ?", choix: ["1914", "1939", "1945"], bonneReponse: 1, indice: "L'invasion de la Pologne a lieu cette année-là.", correction: "L'Allemagne envahit la Pologne en septembre 1939 ; c'est le début de la guerre en Europe." },
      { id: "guerre-2", partieId: "aneantissement", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "Pourquoi parle-t-on de guerre d'anéantissement pour la Seconde Guerre mondiale ?", indice: "Ne te limite pas aux combats entre armées.", correction: "Les violences visent massivement les civils autant que les combattants ; la guerre comprend des massacres, des bombardements et des politiques d'extermination, dont le génocide des Juifs d'Europe." },
      { id: "guerre-3", partieId: "sortie", rubrique: "Argumenter", niveau: "Approfondir", type: "redaction", enonce: "Cite deux réponses internationales apportées après 1945 et explique leur objectif.", indice: "Pense à la justice et à la paix.", correction: "Les procès de Nuremberg jugent des dirigeants nazis pour leurs crimes ; l'ONU est fondée pour favoriser la coopération et contribuer au maintien de la paix." },
    ],
    precisionSource: "Synthèse pédagogique originale ; le contenu porte sur des crimes historiques documentés et respecte les distinctions historiques.",
  },
  {
    ressourceId: "geo-tech-t-mondialisation",
    motsCles: ["mondialisation", "flux", "territoires", "commerce mondial", "corridor", "inégalités", "port"],
    objectifs: ["Définir la mondialisation", "Identifier des territoires connectés et moins connectés", "Expliquer le rôle des acteurs et infrastructures"],
    parties: [
      { id: "reseaux", titre: "1. Les territoires dans les réseaux mondiaux", paragraphes: ["La mondialisation intensifie et organise les échanges de marchandises, d'informations, de personnes et de capitaux à l'échelle mondiale. Les métropoles, grands ports et corridors de transport constituent des nœuds importants.", "Un territoire est d'autant mieux connecté qu'il dispose de réseaux performants et d'activités insérées dans les échanges. Mais être connecté ne garantit pas que tous les habitants profitent des retombées."] },
      { id: "acteurs", titre: "2. Des choix et des inégalités", paragraphes: ["Les entreprises orientent les investissements et organisent leurs chaînes de production. Les États et les collectivités réalisent des infrastructures, décident de règles et cherchent à attirer des activités.", "L'intégration à la mondialisation demeure inégale : certains territoires concentrent les décisions et les richesses tandis que d'autres subissent des dépendances ou un accès limité aux réseaux."] },
    ],
    vocabulaire: [{ terme: "Corridor", definition: "Axe de circulation concentrant des infrastructures et des flux entre plusieurs territoires." }, { terme: "Mondialisation", definition: "Mise en relation croissante des territoires par des échanges et des interdépendances à l'échelle du monde." }],
    exercices: [
      { id: "mond-1", partieId: "reseaux", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Quel équipement contribue directement à relier un territoire aux échanges mondiaux de marchandises ?", choix: ["Un terminal portuaire connecté au rail", "Un terrain de sport isolé", "Une rue sans connexion aux réseaux"], bonneReponse: 0, indice: "Cherche une infrastructure de transport et de logistique.", correction: "Un terminal portuaire relié au rail permet de faire circuler des marchandises entre échanges maritimes et arrière-pays." },
      { id: "mond-2", partieId: "acteurs", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "Donne deux raisons pour lesquelles une entreprise choisirait de s'implanter près d'un grand port.", indice: "Relie coûts logistiques et accès aux marchés.", correction: "La proximité du port peut réduire certains coûts de transport et faciliter l'accès à des fournisseurs ou à des marchés mondiaux. Les infrastructures et la main-d'œuvre locale comptent également." },
      { id: "mond-3", partieId: "acteurs", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi une région connectée au commerce mondial peut conserver des inégalités sociales.", indice: "Compare emplois créés, qualifications et répartition des revenus.", correction: "La connexion attire des activités mais les emplois, revenus et services ne se répartissent pas également. Les coûts environnementaux et sociaux peuvent aussi toucher certains habitants plus fortement que d'autres." },
    ],
    precisionSource: "Synthèse pédagogique originale des notions d'intégration différenciée à la mondialisation.",
  },
  {
    ressourceId: "maths-proportion",
    motsCles: ["proportion", "pourcentage", "fraction", "taux", "calcul", "statistiques"],
    objectifs: ["Exprimer une part d'un total", "Passer d'un nombre décimal à un pourcentage", "Éviter de confondre pourcentage et effectif"],
    parties: [
      { id: "rapport", titre: "1. Calculer une proportion", paragraphes: ["Une proportion compare une partie à un total : proportion = effectif de la partie / effectif total. Elle peut s'écrire en fraction ou en nombre décimal.", "Dans une classe de 25 élèves, si 10 choisissent une spécialité, la proportion vaut 10/25 = 0,4. Les effectifs comparés doivent appartenir au même ensemble."] },
      { id: "pourcent", titre: "2. Exprimer le résultat en pourcentage", paragraphes: ["Pour passer du nombre décimal au pourcentage, on multiplie par 100. Ainsi 0,4 correspond à 40 %. Inversement, 15 % correspond à 0,15.", "Pour trouver 15 % de 80, on calcule 0,15 × 80 = 12. Il faut toujours préciser l'effectif total de référence."] },
    ],
    vocabulaire: [{ terme: "Proportion", definition: "Rapport entre une partie et le total auquel elle appartient." }, { terme: "Pourcentage", definition: "Proportion exprimée sur une base de 100." }],
    exercices: [
      { id: "prop-1", partieId: "rapport", rubrique: "Calculer", niveau: "Découvrir", type: "qcm", enonce: "8 élèves sur 20 participent à un projet. Quelle proportion cela représente-t-il ?", choix: ["8 %", "20 %", "40 %"], bonneReponse: 2, indice: "Divise 8 par 20, puis transforme le résultat en pourcentage.", correction: "On divise le nombre de participants par l'effectif total : 8/20 = 0,4, puis 0,4 × 100 = 40 %." },
      { id: "prop-2", partieId: "pourcent", rubrique: "Appliquer", niveau: "Appliquer", type: "redaction", enonce: "Calcule 15 % de 80 et détaille les étapes.", indice: "Convertis 15 % en 0,15.", correction: "15 % = 0,15 ; 0,15 × 80 = 12. Le résultat est 12." },
      { id: "prop-3", partieId: "pourcent", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Dans un groupe de 30 élèves, 12 font une activité. Dans un autre de 20 élèves, ils sont 10. Quel groupe a la proportion la plus élevée ?", indice: "Compare 12/30 et 10/20, pas seulement 12 et 10.", correction: "Premier groupe : 12/30 = 40 %. Second : 10/20 = 50 %. Le second groupe a la proportion la plus élevée, même si l'effectif est plus petit." },
    ],
    precisionSource: "Exemples originaux d'entraînement aux proportions et pourcentages.",
  },
  {
    ressourceId: "maths-trigonometrie",
    motsCles: ["trigonométrie", "trigo", "sinus", "cosinus", "tangente", "triangle rectangle", "SOH CAH TOA"],
    objectifs: ["Identifier les côtés par rapport à un angle", "Choisir le bon rapport trigonométrique", "Calculer et contrôler une longueur"],
    parties: [
      { id: "rapports", titre: "1. Choisir le bon rapport", paragraphes: ["Dans un triangle rectangle, l'hypoténuse est le côté opposé à l'angle droit. Pour l'angle aigu étudié, le côté opposé est en face de lui et l'adjacent est à côté de lui, hors hypoténuse.", "On utilise sinus = opposé / hypoténuse, cosinus = adjacent / hypoténuse, tangente = opposé / adjacent. Un schéma annoté permet d'éviter de confondre les côtés."] },
      { id: "calculer", titre: "2. Organiser son calcul", paragraphes: ["Exemple : dans un triangle rectangle, un angle mesure 30° et l'hypoténuse mesure 10 cm. Le côté opposé vaut 10 × sin(30°) = 5 cm.", "La calculatrice doit être réglée en degrés si l'angle est donné en degrés. Un résultat supérieur à l'hypoténuse pour une longueur de côté dans le triangle serait incohérent."] },
    ],
    vocabulaire: [{ terme: "Hypoténuse", definition: "Côté opposé à l'angle droit d'un triangle rectangle." }, { terme: "Cosinus", definition: "Rapport adjacent / hypoténuse pour un angle aigu du triangle rectangle." }, { terme: "Tangente", definition: "Rapport opposé / adjacent pour un angle aigu du triangle rectangle." }],
    exercices: [
      { id: "trigo-1", partieId: "rapports", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Dans un triangle rectangle, quel rapport utilise le côté opposé et l'hypoténuse ?", choix: ["Le cosinus", "Le sinus", "La tangente"], bonneReponse: 1, indice: "SOH signifie sinus = opposé / hypoténuse dans le triangle rectangle.", correction: "Le sinus d'un angle aigu vaut la longueur du côté opposé divisée par celle de l'hypoténuse." },
      { id: "trigo-2", partieId: "calculer", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "L'hypoténuse vaut 10 cm et l'angle vaut 30°. Quelle est la longueur du côté opposé en cm ?", indice: "Côté opposé = hypoténuse × sinus de l'angle.", correction: "On calcule 10 × sin(30°) = 10 × 0,5 = 5 cm. Le résultat est inférieur à l'hypoténuse." },
      { id: "trigo-3", partieId: "calculer", rubrique: "Expliquer", niveau: "Approfondir", type: "redaction", enonce: "Décris trois vérifications à faire avant un calcul de trigonométrie dans un triangle rectangle.", indice: "Repère angle, côtés et unité de la calculatrice.", correction: "Vérifier que le triangle est rectangle ; identifier le côté connu et celui recherché par rapport à l'angle ; choisir le rapport adapté et vérifier le mode degrés de la calculatrice si nécessaire." },
    ],
    precisionSource: "Synthèse mathématique originale fondée sur les rapports du triangle rectangle, à adapter aux prérequis réels de la classe.",
  },
  {
    ressourceId: "nsi-algorithmique",
    motsCles: ["algorithme", "algorithmique", "boucle", "condition", "variable", "itération", "programme Python"],
    objectifs: ["Comprendre conditions et boucles", "Simuler une exécution pas à pas", "Identifier un risque de boucle infinie"],
    parties: [
      { id: "controle", titre: "1. Organiser les instructions", paragraphes: ["Une variable mémorise une valeur ; une condition choisit une branche selon le résultat d'un test ; une boucle répète un groupe d'instructions.", "Une boucle for convient souvent lorsque les éléments ou itérations à parcourir sont définis. Une boucle while dépend d'une condition qui est réévaluée avant chaque tour."] },
      { id: "trace", titre: "2. Tracer et tester un algorithme", paragraphes: ["On peut suivre l'évolution des variables dans un tableau pour prévoir les sorties d'un programme. Tester zéro élément, un seul élément ou une entrée inhabituelle aide à détecter des erreurs.", "Exemple : partir de n = 0 puis répéter n = n + 1 tant que n < 3 donne successivement n = 1, n = 2 et n = 3. La boucle s'arrête parce que sa condition devient fausse."] },
    ],
    vocabulaire: [{ terme: "Condition", definition: "Expression dont le résultat permet de choisir ou poursuivre des instructions." }, { terme: "Itération", definition: "Exécution d'un tour de boucle." }, { terme: "Trace", definition: "Suivi des valeurs et des opérations d'un programme pendant son exécution." }],
    exercices: [
      { id: "nsi-algo-1", partieId: "controle", rubrique: "Comprendre", niveau: "Découvrir", type: "qcm", enonce: "Quelle structure permet de répéter plusieurs fois des instructions ?", choix: ["Une boucle", "Une variable seule", "Un commentaire"], bonneReponse: 0, indice: "Pense au mot itération.", correction: "Une boucle répète un bloc d'instructions ; une condition détermine souvent l'entrée dans la boucle ou son arrêt." },
      { id: "nsi-algo-2", partieId: "trace", rubrique: "Exécuter", niveau: "Appliquer", type: "calcul", enonce: "La variable n vaut 0. Tant que n < 4, on ajoute 1 à n. Quelle est la valeur finale de n ?", indice: "Trace chaque itération puis vérifie la condition d'arrêt.", correction: "Les valeurs sont 1, 2, 3 puis 4. Quand n vaut 4, n < 4 est faux ; la valeur finale est donc 4." },
      { id: "nsi-algo-3", partieId: "trace", rubrique: "Diagnostiquer", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi une boucle while sans évolution de sa condition peut poser problème.", indice: "Que se passe-t-il si la condition reste toujours vraie ?", correction: "Si la condition reste vraie et qu'aucune instruction ni événement ne peut la rendre fausse, la boucle ne se termine pas. Il faut prévoir une condition d'arrêt atteignable ou un mécanisme explicite de sortie." },
    ],
    precisionSource: "Exemples originaux de structures de contrôle et de trace d'algorithme, alignés sur les fondamentaux de NSI.",
  },
  {
    ressourceId: "svt-biodiversite",
    motsCles: ["biodiversité", "écosystème", "diversité génétique", "espèces", "échantillonnage", "milieu naturel"],
    objectifs: ["Distinguer les niveaux de biodiversité", "Interpréter un relevé de terrain", "Identifier les limites d'un échantillonnage"],
    parties: [
      { id: "niveaux", titre: "1. Trois façons de décrire la biodiversité", paragraphes: ["La biodiversité désigne la diversité du vivant à plusieurs niveaux : la diversité des écosystèmes, des espèces et des individus d'une même espèce, notamment par leurs caractéristiques génétiques.", "Deux forêts peuvent avoir un nombre d'espèces différent ; au sein d'une espèce donnée, les individus ne sont pas forcément identiques. Il faut nommer le niveau comparé avant de conclure."] },
      { id: "observer", titre: "2. Observer sans généraliser trop vite", paragraphes: ["Un relevé permet de décrire les espèces observées sur un site, à un moment donné. Le choix du lieu, de la saison, de la durée et de la méthode influence le résultat.", "L'absence d'une espèce dans un relevé ne prouve pas qu'elle est absente de tout le territoire. On peut comparer des relevés répétés et expliciter leurs limites."] },
    ],
    vocabulaire: [{ terme: "Espèce", definition: "Ensemble d'organismes étudiés comme un groupe biologique, défini à partir de plusieurs critères." }, { terme: "Écosystème", definition: "Ensemble constitué d'un milieu, des êtres vivants présents et de leurs interactions." }, { terme: "Échantillonnage", definition: "Méthode consistant à observer une partie limitée d'un ensemble pour recueillir des données." }],
    exercices: [
      { id: "svt-bio-1", partieId: "niveaux", rubrique: "Comprendre", niveau: "Découvrir", type: "qcm", enonce: "Comparer les espèces d'une forêt et d'une prairie porte d'abord sur quel niveau de biodiversité ?", choix: ["La diversité des espèces", "Uniquement la diversité génétique", "La taille d'un seul individu"], bonneReponse: 0, indice: "On compare les types d'organismes présents.", correction: "La comparaison porte sur la diversité des espèces recensées dans ces deux milieux. L'analyse peut ensuite être précisée selon la méthode utilisée." },
      { id: "svt-bio-2", partieId: "observer", rubrique: "Méthode", niveau: "Appliquer", type: "redaction", enonce: "Un groupe observe cinq espèces dans une parcelle pendant dix minutes. Peut-il conclure que la forêt entière ne contient que cinq espèces ? Justifie.", indice: "Réfléchis à l'étendue et à la durée du relevé.", correction: "Non. Ce relevé est limité à une parcelle et à un moment précis ; d'autres espèces peuvent être présentes ailleurs ou à d'autres périodes. Répéter et diversifier les observations renforcerait l'étude." },
      { id: "svt-bio-3", partieId: "niveaux", rubrique: "Classer", niveau: "Approfondir", type: "redaction", enonce: "Donne un exemple distinct de diversité des écosystèmes, des espèces et des individus d'une espèce.", indice: "Change d'échelle à chaque exemple.", correction: "Écosystèmes : une forêt et une mare. Espèces : deux espèces différentes recensées dans une mare. Individus : différences de caractères entre individus d'une même espèce, sans généraliser sur leurs causes." },
    ],
    precisionSource: "Synthèse originale des notions de biodiversité et de démarche d'observation en SVT de seconde.",
  },
  {
    ressourceId: "ses-marche",
    motsCles: ["marché concurrentiel", "offre et demande", "prix d'équilibre", "concurrence", "offre", "demande"],
    objectifs: ["Distinguer offre et demande", "Lire un modèle simplifié d'équilibre", "Identifier les hypothèses du raisonnement économique"],
    parties: [
      { id: "acteurs", titre: "1. Acheteurs, vendeurs et décisions", paragraphes: ["La demande décrit les quantités que des acheteurs souhaitent acquérir à différents prix, toutes choses égales par ailleurs. L'offre décrit les quantités que des vendeurs souhaitent proposer.", "Dans un modèle simple, la quantité demandée diminue souvent lorsque le prix augmente, tandis que la quantité offerte augmente. Il faut distinguer ces tendances théoriques d'une situation réelle complexe."] },
      { id: "equilibre", titre: "2. Comprendre un équilibre simplifié", paragraphes: ["Un prix d'équilibre dans le modèle correspond à une situation où les quantités offertes et demandées coïncident. Ce n'est pas une promesse que tous les marchés réels sont parfaitement concurrentiels.", "Un changement de coût de production ou de préférence des acheteurs peut modifier les offres et demandes. Pour expliquer un effet, préciser la variable qui change et celles qu'on suppose constantes."] },
    ],
    vocabulaire: [{ terme: "Offre", definition: "Quantités qu'un ensemble de producteurs ou vendeurs souhaite proposer selon le prix." }, { terme: "Demande", definition: "Quantités qu'un ensemble d'acheteurs souhaite acquérir selon le prix." }, { terme: "Équilibre", definition: "Situation d'un modèle où les quantités offertes et demandées correspondent." }],
    exercices: [
      { id: "ses-marche-1", partieId: "acteurs", rubrique: "Distinguer", niveau: "Découvrir", type: "qcm", enonce: "Dans un marché, qui exprime la demande ?", choix: ["Les acheteurs", "Uniquement l'État", "Uniquement les vendeurs"], bonneReponse: 0, indice: "Qui souhaite acquérir un bien ?", correction: "La demande exprime les quantités que les acheteurs souhaitent acquérir aux différents prix envisagés." },
      { id: "ses-marche-2", partieId: "equilibre", rubrique: "Interpréter", niveau: "Appliquer", type: "redaction", enonce: "Si la demande augmente à offre supposée inchangée, explique l'effet attendu sur le prix d'équilibre dans le modèle concurrentiel simple.", indice: "Imagine davantage d'acheteurs pour une même offre.", correction: "Dans le modèle usuel, une hausse de la demande à offre inchangée conduit généralement à un prix d'équilibre plus élevé et à une quantité échangée plus importante. La conclusion dépend des hypothèses du modèle." },
      { id: "ses-marche-3", partieId: "equilibre", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi faut-il préciser « toutes choses égales par ailleurs » lorsqu'on discute de l'effet du prix sur les quantités demandées ?", indice: "Pense aux revenus et préférences des acheteurs.", correction: "Cette hypothèse isole l'effet étudié. Si le revenu, les préférences ou d'autres prix varient en même temps, on ne peut plus attribuer automatiquement le changement de demande au seul prix du bien." },
    ],
    precisionSource: "Synthèse originale du modèle simplifié d'offre et de demande ; toute application doit vérifier les hypothèses et le contexte.",
  },
  {
    ressourceId: "pc-ohm",
    motsCles: ["loi d'Ohm", "Ohm", "résistance électrique", "tension", "intensité", "conducteur ohmique"],
    objectifs: ["Nommer les grandeurs électriques", "Appliquer U = R × I", "Vérifier unités et ordre de grandeur"],
    parties: [
      { id: "grandeurs", titre: "1. Relier tension, résistance et intensité", paragraphes: ["Pour un conducteur ohmique, la tension U à ses bornes et l'intensité I qui le traverse sont liées par U = R × I. La résistance R caractérise la proportionnalité dans les conditions étudiées.", "Les unités sont : volt (V) pour la tension, ampère (A) pour l'intensité et ohm (Ω) pour la résistance. Pour isoler I, on écrit I = U/R si R est non nulle."] },
      { id: "mesurer", titre: "2. Calculer et interpréter", paragraphes: ["Si R = 20 Ω et I = 0,3 A, la tension vaut U = 20 × 0,3 = 6 V. Si le résultat est incohérent, contrôler le branchement, les unités et les valeurs relevées.", "La loi d'Ohm ne décrit pas à elle seule tous les composants électriques : une lampe, par exemple, peut présenter un comportement non ohmique selon les conditions."] },
    ],
    vocabulaire: [{ terme: "Tension", definition: "Différence de potentiel électrique entre deux points, exprimée en volts." }, { terme: "Intensité", definition: "Débit de charge électrique, exprimé en ampères." }, { terme: "Résistance", definition: "Grandeur exprimée en ohms reliant U et I dans le modèle du conducteur ohmique." }],
    exercices: [
      { id: "ohm-1", partieId: "grandeurs", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Dans U = R × I, quelle grandeur est exprimée en ampères ?", choix: ["La tension U", "L'intensité I", "La résistance R"], bonneReponse: 1, indice: "Cherche le symbole A.", correction: "L'intensité I s'exprime en ampères (A). La tension U s'exprime en volts et la résistance R en ohms." },
      { id: "ohm-2", partieId: "mesurer", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Une résistance de 20 Ω est parcourue par un courant de 0,3 A. Quelle est la tension en volts ?", indice: "Utilise U = R × I avec la résistance en ohms et le courant en ampères.", correction: "La loi d'Ohm donne U = R × I = 20 × 0,3 = 6 V. Les unités sont cohérentes : Ω × A = V." },
      { id: "ohm-3", partieId: "mesurer", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi faut-il éviter d'appliquer U = R × I sans vérifier le type de composant et les unités ?", indice: "Loi d'Ohm : conducteur ohmique et grandeurs compatibles.", correction: "La relation avec une résistance constante est valable pour le modèle du conducteur ohmique. Un composant non ohmique peut avoir une caractéristique différente, et une confusion entre mA et A fausse le résultat d'un facteur mille." },
    ],
    precisionSource: "Explications originales de la loi d'Ohm, sans présumer que tous les composants sont ohmiques.",
  },
  {
    ressourceId: "philo-dissertation",
    motsCles: ["dissertation philosophique", "philosophie", "problématique", "argumentation", "objection", "problématiser"],
    objectifs: ["Clarifier le sens des termes du sujet", "Faire émerger un problème", "Construire une discussion argumentée"],
    parties: [
      { id: "probleme", titre: "1. De la question au problème", paragraphes: ["Une dissertation philosophique ne consiste pas seulement à donner son avis. Il faut examiner plusieurs sens possibles des mots du sujet et faire apparaître une tension ou une difficulté à résoudre.", "Par exemple, « être libre » peut signifier agir sans contrainte, décider par soi-même ou répondre de ses choix. Définir les termes permet de comprendre pourquoi plusieurs réponses sont discutables."] },
      { id: "argumenter", titre: "2. Faire progresser l'argumentation", paragraphes: ["Un argument avance une raison en faveur d'une thèse. Une objection met cette raison à l'épreuve, tandis qu'une distinction peut aider à dépasser une opposition trop simple.", "Une référence à un philosophe n'est utile que si son idée est expliquée et reliée au sujet. La conclusion formule une réponse nuancée qui s'appuie sur le raisonnement développé."] },
    ],
    vocabulaire: [{ terme: "Thèse", definition: "Position argumentée que l'on soutient ou que l'on examine." }, { terme: "Objection", definition: "Raison soulevant une difficulté contre une thèse ou un argument." }, { terme: "Problématique", definition: "Formulation de la difficulté principale qui rend la question intéressante à examiner." }],
    exercices: [
      { id: "philo-dissert-1", partieId: "probleme", rubrique: "Définir", niveau: "Découvrir", type: "qcm", enonce: "Que faut-il faire avant de défendre une opinion sur un sujet philosophique ?", choix: ["Définir les termes et repérer le problème", "Accumuler des citations sans les commenter", "Éviter toutes les objections"], bonneReponse: 0, indice: "Commence par clarifier la question.", correction: "Clarifier les termes et la difficulté du sujet permet ensuite de construire une argumentation réellement pertinente." },
      { id: "philo-dissert-2", partieId: "argumenter", rubrique: "Raisonner", niveau: "Appliquer", type: "redaction", enonce: "À partir de « Peut-on être libre sans règles ? », propose deux sens du mot liberté et explique pourquoi la question se discute.", indice: "Distingue liberté d'agir et autonomie.", correction: "On peut distinguer la liberté comme absence de contrainte et l'autonomie comme capacité à choisir selon des règles réfléchies. Des règles peuvent limiter certaines actions tout en rendant possible une vie commune ; il faut examiner les conditions et les limites de cette idée." },
      { id: "philo-dissert-3", partieId: "argumenter", rubrique: "Réviser", niveau: "Approfondir", type: "redaction", enonce: "Transforme « Je pense que c'est vrai » en un argument accompagné d'une objection et d'une réponse.", indice: "Nommer la thèse, donner une raison, examiner une difficulté.", correction: "Une réponse acceptable énonce une thèse précise, avance une raison vérifiable ou défendable, expose une objection plausible et y répond en justifiant la distinction retenue. Il ne faut pas présumer d'une réponse unique sans connaître le sujet." },
    ],
    precisionSource: "Méthode originale de dissertation, sans attribuer d'idée à un auteur absent du support étudié.",
  },
  {
    ressourceId: "espagnol-document",
    motsCles: ["comprender un documento", "comprensión", "documento en español", "quién habla", "de qué trata", "espagnol document"],
    objectifs: ["Présenter un document en espagnol", "Relever les informations explicites", "Justifier une interprétation par la source"],
    parties: [
      { id: "identificar", titre: "1. Identificar el documento", paragraphes: ["Pour commencer, repère la nature du document : artículo, entrevista, fotografía, cartel, vídeo. Cherche les éléments explicites de date, d'auteur et de lieu si le support les indique.", "Les questions ¿Quién?, ¿Dónde?, ¿Cuándo? et ¿De qué trata? servent à organiser la compréhension. Ne déduis pas automatiquement l'identité d'une personne à partir d'une photographie."] },
      { id: "justificar", titre: "2. Justificar una respuesta", paragraphes: ["Une réponse doit s'appuyer sur un détail exact du document. La formule « En el documento podemos ver… » permet de décrire un élément visible, tandis que « Según el texto… » annonce une information attribuée au texte.", "Distingue les faits de ton interprétation. Lorsque l'auteur ne donne pas une information, mieux vaut expliquer qu'elle n'apparaît pas dans le support plutôt que l'inventer."] },
    ],
    vocabulaire: [{ terme: "Según el texto", definition: "« Selon le texte » : formule pour attribuer une information au document." }, { terme: "¿De qué trata?", definition: "« De quoi cela parle-t-il ? »" }, { terme: "Sin embargo", definition: "« Cependant » : connecteur qui introduit une opposition." }],
    exercices: [
      { id: "esp-doc-1", partieId: "identificar", rubrique: "Vocabulaire", niveau: "Découvrir", type: "qcm", enonce: "Que signifie « ¿Dónde? » ?", choix: ["Où ?", "Quand ?", "Pourquoi ?"], bonneReponse: 0, indice: "Une réponse à « ¿Dónde? » doit donner un lieu, pas une date.", correction: "¿Dónde? signifie « Où ? ». La réponse attendue identifie un lieu indiqué ou observable dans le document." },
      { id: "esp-doc-2", partieId: "justificar", rubrique: "Méthode", niveau: "Appliquer", type: "redaction", enonce: "Formule en espagnol une phrase qui annonce un fait tiré d'un article, sans inventer le contenu de l'article.", indice: "Commence par « Según el texto… ».", correction: "Par exemple : « Según el texto, … » puis recopier ou reformuler une information réellement présente dans l'article étudié. Aucun fait précis ne peut être exigé sans le document." },
      { id: "esp-doc-3", partieId: "justificar", rubrique: "Distinguer", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi une interprétation sur un personnage doit être reliée à un passage précis du texte.", indice: "Distingue observation et hypothèse.", correction: "Une interprétation argumentée repose sur des indices du document. Sans passage ou détail identifiable, elle risque de devenir une supposition non vérifiable." },
    ],
    precisionSource: "Méthode originale de compréhension de documents en espagnol ; aucune réponse de contenu n'est inventée sans document.",
  },
  {
    ressourceId: "allemand-document",
    motsCles: ["Dokument verstehen", "Deutsch", "allemand document", "Wann", "Wer", "Wo", "Textverständnis"],
    objectifs: ["Identifier nature et sujet d'un document allemand", "Comprendre les questions de repérage", "Distinguer information du document et déduction"],
    parties: [
      { id: "fragen", titre: "1. Les questions qui orientent la lecture", paragraphes: ["Dans un document allemand, Wer? demande qui est concerné, Wo? où se déroule la situation et Wann? quand elle a lieu. Was? permet de demander ce qui se passe.", "On relève d'abord le type de support, son titre, sa date et son auteur s'ils sont indiqués. Les noms propres et les chiffres servent d'indices mais ne suffisent pas à comprendre tout le sens."] },
      { id: "belegen", titre: "2. Justifier et nuancer", paragraphes: ["Pour justifier une réponse, citer ou reformuler une information présente dans le texte. « Im Text steht, dass… » introduit ce que dit le texte ; « Ich vermute, dass… » annonce une hypothèse.", "Lorsque la réponse n'est pas donnée par la source, il faut reconnaître cette limite. L'objectif est de comprendre le document réel, pas de deviner une information manquante."] },
    ],
    vocabulaire: [{ terme: "Wer?", definition: "Qui ?" }, { terme: "Wann?", definition: "Quand ?" }, { terme: "Wo?", definition: "Où ?" }, { terme: "Im Text steht, dass…", definition: "Il est écrit dans le texte que…" }],
    exercices: [
      { id: "de-doc-1", partieId: "fragen", rubrique: "Vocabulaire", niveau: "Découvrir", type: "qcm", enonce: "À quelle information répond « Wann? » ?", choix: ["Une date ou un moment", "Un lieu", "Une personne"], bonneReponse: 0, indice: "Wann? signifie « quand ? ».", correction: "Wann? interroge le moment d'un événement : une date, une période ou une indication temporelle." },
      { id: "de-doc-2", partieId: "belegen", rubrique: "Comprendre", niveau: "Appliquer", type: "redaction", enonce: "Complète une phrase qui annonce un fait du texte sans inventer ce fait : « Im Text steht, dass… ».", indice: "Cherche d'abord une information dans le document.", correction: "Il faut poursuivre par une information réellement attestée dans le document étudié, avec le verbe conjugué placé à la fin de la subordonnée introduite par dass." },
      { id: "de-doc-3", partieId: "belegen", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Distingue « Im Text steht, dass… » et « Ich vermute, dass… » dans une analyse de document.", indice: "L'une renvoie à la source, l'autre à une hypothèse.", correction: "« Im Text steht, dass… » attribue une information au document ; « Ich vermute, dass… » exprime une supposition du locuteur, qui doit être signalée comme telle et discutée." },
    ],
    precisionSource: "Méthode originale de compréhension de documents allemands ; aucune lecture factuelle n'est inventée sans support.",
  },
  ...PARCOURS_COMPLEMENTAIRES,
  ...CHAPITRES_TRANSVERSAUX,
  ...CHAPITRES_SPECIALITES,
  ...CHAPITRES_SCIENCES,
  ...CHAPITRES_HISTOIRE,
  ...CHAPITRES_LANGUES,
  ...CHAPITRES_SOCIETE,
  ...NOUVELLES_LANGUES.map((entree) => entree.parcours),
  ...NOUVELLES_TECH.map((entree) => entree.parcours),
  ...CHAPITRES_RENFORCES.map((entree) => entree.parcours),
  ...CHAPITRES_CIBLES.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_SCIENCES.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_HUMANITES.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_TECHNOLOGIES.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_TRANSVERSAUX.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_CYCLE_TERMINAL.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_DISCIPLINES.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_PROGRAMMES.map((entree) => entree.parcours),
  ...ENRICHISSEMENT_NIVEAUX.map((entree) => entree.parcours),
  ...DIX_ECO.map((entree) => entree.parcours),
  ...DIX_MANAGEMENT.map((entree) => entree.parcours),
  ...DIX_TECH.map((entree) => entree.parcours),
  ...DIX_EPS.map((entree) => entree.parcours),
  ...DIX_ETLV.map((entree) => entree.parcours),
  ...DIX_HGGSP.map((entree) => entree.parcours),
  ...DIX_AR.map((entree) => entree.parcours),
  ...DIX_LL.map((entree) => entree.parcours),
  ...DIX_HLP.map((entree) => entree.parcours),
  ...DIX_PH.map((entree) => entree.parcours),
  ...DIX_FR.map((entree) => entree.parcours),
  ...DIX_SC.map((entree) => entree.parcours),
  ...DIX_SES.map((entree) => entree.parcours),
  ...DIX_NSI.map((entree) => entree.parcours),
  ...DIX_SVT.map((entree) => entree.parcours),
  ...DIX_PC.map((entree) => entree.parcours),
  ...DIX_SIN.map((entree) => entree.parcours),
  ...DIX_ITEC.map((entree) => entree.parcours),
  ...DIX_EE.map((entree) => entree.parcours),
  ...DIX_AC.map((entree) => entree.parcours),
  ...DIX_GR.map((entree) => entree.parcours),
  ...DIX_LA.map((entree) => entree.parcours),
  ...DIX_ZH.map((entree) => entree.parcours),
  ...DIX_IT.map((entree) => entree.parcours),
  ...DIX_DE.map((entree) => entree.parcours),
  ...DIX_ES.map((entree) => entree.parcours),
  ...DIX_EN.map((entree) => entree.parcours),
  ...DIX_SNT.map((entree) => entree.parcours),
  ...DIX_SI.map((entree) => entree.parcours),
  ...DIX_STI2D.map((entree) => entree.parcours),
  ...ATELIERS_SYSTEMES.map((atelier) => atelier.parcours),
  ...PREMIERE.map((chapitre) => chapitre.parcours),
  ...ATELIERS_SCIENCES.map((atelier) => atelier.parcours),
  ...ATELIERS_SOCIETE.map((atelier) => atelier.parcours),
  ...ATELIERS_LANGUES.map((atelier) => atelier.parcours),
];

/** Enrichissements successifs du même catalogue ; aucun identifiant remplacé. */
export const PARCOURS_BANQUE: readonly ParcoursBanque[] = [
  enrichirExercicesMaths, enrichirExercicesPhysique,
  enrichirExercicesHistoire, enrichirExercicesGeographie,
  enrichirExercicesNsi, enrichirExercicesFrancais,
  enrichirExercicesAnglais, enrichirExercicesSvt,
  enrichirExercicesSes, enrichirExercicesPhilosophie, enrichirComplements,
].reduce<readonly ParcoursBanque[]>((catalogue, enrichir) => enrichir(catalogue), PARCOURS_INITIAUX);

export function parcoursPourRessource(id: string): ParcoursBanque | null {
  return PARCOURS_BANQUE.find((parcours) => parcours.ressourceId === id) ?? null;
}

/** Index textuel étendu : termes et contenu des leçons/exercices, sans ouvrir d'autres matières. */
export function texteRechercheParcours(id: string): string {
  const parcours = parcoursPourRessource(id);
  return parcours ? [
    ...parcours.motsCles, ...parcours.objectifs,
    ...parcours.parties.flatMap((partie) => [partie.titre, ...partie.paragraphes]),
    ...parcours.vocabulaire.flatMap((entree) => [entree.terme, entree.definition]),
    ...parcours.exercices.map((exercice) => exercice.enonce),
  ].join(" ") : "";
}

/** Propose un compagnon seulement quand la séance mentionne une notion assez précise. */
export function idParcoursAssocie(
  identifiantsAutorises: readonly string[],
  titreSeance: string,
  chapitre: string | null,
  notions: readonly string[] = [],
): string | null {
  const normalise = motsRechercheBanque;
  const indices = [titreSeance, chapitre ?? "", ...notions].map(normalise).filter(Boolean);
  if (indices.length === 0) return null;
  // Une recherche naturelle contient souvent des pluriels (« panneaux
  // photovoltaïques ») quand l'index est au singulier. Rapprocher les formes
  // sans faire de correspondance partielle arbitraire entre mots différents.
  const singulierPrudent = singulierPrudentBanque;
  const contientMot = (cle: string) => indices.some((indice) => contientRepereBanque(indice, cle));
  // « Mondialisation » ne suffit pas à identifier Rotterdam, pas plus que
  // « moteur » à identifier une séquence sur le rendement : plusieurs
  // chapitres peuvent traiter ces grands thèmes. Le mot d'ancrage propre au
  // chapitre (premier terme) reste pertinent s'il est précisément cité.
  const motsAmbigus = new Set([
    "mondialisation", "port", "moteur", "energie", "puissance", "signal",
    "calcul", "statistiques", "territoires", "document", "republique",
    "ecole", "guerre", "inégalités", "inegalites", "ville", "flux",
  ]);
  // Les professeurs reformulent naturellement un intitulé (« coûts fixes et
  // variables » plutôt que « économie gestion coût fixe variable »). Deux
  // termes précis issus d'une expression-clé suffisent, mais jamais un seul
  // mot très général tel que « projet » ou le nom de la discipline.
  const motsCommuns = new Set([
    ...motsAmbigus, "lecon", "cours", "devoir", "exercice", "exercices", "chapitre",
    "professeur", "matiere", "technologie", "sciences", "ingenieur", "histoire",
    "geographie", "anglais", "francais", "latin", "grec", "ancien", "italien",
    "chinois", "etlv", "eps", "llcer", "sti2d", "general", "technique",
    "projet", "analyse", "etude", "presenter", "expliquer", "methode",
    "pour", "avec", "dans", "entre", "sans", "plusieurs", "autres", "leurs",
  ]);
  const termesSaisis = new Set(indices.flatMap((indice) => indice.split(/\s+/u).map(singulierPrudent)));
  const expressionApprox = (cle: string) => {
    const termes = [...new Set(cle.split(/\s+/u).map(singulierPrudent))]
      .filter((mot) => mot.length >= 4 && !motsCommuns.has(mot));
    const communs = termes.filter((mot) => termesSaisis.has(mot)).length;
    return communs >= 3 ? 7 : communs >= 2 ? 5 : 0;
  };
  const candidats = PARCOURS_BANQUE.filter((p) => identifiantsAutorises.includes(p.ressourceId));
  const classe = candidats.map((p) => {
    const score = p.motsCles.reduce((total, mot, index) => {
      const cle = normalise(mot);
      const chinoisDistinctif = /\p{Script=Han}/u.test(cle) && cle.length >= 2;
      if ((cle.length < 3 && !chinoisDistinctif)) return total;
      if (!contientMot(cle)) return total + expressionApprox(cle);
      if (motsAmbigus.has(cle) && index !== 0) return total;
      return total + (index === 0 ? 6 : chinoisDistinctif ? 5
        : /\p{Script=Greek}/u.test(cle) && cle.length >= 4 ? 5
          : cle.length >= 8 || SIGLES_PEDAGOGIQUES.has(cle) ? 5 : cle.length >= 5 ? 3 : 2);
    }, 0);
    return { id: p.ressourceId, score };
  }).sort((a, b) => b.score - a.score);
  const premier = classe[0];
  return premier && premier.score >= 5 ? premier.id : null;
}
