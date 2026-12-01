# Banque d'informations — parcours pédagogiques

## État mesuré au 1er décembre 2026

- 32 matières déclarables sur 32 disposent d'au moins deux chapitres détaillés.
- 101 chapitres éditoriaux originaux et 306 exercices corrigés, répartis en trois niveaux, avec renvoi à la partie de leçon correspondante.
- 12 chapitres supplémentaires ont été rédigés en espagnol, allemand, SES, NSI, philosophie, SNT, HGGSP, EPS, arts, sciences de l'ingénieur, STI2D et ETLV.
- Le professeur peut commencer une leçon sans choisir une fiche de la banque. Le Studio propose son titre comme nouveau chapitre, ou un chapitre déjà existant lorsque le titre contient une correspondance précise, sans imposer cette proposition.
- La création d'un devoir garde le titre et la consigne libres ; le rattachement à une leçon éditoriale reconnue se fait automatiquement dans le cours autorisé, même avec des caractères chinois ou grecs. Les formulations vagues et les sujets étrangers à la matière ne doivent pas créer de faux rattachement.
- Les « 5 000 variantes » sont vérifiables pour chacune des onze relations de calcul reconnues dans un support textuel ; **ce n'est pas une promesse de 5 000 exercices pour chaque chapitre ou notion**, ni un remplacement d'une relecture pédagogique.

Ces chiffres mesurent le référentiel présent dans le code et ses tests, **pas** une couverture exhaustive des programmes du lycée. Une recette connectée professeur/élève et une relecture par de vrais enseignants restent nécessaires.

## Objectif

Une banque est associée à un **enseignement**, jamais à un simple compte « professeur » :

`matière` + `classe` → `voie / série` + `niveau` → ressources correspondantes.

Exemple : **Histoire-géographie + Première STI2D** consulte les ressources **d'histoire-géographie de première technologique**. Elle n'ouvre pas le français, même si d'autres professeurs enseignent le français dans la même classe.

## Priorités de données

1. **Cours réellement attribués**, renvoyés par `mes_cours` sous le jeton connecté : seuls `enseigne=true` sont retenus pour un professeur.
2. **Souhaits indiqués à l'inscription** : préparent l'interface tant qu'une classe n'a pas été créée, à condition que la matière figure parmi les déclarations vérifiées en base.
3. **Matières déclarées sans classe** : affichent les ressources publiques de la discipline avec leur niveau et leur voie explicites ; le site ne devine jamais le niveau d'enseignement.

**Élève : autre règle impérative.** La banque d'un élève ne dépend pas directement des déclarations d'un professeur. Elle est construite **exclusivement** à partir de `mes_cours()` sous sa propre session, après inscription effective dans la classe ou le groupe. **Le parcours principal ne demande aucun code de classe à l'élève** : le premier professeur ajoute son compte ou importe sa liste, ce qui enregistre directement l'inscription dans `class_enrollments` via `classe_autonome_ajouter_eleve`. L'invitation personnelle sert à **activer le compte**, pas à choisir sa classe. Une fois le compte activé, les cours et leurs banques s'affichent automatiquement. La fonction SQL `study.attends_space()` vérifie l'adhésion active et les dates ; `mes_cours()` exclut les autres cours. Le **parcours alternatif par code de classe**, lorsqu'il existe, crée une demande en attente qui ne donne aucun accès sans validation. Après départ, l'accès cesse. Plusieurs matières suivies créent plusieurs banques distinctes : le professeur d'histoire ne « donne » jamais la banque de français.

Les souhaits d'inscription ne donnent aucun accès aux documents, aux élèves ni aux cours privés. Les documents du professeur proviennent de requêtes déjà soumises à RLS et sont filtrés selon le cours réellement attribué. L'identifiant `selection` dans l'URL est comparé aux seuls enseignements calculés côté serveur : il ne permet pas de choisir librement une matière non enseignée.

Une classe nommée `STI2D2` ne suffit pas à déduire « seconde », « première » ou « terminale ». La banque permet alors de distinguer les fiches **Première technologique** et **Terminale technologique** dans la même vue. Les libellés `1STI2D2` et `TSTI2D2` permettent en revanche de filtrer par niveau.

## Écrans

- **Professeur** : `/app/prof/banque`. Sélectionner un enseignement, rechercher une notion (par exemple « port Rotterdam »), consulter une leçon et ses exercices, retrouver ses séances publiées, préparer un nouveau devoir.
- **Élève** : `/app/banque`. Lecture des chapitres liés exclusivement à ses cours, onglets « La leçon » et « Exercices », indices et corrections détaillées. La saisie dans la banque reste locale, sans fausse note enregistrée.
- **Chapitre détaillé** : `/app/banque/chapitres/[id]` (élève) et `/app/prof/banque/chapitres/[id]` (professeur). L'autorisation est revérifiée côté serveur : il ne suffit pas de deviner l'identifiant d'une fiche pour y accéder dans une autre matière.
- **Séance publiée par le professeur** : le texte et les exercices publiés par le professeur restent la référence. Dans l'onglet « Exercices », le site prépare aussi des questions complémentaires à partir des passages écrits de cette séance, même si aucun exercice du professeur n'y a encore été ajouté ; ce complément est distinct et non noté.
- **Méthode adaptée à chaque leçon publiée** : sous le cours du professeur, un guide en trois étapes « Repérer → Comprendre → S'entraîner » analyse le titre, la matière et les **passages lisibles de cette séance**, sans les envoyer à un service externe. Il oriente les gestes de révision selon le sujet : chronologie en histoire, espace et flux en géographie, calcul et unités en sciences, démarche d'expérience, construction grammaticale, comparaison, causalité ou argumentation. Le professeur peut voir l'aide associée à sa propre séance publiée. Le passage exact utilisé reste consultable par l'élève. Les quatre premières consignes d'exercices rédigés ciblent la stratégie détectée ; les autres restent des variantes transversales. Les réponses rédigées ne sont pas notées automatiquement.
- **Création de devoir** : le professeur conserve les champs libres **titre** et **consigne**. Le champ **chapitre** accepte une saisie complètement libre avec des suggestions des chapitres de son cours et, si disponibles, de la banque. Un raccourci depuis la banque présélectionne uniquement le chapitre, sans imposer de devoir préfabriqué. L'association éventuelle est recalculée côté serveur dans `assignments.instructions` (`chapitre_nom`, `chapitre_id`, `banque_id`) et ne donne aucun droit sur une autre matière.
- **Devoir vu par l'élève** : chaque devoir publié renvoie au nouveau parcours `/app/devoirs/[devoir]/parcours`. Le site cherche d'abord les **leçons publiées dans le même cours** : séance liée explicitement, chapitre privé exact, puis mots-clés suffisamment précis. Il propose des extraits de ces leçons et de nouvelles questions d'entraînement fondées sur leurs textes. Si une fiche validée de la banque correspond aussi, il propose la leçon et ses exercices en complément. La copie à rendre reste inchangée.
- **Document scanné, cours très court, sujet inédit** : une méthode de **lecture du support** apparaît, avec l'absence de texte clairement signalée, mais aucun exercice factuel ni corrigé inventé. Un court texte chinois ou japonais avec assez d'informations écrites peut désormais produire des consignes de travail, malgré sa faible longueur en caractères. Le professeur peut compléter le support ou demander une relecture pédagogique.
- **Inscription** : aperçu de la future banque à partir de la matière et de la classe saisies.
- **Mes classes** : raccourci direct vers la banque de chaque enseignement.
- **Recherche documentaire volontaire** : si une recherche saisie dans la banque ne trouve aucune fiche éditoriale, une tentative courte peut rechercher un résumé public sur Wikipédia. Les résultats restent des **documents externes non validés pédagogiquement** : ils affichent leur source, leur licence et le lien vers l'article. Des questions d'entraînement non notées sont construites à partir de cet extrait, sans inventer des informations absentes de la source. Seuls les **mots explicitement recherchés** sont transmis à cette API ; aucune consigne de devoir, réponse d'élève, séance privée ou donnée d'une classe n'est envoyée automatiquement. Un échec du réseau ne bloque jamais les fiches internes.

Les anciens ateliers sont conservés à leurs adresses ; aucun contenu existant n'est supprimé.

## Référentiel et cohérence leçon ↔ exercices

Le référentiel `src/lib/banque-informations.ts` définit l'index disciplinaire, le programme, le niveau et les références. `src/lib/banque-parcours.ts` ajoute des **chapitres éditoriaux structurés**. Un chapitre contient : objectifs, parties de cours, lexique, mots-clés indexés et exercices classés (découverte, application, approfondissement). Chaque exercice porte un `partieId` vers la partie précise à relire ainsi qu'un indice et une correction. Le chapitre Rotterdam comporte **quatre parties et six exercices**. Des parcours complets existent aussi pour la Révolution française, **1848-1870, la Troisième République, la Première Guerre mondiale, les espaces ruraux et les recompositions de la Chine en première technologique**, la métropolisation, les totalitarismes et la Seconde Guerre mondiale, l'intégration inégale des territoires à la mondialisation, le PWM, le rendement et les pourcentages.

La recherche indexe aussi les définitions, paragraphes, objectifs et énoncés : « hinterland port » retrouve Rotterdam, pas une fiche d'une autre discipline. Les résultats correspondant au titre sont prioritaires. Les autres fiches du référentiel restent honnêtement présentées comme **fiches de repères avec une question corrigée**, sans fausse promesse de chapitre complet.

Les leçons et exercices éditoriaux sont des contenus **AvecStudy**, qui renvoient à des programmes officiels de référence ; ils ne sont ni extraits verbatim des manuels ni rédigés par les professeurs. Les exercices des séances et devoirs restent des publications de l'enseignant et sont visuellement séparés des compléments de la banque.

## Parcours vérifiable : Rotterdam ou n'importe quel autre chapitre

1. Une personne enregistrée comme **professeur d'histoire-géographie** ouvre la banque de la classe **1STI2D2**. Elle n'a pas accès à une banque de français inventée par URL.
2. Recherche « Rotterdam » → chapitre **Rotterdam : un grand port au cœur de la mondialisation**.
3. Consultation des quatre parties de leçon et des six exercices corrigés, eux-mêmes reliés à leur passage de leçon.
4. Clic sur **Préparer un devoir sur ce chapitre**, ou départ du formulaire habituel. Le champ « chapitre » propose Rotterdam ; le professeur choisit librement le titre, la consigne et le mode de remise. Il peut aussi écrire un chapitre qui **n'existe pas dans la banque**.
5. Publication du devoir → son chapitre privé est retrouvé par le nom exact s'il existe ; un éventuel chapitre éditorial est automatiquement reconnu parmi les seuls parcours autorisés de la matière/niveau. Aucun choix dans une liste fixe n'est obligatoire.
6. Dans **À faire**, l'élève suit **Ouvrir mon parcours de révision**. Une séance publiée sur Rotterdam dans **son** cours est retrouvée par association explicite, identifiant de chapitre ou rapprochement des titres ; ses passages permettent de proposer des questions contextualisées.
7. L'élève lit le cours réel de son professeur et répond aux questions non notées, avec indices et rappels des sources. Une fiche de la banque apporte des exercices corrigés en plus si elle correspond. La remise papier ou fichier continue de passer par le devoir normal.

L'ensemble repose sur les affectations vérifiées et les règles RLS déjà présentes ; aucune migration de base de données n'est nécessaire pour stocker l'identifiant de la fiche dans le JSON d'instructions existant.

Les questions complémentaires sont **générées à la lecture** des supports publiés, sans créer de nouveaux exercices notés dans la base. Les formules reconnues permettent des calculs vérifiables ; les questions rédigées sont guidées par des passages exacts et **ne sont jamais autocorrigées comme si une machine connaissait la réponse d'un élève**. Quand aucune leçon publiée ou fiche éditoriale ne correspond à un devoir, la page **ne crée pas artificiellement une leçon factuelle** : elle propose une recherche volontaire du sujet dans la banque, qui peut mener à un extrait encyclopédique sourcé, et non à un cours automatiquement certifié. Aucun fournisseur de génération de nouvelles leçons factuelles n'est configuré. Pour une couverture vraiment exhaustive, il reste à prévoir :

1. Référentiel versionné et relu pour chaque programme/niveau/matière, et import structuré des ressources libres de droits.
2. Rattacher en plus les exercices de la banque aux notions privées du cours et au suivi enseignant ; l'association persistée au chapitre éditorial est maintenant possible, même sans séance préalable.
3. Étendre et évaluer les types d'exercices générés à toute la variété des disciplines, avec barèmes éventuellement relus par un enseignant.
4. Prévisualisation et validation par le professeur avant publication au groupe ; suivi des versions et des sources.
5. Recherche unifiée entre les fiches de référence, les cours autorisés et les devoirs de l'élève.

Le routage personnalisé, les chapitres complets pilotes, la recherche de séances de la classe et l'entraînement fondé sur les textes sont implémentés. Une **banque exhaustive** et la génération de **nouvelles leçons factuelles sur n'importe quel sujet** nécessitent encore des sources éducatives vérifiées, ou un dispositif génératif avec contrôle de fiabilité.

## Tests

`tests/unite/banque-informations.test.ts` vérifie le parcours complet professeur d'histoire → création de classe → banque étudiante issue exclusivement des cours suivis, ainsi que l'isolement des matières et des niveaux et les nouveaux chapitres. `tests/db/matieres-professeur.test.mjs` vérifie **en base SQL** le parcours principal : professeur déclarant Histoire-géographie → création de `1STI2D2` → ajout direct d'un élève **sans code** → inscription créée → activation du compte → banque d'histoire dans `mes_cours()`. Il vérifie aussi le refus d'une matière française non déclarée. `tests/db/v6-affichage.test.mjs` vérifie qu'un élève voit le cours **seulement pendant son inscription active** dans la classe. `tests/db/v6-adhesions.test.mjs` couvre le **parcours alternatif par code** (sans accès tant que la demande attend) puis son acceptation. `tests/unite/banque-documentaire.test.ts` simule les réponses de l'API Wikipédia, le filtrage des articles, l'attribution et la résilience aux pannes ; aucun appel externe réel n'y est effectué. `banque-devoir.test.ts` et `parcours-adaptatif.test.ts` vérifient la saisie libre, le rapprochement du chapitre, l'isolement disciplinaire, la priorité aux séances liées et l'exercice appuyé sur un passage de cours.

`tests/unite/methode-personnalisee.test.ts` vérifie 32 scénarios de disciplines distinctes, la provenance exacte des méthodes, l'absence de mélange entre une leçon sur Rotterdam et une leçon sur 1789, la pertinence des premières consignes, et un repli explicite lorsque le document n'a aucun texte utilisable. Ce test ne constitue **pas** une validation pédagogique humaine ni une garantie de pertinence parfaite sur des contenus arbitraires.
