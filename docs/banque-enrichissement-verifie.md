# AvecStudy — enrichissement éditorial et recette isolée

**Statut : travail local uniquement — non fusionné, non publié, aucune écriture sur Supabase hébergé.**

## Mesure de la banque

| Indicateur | Avant | Après ce lot |
|---|---:|---:|
| Chapitres détaillés, chacun lié à une fiche | 105 | 129 |
| Exercices distincts avec indice et correction | 318 | 390 |
| Chapitres ajoutés dans ce lot | — | 24 |
| Exercices ajoutés dans ce lot | — | 72 |
| Matières du catalogue professeur avec au moins deux chapitres | 32/32 | 32/32 |

**Attention :** le nombre « 5 000 exercices par notion » n'est pas démontré. Une variation de nombres dans un exercice paramétrique n'est pas un exercice pédagogique indépendant. Les 72 exercices supplémentaires sont des énoncés rédigés individuellement, pas 72 tirages aléatoires.

## Leçons ajoutées

| Domaine | Sujets |
|---|---|
| Mathématiques, physique, informatique, SVT | Probabilités conditionnelles ; loi des nœuds ; tension sinusoïdale ; SQL et clés relationnelles ; réplication et mitose ; cristaux |
| Langues et humanités | Perspectives en arts plastiques ; mémoire et identité en HLP ; voix narratives en LLCER ; futur italien ; comparaison avec 比 en chinois ; ablatif latin |
| STI2D, STMG et ETLV | SWOT ; marges et taux ; flexion d'une poutre ; photovoltaïque ; réseau JSON/HTTPS ; analyse du cycle de vie ; comparer des mesures en anglais |
| Autres disciplines | Génitif grec ; commande par seuil ; élasticité-prix ; cookies et sessions ; subordonnées avec weil/dass |

Pour chaque sujet : deux parties rédigées, vocabulaire, trois objectifs, trois exercices de difficulté progressive, indices, correction expliquée, et renvoi vers les parties de la leçon. La mention d'Éduscol désigne un **programme de référence**, non une validation officielle ni une citation d'Éduscol. Le contenu est une rédaction originale AvecStudy.

## Comportement attendu

1. Une fiche ne s'affiche que dans le catalogue de **sa matière, son niveau et sa voie** ; la spécialité STI2D ne se déverse pas dans une classe STMG.
2. Une leçon créée par un professeur peut être reliée à un chapitre de la banque selon le titre, la notion et la matière ; l'élève reçoit ensuite les exercices associés à **ce même chapitre**.
3. La recherche accepte les accents et les écritures grecques/chinoises ; les pluriels courants sont rapprochés de leur singulier (par exemple « panneaux photovoltaïques »).
4. Une notion absente ne reçoit **pas** une leçon ni des exercices inventés et sans rapport. La banque ne garantit pas, dans son état actuel, un corrigé pour n'importe quelle demande arbitraire.

## Recette avec comptes fictifs

Le fichier `tests/db/banque-comptes-fictifs.test.mjs` charge les profils d'un professeur fictif (Hélène Martin), d'une élève fictive (Lina) et des autres élèves du jeu de recette dans un **vrai PostgreSQL 17 PGlite indépendant**. Il vérifie l'écriture d'un brouillon, la publication par la professeure, l'accès par l'élève de sa classe, l'absence d'accès depuis une autre classe ou un autre lycée, et le rattachement aux trois exercices de probabilités conditionnelles. Le libellé « Première STI2D2 » est testé.

Ces profils sont des **identités de simulation SQL**, pas des comptes email/mot de passe exploitables sur un serveur public. Pour une recette de connexion réelle (inscription, code envoyé, Auth Supabase), il faut un projet Supabase de recette distinct et configuré ; **ne pas créer ces comptes dans le projet de production**.

### Résultats exécutés localement

| Contrôle | Résultat |
|---|---|
| Tests unitaires | **12 270 / 12 270 réussis** |
| Tests PostgreSQL/RLS (concurrence limitée à 4) | **422 / 422 réussis** |
| Test intégral professeur → élève avec profils fictifs | **Réussi** |
| TypeScript (`npm run typecheck`) | **Réussi** |
| ESLint (`npm run lint`) | **Réussi** |
| Compilation optimisée (`npm run build`) | **Réussie en local, non publiée** |

Une première exécution RLS fortement parallèle avait perdu un fichier de test sous charge ; ses neuf scénarios ont réussi isolément et le **nouveau passage intégral à concurrence limitée** est entièrement vert. Ces chiffres n'établissent pas la réussite des parcours de connexion sur Supabase hébergé ni une validation par des professeurs.

### Commandes locales, sans accès à la production

```sh
node --no-warnings --conditions=react-server --test tests/unite/banque-richesse-complete.test.ts tests/unite/banque-enrichissement-realite.test.ts
node --no-warnings --conditions=react-server --test tests/db/banque-comptes-fictifs.test.mjs
npm run typecheck
npm run lint
npm run test:unite
node --test --test-concurrency=4 "tests/db/*.test.mjs"
npm run build
```

## Limites et suites indispensables

- **Couverture** : la banque n'est pas une reproduction exhaustive des programmes. Plusieurs matières n'ont encore que trois chapitres et certains niveaux ne sont pas couverts.
- **Exactitude disciplinaire** : les calculs et corrections clés sont contrôlés par les tests de forme et des scénarios ciblés, mais une relecture par des enseignants de chaque discipline reste nécessaire.
- **Reconnaissance de sujet** : le moteur associe des mots-clés, pas la compréhension illimitée d'un programme. Les formulations inédites peuvent ne pas trouver de correspondance ; ajouter des sujets et observer les faux positifs reste nécessaire.
- **Comptes connectés** : aucune inscription publique ni réception réelle de code de vérification n'est validée par PGlite.
- **Diffusion** : aucun changement n'est destiné à `main` ou à `avecstudy.fr` sans décision de mise en production et recette connectée ultérieure.
