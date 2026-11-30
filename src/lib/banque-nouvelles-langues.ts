import type { RessourceInformation } from "./banque-informations.ts";
import type { ParcoursBanque } from "./banque-parcours.ts";

/** Deuxième thème de cinq enseignements linguistiques : textes et exemples originaux. */
export const NOUVELLES_LANGUES: readonly { fiche: RessourceInformation; parcours: ParcoursBanque }[] = [
  {
    fiche: { id: "llcer-voix-recits", matiere: "LLCER", niveau: "terminale", voie: "generale", type: "methode",
      titre: "Voix narratives et regards culturels dans un récit anglophone", resume: "Étudier une voix narrative et son destinataire, distinguer la subjectivité du personnage et les positions de l'auteur.",
      points: ["Identifier le narrateur et le destinataire dans un passage fourni.", "Comparer narration interne et observation externe sur un même événement.", "Distinguer preuve textuelle, interprétation et contexte culturel vérifié."],
      question: "Why is a narrator's opinion not automatically the author's opinion?", reponse: "A narrator is a voice constructed within the story; its claims or limitations need not reflect the writer's beliefs.",
      source: "https://eduscol.education.gouv.fr/5814/programmes-et-ressources-en-langues-litteratures-et-cultures-etrangeres-et-regionales-voie-g", sourceTitre: "Éduscol · LLCER, voie générale" },
    parcours: { ressourceId: "llcer-voix-recits", motsCles: ["llcer narrator reliability", "unreliable narrator", "narrative voice", "point of view novel", "culture literature", "narrateur", "voix narrative"],
      objectifs: ["Identify who tells the story", "Distinguish fact and perception", "Explain a narrative effect through evidence"],
      parties: [
        { id: "voice", titre: "Who is telling the story?", paragraphes: ["Original training passage: « I thought the station was empty. Then I heard footsteps behind the door. » The first-person narrator reports a personal impression, not a complete account of the station. The word « thought » signals uncertainty.", "A narrator may know less than the reader or other characters. To analyse reliability, identify what the voice can observe, what it assumes and whether later evidence confirms or contradicts those assumptions."] },
        { id: "compare", titre: "Reframe the same event", paragraphes: ["An external narrator might say: « The station appeared empty to Maya, although a guard was waiting inside. » This version provides information beyond Maya's perceptions, changing suspense and the reader's understanding.", "A comparative answer should quote a precise expression from each text and explain how access to information changes. Do not invent historical or cultural context that the texts do not provide."] },
      ], vocabulaire: [{ terme: "First-person narrator", definition: "Narrative voice referring to itself as I or we." }, { terme: "Reliability", definition: "Degree to which a narrative account can be supported by events and evidence in the story." }],
      exercices: [
        { id: "llcer-voice-1", partieId: "voice", rubrique: "Identify", niveau: "Découvrir", type: "qcm", enonce: "Which word in « I thought the station was empty » signals uncertainty?", choix: ["Thought", "Station", "Empty"], bonneReponse: 0, indice: "The narrator is reporting an impression.", correction: "« Thought » introduces the narrator's belief rather than a verified fact. The next sentence may challenge that initial impression." },
        { id: "llcer-voice-2", partieId: "compare", rubrique: "Compare", niveau: "Appliquer", type: "redaction", enonce: "How does the information about a guard waiting inside change the reader's knowledge?", indice: "The reader knows more than Maya.", correction: "The external narrator reveals a person who is not yet visible to Maya. The reader has additional information, which can create anticipation or dramatic irony." },
        { id: "llcer-voice-3", partieId: "voice", rubrique: "Interpret", niveau: "Approfondir", type: "redaction", enonce: "Can we call the first narrator a liar from these two sentences alone? Explain.", indice: "An error of perception is not necessarily deliberate deception.", correction: "No. The narrator may simply have incomplete information. A claim of deliberate lying would require evidence about intention and what the narrator actually knew." },
      ], precisionSource: "Two original micro-extracts for LLCER, not quotations from a published author or official exam text." },
  },
  {
    fiche: { id: "italien-passato-prossimo", matiere: "Italien", niveau: "tous", voie: "toutes", type: "methode",
      titre: "Raconter une sortie au passato prossimo", resume: "Former des phrases simples au passé en choisissant l'auxiliaire et le participe passé adaptés.",
      points: ["Employer avere ou essere au présent avec un participe passé.", "Observer l'accord avec essere dans les constructions de base.", "Situer les événements par hier, la semaine dernière ou ce matin."],
      question: "Comment dire « Hier, j'ai mangé une pizza » en italien ?", reponse: "« Ieri ho mangiato una pizza. » Le passato prossimo utilise ici avere + mangiato.",
      source: "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt", sourceTitre: "Éduscol · Langues vivantes, italien" },
    parcours: { ressourceId: "italien-passato-prossimo", motsCles: ["passato prossimo", "avere essere", "ieri sono andato", "italien passe", "mangiato"],
      objectifs: ["Former un passé composé simple", "Choisir un auxiliaire fréquent", "Repérer l'accord avec essere"],
      parties: [
        { id: "formare", titre: "Auxiliaire et participe passé", paragraphes: ["Le passato prossimo se compose d'un auxiliaire au présent et d'un participe passé. « Ho mangiato » signifie « j'ai mangé » ; « abbiamo studiato » signifie « nous avons étudié ». Ces exemples utilisent avere.", "Certains verbes fréquents emploient essere : « Sono arrivata » pour une locutrice, « Sono arrivato » pour un locuteur. Dans ces constructions, le participe s'accorde généralement en genre et en nombre avec le sujet."] },
        { id: "raccontare", titre: "Organiser un récit court", paragraphes: ["Mini-récit original : « Ieri sono andata in biblioteca. Ho letto un libro e poi sono tornata a casa. » La narratrice raconte un déplacement, une lecture et un retour, dans cet ordre.", "Pour vérifier une réponse, repérer le marqueur temporel « ieri », les auxiliaires « sono » et « ho » ainsi que les participes passés. La forme des participes dépend du verbe et de la construction, pas d'un choix libre."] },
      ], vocabulaire: [{ terme: "Ieri", definition: "Hier." }, { terme: "Participio passato", definition: "Forme du verbe utilisée notamment avec un auxiliaire dans le passato prossimo." }],
      exercices: [
        { id: "it-pass-1", partieId: "formare", rubrique: "Choisir", niveau: "Découvrir", type: "qcm", enonce: "Quelle expression signifie « j'ai mangé » ?", choix: ["Ho mangiato", "Sono mangiato", "Avevo mangia"], bonneReponse: 0, indice: "Manger utilise ici avere au présent.", correction: "« Ho mangiato » est le passato prossimo de mangiare à la première personne du singulier, avec avere." },
        { id: "it-pass-2", partieId: "raccontare", rubrique: "Comprendre", niveau: "Appliquer", type: "redaction", enonce: "Dans le mini-récit, quelle activité suit l'arrivée à la bibliothèque ?", indice: "Cherche « Ho letto ».", correction: "La narratrice lit un livre : « Ho letto un libro ». Elle rentre ensuite chez elle, indiquant une succession d'actions." },
        { id: "it-pass-3", partieId: "formare", rubrique: "Accorder", niveau: "Approfondir", type: "redaction", enonce: "Écris « Elle est arrivée » en italien avec essere et explique l'accord.", indice: "Sono arrivata / è arrivata : attention à la personne.", correction: "« È arrivata. » L'auxiliaire « è » correspond à la troisième personne du singulier et « arrivata » prend -a pour un sujet féminin." },
      ], precisionSource: "Phrases italiennes d'entraînement originales, avec les cas simples d'accord de participes présentés explicitement." },
  },
  {
    fiche: { id: "chinois-nombres-dates", matiere: "Chinois", niveau: "tous", voie: "toutes", type: "methode",
      titre: "Lire une date et un horaire en chinois", resume: "Repérer les nombres, les mois et les heures dans une annonce courte en caractères chinois.",
      points: ["Reconnaître 一, 二, 三, 十 dans les nombres simples.", "Lire 月 pour le mois, 日 pour le jour et 点 pour l'heure.", "Distinguer une information explicitement donnée d'une date inventée."],
      question: "Que signifie « 三月五日 » ?", reponse: "Le 5 mars : 三月 est le troisième mois et 五日 le cinquième jour.",
      source: "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt", sourceTitre: "Éduscol · Langues vivantes, chinois" },
    parcours: { ressourceId: "chinois-nombres-dates", motsCles: ["日期", "三月五日", "八点半", "时间", "chinois heures nombres"],
      objectifs: ["Lire les nombres usuels", "Comprendre date et horaire", "Répondre sans extrapoler"],
      parties: [
        { id: "date", titre: "Distinguer mois et jour", paragraphes: ["En chinois, 三月五日 (sān yuè wǔ rì) signifie le 5 mars. 三 exprime trois ; 月 indique le mois ; 五 signifie cinq et 日 marque ici le jour du mois. La structure est donc mois puis jour.", "Dans une annonce courte, les chiffres ne donnent pas à eux seuls l'année ni le lieu. Il faut relever les éléments présents dans le document et demander une précision si l'information manque."] },
        { id: "heure", titre: "Lire une heure simple", paragraphes: ["八点 (bā diǎn) correspond à huit heures. 八点半 (bā diǎn bàn) signifie huit heures et demie ; 半 apporte l'idée de moitié. Le sens précis (matin ou soir) dépend du contexte ou d'un indicateur supplémentaire.", "Phrase originale : « 三月五日八点半见面。 » signifie « On se retrouve le 5 mars à huit heures et demie. » Elle ne précise ni le lieu ni l'année, et l'on ne doit pas les inventer."] },
      ], vocabulaire: [{ terme: "月 (yuè)", definition: "Mois dans une date." }, { terme: "点半 (diǎn bàn)", definition: "Une heure et demie, après le nombre d'heures." }],
      exercices: [
        { id: "zh-date-1", partieId: "date", rubrique: "Reconnaître", niveau: "Découvrir", type: "qcm", enonce: "Quelle date signifie « 三月五日 » en chinois ?", choix: ["Le 5 mars", "Le 3 mai", "Le 5 février"], bonneReponse: 0, indice: "月 marque le mois ; 日 marque le jour.", correction: "三月 est le troisième mois (mars) et 五日 indique le cinquième jour : il s'agit du 5 mars." },
        { id: "zh-date-2", partieId: "heure", rubrique: "Traduire", niveau: "Appliquer", type: "redaction", enonce: "Traduis « 八点半 » en français.", indice: "半 veut dire une moitié après l'heure.", correction: "« 八点半 » veut dire « huit heures et demie », soit 8 h 30. La phrase ne précise pas matin ou soir." },
        { id: "zh-date-3", partieId: "heure", rubrique: "Critiquer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi serait-il faux de traduire l'annonce fictive par « rendez-vous à Pékin en 2026 » ?", indice: "Cherche les mots pour Pékin ou l'année.", correction: "L'annonce indique seulement le 5 mars et huit heures trente. Elle ne contient ni nom de ville ni année ; les ajouter dépasse les informations écrites." },
      ], precisionSource: "Annonce chinoise inventée pour l'apprentissage des dates ; translittération pinyin et sens explicités." },
  },
  {
    fiche: { id: "latin-verbes-present", matiere: "Latin", niveau: "tous", voie: "toutes", type: "methode",
      titre: "Lire les formes verbales latines au présent", resume: "Identifier personne et nombre dans des verbes réguliers pour traduire des phrases courtes.",
      points: ["Repérer le verbe conjugué et sa terminaison.", "Distinguer troisième personne du singulier et du pluriel.", "Vérifier le lien entre sujet et forme verbale."],
      question: "Quelle différence entre legit et legunt ?", reponse: "Legit : il/elle lit ; legunt : ils/elles lisent, à la troisième personne du pluriel.",
      source: "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt", sourceTitre: "Éduscol · Langues et cultures de l'Antiquité" },
    parcours: { ressourceId: "latin-verbes-present", motsCles: ["verbes latin present", "legit legunt", "personnes terminaisons", "amo amas amat", "conjugaison latine"],
      objectifs: ["Repérer la personne d'un verbe", "Distinguer le singulier et le pluriel", "Traduire un énoncé court"],
      parties: [
        { id: "terminaisons", titre: "Le verbe donne des informations grammaticales", paragraphes: ["Pour un verbe latin régulier au présent, les terminaisons aident à identifier personne et nombre. « Amat » signifie « il/elle aime » ; « amant » signifie « ils/elles aiment ». Il faut toujours vérifier le modèle de conjugaison du verbe étudié.", "Certains verbes changent leur radical ou présentent des irrégularités ; on ne peut pas appliquer une suite de terminaisons au hasard. La forme « legit » se traduit généralement « il/elle lit » dans un contexte simple."] },
        { id: "traduire", titre: "Accorder le sujet et le verbe", paragraphes: ["Phrase fictive : « Pueri libros legunt » signifie « Les garçons lisent des livres ». « Pueri » est le sujet pluriel ; « libros » est un complément d'objet pluriel ; « legunt » est un verbe à la troisième personne du pluriel.", "Une traduction solide repère d'abord le verbe et les cas des noms. L'ordre des mots ne suffit pas pour déterminer qui accomplit l'action ; l'accord entre le sujet et le verbe confirme l'analyse."] },
      ], vocabulaire: [{ terme: "Personne", definition: "Catégorie grammaticale indiquant notamment qui effectue l'action." }, { terme: "Nombre", definition: "Distinction grammaticale entre singulier et pluriel." }],
      exercices: [
        { id: "latin-v-1", partieId: "terminaisons", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Quelle forme indique « ils/elles lisent » ?", choix: ["Legit", "Legunt", "Librum"], bonneReponse: 1, indice: "Repère la troisième personne du pluriel.", correction: "« Legunt » est la forme de troisième personne du pluriel au présent du verbe legere (lire)." },
        { id: "latin-v-2", partieId: "traduire", rubrique: "Traduire", niveau: "Appliquer", type: "redaction", enonce: "Traduis « Pueri libros legunt » et repère le sujet.", indice: "Pueri est au nominatif pluriel.", correction: "« Les garçons lisent des livres. » Le sujet « pueri » est pluriel, ce qui correspond à la forme verbale « legunt »." },
        { id: "latin-v-3", partieId: "traduire", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi traduire « Pueri libros legunt » par « Un garçon lit un livre » est-il incorrect ?", indice: "Compare les marques de pluriel.", correction: "« Pueri », « libros » et « legunt » indiquent le pluriel dans cette phrase ; la traduction proposée efface ces marques. Il faut les respecter." },
      ], precisionSource: "Phrases latines simples inventées pour l'exercice et interprétées dans leur modèle de conjugaison courant." },
  },
  {
    fiche: { id: "grec-ancien-cas", matiere: "Grec ancien", niveau: "tous", voie: "toutes", type: "methode",
      titre: "Reconnaître le sujet en grec ancien : article et nominatif", resume: "Associer article, nom et forme verbale dans des propositions élémentaires en grec ancien.",
      points: ["Repérer l'article ὁ et la terminaison du nom qu'il accompagne.", "Identifier un sujet au nominatif.", "Séparer la traduction des formes et les hypothèses sur le contexte."],
      question: "Dans « ὁ φίλος γράφει », quel est le sujet ?", reponse: "« ὁ φίλος » (l'ami), au nominatif singulier ; « γράφει » signifie « écrit ».",
      source: "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt", sourceTitre: "Éduscol · Langues et cultures de l'Antiquité" },
    parcours: { ressourceId: "grec-ancien-cas", motsCles: ["grec ancien nominatif article", "nominatif", "ὁ φίλος", "γράφει", "forme nominale grec", "sujet grec"],
      objectifs: ["Identifier article et nom", "Reconnaître un nominatif simple", "Traduire sans ajouter d'objet"],
      parties: [
        { id: "nom", titre: "L'article aide à identifier le nom", paragraphes: ["Dans la proposition élémentaire « ὁ φίλος γράφει », l'article « ὁ » et le nom « φίλος » forment le groupe nominal sujet au nominatif masculin singulier. Le verbe « γράφει » est à la troisième personne du singulier.", "La traduction est « L'ami écrit ». La forme de l'article varie selon le genre, le cas et le nombre. Cette règle de base n'épuise pas la variété des constructions du grec ancien."] },
        { id: "contexte", titre: "Traduire ce qui est exprimé", paragraphes: ["Une phrase très courte ne renseigne pas sur le lieu ou le destinataire de l'action. « ὁ φίλος γράφει » ne dit ni « à Athènes » ni « à son professeur » : ces informations ne sont pas présentes.", "Pour une analyse complète, vérifier les formes, leur accord et le sens des mots. Les accents et l'ordre des mots doivent être observés, mais ne remplacent pas l'étude de la morphologie."] },
      ], vocabulaire: [{ terme: "ὁ", definition: "Article masculin nominatif singulier, dans le contexte présenté." }, { terme: "φίλος", definition: "Ami, ici au nominatif masculin singulier." }],
      exercices: [
        { id: "grec-cas-1", partieId: "nom", rubrique: "Reconnaître", niveau: "Découvrir", type: "qcm", enonce: "Dans « ὁ φίλος γράφει », quelle expression est le sujet ?", choix: ["ὁ φίλος", "γράφει", "Aucun mot"], bonneReponse: 0, indice: "L'article introduit le nom au nominatif.", correction: "Le groupe « ὁ φίλος » est au nominatif et sert de sujet du verbe « γράφει »." },
        { id: "grec-cas-2", partieId: "nom", rubrique: "Traduire", niveau: "Appliquer", type: "redaction", enonce: "Traduis la phrase donnée en français, sans ajouter de lieu.", indice: "φίλος = ami ; γράφει = écrit.", correction: "La phrase signifie « L'ami écrit ». Le texte ne donne pas davantage de détails sur ce qu'il écrit ni sur le lieu." },
        { id: "grec-cas-3", partieId: "contexte", rubrique: "Justifier", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi « L'ami écrit une lettre à Athènes » n'est-il pas une traduction fidèle de la phrase ?", indice: "Cherche les mots pour lettre et Athènes.", correction: "La proposition grecque exprime uniquement le sujet et l'action d'écrire. Ni une lettre ni la ville d'Athènes ne sont mentionnées." },
      ], precisionSource: "Exemple élémentaire de grec ancien créé pour AvecStudy, sans citation d'auteur classique ni contexte inventé." },
  },
];
