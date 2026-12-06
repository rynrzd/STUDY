/** Exercices rédactionnels et linguistiques avec corrigés de référence, sans QCM factices. */
import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

const ARTS = "https://eduscol.education.gouv.fr/5772/programmes-et-ressources-en-arts-plastiques-voie-gt";
const LANGUES = "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt";
const HLP = "https://eduscol.education.gouv.fr/5805/programmes-et-ressources-en-humanites-litterature-et-philosophie-voie-g";
const LCA = "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt";
const LLCER = "https://eduscol.education.gouv.fr/5814/programmes-et-ressources-en-langues-litteratures-et-cultures-etrangeres-et-regionales-voie-g";

export const ENRICHISSEMENT_HUMANITES = chapitresEditoriaux([
  {
    fiche: { id: "arts-plastiques-1-perspective", matiere: "Arts plastiques", niveau: "premiere", voie: "generale", type: "methode", titre: "Perspective : construire un espace et guider le regard", resume: "Les lignes de fuite organisent une profondeur représentée sur une surface plane ; leur usage est un choix plastique qui influence la lecture d'une image.", source: ARTS, sourceTitre: "Éduscol · Arts plastiques au lycée" },
    motsCles: ["perspective", "point de fuite", "ligne d'horizon", "profondeur", "cadrage", "composition"],
    objectifs: ["Repérer horizon et lignes convergentes", "Construire une perspective frontale simple", "Analyser l'effet d'un point de vue sur la perception de l'espace"],
    parties: [
      { id: "construire", titre: "Organiser les lignes pour représenter une profondeur", paragraphes: [
        "La perspective linéaire représente certaines directions parallèles de l'espace par des lignes qui convergent vers un point de fuite sur l'image. Dans une perspective frontale simple, les lignes qui s'éloignent de face convergent vers un point de fuite principal.",
        "La ligne d'horizon correspond à la hauteur du regard de l'observateur dans une représentation construite de cette manière. Un couloir peut être dessiné avec des bords de sol et de plafond qui convergent, tandis que les verticales restent verticales.",
      ] },
      { id: "choix", titre: "Interpréter un choix de perspective", paragraphes: [
        "Le placement du point de fuite dirige l'œil vers une zone de l'image et peut créer une impression de profondeur, de stabilité ou de déséquilibre. Un cadrage bas ou haut change aussi la relation entre le spectateur et l'espace représenté.",
        "Une œuvre n'a pas l'obligation de respecter la perspective géométrique : des artistes déforment les lignes ou juxtaposent des points de vue pour produire d'autres effets. Il faut décrire ce que l'on observe avant de proposer une interprétation.",
      ] },
    ],
    vocabulaire: [{ terme: "Point de fuite", definition: "Point vers lequel convergent sur l'image des directions parallèles qui s'éloignent dans l'espace." }, { terme: "Ligne d'horizon", definition: "Ligne correspondant à la hauteur du regard dans la construction perspective étudiée." }, { terme: "Cadrage", definition: "Choix de ce qui est visible et de la manière de le placer dans les limites de l'image." }],
    exercices: [
      { id: "persp-arts-1", partieId: "construire", rubrique: "Repérer", niveau: "Découvrir", type: "qcm", enonce: "Dans un dessin de couloir en perspective frontale, où convergent les lignes qui s'éloignent vers le fond ?", choix: ["Vers un point de fuite", "Vers quatre coins au hasard", "Vers le bord inférieur seulement"], bonneReponse: 0, indice: "Imagine le rapprochement apparent des bords parallèles du couloir.", correction: "En perspective frontale simple, les directions du couloir qui s'éloignent convergent sur l'image vers un point de fuite situé sur la ligne d'horizon." },
      { id: "persp-arts-2", partieId: "construire", rubrique: "Pratiquer", niveau: "Appliquer", type: "redaction", enonce: "Décris les étapes pour dessiner une route droite qui se rétrécit vers l'horizon avec un seul point de fuite.", indice: "Place d'abord l'horizon et le point, puis trace les bords de la route vers ce point.", correction: "On trace la ligne d'horizon, puis un point de fuite. On fait partir les deux bords de route du bas de la feuille et on les conduit vers ce point. On ajoute ensuite des éléments dont la taille apparente diminue avec l'éloignement." },
      { id: "persp-arts-3", partieId: "choix", rubrique: "Interpréter", niveau: "Approfondir", type: "redaction", enonce: "Une image déforme volontairement la perspective pour mettre une silhouette au premier plan. Analyse deux effets possibles sans présenter ton interprétation comme une certitude.", indice: "Relie d'abord l'écart géométrique à l'importance accordée au personnage.", correction: "La déformation peut attirer le regard vers la silhouette et exagérer sa présence dans l'espace. Elle peut aussi susciter une sensation d'instabilité ; ces effets sont des interprétations à justifier par des éléments visibles de l'image." },
    ],
    precisionSource: "Séquence originale de pratique et analyse de l'image, référée aux ressources Éduscol en arts plastiques ; les exemples et intentions restent des propositions pédagogiques.",
  },
  {
    fiche: { id: "hlp-t-memoire-identite", matiere: "HLP", niveau: "terminale", voie: "generale", type: "methode", titre: "Mémoire, identité et récit de soi : lire avec nuance", resume: "Raconter un souvenir suppose un choix de mots et un point de vue ; l'analyse distingue l'événement, sa reconstruction et l'identité du narrateur.", source: HLP, sourceTitre: "Éduscol · Humanités, littérature et philosophie" },
    motsCles: ["mémoire", "identité", "récit de soi", "souvenir", "autobiographie", "reconstruction"],
    objectifs: ["Distinguer un fait passé et son récit ultérieur", "Identifier les effets d'un point de vue rétrospectif", "Formuler une analyse nuancée de l'identité personnelle"],
    parties: [
      { id: "recit", titre: "Le souvenir raconté n'est pas une photographie du passé", paragraphes: [
        "Dans un récit de soi, une personne rapporte des événements passés depuis le présent de l'écriture. Elle sélectionne des scènes, leur donne un ordre et utilise des mots qui peuvent refléter son interprétation actuelle plutôt que ses pensées de l'époque.",
        "L'écart entre le « je » qui a vécu et le « je » qui raconte est fécond pour l'analyse. La sincérité d'un narrateur ne garantit pas une restitution exhaustive des faits : des oublis et des reconstructions peuvent intervenir sans intention de tromper.",
      ] },
      { id: "identite", titre: "Questionner la continuité de la personne", paragraphes: [
        "Un souvenir peut soutenir le sentiment d'être la même personne à travers le temps, tout en montrant combien les opinions et les relations ont évolué. Le récit construit un fil conducteur, mais ce fil n'efface pas les ruptures et les contradictions.",
        "Pour répondre à une question philosophique ou littéraire, distingue une observation du texte, une hypothèse d'interprétation et une thèse générale. Chaque proposition doit être justifiée ; une anecdote ne constitue pas à elle seule une démonstration universelle.",
      ] },
    ],
    vocabulaire: [{ terme: "Récit rétrospectif", definition: "Narration faite après les événements racontés, avec un décalage temporel." }, { terme: "Identité personnelle", definition: "Question de la continuité et de la singularité d'une personne à travers le temps." }, { terme: "Interprétation", definition: "Lecture argumentée d'un fait ou d'un passage, distincte d'un simple constat." }],
    exercices: [
      { id: "memoire-hlp-1", partieId: "recit", rubrique: "Distinguer", niveau: "Découvrir", type: "qcm", enonce: "Dans une autobiographie, qui raconte généralement les événements au moment de l'écriture ?", choix: ["Un narrateur qui se souvient de son passé", "Le témoin extérieur obligatoire", "Le même enfant vivant encore l'événement"], bonneReponse: 0, indice: "Le récit est produit après les événements vécus.", correction: "Le récit autobiographique met souvent en relation une personne qui se souvient et cette même personne à une époque passée. Le point de vue rétrospectif explique le décalage." },
      { id: "memoire-hlp-2", partieId: "recit", rubrique: "Analyser", niveau: "Appliquer", type: "redaction", enonce: "Dans la phrase inventée « Je croyais alors connaître tous mes amis ; aujourd'hui, je comprends mon erreur », repère deux points de vue temporels.", indice: "Oppose « alors » à « aujourd'hui » et explique ce qui change.", correction: "« Alors » désigne l'opinion du personnage au moment vécu. « Aujourd'hui » montre le recul du narrateur, qui réinterprète l'événement. Le récit fait apparaître la transformation du jugement sur soi et sur les autres." },
      { id: "memoire-hlp-3", partieId: "identite", rubrique: "Argumenter", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi un souvenir peut contribuer à l'identité personnelle sans constituer une preuve infaillible du passé.", indice: "Distingue la continuité ressentie et les limites de la mémoire.", correction: "Le souvenir relie différentes étapes de la vie et aide à construire un récit de soi. Cependant, il est sélectif et peut être reconstruit ; il renseigne aussi sur l'interprétation présente du passé et ne suffit pas toujours à en établir tous les faits." },
    ],
    precisionSource: "Chapitre original de culture littéraire et philosophique, proposé pour l'étude de soi et de la mémoire en terminale HLP ; extraits d'exercice entièrement inventés.",
  },
  {
    fiche: { id: "llcer-1-voices-identity", matiere: "LLCER", niveau: "premiere", voie: "generale", type: "methode", titre: "Voices and identity: analysing a short narrative", resume: "Lire une voix narrative en anglais implique d'identifier qui parle, ce que cette personne sait et ce que le texte laisse volontairement incertain.", source: LLCER, sourceTitre: "Éduscol · Langues, littératures et cultures étrangères (LLCER)" },
    motsCles: ["narrative voice", "identity", "first-person", "point of view", "unreliable narrator", "inference"],
    objectifs: ["Identify the narrator and the focal point of a short passage", "Separate textual evidence from a personal inference", "Explain how a narrative choice shapes the reader's understanding"],
    parties: [
      { id: "voice", titre: "Recognising who speaks and what is known", paragraphes: [
        "A first-person narrative uses I to tell a story from a particular perspective. The narrator may share memories, feelings and guesses, but cannot automatically know what every other character thinks or intends.",
        "Consider this original sentence: 'I saw the closed door and imagined that nobody wanted me there.' The closed door is observed; the idea about other people's wishes is the narrator's interpretation, not an established fact.",
      ] },
      { id: "identity", titre: "Connecting narrative choices with identity", paragraphes: [
        "A character's voice can reveal how they describe belonging, language, family or change. Specific pronouns, time markers and evaluative adjectives help the reader understand how a narrator builds a sense of self.",
        "A strong literary comment first quotes a short expression, then names the narrative technique and finally proposes a possible effect on the reader. It avoids claiming certainty about motives when the passage gives no evidence.",
      ] },
    ],
    vocabulaire: [{ terme: "First-person narrator", definition: "A character or speaker who tells the story using I." }, { terme: "Inference", definition: "A conclusion drawn from clues rather than directly stated as a fact." }, { terme: "Point of view", definition: "The position and knowledge through which events are presented to readers." }],
    exercices: [
      { id: "voice-llcer-1", partieId: "voice", rubrique: "Identify", niveau: "Découvrir", type: "qcm", enonce: "In 'I opened the window and felt free', which narrative point of view is used?", choix: ["First person", "Second person", "An omniscient third-person narrator"], bonneReponse: 0, indice: "Look for the pronoun that identifies the speaker.", correction: "The pronoun I indicates a first-person narrator. The passage reports the speaker's own action and feeling, not the thoughts of every character." },
      { id: "voice-llcer-2", partieId: "voice", rubrique: "Distinguish", niveau: "Appliquer", type: "redaction", enonce: "In 'I saw the closed door and imagined that nobody wanted me there', separate an observation from an inference.", indice: "One clause reports what was seen; the other reports what the narrator imagined.", correction: "Observation: the narrator saw a closed door. Inference: the narrator believed nobody wanted them there. The text does not prove that another character actually intended to exclude the narrator." },
      { id: "voice-llcer-3", partieId: "identity", rubrique: "Comment", niveau: "Approfondir", type: "redaction", enonce: "Write three sentences explaining how a first-person narrator may make a story about belonging both personal and limited.", indice: "Mention emotional access, limited knowledge and the need for quotations.", correction: "First-person narration gives readers direct access to one person's voice and emotions. However, the narrator can misunderstand other people because their knowledge is limited. A convincing comment quotes the text before interpreting how belonging is represented." },
    ],
    precisionSource: "Leçon originale d'analyse littéraire en anglais pour LLCER ; tous les courts extraits utilisés ici sont créés pour AvecStudy et ne reproduisent aucune œuvre protégée.",
  },
  {
    fiche: { id: "italien-1-futuro", matiere: "Italien", niveau: "premiere", voie: "toutes", type: "methode", titre: "Parlare del futuro: il futuro semplice in italiano", resume: "Le futur simple sert notamment à annoncer un projet ou à faire une hypothèse ; sa formation se distingue du passato prossimo et du présent.", source: LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée" },
    motsCles: ["futuro semplice", "domani", "parlerò", "partirò", "sarò", "futur italien"],
    objectifs: ["Reconnaître le futur simple dans une phrase", "Former les terminaisons courantes pour io et noi", "Distinguer événement futur et récit d'un passé achevé"],
    parties: [
      { id: "formes", titre: "Formare il futuro semplice", paragraphes: [
        "En italien, les verbes réguliers forment le futur à partir d'un radical spécifique suivi des terminaisons -ò, -ai, -à, -emo, -ete, -anno. Pour les verbes en -are, le a de la terminaison de l'infinitif devient généralement e.",
        "Ainsi parlare donne parlerò, parlerai, parlerà et parleremo ; dormire donne dormirò, dormirai, dormirà et dormiremo. Certains verbes ont un radical irrégulier : essere devient sarò et avere devient avrò à la première personne.",
      ] },
      { id: "usage", titre: "Raccontare un progetto senza confondere i tempi", paragraphes: [
        "L'expression domani introduce souvent un fait futur, tandis que ieri renvoie au passé. Dans 'Domani visiterò Roma', visiterò exprime un événement prévu, alors que 'Ieri ho visitato Roma' présente un événement accompli.",
        "Le futur peut également marquer une supposition, selon le contexte. Pour une réponse écrite, relève le marqueur temporel, identifie le sujet et vérifie l'accord de personne avant d'ajouter une justification grammaticale.",
      ] },
    ],
    vocabulaire: [{ terme: "Domani", definition: "Adverbe italien signifiant « demain »." }, { terme: "Futuro semplice", definition: "Temps verbal italien employé pour projeter une action ou, dans certains contextes, faire une supposition." }, { terme: "Radicale", definition: "Partie du verbe sur laquelle s'ajoutent les terminaisons de conjugaison." }],
    exercices: [
      { id: "futuro-it-1", partieId: "formes", rubrique: "Reconnaître", niveau: "Découvrir", type: "qcm", enonce: "Quelle est la forme correcte de parlare au futur simple, à la première personne du singulier ?", choix: ["Parlerò", "Parlavo", "Ho parlato"], bonneReponse: 0, indice: "Cherche la terminaison -ò du futur et le changement a → e.", correction: "La première personne du futur simple de parlare est parlerò. Parlavo est à l'imparfait et ho parlato est au passato prossimo." },
      { id: "futuro-it-2", partieId: "usage", rubrique: "Transformer", niveau: "Appliquer", type: "redaction", enonce: "Transforme 'Oggi dormo a Milano' en une phrase qui annonce la même action pour demain au futur simple.", indice: "Remplace oggi par domani et conjugue dormire au futur avec io.", correction: "Domani dormirò a Milano. Le marqueur de temps devient domani et la première personne du futur simple de dormire est dormirò." },
      { id: "futuro-it-3", partieId: "formes", rubrique: "Comparer", niveau: "Approfondir", type: "redaction", enonce: "Conjugue essere et avere au futur simple à la première personne, puis explique pourquoi une règle purement régulière ne suffit pas.", indice: "Les radicaux usuels sont sar- et avr-.", correction: "Les formes correctes sont sarò et avrò. Ces verbes ont des radicaux irréguliers au futur ; il faut les connaître au lieu de modifier mécaniquement l'infinitif." },
    ],
    precisionSource: "Cours original de grammaire italienne, avec phrases créées pour l'entraînement ; ressources générales de langues vivantes Éduscol comme cadrage pédagogique.",
  },
  {
    fiche: { id: "chinois-1-comparaison-bi", matiere: "Chinois", niveau: "premiere", voie: "toutes", type: "methode", titre: "Comparer en chinois : 比 bǐ et le degré", resume: "La structure A 比 B + adjectif exprime une comparaison de degré ; elle ne suit pas exactement l'ordre des mots du français.", source: LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée" },
    motsCles: ["比", "bǐ", "比较", "高", "大", "petit", "comparaison chinois"],
    objectifs: ["Repérer les deux éléments comparés", "Construire une phrase simple avec 比", "Ne pas ajouter automatiquement 很 dans une comparaison avec 比"],
    parties: [
      { id: "structure", titre: "Identifier la place des deux éléments comparés", paragraphes: [
        "En mandarin, la structure A 比 B + adjectif permet de comparer deux personnes ou deux objets selon une propriété. Dans 他比我高 (Tā bǐ wǒ gāo), le premier élément est 他, le second est 我 et 高 exprime le degré de taille.",
        "La traduction naturelle est « Il est plus grand que moi ». Contrairement au français, le mot de comparaison 比 se place avant le deuxième élément, et l'adjectif arrive après celui-ci : il faut retenir l'ordre complet des constituants.",
      ] },
      { id: "nuancer", titre: "Employer la comparaison dans le contexte", paragraphes: [
        "Dans 今天比昨天冷 (Jīntiān bǐ zuótiān lěng), on compare la température d'aujourd'hui et celle d'hier : « Aujourd'hui, il fait plus froid qu'hier ». Le sujet peut être un moment, et pas seulement une personne.",
        "On n'ajoute généralement pas 很 (hěn) immédiatement devant l'adjectif dans une comparaison simple avec 比. Il faut aussi distinguer une phrase affirmative comparative d'une affirmation générale sur le degré d'une qualité.",
      ] },
    ],
    vocabulaire: [{ terme: "比 (bǐ)", definition: "Marqueur qui introduit le deuxième élément d'une comparaison." }, { terme: "高 (gāo)", definition: "Adjectif signifiant « haut » ou « grand » selon le contexte." }, { terme: "昨天 (zuótiān)", definition: "Mot signifiant « hier », utile pour comparer deux jours." }],
    exercices: [
      { id: "bi-zh-1", partieId: "structure", rubrique: "Traduire", niveau: "Découvrir", type: "qcm", enonce: "Que signifie 他比我高 (Tā bǐ wǒ gāo) ?", choix: ["Il est plus grand que moi", "Je suis plus grand que lui", "Nous avons la même taille"], bonneReponse: 0, indice: "Le premier terme 他 est comparé au second 我 à l'aide de 比.", correction: "他比我高 signifie « Il est plus grand que moi ». L'ordre A 比 B + adjectif donne le sens de la comparaison." },
      { id: "bi-zh-2", partieId: "structure", rubrique: "Construire", niveau: "Appliquer", type: "redaction", enonce: "Écris en caractères chinois « Aujourd'hui, il fait plus froid qu'hier » avec 今天, 昨天, 比 et 冷.", indice: "Place 今天 avant 比, 昨天 après 比 et 冷 à la fin.", correction: "La phrase attendue est 今天比昨天冷. Elle suit l'ordre A 比 B + adjectif, avec aujourd'hui comparé à hier." },
      { id: "bi-zh-3", partieId: "nuancer", rubrique: "Corriger", niveau: "Approfondir", type: "redaction", enonce: "Corrige l'ordre de la phrase inventée 我高比他 pour exprimer « Je suis plus grand que lui » et explique le placement de 比.", indice: "La construction est A 比 B 高, sans déplacement de l'adjectif devant 比.", correction: "On écrit 我比他高 (Wǒ bǐ tā gāo). 比 se place entre les deux éléments comparés et 高 arrive après le deuxième élément ; 我高比他 ne respecte pas cet ordre." },
    ],
    precisionSource: "Parcours original sur une structure élémentaire de comparaison en mandarin ; exemples en caractères, pinyin et français rédigés pour AvecStudy.",
  },
  {
    fiche: { id: "latin-1-ablatif", matiere: "Latin", niveau: "premiere", voie: "generale", type: "methode", titre: "L'ablatif latin : lire les compléments dans leur contexte", resume: "Une terminaison latine ne se traduit pas seule : les prépositions et la construction de la phrase aident à identifier la fonction de l'ablatif.", source: LCA, sourceTitre: "Éduscol · Langues et cultures de l'Antiquité" },
    motsCles: ["latin", "ablatif", "cum", "in urbe", "cas", "complément", "déclinaison"],
    objectifs: ["Identifier un ablatif dans un groupe simple", "Distinguer lieu où l'on est et direction avec in", "Traduire un groupe latin en tenant compte de son contexte"],
    parties: [
      { id: "cas", titre: "Comprendre la fonction d'un cas grammatical", paragraphes: [
        "Le latin exprime une partie des fonctions grammaticales par les cas et leurs terminaisons. L'ablatif peut intervenir avec diverses prépositions et constructions ; on ne doit pas lui associer une traduction française unique valable en toutes circonstances.",
        "La préposition cum suivie de l'ablatif peut exprimer l'accompagnement : cum amico signifie « avec un ami ». Le contexte reste indispensable, notamment lorsque plusieurs formes ont la même terminaison visible.",
      ] },
      { id: "lieu", titre: "Distinguer la position et le déplacement", paragraphes: [
        "Avec la préposition in, l'ablatif peut marquer le lieu où l'on se trouve : in urbe signifie « dans la ville ». La même préposition suivie de l'accusatif peut marquer un mouvement dirigé vers un lieu : in urbem.",
        "La traduction ne doit pas procéder mot à mot sans analyser la forme. On identifie d'abord la préposition, puis le cas du groupe nominal et enfin le sens permis par le verbe de la phrase.",
      ] },
    ],
    vocabulaire: [{ terme: "Ablatif", definition: "Cas latin utilisé notamment dans plusieurs compléments avec ou sans préposition." }, { terme: "Accusatif", definition: "Cas latin servant notamment à marquer un complément d'objet direct ou certaines directions." }, { terme: "Déclinaison", definition: "Ensemble des formes d'un nom ou adjectif selon son cas et son nombre." }],
    exercices: [
      { id: "ablatif-lat-1", partieId: "cas", rubrique: "Traduire", niveau: "Découvrir", type: "qcm", enonce: "Dans le groupe latin cum amico, quel sens est normalement exprimé ?", choix: ["Avec un ami", "Vers un ami", "De nombreux amis"], bonneReponse: 0, indice: "La préposition cum introduit ici un accompagnement.", correction: "Cum amico se traduit ici par « avec un ami ». La forme amico est à l'ablatif singulier avec la préposition cum." },
      { id: "ablatif-lat-2", partieId: "lieu", rubrique: "Comparer", niveau: "Appliquer", type: "redaction", enonce: "Explique la différence entre in urbe et in urbem, en associant les cas et la notion de mouvement.", indice: "L'ablatif est lié ici à la position, l'accusatif à la direction.", correction: "In urbe, avec l'ablatif, signifie « dans la ville » : on s'y trouve. In urbem, avec l'accusatif, signifie « vers/dans la ville » en contexte de déplacement. C'est la construction qui change le sens." },
      { id: "ablatif-lat-3", partieId: "lieu", rubrique: "Justifier", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi est-il insuffisant de traduire automatiquement chaque ablatif latin par « avec » ? Donne deux constructions du cours.", indice: "Compare la valeur d'accompagnement de cum et la valeur de lieu de in.", correction: "L'ablatif possède plusieurs emplois et dépend parfois d'une préposition. Cum amico indique l'accompagnement (« avec un ami »), tandis que in urbe indique le lieu (« dans la ville ») ; une traduction fixe produirait des erreurs." },
    ],
    precisionSource: "Leçon originale de grammaire latine fondée sur des constructions élémentaires et des exemples inventés ; liens généraux avec les ressources officielles de lettres et LCA.",
  },
] satisfies readonly NouveauChapitre[]);
