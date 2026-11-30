/**
 * Chapitres éditoriaux vérifiables de la banque publique AvecStudy.
 * Chaque exercice appartient à un chapitre et renvoie à une leçon précise.
 * Aucun contenu n'est présenté comme une publication d'un professeur.
 */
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
      { id: "prop-1", partieId: "rapport", rubrique: "Calculer", niveau: "Découvrir", type: "qcm", enonce: "8 élèves sur 20 participent à un projet. Quelle proportion cela représente-t-il ?", choix: ["8 %", "20 %", "40 %"], bonneReponse: 2, indice: "8 ÷ 20 = 0,4.", correction: "On divise le nombre de participants par l'effectif total : 8/20 = 0,4, puis 0,4 × 100 = 40 %." },
      { id: "prop-2", partieId: "pourcent", rubrique: "Appliquer", niveau: "Appliquer", type: "redaction", enonce: "Calcule 15 % de 80 et détaille les étapes.", indice: "Convertis 15 % en 0,15.", correction: "15 % = 0,15 ; 0,15 × 80 = 12. Le résultat est 12." },
      { id: "prop-3", partieId: "pourcent", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Dans un groupe de 30 élèves, 12 font une activité. Dans un autre de 20 élèves, ils sont 10. Quel groupe a la proportion la plus élevée ?", indice: "Compare 12/30 et 10/20, pas seulement 12 et 10.", correction: "Premier groupe : 12/30 = 40 %. Second : 10/20 = 50 %. Le second groupe a la proportion la plus élevée, même si l'effectif est plus petit." },
    ],
    precisionSource: "Exemples originaux d'entraînement aux proportions et pourcentages.",
  },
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
  const normalise = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLocaleLowerCase("fr").replace(/[^a-z0-9]/gu, "");
  const mention = normalise([titreSeance, chapitre ?? "", ...notions].join(" "));
  if (!mention) return null;
  const candidats = PARCOURS_BANQUE.filter((p) => identifiantsAutorises.includes(p.ressourceId));
  const classe = candidats.map((p) => {
    const score = p.motsCles.reduce((total, mot) => {
      const cle = normalise(mot);
      if (cle.length < 3 || !mention.includes(cle)) return total;
      return total + (cle.length >= 8 || /^(pwm|mli|zip)$/u.test(cle) ? 5 : cle.length >= 5 ? 3 : 2);
    }, 0);
    return { id: p.ressourceId, score };
  }).sort((a, b) => b.score - a.score);
  const premier = classe[0];
  return premier && premier.score >= 5 ? premier.id : null;
}
