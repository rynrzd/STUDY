# Recette exécutée et portée des preuves

## Actualisation du 3 décembre 2026

Lire d'abord [l'état courant](README.md). La recette ci-dessous est conservée comme preuve historique du 2 décembre ; les nouveaux contrôles emploient une pile Supabase réellement isolée dans GitHub Actions et le même code applicatif. La configuration ne lit aucun `.env` historique en mode isolé.

Le workflow `.github/workflows/recette-connectee.yml` exécute séparément : migrations depuis vide et vérification idempotente ; Auth/Storage par HTTP réel ; inscription avec OTP reçu dans Mailpit ; parcours connectés ; UI/clavier sur cinq largeurs ; suite navigateur existante ; audits npm ; budgets de chargement sur build de production. Une assertion en échec fait échouer son job ; les rapports sont conservés même en cas d'échec. Les runs sont liés au SHA et leurs étapes sont distinguées du verdict global.

Résultats prouvés avant la dernière itération : 27 contrôles Auth/Storage ; 31 contrôles d'inscription, trois profils synthétiques ; 12 299 tests unitaires avec lint/typecheck/build sur `a80af02` ; six cas de performance publique réussis sur ce même SHA. Le SQL était à 421/422 : l'unique échec exigeait exactement trois exercices dans un chapitre désormais enrichi à dix. Le test vérifie maintenant les trois difficultés distinctes, au moins dix exercices et tous les contrôles de cloisonnement préexistants. La réussite finale doit être relue sur le SHA qui inclut ce correctif.

Les scénarios connectés complets ne sont pas déclarés réussis tant que leurs défauts restent ouverts. La première recette a mis en évidence des marqueurs de harnais obsolètes, une option TOTP désactivée par défaut dans la pile et des défauts de contraste/largeur/cibles tactiles ; les corrections sont rejouées, pas transformées en dérogations.

## Recette historique du 2 décembre 2026

## Environnement

Windows, Node **24.15.0**, dépendances installées par `npm ci` à partir du lockfile. Poste limité à environ 4 Go de RAM : les premiers passages unitaires/RLS parallèles ont été interrompus sous charge et ne sont pas déclarés réussis. Lint et TypeScript ont ensuite terminé avec code 0. Le lint émet deux avertissements de l'analyseur JSX `TSNonNullExpression`, sans erreur ESLint.

Le serveur navigateur est un `next dev` local sur **127.0.0.1:3101**, avec `APP_ENV=developpement`, `APP_ORIGIN` correspondant et **aucune configuration Supabase**. Les pages `/apercu` utilisent les vrais composants avec du contenu fictif ; elles ne constituent pas une connexion d'élève. Le layout les refuse en mode production.

## Résultats effectivement obtenus

| Contrôle | Résultat et preuve |
|---|---|
| Reproduction du P0 | Échec de l'assertion de longueur, conservé dans `preuves/p0-avant.txt` |
| Catalogue après objectifs | 1 370 tests ciblés réussis (`p0-apres.txt`) |
| Suite unitaire locale après moteur de recherche | **12 285/12 285**, zéro échec (`unite.txt`) ; cette exécution précède les derniers ajustements de niveaux et de source |
| Régressions recherche + dérivation | **5/5** (`recherche-ciblee-apres.txt`) |
| Derniers changements de niveaux et catalogue | **1 406/1 406** (`niveaux-sti2d-apres.txt`) |
| SQL local, profils fictifs, matières/classes, preuves de remise | **19/19**, PostgreSQL PGlite et migrations réelles (`parcours-sql-local.txt`) |
| CI complète sur `d82de2b` | Typecheck, lint, **12 281 unitaires**, build et **422 SQL/RLS** réussis : [run](https://github.com/rynrzd/STUDY/actions/runs/46949862006) |
| CI complète sur `b20e0bb` | Toutes les étapes réussies : [run](https://github.com/rynrzd/STUDY/actions/runs/46954055967) |
| CI complète sur `10864e0` (dernier commit fonctionnel) | **12 288/12 288 unitaires**, **422/422 SQL/RLS**, typecheck, lint et build réussis : [run](https://github.com/rynrzd/STUDY/actions/runs/46957335598) |
| Frontière client | Trois chemins vers le catalogue détectés avant ; aucun après (`catalogue-client-avant.txt`, `catalogue-client-apres.txt`) |
| Micro-mesure de recherche | 200 appels sur dix contextes, même poste : médiane **5,79 → 1,41 ms**, p95 **37,55 → 13,81 ms** (`performance-recherche.json`) ; hors import, réseau et rendu, ne remplace pas Lighthouse |
| Audit dépendances de production | **0 vulnérabilité connue** au moment du contrôle, rapport npm (`audit-dependances.json`) |
| Navigateur Edge réel, headless | **20/20 contrôles** à 320/390/768/1280/1440 px, attente d'hydratation, zéro erreur console ou page, zéro débordement horizontal (`navigateur.txt`, `navigateur.json`) |
| Corpus pédagogique exécuté | 327 chapitres, 1 028 exercices ; unicité, minimum dix/matière, aucun objectif court (`banque.json`) |
| Recherche, jeu séparé | 20 positifs, 10 négatifs ; résultat et correction d'annotation documentés dans la matrice pédagogique |
| Studio local | **12 exports PDF réels**, deux sources synthétiques et six modèles, six informations textuelles vérifiées dans chaque sortie (`studio/rapport.json`) |

Les runs sur SHA ultérieurs doivent être vérifiés avant toute conclusion sur une version finale : utiliser le SHA de la tête de PR et le lien CI indiqué dans sa description. Une réussite sur un ancêtre ne remplace pas ce contrôle.

## Scénarios navigateur

Pour chaque largeur : connexion, inscription professeur et leçon d'histoire-géographie sont effectivement chargées ; chaque document répond 200, s'hydrate et tient dans la largeur. L'inscription est parcourue jusqu'à l'établissement : champs renseignés, sélection des mathématiques, établissement vide refusé, classe « Première STI2D2 » interprétée comme technologique, retour avec matière et adresse conservées. Aucun compte n'est créé et aucun courriel n'est envoyé.

Les quinze captures `connexion-*`, `inscription-*`, `lecon-*` sont issues du navigateur. Les captures mobile 390 et leçon PC ont été inspectées visuellement. Le script contrôle aussi les cinq largeurs sans reposer uniquement sur les captures.

Un premier script visait le serveur arrêté faute de deux variables non secrètes ; un second sélecteur capturait aussi l'annonceur de route Next. Ces erreurs de harnais ont été corrigées. Le passage final attend l'hydratation avant capture et n'injecte pas de style de masquage du curseur, afin de ne pas provoquer de faux avertissement d'hydratation.

## Studio : fidélité observée et limites

`scripts/recette-finale/studio.mjs` fabrique un PDF texte de trois pages avec figure et un DOCX avec tableau et image. Il appelle **les fonctions réelles** `extraire` et `fabriquerPdfCours`, conserve les références d'image en mémoire et relit le texte des sorties. Les six modèles sont exportés, le mode projection est contrôlé en paysage. Des rendus Poppler de l'original, du résultat PDF et du résultat DOCX ont été produits et inspectés.

Le PDF source est volontairement peu dense : sa transformation tient sur une page. **Les sauts de page originaux ne sont pas conservés à l'identique.** L'ordre des informations et les six informations attendues sont présents. L'emplacement d'image PDF demeure estimé et le moteur émet une alerte explicite. Ce petit corpus ne valide ni une reproduction de tableaux PDF complexes, ni des notes Word complexes, ni tous les exposants scientifiques ou documents de cinquante pages.

La suite unitaire existante exécute aussi des cas d'OCR local, tailles, fichiers illisibles, tables/images et exports. Cela ne garantit pas la qualité de reconnaissance de tout scan ; aucune transcription ni correction silencieuse n'est certifiée. Aucune publication ou autorisation Storage n'est démontrée par la conversion en mémoire.

## Rejouer sans production

```powershell
npm ci
node --conditions=react-server scripts/recette-finale/banque.mjs
node scripts/refonte/fuites-client.mjs
node --conditions=react-server scripts/recette-finale/studio.mjs
node --no-warnings --conditions=react-server --test --test-concurrency=1 "tests/unite/*.test.ts" "tests/unite/*.test.mjs"
node --test --test-concurrency=1 "tests/db/*.test.mjs"
npm run typecheck
npm run lint
npm run build
```

Pour les captures, dans un autre terminal sans `.env.local` de production :

```powershell
$env:APP_ENV='developpement'
$env:APP_ORIGIN='http://127.0.0.1:3101'
node node_modules/next/dist/bin/next dev --port 3101 --hostname 127.0.0.1
# Attendre une réponse 200 de /connexion puis, dans le terminal de recette :
node scripts/recette-finale/navigateur.mjs
```

Edge est requis par ce script Windows ; aucun navigateur n'est installé par le script. Ne pas substituer une URL de production ou y ajouter des clés réelles pour le faire passer.

Le micro-benchmark se rejoue après préparation d'une copie de référence ignorée par Git :

```powershell
New-Item -ItemType Directory -Force tests/.tmp
git archive --format=zip --output=tests/.tmp/banque-avant.zip d82de2b4abcfa153f8bcc3fe8256791a10ed1ffe src/lib
Expand-Archive -LiteralPath tests/.tmp/banque-avant.zip -DestinationPath tests/.tmp/banque-avant -Force
node --conditions=react-server scripts/recette-finale/performance.mjs
```

Ces durées dépendent du poste et de sa charge. Le catalogue complet est exclu des imports des trois formulaires ; la taille JS globale et les Web Vitals restent à mesurer.

## Contrôles non réalisés

Auth/OTP complet, réception iCloud, Google Sign-In, récupération réelle, ajout/révocation de professeur via HTTP authentifié, concurrence de deux sessions d'inscription, publications/remises/corrections dans l'application connectée, Storage/URL signées, Safari iPhone, lecteur d'écran, Lighthouse, restauration d'un projet hébergé. Ils demeurent des conditions de réception de #102. L'utilisateur a explicitement choisi les tests locaux sans nouveau projet Supabase ; ces contrôles ne sont pas transformés en succès par les tests SQL.
