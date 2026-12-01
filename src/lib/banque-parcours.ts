Warning: truncated output (original token count: 20684)
Total output lines: 550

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
import { motsRechercheBanque } from "./banque-recherche.ts";
import { NOUVELLES_LANGUES } from "./banque-nouvelles-langues.ts";
import { NOUVELLES_TECH } from "./banque-nouvelles-tech.ts";
import { CHAPITRES_RENFORCES } from "./banque-chapitres-renforcement.ts";
import { CHAPITRES_CIBLES } from "./banque-ajouts-cibles.ts";
import { ENRICHISSEMENT_SCIENCES } from "./banque-enrichissement-sciences.ts";
import { ENRICHISSEMENT_HUMANITES } from "./banque-enrichissement-humanites.ts";
import { ENRICHISSEMENT_TECHNOLOGIES } from "./banque-enrichissement-technologies.ts";
import { ENRICHISSEMENT_TRANSVERSAUX } from "./banque-enrichissement-transversaux.ts";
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

export const PARCOURS_BANQUE: readonly ParcoursBanque[] = [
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
          "Cet exemple éclaire la littoralisation : une partie des activités et des hommes se concentre sur les littoraux qui offrent des connexions aux réseaux maritimes. Il montre également la division internationale des processus pro…8184 tokens truncated…onSource: "Exemples originaux de structures de contrôle et de trace d'algorithme, alignés sur les fondamentaux de NSI.",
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
];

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
  const singulierPrudent = (mot: string) => mot.length > 5 && mot.endsWith("eaux")
    ? mot.slice(0, -1)
    : mot.length > 4 && mot.endsWith("s") && !mot.endsWith("ss") ? mot.slice(0, -1) : mot;
  const formeComparable = (texte: string) => texte.split(/\s+/u).map(singulierPrudent).join(" ");
  const contientMot = (cle: string) => indices.some((indice) =>
    ` ${formeComparable(indice)} `.includes(` ${formeComparable(cle)} `)
      || (/\p{Script=Han}/u.test(cle) && indice.includes(cle)));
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
          : cle.length >= 8 || /^(pwm|mli|zip)$/u.test(cle) ? 5 : cle.length >= 5 ? 3 : 2);
    }, 0);
    return { id: p.ressourceId, score };
  }).sort((a, b) => b.score - a.score);
  const premier = classe[0];
  return premier && premier.score >= 5 ? premier.id : null;
}
