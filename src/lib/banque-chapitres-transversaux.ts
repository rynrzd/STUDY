import type { ParcoursBanque } from "./banque-parcours.ts";

/**
 * Chapitres rédigés pour les disciplines peu couvertes. Chaque situation,
 * question et correction est propre à la notion : pas de texte généré à partir
 * d'un gabarit et aucune citation inventée d'un document absent.
 */
export const CHAPITRES_TRANSVERSAUX: readonly ParcoursBanque[] = [
  {
    ressourceId: "si-demarche", motsCles: ["cahier des charges", "exigences", "diagramme des exigences", "sciences de l'ingenieur", "validation", "prototype"],
    objectifs: ["Transformer un besoin en exigences mesurables", "Distinguer solution et fonction", "Concevoir un protocole de validation"],
    parties: [
      { id: "exigences", titre: "Du besoin au cahier des charges", paragraphes: [
        "La démarche de l'ingénieur commence par un besoin d'usage. Pour un portail automatique, le besoin n'est pas « installer un moteur » mais « permettre un accès contrôlé ». Le moteur est une solution possible ; l'accès contrôlé est une fonction attendue. Cette distinction permet de comparer plusieurs solutions.",
        "Une exigence doit pouvoir être vérifiée : « le portail s'ouvre en moins de 8 secondes » est mesurable, contrairement à « le portail est rapide ». Un cahier des charges peut aussi préciser la sécurité, l'accessibilité, l'énergie consommée et les conditions d'environnement. Les valeurs d'un exercice fictif ne sont pas des normes de sécurité réelles.",
      ] },
      { id: "tester", titre: "Du prototype à la validation", paragraphes: [
        "On simule ou réalise un prototype pour confronter la solution aux exigences. Chaque essai doit préciser la grandeur mesurée, l'outil, les conditions, le résultat et le critère de réussite. Plusieurs essais sont nécessaires lorsqu'il existe une variabilité de mesure.",
        "Si trois ouvertures durent 7,1 s, 8,4 s et 7,8 s pour une exigence de 8,0 s au maximum, le prototype n'est pas validé : un essai dépasse la limite. Il faut investiguer la cause et retester après modification, sans cacher la mesure défavorable.",
      ] },
    ],
    vocabulaire: [{ terme: "Exigence", definition: "Critère vérifiable imposé à la solution pour répondre à un besoin." }, { terme: "Validation", definition: "Vérification qu'une solution répond aux exigences dans des conditions définies." }],
    exercices: [
      { id: "si-ex-1", partieId: "exigences", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Dans un projet de portail automatique, quelle proposition est une exigence mesurable ?", choix: ["Avoir un joli portail", "Ouvrir en 8 secondes au maximum", "Choisir obligatoirement un moteur bleu"], bonneReponse: 1, indice: "Cherche une limite que l'on peut tester.", correction: "« Ouvrir en 8 secondes au maximum » définit un seuil et une mesure. Les autres propositions ne décrivent pas correctement une performance vérifiable." },
      { id: "si-ex-2", partieId: "tester", rubrique: "Mesurer", niveau: "Appliquer", type: "calcul", enonce: "Un prototype réalise trois ouvertures en 7,1 s, 8,4 s et 7,8 s. Respecte-t-il toujours l'exigence de 8,0 s maximum ?", indice: "Il faut comparer chaque essai au seuil, pas seulement la moyenne.", correction: "Non. L'essai de 8,4 s dépasse 8,0 s. Même si la moyenne est 7,77 s, une exigence qui doit être tenue à chaque ouverture n'est pas respectée." },
      { id: "si-ex-3", partieId: "tester", rubrique: "Proposer un test", niveau: "Approfondir", type: "redaction", enonce: "Rédige un protocole pour vérifier la consommation d'un portail automatique en veille.", indice: "Nomme l'appareil de mesure, les conditions et le critère de comparaison.", correction: "Placer le portail en veille stabilisée, mesurer sa puissance électrique avec un appareil adapté, répéter dans des conditions définies, relever les valeurs et comparer à une limite de consommation spécifiée dans le cahier des charges. Les interventions électriques exigent un encadrement adapté." },
    ], precisionSource: "Situation de portail fictive ; méthode d'ingénierie reliée aux programmes de sciences de l'ingénieur sans prétendre fournir des normes techniques.",
  },
  {
    ressourceId: "etlv-systeme", motsCles: ["ETLV", "technical presentation", "describe a system", "requirements", "prototype", "technological English"],
    objectifs: ["Décrire la fonction d'un système technique en anglais", "Expliquer une donnée mesurée", "Présenter une limite du prototype"],
    parties: [
      { id: "describe", titre: "Describe a technical system clearly", paragraphes: [
        "In ETLV, the aim is to communicate technological ideas in a foreign language. Start with the purpose: « This sensor detects the presence of a person. » Then describe the main components and what they do. Do not mix up a component (a sensor) with its function (detecting a signal).",
        "A short presentation can follow four questions: What problem does the system solve? How does it work? What result was measured? What are its limitations? Use accurate units and name any assumptions. A diagram should support an explanation, not replace it.",
      ] },
      { id: "evidence", titre: "Discuss results rather than advertise a product", paragraphes: [
        "Use « The prototype was tested three times », « The measured response time was… » and « Compared with the target… » to report observations. A result below a target may be encouraging, but a small sample does not prove perfect reliability.",
        "Link sentences with « because », « therefore » and « however ». For example: « The light switches on quickly. However, the sensor sometimes reacts to movement outside the room. » This statement identifies a concrete limitation that can guide improvement.",
      ] },
    ],
    vocabulaire: [{ terme: "Requirement", definition: "Exigence : a condition the system is expected to meet." }, { terme: "Measurement", definition: "Mesure : a value observed using a defined method and unit." }],
    exercices: [
      { id: "etlv-1", partieId: "describe", rubrique: "Vocabulary", niveau: "Découvrir", type: "qcm", enonce: "Which sentence expresses the function of a temperature sensor?", choix: ["It measures temperature", "It is made of plastic", "It has a blue label"], bonneReponse: 0, indice: "Look for what the sensor does.", correction: "« It measures temperature » describes the function. Material and colour describe characteristics, not the purpose." },
      { id: "etlv-2", partieId: "evidence", rubrique: "Explain", niveau: "Appliquer", type: "redaction", enonce: "Write one sentence to report that a prototype took 2.4 seconds to react, with its unit.", indice: "Use « measured response time ».", correction: "For example: « The measured response time of the prototype was 2.4 seconds. » This reports an observation without assuming it meets an unspecified requirement." },
      { id: "etlv-3", partieId: "evidence", rubrique: "Discuss", niveau: "Approfondir", type: "redaction", enonce: "A sensor works indoors but gives false alerts outdoors. Present one benefit and one limitation in English.", indice: "Use « however » to balance the result.", correction: "« The sensor detects movement reliably indoors. However, outdoor movements may trigger false alerts, so additional tests and adjustments are needed. » Multiple well-supported answers are possible." },
    ], precisionSource: "Dialogue technologique original adapté à la logique de co-enseignement en ETLV ; aucun niveau linguistique officiel n'est déduit du seul exemple.",
  },
  {
    ressourceId: "eps-effort", motsCles: ["plan d'entrainement", "echauffement", "recuperation", "EPS", "charge d'effort", "progression"],
    objectifs: ["Construire une séance cohérente", "Distinguer durée et intensité", "Observer ses progrès sans se mettre en danger"],
    parties: [
      { id: "plan", titre: "Construire une séance avec un objectif", paragraphes: [
        "Une séance d'EPS comprend une préparation adaptée à l'activité, une partie de pratique et un retour au calme. Son objectif doit être explicite : travailler la précision d'un geste, la coordination ou la régularité d'un effort, selon les consignes du professeur.",
        "La durée ne suffit pas à décrire l'effort. Il faut considérer le type de tâche, son intensité ressentie, les pauses et la qualité d'exécution. Une progression raisonnable ne consiste pas à augmenter toutes les contraintes en même temps. La santé et la sécurité priment sur un résultat chiffré.",
      ] },
      { id: "trace", titre: "Observer et ajuster ses progrès", paragraphes: [
        "Le carnet de séance peut conserver l'objectif, la durée de pratique, les résultats et le ressenti. Pour comparer deux essais, il faut veiller à garder des conditions proches : même distance, même consigne et critères de réussite identiques.",
        "Un résultat isolé ne prouve pas une progression durable. L'élève peut proposer un ajustement, mais les adaptations d'intensité ou de pratique doivent rester compatibles avec les consignes et les éventuelles restrictions données par des professionnels compétents.",
      ] },
    ],
    vocabulaire: [{ terme: "Intensité", definition: "Niveau de sollicitation pendant une activité, à apprécier selon la tâche et les consignes." }, { terme: "Critère de réussite", definition: "Élément observable servant à évaluer une réalisation." }],
    exercices: [
      { id: "eps-1", partieId: "plan", rubrique: "Organiser", niveau: "Découvrir", type: "qcm", enonce: "Quelle organisation correspond le mieux à une séance préparée ?", choix: ["Pratique intense sans préparation", "Échauffement adapté, activité principale, retour au calme", "Seulement une mesure de résultat"], bonneReponse: 1, indice: "Cherche les trois temps de la séance.", correction: "La préparation adaptée, l'activité centrale et le retour au calme structurent une séance ; leurs contenus précis dépendent de la discipline et des consignes." },
      { id: "eps-2", partieId: "trace", rubrique: "Comparer", niveau: "Appliquer", type: "redaction", enonce: "Deux séances donnent 8 puis 10 passes réussies. Quelles informations faut-il vérifier avant de conclure à un progrès ?", indice: "Compare le nombre d'essais et les conditions.", correction: "Vérifier que le nombre de tentatives, la distance, la difficulté et les critères de réussite étaient comparables. Deux résultats seuls ne suffisent pas à établir une amélioration durable." },
      { id: "eps-3", partieId: "trace", rubrique: "Planifier", niveau: "Approfondir", type: "redaction", enonce: "Propose trois informations à noter dans un carnet d'EPS et explique comment chacune aide à progresser.", indice: "Pense objectif, mesure, ressenti et contexte.", correction: "Par exemple : l'objectif de séance oriente la pratique ; le taux de réussites permet une comparaison ; le ressenti et les conditions aident à interpréter le résultat et à ajuster une séance suivante avec le professeur." },
    ], precisionSource: "Propositions didactiques générales d'EPS, non destinées à remplacer un avis médical ni un programme individuel d'entraînement.",
  },
  {
    ressourceId: "hggsp-information", motsCles: ["hggsp information", "fiabilite des sources", "desinformation", "fact checking", "liberte de la presse", "source primaire"],
    objectifs: ["Identifier l'auteur et le contexte d'une information", "Distinguer preuve et commentaire", "Croiser deux sources sans les déclarer équivalentes"],
    parties: [
      { id: "source", titre: "Une information a une origine et un contexte", paragraphes: [
        "En HGGSP, l'étude de l'information porte sur ses producteurs, ses moyens de diffusion et ses usages politiques et sociaux. Un article, une photographie ou un message viral ne constitue pas automatiquement une preuve : il faut identifier qui l'a produit, quand et dans quel but, puis examiner les éléments vérifiables.",
        "Une source primaire est produite au plus près de l'événement étudié ; une source secondaire propose une analyse fondée sur d'autres matériaux. Être primaire ne rend pas une source infaillible. Une photographie peut être authentique et cependant présentée avec une date ou une légende trompeuse.",
      ] },
      { id: "verifier", titre: "Vérifier une affirmation étape par étape", paragraphes: [
        "Face à « ce port a fermé hier », commencer par chercher l'heure et la date de publication, le nom du port et un communiqué de l'autorité compétente. Un second article qui reprend le premier sans vérification indépendante n'apporte pas de confirmation nouvelle.",
        "Si les preuves manquent, il faut écrire « non vérifié » plutôt qu'inventer une conclusion. Comparer les sources permet aussi de distinguer des faits (la date d'un événement), des interprétations (sa portée) et des opinions (un jugement de valeur).",
      ] },
    ],
    vocabulaire: [{ terme: "Source primaire", definition: "Témoignage ou document produit dans le contexte direct du fait étudié." }, { terme: "Recoupement", definition: "Confrontation d'informations à des sources réellement indépendantes." }],
    exercices: [
      { id: "hggsp-info-1", partieId: "source", rubrique: "Qualifier", niveau: "Découvrir", type: "qcm", enonce: "Une image authentique publiée avec une fausse date est-elle une preuve fiable de l'événement décrit ?", choix: ["Oui, une image ne ment jamais", "Non, le contexte de diffusion doit aussi être vérifié", "Oui, si elle a beaucoup de partages"], bonneReponse: 1, indice: "Distingue l'image de sa légende.", correction: "Une photographie peut être vraie mais utilisée hors contexte. La date, le lieu et la provenance doivent être établis avant d'en tirer une conclusion." },
      { id: "hggsp-info-2", partieId: "verifier", rubrique: "Recouper", niveau: "Appliquer", type: "redaction", enonce: "Deux sites publient le même message, mais le second cite uniquement le premier. A-t-on deux confirmations indépendantes ?", indice: "D'où vient la preuve du second site ?", correction: "Non. Le second site répète la première source : il n'apporte pas de vérification indépendante. Chercher des données ou témoignages d'origine distincte." },
      { id: "hggsp-info-3", partieId: "verifier", rubrique: "Enquêter", niveau: "Approfondir", type: "redaction", enonce: "Décris quatre étapes pour vérifier une annonce virale de fermeture d'un lycée, sans contacter ni exposer d'élèves.", indice: "Auteur, date, canal officiel, recoupement.", correction: "Identifier la publication initiale et sa date ; consulter les canaux officiels de l'établissement ou de l'autorité compétente ; vérifier la période et le lieu concernés ; confronter avec une source indépendante. Ne jamais diffuser les données privées d'élèves." },
    ], precisionSource: "Méthode d'éducation aux médias inspirée du thème d'HGGSP « S'informer », avec annonce fictive et sans allégations sur un établissement réel.",
  },
  {
    ressourceId: "hggsp-environnement", motsCles: ["hggsp environnement", "conflit d'usage", "gouvernance climatique", "negociation internationale", "ressource en eau", "protection"],
    objectifs: ["Analyser un conflit d'usage", "Distinguer acteurs et échelles d'action", "Proposer un compromis évalué"],
    parties: [
      { id: "acteurs", titre: "Exploiter ou protéger : des usages qui se confrontent", paragraphes: [
        "Une ressource environnementale peut être utilisée de plusieurs façons. Un bassin versant fournit de l'eau aux habitants, à l'agriculture et à l'industrie tout en abritant des milieux vivants. Les acteurs n'ont pas toujours les mêmes objectifs ni le même pouvoir de décision.",
        "Décrire un conflit d'usage exige de préciser le territoire, la saison, les prélèvements et les règles existantes. On ne peut pas attribuer une responsabilité unique sans données : les facteurs climatiques, économiques et politiques s'articulent.",
      ] },
      { id: "cooperer", titre: "Des décisions du territoire à la coopération internationale", paragraphes: [
        "Les collectivités peuvent organiser l'accès à l'eau, tandis que les États fixent des cadres de gestion. Certaines ressources franchissent les frontières ; leur préservation suppose alors des négociations et des dispositifs de suivi partagés.",
        "Un accord n'efface pas immédiatement les tensions. Il faut examiner les objectifs, les moyens de contrôle, le financement et les effets sur les populations. Une bonne proposition indique comment mesurer les résultats et qui supporte les coûts.",
      ] },
    ],
    vocabulaire: [{ terme: "Conflit d'usage", definition: "Opposition entre différents usages d'une même ressource ou d'un même espace." }, { terme: "Gouvernance", definition: "Ensemble des acteurs, règles et processus qui participent à une décision collective." }],
    exercices: [
      { id: "hggsp-env-1", partieId: "acteurs", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Qu'est-ce qu'un conflit d'usage de l'eau ?", choix: ["Une opposition entre des besoins de prélèvement", "Une règle de grammaire", "Une hausse automatique de la pluie"], bonneReponse: 0, indice: "Plusieurs acteurs utilisent une même ressource.", correction: "Un conflit d'usage apparaît lorsque les besoins ou projets de différents acteurs autour de l'eau entrent en tension." },
      { id: "hggsp-env-2", partieId: "acteurs", rubrique: "Classer", niveau: "Appliquer", type: "redaction", enonce: "Dans un bassin fictif, cite trois usagers de l'eau et une attente possible pour chacun.", indice: "Habitants, agriculture et activités économiques.", correction: "Les habitants attendent un accès à l'eau potable ; les agriculteurs peuvent avoir besoin d'irrigation ; les industries utilisent parfois l'eau dans des procédés. Chaque usage doit être replacé dans les volumes et conditions locales." },
      { id: "hggsp-env-3", partieId: "cooperer", rubrique: "Arbitrer", niveau: "Approfondir", type: "redaction", enonce: "Propose une décision partagée en période de sécheresse et deux indicateurs pour en suivre les effets.", indice: "Une mesure ne suffit pas : comment vérifier si elle fonctionne ?", correction: "Un comité d'usagers pourrait convenir de plafonds temporaires adaptés aux usages prioritaires, sous contrôle public. On suivrait par exemple les prélèvements mesurés et l'état de la ressource, tout en évaluant les effets sur les personnes concernées." },
    ], precisionSource: "Exemple de bassin fictif pour analyser les enjeux géopolitiques de l'environnement, sans données locales inventées.",
  },
  {
    ressourceId: "llcer-anglais-culture", motsCles: ["llcer analyse oeuvre", "narrator", "cultural document", "point of view", "english literature", "historical context"],
    objectifs: ["Présenter un document en anglais", "Distinguer observation et interprétation", "Comparer deux points de vue"],
    parties: [
      { id: "context", titre: "Start with the document, not a guess", paragraphes: [
        "In LLCER, a literary extract or a cultural document is studied in relation to its form, voice and context. Identify the genre, author (if known), audience and date. A fictional narrator should not automatically be confused with the author.",
        "When making a claim such as « the character feels isolated », point to the wording or image detail that supports it. If the source does not identify a location, leave it uncertain rather than assigning a country because of a familiar name.",
      ] },
      { id: "compare", titre: "Compare perspectives across two sources", paragraphes: [
        "Two documents may discuss the same event from different perspectives. Compare what each selects, emphasises and leaves unaddressed. A newspaper editorial, a personal letter and a poem do not have the same communicative purpose.",
        "A useful comparative sentence is « Both sources address migration, but the first focuses on policy whereas the second describes personal experience. » Such a conclusion requires actual evidence from each source; it is a model of reasoning, not a claim about missing documents.",
      ] },
    ],
    vocabulaire: [{ terme: "Narrator", definition: "The voice telling a story, not necessarily its author." }, { terme: "Perspective", definition: "The position or viewpoint from which a subject is presented." }],
    exercices: [
      { id: "llcer-1", partieId: "context", rubrique: "Identify", niveau: "Découvrir", type: "qcm", enonce: "Which is the strongest evidence for an interpretation of a literary passage?", choix: ["A quotation from the passage", "A guess about the author's intentions", "The popularity of the book cover"], bonneReponse: 0, indice: "Look for proof within the document.", correction: "An accurately quoted and explained passage supports interpretation. Popularity and unsupported guesses do not establish meaning." },
      { id: "llcer-2", partieId: "context", rubrique: "Explain", niveau: "Appliquer", type: "redaction", enonce: "Why is it important to distinguish a fictional narrator from the writer? Answer in English.", indice: "A narrative voice can be invented.", correction: "For example: « The narrator is a voice created for the story. Its opinions or actions should not automatically be attributed to the real author. »" },
      { id: "llcer-3", partieId: "compare", rubrique: "Compare", niveau: "Approfondir", type: "redaction", enonce: "Explain what evidence you would need before stating that two documents present opposing views of migration.", indice: "Identify a claim and its support in both sources.", correction: "Identify each source's main claim, its intended audience and supporting passages or visual features. Then explain precisely how the claims conflict; different formats alone do not prove opposition." },
    ], precisionSource: "Méthode LLCER de comparaison documentaire originale, sans citation d'œuvre ou de corpus non fourni.",
  },
  {
    ressourceId: "italien-comprendre", motsCles: ["comprensione italiano", "chi dove quando", "documento italiano", "informazioni esplicite", "presentarsi"],
    objectifs: ["Repérer le sujet et le lieu d'un message", "Distinguer l'information explicite d'une supposition", "Formuler une réponse simple en italien"],
    parties: [
      { id: "leggere", titre: "Leggere un messaggio : chi, dove, quando ?", paragraphes: [
        "Voici un message fictif : « Ciao Luca, domani alle nove ci vediamo in biblioteca per studiare. A presto, Sara. » Les indices explicites permettent d'identifier le destinataire (Luca), l'autrice du message (Sara), le moment (demain à neuf heures) et le lieu (la bibliothèque).",
        "« Ci vediamo » signifie ici « on se voit ». Pour comprendre, chercher d'abord le type de document, ses personnes et ses repères temporels ; traduire chaque mot isolément n'est pas toujours nécessaire.",
      ] },
      { id: "rispondere", titre: "Rispondere con precisione", paragraphes: [
        "On peut répondre « Sara e Luca si vedono in biblioteca » ou « Si vedono domani alle nove ». Ne pas affirmer que la bibliothèque est celle d'un lycée : le message ne le précise pas.",
        "Pour justifier, reprendre une expression du texte : « alle nove » indique l'heure et « in biblioteca » indique le lieu. Cette méthode permet de distinguer la compréhension effective d'une hypothèse.",
      ] },
    ],
    vocabulaire: [{ terme: "Domani", definition: "Demain." }, { terme: "Ci vediamo", definition: "On se voit / à bientôt, selon le contexte." }, { terme: "Biblioteca", definition: "Bibliothèque." }],
    exercices: [
      { id: "it-1", partieId: "leggere", rubrique: "Comprendere", niveau: "Découvrir", type: "qcm", enonce: "Dans le message fictif, où Sara et Luca se retrouvent-ils ?", choix: ["Al cinema", "In biblioteca", "Alla stazione"], bonneReponse: 1, indice: "Cherche « in biblioteca ».", correction: "L'expression « in biblioteca » signifie « à la bibliothèque ». Le message ne précise pas dans quelle ville." },
      { id: "it-2", partieId: "leggere", rubrique: "Repères temporels", niveau: "Appliquer", type: "redaction", enonce: "Traduis « domani alle nove » et explique quel indice donne l'heure.", indice: "Domani = demain ; nove = neuf.", correction: "« Demain à neuf heures ». « Alle nove » indique neuf heures, « domani » place la rencontre le lendemain de l'écriture." },
      { id: "it-3", partieId: "rispondere", rubrique: "Scrivere", niveau: "Approfondir", type: "redaction", enonce: "Rédige en italien une réponse courte confirmant le rendez-vous, sans inventer une autre heure.", indice: "Utilise « Va bene » et « ci vediamo ».", correction: "Par exemple : « Va bene, ci vediamo domani alle nove in biblioteca! » (« D'accord, on se voit demain à neuf heures à la bibliothèque ! »)." },
    ], precisionSource: "Message italien entièrement inventé pour l'exercice et identifié comme tel ; aucune citation d'auteur réel.",
  },
  {
    ressourceId: "chinois-document", motsCles: ["chinois comprendre message", "明天", "八点", "学校", "汉语", "caracteres chinois"],
    objectifs: ["Repérer un moment et un lieu dans une phrase courte", "Identifier le sujet grammatical", "Éviter de surtraduire le document"],
    parties: [
      { id: "phrase", titre: "Lire une courte phrase chinoise", paragraphes: [
        "Phrase inventée : « 明天八点我们在学校见面。 » (Míngtiān bā diǎn wǒmen zài xuéxiào jiànmiàn.) Elle signifie : « Demain à huit heures, nous nous retrouvons à l'école. » Chaque groupe apporte une information : 明天 indique demain, 八点 huit heures et 学校 l'école.",
        "« 我们 » désigne « nous » et « 在学校 » situe l'action à l'école. Le contexte ne dit pas de quelle école il s'agit ni pourquoi la rencontre a lieu. Lire une phrase consiste aussi à respecter ce qu'elle ne dit pas.",
      ] },
      { id: "verifier", titre: "Construire une réponse fondée sur le texte", paragraphes: [
        "Pour répondre « quand ? », citer « 明天八点 » ; pour répondre « où ? », citer « 在学校 ». Il est utile de relier caractères, transcription pinyin et traduction sans les confondre : le pinyin aide à prononcer, mais ne remplace pas l'écriture chinoise.",
        "Le chinois n'utilise pas les mêmes marques de conjugaison que le français. Ici, « demain » situe l'action dans le futur ; il n'est pas nécessaire d'inventer une terminaison verbale pour traduire la phrase.",
      ] },
    ],
    vocabulaire: [{ terme: "明天 (míngtiān)", definition: "Demain." }, { terme: "学校 (xuéxiào)", definition: "École." }, { terme: "见面 (jiànmiàn)", definition: "Se rencontrer, se retrouver." }],
    exercices: [
      { id: "zh-1", partieId: "phrase", rubrique: "Repérer", niveau: "Découvrir", type: "qcm", enonce: "Dans « 明天八点我们在学校见面。 », que signifie « 八点 » ?", choix: ["Huit heures", "Une école", "Hier"], bonneReponse: 0, indice: "八 signifie huit, 点 marque ici l'heure.", correction: "« 八点 » signifie huit heures. L'expression complète « 明天八点 » signifie « demain à huit heures »." },
      { id: "zh-2", partieId: "phrase", rubrique: "Comprendre", niveau: "Appliquer", type: "redaction", enonce: "Identifie le groupe indiquant le lieu de rencontre et donne sa traduction.", indice: "Cherche le mot 学校 et le caractère qui le précède.", correction: "« 在学校 » signifie « à l'école ». La phrase ne donne ni l'adresse ni la nature précise de l'établissement." },
      { id: "zh-3", partieId: "verifier", rubrique: "Justifier", niveau: "Approfondir", type: "redaction", enonce: "Un élève traduit « Nous retrouverons notre professeur de maths demain à huit heures ». Quelle partie de sa traduction n'est pas justifiée ?", indice: "Le texte parle-t-il d'un professeur ou d'une matière ?", correction: "Le texte ne mentionne ni professeur ni mathématiques. Il indique seulement un rendez-vous entre « nous » demain à huit heures à l'école." },
    ], precisionSource: "Phrase chinoise pédagogique originale accompagnée du pinyin ; aucune attribution à un locuteur réel.",
  },
];
