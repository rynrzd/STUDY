# Performances mesurées

Mesures locales sur AMD EPYC 9V45, Node 24.22.3, cinq processeurs exposés et environ 18,9 Go de mémoire. Ce sont des mesures de laboratoire, sans certification Safari, réseau mobile réel ou charge de production.

## Recherche et moteur

[Avant](preuves/performance-avant.json) et [final](preuves/performance-final.json) : 160 requêtes répondables, 30 passages, soit 4 800 mesures par version. Le départ charge le code de `1d950ec` dans un worktree distinct.

| Mesure | Avant | Après |
|---|---:|---:|
| Recherche p50 | 0,229 ms | 0,232 ms |
| Recherche p95 | 0,555 ms | 0,540 ms |
| Premier tour complet | 189,9 ms | 182,0 ms |

L'écart p95 est inférieur au bruit attendu d'un tel laboratoire ; aucune accélération générale de production n'est revendiquée. Le moteur nouveau, avec 400 observations, 400 activités et 20 notions, est mesuré sur 200 calculs : p95 environ 1,19 ms. Il est identique dans les deux rapports, pour séparer son coût de celui de la recherche.

La banque n'est pas ajoutée au bundle client de la nouvelle séance. Les données personnelles sont lues côté serveur avec bornes. Le contrôle existant des fuites/imports client est conservé.

## SQL : index justifié par exécution

[EXPLAIN ANALYZE et BUFFERS](preuves/explain.json), PostgreSQL 17, 50 000 tentatives synthétiques, base créée puis détruite par le script local, trois échauffements et 40 passages par cas.

| Recherche de tentative | p95 avant | p95 après |
|---|---:|---:|
| Séance déjà présente | 0,012 ms | 0,024 ms |
| Nouvelle séance, aucune tentative | 3,283 ms | 0,025 ms |

Le nouvel index partiel `(profile_id, session_id, exercice_version_id) WHERE session_id IS NOT NULL` évite le parcours des 50 000 tentatives lors du premier envoi. Le coût supérieur du cas déjà présent reste sous 1 ms. Il n'impose pas une nouvelle unicité aux données historiques. Les plans complets sont conservés ; la mesure initiale moins représentative, limitée à la première ligne présente, n'a pas servi à justifier l'index.

## Compteurs par version et grands historiques

[Plans complets avant/après](preuves/explain-pagination.json) : 50 000 tentatives, compteur exact et maximum de date, 40 mesures par cas. L'index `(profile_id, exercice_version_id, created_at desc)` ramène la recherche d'une version absente d'environ 4,295 à 0,027 ms p95. Le cas extrême où toutes les 50 000 lignes appartiennent à la version passe de 9,007 à 7,918 ms. Les résultats des deux cas sont publiés. Le budget local de cette requête est 25 ms ; l'index sert surtout les versions inédites/rares et la recherche du dernier essai. Ces plans sont mesurés en propriétaire du banc ; les droits sont vérifiés séparément sous rôle authentifié.

La pagination fonctionne au-delà de cent activités, sans doublon et sans réintroduire une ancienne version. Une notion rare garde son observation malgré 600 réponses plus récentes ailleurs. Les requêtes serveur ne transmettent pas les historiques complets au client. Les observations sont indexées une seule fois par notion avant les calculs, afin de ne pas reconstruire toutes les preuves pour chaque suggestion.

## Frontière HTTP et navigateur

Le [rapport connecté](preuves/connectee/rapport.json) mesure aussi 30 rejeux réels de l'ouverture via GoTrue/PostgREST, avec un budget local p95 de 200 ms. Lire la valeur réellement enregistrée dans `latences`, plutôt qu'en déduire une mesure de production. Le premier démarrage et une création nouvelle ne sont pas représentés par ces rejeux.

Les parcours navigateur ont été exécutés sur un build local, avec service Auth/REST/Storage distinct, et cinq largeurs. La nouvelle recette ne remplace pas les budgets publics historiques de #102. Un budget p95 de toutes les pages authentifiées sous une charge multi-élèves reste à établir avant un objectif global 9/10.

## Reproduction

```sh
node --no-warnings scripts/pedagogie-adaptative/performance.mjs /chemin/vers/worktree-1d950ec avant
node --no-warnings scripts/pedagogie-adaptative/performance.mjs . apres
node scripts/recette-isolee/lancer.mjs -- node scripts/pedagogie-adaptative/explain.mjs
```

Le dernier script refuse un hôte SQL non local. Il crée une base distincte pour les données de charge et la supprime dans `finally`.
