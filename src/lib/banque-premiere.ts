import type { RessourceInformation } from "./banque-informations.ts";
import type { ParcoursBanque, ExerciceBanque } from "./banque-parcours.ts";

type Activite = Pick<ExerciceBanque, "enonce" | "indice" | "correction" | "type" | "choix" | "bonneReponse">;
function q(enonce: string, choix: string[], bonneReponse: number, indice: string, correction: string): Activite {
  return { type: "qcm", enonce, choix, bonneReponse, indice, correction };
}
function calcul(enonce: string, indice: string, correction: string): Activite {
  return { type: "calcul", enonce, indice, correction };
}
function ecrire(enonce: string, indice: string, correction: string): Activite {
  return { type: "redaction", enonce, indice, correction };
}

const programmes = {
  Mathématiques: "5817/programmes-et-ressources-en-mathematiques-voie-gt",
  Français: "5793/programmes-et-ressources-en-francais-voie-gt",
  STI2D: "5856/programmes-et-ressources-en-serie-sti2d",
};

function chapitre(c: {
  id: string;
  matiere: keyof typeof programmes;
  titre: string;
  resume: string;
  mots: string[];
  objectifs: string[];
  cours: [titre: string, explication: string, exemple: string][];
  lexique: [string, string][];
  rappel: [question: string, reponse: string];
  exercices: Activite[];
}): { fiche: RessourceInformation; parcours: ParcoursBanque } {
  const { id, matiere, titre, resume, objectifs } = c;
  const parties = c.cours.map(([titre, ...paragraphes], i) => ({ id: id + "-partie-" + (i + 1), titre, paragraphes }));
  const rubriques = ["Repérage", "Distinction", "Vérification", "Méthode", "Application", "Entraînement", "Analyse", "Justification", "Diagnostic", "Synthèse"];
  return {
    fiche: {
      id, matiere, titre, resume, niveau: "premiere",
      voie: matiere === "Mathématiques" ? "toutes" : "technologique",
      ...(matiere === "STI2D" ? { serie: "STI2D" } : {}),
      type: matiere === "STI2D" ? "technologie" : matiere === "Français" ? "methode" : "mathematiques",
      points: c.lexique.map(([mot, sens]) => mot + " — " + sens),
      question: c.rappel[0], reponse: c.rappel[1],
      source: "https://eduscol.education.gouv.fr/" + programmes[matiere],
      sourceTitre: "Éduscol · " + matiere,
    },
    parcours: {
      ressourceId: id, objectifs, motsCles: c.mots, parties,
      vocabulaire: c.lexique.map(([terme, definition]) => ({ terme, definition })),
      precisionSource: "Le lien renvoie aux ressources disciplinaires. Les exemples et exercices sont des créations AvecStudy.",
      exercices: c.exercices.map((a, i) => {
        const rubrique = rubriques[i];
        const partie = parties[i < 5 ? 0 : 1];
        if (!rubrique || !partie) throw new Error(`Activité mal rattachée dans ${id}`);
        return {
          ...a, id: id + (matiere === "Français" ? "-revision-fr-" : "-exo-") + (i + 1),
          rubrique, partieId: partie.id,
          niveau: i < 3 ? "Découvrir" : i < 7 ? "Appliquer" : "Approfondir",
        };
      }),
    },
  };
}

export const PREMIERE = [
  chapitre({
    id: "maths-1-tableaux", matiere: "Mathématiques",
    rappel: ["Pourquoi préciser le groupe de référence ?", "La même case peut représenter des pourcentages différents selon le total choisi."],
    titre: "Tableau croisé et fréquences conditionnelles",
    resume: "Lire un tableau à double entrée et choisir le bon total pour calculer un pourcentage dans un groupe.",
    mots: ["fréquences", "tableau croisé", "effectifs", "pourcentage", "fréquence marginale"],
    objectifs: ["Compléter une ligne", "Identifier le groupe de référence", "Comparer deux proportions"],
    lexique: [["Effectif", "Nombre d’individus dans un groupe."], ["Marge", "Total d’une ligne ou d’une colonne."], ["Fréquence conditionnelle", "Part observée à l’intérieur du groupe imposé."]],
    cours: [
      ["Retrouver le total utile", "Dans un tableau croisé, une case combine deux critères. Les marges donnent les totaux. Si les catégories sont exclusives et couvrent tout le groupe, leur somme donne son effectif.", "Sur 80 élèves, 30 sont internes et 12 de ces internes jouent au foot. Les internes qui ne jouent pas au foot sont donc 30 − 12 = 18."],
      ["Changer de population", "Entoure les mots qui suivent « parmi ». Ils désignent le groupe dont l’effectif va au dénominateur. Divise la case commune par ce total puis multiplie par 100 pour obtenir le pourcentage.", "Les 12 footballeurs internes représentent 12/30 = 40 % des internes, mais seulement 12/80 = 15 % du lycée. On garde le même numérateur."],
    ],
    exercices: [
      q("Sur 80 élèves dont 30 internes, quel dénominateur utiliser pour calculer la part de sportifs parmi les internes ?", ["80", "30", "50"], 1, "Lis le groupe après « parmi ».", "La population de référence comprend les 30 internes uniquement."),
      q("Une ligne compte 16 oui et 24 non, sans autre réponse. Quel est son total ?", ["8", "24", "40"], 2, "Additionne les deux cases.", "Les deux catégories couvrent la ligne entière, soit 16 + 24 = 40 réponses."),
      q("Que mesure la case à l’intersection de la ligne « vélo » et de la colonne « seconde » ?", ["Les secondes à vélo", "Tous les cyclistes", "Tous les secondes"], 0, "Les deux critères sont cumulés.", "Un élève de cette case vient à vélo et il est en seconde."),
      calcul("Dans une classe de 32 élèves, 19 prennent le bus. Combien ne le prennent pas ?", "Sépare les usagers des autres.", "Le complément de la case bus vaut 32 − 19 = 13 élèves."),
      calcul("Un club compte 45 membres répartis en trois groupes. Deux groupes comptent 13 et 17 membres. Trouve le troisième effectif.", "Commence par le total connu.", "Les deux groupes réunissent 30 membres. Il en reste 45 − 30 = 15."),
      calcul("Parmi 50 demi-pensionnaires, 16 viennent à pied. Donne leur fréquence en pourcentage.", "Divise par la taille du groupe.", "On calcule 16/50 = 0,32. Les marcheurs représentent donc 32 % du groupe."),
      q("Dans un lycée de 200 élèves, 14 des 40 cyclistes sont internes. Quelle part des cyclistes est interne ?", ["7 %", "35 %", "20 %"], 1, "Le lycée entier sert-il de base ?", "On divise 14 par 40. Le résultat de 35 % concerne les cyclistes."),
      ecrire("Une classe A a 12 abonnés sur 30, une classe B en a 15 sur 40. Où la proportion est-elle supérieure ?", "Ramène chaque fraction à 100.", "A atteint 40 % et B atteint 37,5 %. La proportion est supérieure en A malgré un effectif abonné inférieur."),
      calcul("Sur 80 élèves, 28 viennent à vélo. Parmi les 30 internes, 12 viennent à vélo. Quel pourcentage des non-internes vient à vélo ?", "Retire les internes des deux effectifs.", "Il reste 28 − 12 = 16 cyclistes pour 80 − 30 = 50 non-internes. Le rapport 16/50 donne 32 %."),
      ecrire("Parmi 20 musiciens, 8 font du sport. Peut-on dire que 40 % des sportifs jouent d’un instrument ?", "Quel total manque pour inverser la question ?", "Non. Les 40 % décrivent les musiciens. Pour calculer la proportion inverse, il faut diviser 8 par le nombre total de sportifs."),
    ],
  }),
  chapitre({
    id: "maths-1-inequations", matiere: "Mathématiques",
    rappel: ["Quand faut-il inverser une inégalité ?", "Quand on multiplie ou divise les deux membres par un nombre strictement négatif."],
    titre: "Inéquations du premier degré et intervalles",
    resume: "Isoler x, inverser le sens d’une inégalité quand il le faut et vérifier la borne obtenue.",
    mots: ["inéquation", "inégalité", "changer le signe", "intervalle", "résoudre"],
    objectifs: ["Isoler une inconnue", "Choisir le sens de comparaison", "Interpréter une borne"],
    lexique: [["Borne", "Valeur qui délimite un intervalle."], ["Inégalité stricte", "Comparaison qui exclut l’égalité."], ["Solution", "Valeur qui rend la comparaison vraie."]],
    cours: [
      ["Isoler l’inconnue", "Ajouter ou soustraire la même quantité aux deux membres conserve l’ordre. Multiplier ou diviser les deux côtés par un nombre strictement positif le conserve aussi.", "Pour 4x − 3 ≤ 9, ajoute 3 aux deux membres. Tu obtiens 4x ≤ 12. Divise ensuite par 4 pour obtenir x ≤ 3. La borne 3 convient car 4 × 3 − 3 = 9."],
      ["Diviser par un négatif", "Si tu multiplies ou divises par un nombre strictement négatif, inverse le sens de comparaison. Sur une droite graduée, prendre les opposés échange la gauche et la droite.", "Pour −2x > 6, divise par −2 et obtiens x < −3, soit ]−∞ ; −3[. Teste −4 qui donne 8 > 6. La valeur −3 donne 6 > 6, ce qui est faux."],
    ],
    exercices: [
      q("Quelle valeur vérifie x + 3 < 7 ?", ["4", "5", "3"], 2, "Essaie chaque valeur dans la somme.", "Avec 3 on obtient 6 < 7. La valeur 4 donne une égalité exclue ici."),
      q("Pour isoler 5x dans 5x − 8 ≤ 2, quelle opération appliquer des deux côtés ?", ["Ajouter 8", "Soustraire 8", "Diviser par 8"], 0, "Annule le terme constant.", "Ajouter 8 donne 5x ≤ 10 et conserve le sens de comparaison."),
      q("Laquelle de ces bornes est admise pour x ≥ 2 ?", ["1", "2", "0"], 1, "Observe la barre sous le signe.", "La valeur 2 est admise car le signe ≥ autorise aussi l’égalité."),
      calcul("Résous dans les réels 3x + 7 > 22.", "Soustrais 7 avant de diviser.", "On obtient 3x > 15 puis x > 5. La valeur 5 est exclue."),
      calcul("Un abonnement coûte 6 € puis 2 € par séance. Avec 19 €, combien de séances entières au maximum ?", "Écris le prix pour n séances.", "6 + 2n ≤ 19 donne n ≤ 6,5. On peut payer 6 séances entières, soit 18 €."),
      q("Quel est l’ensemble des solutions de −4x ≤ 12 ?", ["x ≤ −3", "x ≥ 3", "x ≥ −3"], 2, "Regarde le signe du diviseur.", "En divisant par −4, on inverse le sens et on obtient x ≥ −3."),
      calcul("Résous 7 − 3x > 1 et écris la réponse sous forme d’intervalle.", "Isole le terme négatif en x.", "−3x > −6 donne x < 2, soit ]−∞ ; 2[. La borne est exclue."),
      ecrire("Lina affirme que −2x < 8 donne x < −4. Trouve un contre-exemple et corrige.", "Teste une valeur très simple comme zéro.", "Pour x = 0, on a 0 < 8 alors que 0 < −4 est faux. En divisant par −2 on obtient x > −4."),
      calcul("Résous 5 − 2x ≤ x − 7, puis contrôle la borne.", "Regroupe les x du même côté.", "On obtient −3x ≤ −12, donc x ≥ 4. Pour 4, les deux expressions valent −3."),
      calcul("Un forfait A coûte 24 € puis 2 € par trajet. B coûte 5 € par trajet. À partir de combien de trajets A est-il strictement moins cher ?", "L’égalité de prix ne suffit pas.", "24 + 2n < 5n donne 24 < 3n puis n > 8. Le premier entier possible est 9."),
    ],
  }),
  chapitre({
    id: "sti2d-1-transistor", matiere: "STI2D",
    rappel: ["Quels sont les deux états recherchés en commutation ?", "Le blocage et la saturation du transistor bipolaire."],
    titre: "Transistor NPN en commutation et commande de LED",
    resume: "Suivre les courants de base et de collecteur pour comprendre comment une sortie logique pilote une LED.",
    mots: ["transistor", "NPN", "saturation", "blocage", "LED", "résistance de base"],
    objectifs: ["Reconnaître les bornes", "Prévoir l’état de la LED", "Calculer les résistances"],
    lexique: [["Base", "Borne de commande du transistor bipolaire."], ["Blocage", "État où le courant de collecteur est négligeable."], ["Saturation", "État passant où la tension collecteur-émetteur est faible."]],
    cours: [
      ["Suivre les deux chemins", "Dans ce montage, l’émetteur du NPN est à la masse. Le courant de charge va du positif vers une résistance, puis traverse la LED en sens direct et le transistor du collecteur à l’émetteur.", "La commande rejoint la base par une autre résistance. À 0 V, le transistor est bloqué et la LED est éteinte. Un courant de base suffisant le sature et la LED s’allume."],
      ["Dimensionner les résistances", "Pour la LED, retire de la tension d’alimentation la tension de la LED et celle du transistor saturé. Divise la tension restante par le courant en ampères pour obtenir la résistance en ohms.", "Sous 5 V avec une LED de 2 V et une chute de 0,2 V dans le transistor, il reste 2,8 V. Pour 10 mA, R = 2,8/0,010 = 280 Ω. Côté base, utilise la tension de commande diminuée de la tension base-émetteur."],
    ],
    exercices: [
      q("Quelle borne reçoit le courant de commande d’un transistor bipolaire NPN ?", ["Collecteur", "Base", "Émetteur"], 1, "Cherche le nom du courant IB.", "La base reçoit le courant IB qui commande la conduction du transistor."),
      q("Un NPN est bloqué. Que vaut approximativement son courant de collecteur ?", ["0 A", "1 A", "5 V"], 0, "Pense à un interrupteur ouvert.", "Le courant de collecteur est négligeable, donc proche de 0 A."),
      q("Quel composant limite le courant dans la branche d’une LED alimentée en tension continue ?", ["Le fil", "La masse", "Une résistance en série"], 2, "Il crée une chute de tension proportionnelle au courant.", "La résistance en série limite le courant qui traverse aussi la LED."),
      ecrire("Une LED en série avec sa résistance relie le +5 V au collecteur. Émetteur à la masse, base à 0 V. Décris l’état du NPN et de la LED.", "Compare les potentiels de base et d’émetteur.", "La tension base-émetteur est nulle. Le transistor est bloqué, le courant est négligeable et la LED reste éteinte."),
      ecrire("Un NPN saturé a son émetteur à 0 V et VCE = 0,2 V. Pourquoi son collecteur est-il proche de la masse ?", "Utilise VCE = VC − VE.", "VC = VE + VCE = 0,2 V. Le transistor saturé se comporte ici comme un interrupteur fermé avec une faible chute de tension."),
      calcul("Sous 9 V, une LED chute de 2 V et le NPN saturé de 0,2 V. Quelle tension reste sur la résistance en série ?", "Additionne les chutes connues.", "La loi des mailles donne 9 − 2 − 0,2 = 6,8 V aux bornes de la résistance."),
      q("Une résistance de 330 Ω a 3,3 V à ses bornes. Quel courant la traverse ?", ["1 mA", "10 mA", "100 mA"], 1, "Calcule U/R en ampères.", "3,3/330 = 0,010 A. En multipliant par 1 000, on trouve 10 mA."),
      calcul("Une commande de 3,3 V alimente une base via une résistance. VBE vaut 0,7 V. Calcule la résistance pour IB = 2 mA.", "Retire la chute de la jonction.", "La résistance reçoit 2,6 V. R = 2,6/0,002 = 1 300 Ω, soit 1,3 kΩ."),
      calcul("Pour IC = 60 mA, on impose IC/IB = 10. Une sortie limitée à 4 mA suffit-elle pour fournir IB ?", "Déduis le courant de base demandé.", "Il faudrait 60/10 = 6 mA. La sortie limitée à 4 mA ne satisfait pas ce critère de commande."),
      ecrire("Il reste 2,8 V sur la résistance de LED. Choisis entre 270 Ω et 330 Ω pour rester sous 10 mA dans ce modèle. Justifie.", "Compare les deux quotients U/R.", "270 Ω donne environ 10,37 mA et 330 Ω donne environ 8,48 mA. Seule la résistance de 330 Ω convient ici."),
    ],
  }),
  chapitre({
    id: "sti2d-1-chaine-information", matiere: "STI2D",
    rappel: ["Que transmet la carte après sa décision ?", "Elle transmet un ordre de commande à la chaîne de puissance."],
    titre: "Chaîne d’information : acquérir, traiter, communiquer",
    resume: "Décomposer un éclairage automatique et suivre le trajet d’une mesure jusqu’à l’ordre de commande.",
    mots: ["chaîne d'information", "capteur", "acquérir", "traiter", "communiquer", "seuil"],
    objectifs: ["Distinguer mesure et ordre", "Appliquer une règle de décision", "Localiser une panne"],
    lexique: [["Acquérir", "Transformer une grandeur observée en signal exploitable."], ["Traiter", "Utiliser les données pour décider."], ["Communiquer", "Transmettre un ordre ou un résultat."]],
    cours: [
      ["Du capteur à la commande", "Pour retrouver la chaîne d’information, pose trois questions. Que mesure le système ? Quel composant prend la décision ? Par quel moyen le résultat est-il transmis ?", "Un capteur mesure la luminosité. Une carte compare la valeur au seuil. Une sortie transmet l’ordre d’allumage à l’étage de puissance qui alimente la lampe."],
      ["Tester la décision", "Traduis la consigne en une condition précise. Vérifie une valeur inférieure au seuil, une valeur égale puis une valeur supérieure. Si deux conditions sont liées par ET, les deux doivent être vraies.", "Pour « allumer si présence ET éclairement inférieur à 50 lux », la lampe reste éteinte à 50 lux même en présence d’une personne. À 35 lux sans présence, elle reste aussi éteinte."],
    ],
    exercices: [
      q("Dans un portail automatique, quelle fonction remplit le détecteur de présence ?", ["Traiter", "Acquérir", "Convertir l’énergie"], 1, "Il observe l’environnement.", "Le détecteur acquiert une information sur la présence d’un obstacle."),
      q("Une carte compare la température à une consigne. Quelle fonction effectue-t-elle ?", ["Traiter", "Alimenter", "Acquérir"], 0, "Une mesure est déjà disponible.", "La comparaison est un traitement qui permet de prendre une décision."),
      q("Un écran affiche la vitesse d’un vélo. Quelle fonction assure cet affichage ?", ["Stocker", "Acquérir", "Communiquer"], 2, "Qui reçoit le résultat ?", "L’écran communique au cycliste une information déjà calculée."),
      ecrire("Remets dans l’ordre les opérations d’un store automatique. Envoyer un ordre, mesurer la lumière, comparer au seuil.", "Commence par observer le milieu.", "On mesure la lumière, on compare au seuil puis on envoie l’ordre au dispositif de puissance."),
      ecrire("Un robot reçoit une distance de 12 cm et envoie « arrêt » au moteur. Distingue la donnée d’entrée de l’ordre de sortie.", "Observe le sens de circulation.", "La distance de 12 cm est la donnée reçue par la carte. L’arrêt est la commande transmise après traitement."),
      q("Un ventilateur démarre si T > 28 °C. Que décide le programme à exactement 28 °C ?", ["Démarrer", "Ne pas démarrer", "Alterner"], 1, "Le signe est-il strict ?", "À 28 °C, la condition 28 > 28 est fausse. Le démarrage n’est pas demandé."),
      ecrire("Une alarme sonne si le mode armé est actif ET la porte ouverte. La porte est ouverte en mode désarmé. Prévois le résultat.", "Compte les conditions vraies.", "La porte est ouverte mais le mode armé est inactif. Une condition sur deux est vraie, donc l’alarme reste silencieuse."),
      ecrire("Une pompe doit démarrer sous 20 % de remplissage. Propose trois tests autour de la limite et les résultats attendus.", "Teste aussi la valeur exacte.", "À 19 % la pompe doit démarrer. À 20 % et à 21 % la condition stricte est fausse et aucun démarrage n’est demandé."),
      ecrire("Une carte reçoit 15 lux, décide d’allumer sous 30 lux et transmet le bon ordre au relais. La lampe reste éteinte. Où poursuivre le diagnostic ?", "Quelle étape est déjà validée ?", "La mesure déclenche le bon ordre et celui-ci atteint le relais. Il reste à examiner la partie puissance, notamment le relais, l’alimentation et la lampe."),
      ecrire("Un éclairage bascule sans cesse entre 49 et 51 lux autour du seuil de 50. Propose une règle avec deux seuils pour stabiliser la commande.", "Conserve l’état entre deux limites.", "On peut allumer sous 45 lux et éteindre au-dessus de 55 lux. Entre les deux, on conserve l’état précédent. Les fluctuations autour de 50 lux ne provoquent plus de bascule."),
    ],
  }),
  chapitre({
    id: "fr-tech-1-contraction-essai", matiere: "Français",
    rappel: ["Où développer son avis personnel ?", "Dans l’essai. La contraction reste fidèle au raisonnement du texte."],
    titre: "Sujet B en français : contraction de texte et essai",
    resume: "Reformuler fidèlement un raisonnement, puis défendre une réponse personnelle à une question d’essai en voie technologique.",
    mots: ["sujet B", "contraction de texte", "essai français", "argumentation", "bac techno"],
    objectifs: ["Dégager une thèse", "Condenser un passage", "Développer un argument illustré"],
    lexique: [["Thèse", "Position défendue dans le texte."], ["Concession", "Idée admise avant de nuancer ou de contester une conclusion."], ["Essai", "Réponse organisée et argumentée à une question."]],
    cours: [
      ["Réduire sans déformer", "Lis la consigne du sujet choisi pour connaître la longueur demandée. Repère la thèse, les étapes et les nuances. Reformule dans le même ordre en conservant la personne qui parle et son point de vue.", "« Je lis certes pour me distraire, mais surtout pour comprendre les autres » peut devenir « Je lis principalement pour comprendre autrui ». La priorité donnée à la compréhension reste visible."],
      ["Construire un paragraphe d’essai", "Réponds à la question par une idée précise. Explique ensuite pourquoi elle est défendable. Choisis un exemple tiré de tes lectures et commente le détail qui soutient ton argument.", "Pour montrer que la fiction peut dénoncer une injustice, pense au Loup et l’Agneau. Le loup rejette chaque défense de l’agneau. Ce dialogue montre comment le puissant impose une décision déjà prise."],
    ],
    exercices: [
      q("Dans « On croit la lecture solitaire, pourtant elle nous rapproche des autres », quel mot marque le retournement ?", ["solitaire", "pourtant", "lecture"], 1, "Cherche le lien logique.", "« Pourtant » oppose l’apparente solitude du lecteur au rapprochement avec autrui. Cette opposition structure la phrase."),
      q("Quelle reformulation respecte « Nous doutons parfois du progrès » ?", ["Nous doutons toujours.", "Ils refusent le progrès.", "Il nous arrive de douter du progrès."], 2, "Conserve la personne et la fréquence.", "« Il nous arrive » garde la nuance de « parfois » et la première personne du pluriel. Les autres réponses changent la position défendue."),
      q("Pour raccourcir une argumentation, que peut-on supprimer en priorité ?", ["Un exemple redondant", "La thèse centrale", "Une négation essentielle"], 0, "Repère ce qui répète une idée.", "Si deux exemples remplissent exactement le même rôle, on peut en retirer un tout en préservant la démonstration et ses nuances."),
      ecrire("Réduis en huit mots maximum « Je trouve que les livres me donnent la possibilité de voyager sans bouger de chez moi ».", "Remplace la possibilité par un verbe.", "Une proposition en sept mots est « Je voyage chez moi grâce aux livres ». Le lien entre la lecture et le voyage imaginaire est conservé."),
      ecrire("Contracte « Certes, le rire nous amuse et nous détend. Mais il peut également nous aider à voir nos défauts. »", "Garde les deux fonctions et la nuance.", "On peut écrire « Le rire divertit, mais peut révéler nos défauts ». Le verbe « peut » conserve la prudence du texte initial."),
      q("Pour l’essai « La littérature fait-elle agir ? », quelle proposition constitue un argument ?", ["Je vais parler des livres.", "Un récit peut éveiller l’indignation qui pousse à agir.", "Il existe des romans."], 1, "Repère une réponse qui explique un mécanisme.", "La deuxième phrase relie une émotion à une action possible. Elle répond à la question et donne une idée à développer dans le paragraphe."),
      ecrire("Développe en deux phrases, sans exemple, cette idée « L’écrivain peut rendre visible une injustice ».", "Explique ce que le lecteur découvre.", "L’écrivain donne la parole à ceux que la société écoute peu. En découvrant leurs difficultés quotidiennes, le lecteur comprend les effets concrets d’une injustice."),
      ecrire("Dans Le Loup et l’Agneau, le loup accuse l’agneau de troubler son eau alors que l’agneau boit en aval. Relie ce détail à la critique du pouvoir.", "Explique pourquoi le sens du courant compte.", "L’eau coule du loup vers l’agneau. L’accusation est donc impossible. En maintenant sa menace malgré cette évidence, le loup montre que sa force lui permet d’ignorer la vérité."),
      ecrire("Nuance cette affirmation pour un essai « Tous les écrivains doivent dénoncer les injustices ». Propose une objection argumentée.", "Pense à une autre fonction de la littérature.", "Si la dénonciation est utile, en faire une obligation réduirait la liberté de création. Un poète peut aussi aider ses lecteurs à exprimer une émotion intime."),
      ecrire("Rédige un bref paragraphe sur la question « La fiction peut-elle convaincre ? » en utilisant une fable où un loup accuse injustement un agneau.", "Relie la scène à son effet sur le lecteur.", "La fiction peut convaincre en donnant à voir une injustice. Dans Le Loup et l’Agneau, les réponses logiques de la victime ne la sauvent pas. Cette issue choque le lecteur et lui fait ressentir la violence de la loi du plus fort."),
    ],
  }),
];
