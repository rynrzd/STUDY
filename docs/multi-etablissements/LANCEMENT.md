# Lancement multi-établissements

La branche `codex/multi-etablissements-resilience` part de `13a2fef`, la tête validée de la #106. Les déploiements Git de cette branche sont désactivés dans `vercel.json`. La recette utilise des données fictives et des services locaux. Une mise en service nécessite une décision explicite et un établissement pilote.

## Réception en environnement isolé

1. Relever les SHA retenus, le projet de recette, les versions PostgreSQL et Supabase CLI et les limites de l’environnement. Vérifier l’isolement des clés, URL, ports et bases. Les scripts de ce dossier acceptent uniquement des services liés au loopback. Préserver la recette de la #106.
2. Exécuter typecheck, lint, build, tests unitaires, politiques SQL et recette connectée. Rejouer les rôles propriétaire avec MFA, administrateur d’établissement, professeur, élève et témoin d’un autre établissement. Vérifier connexion, publication, consultation, dépôt et correction, isolement des fichiers et reprise après déconnexion.
3. Rejouer par ordre croissant la charge de 100, 500 et 1 000 utilisateurs virtuels. Comparer p50, p95, p99, réponses conformes, débit, appels PostgREST et octets HTML. Mesurer aussi des arrivées étalées. Définir les objectifs du pilote avant d’accepter la capacité et interrompre la montée de charge si la mémoire, les délais ou les erreurs dépassent les limites du banc.
4. Capturer un établissement fictif, arrêter et supprimer la source jetable, installer une cible vide, restaurer et vérifier les connexions, les droits et les octets. Chronométrer la capture, la reprise applicative et le délai total incluant l’installation de la cible. Rejouer la reprise avec un jeu de taille représentative avant d’estimer un délai de reprise contractuel.
5. Exercer l’interruption du worker, une panne Auth, l’indisponibilité PostgREST et la perte du réseau du navigateur. Observer le retour à l’état nominal, les doublons éventuels et les données de l’établissement témoin.

## Séquence de lancement après accord

1. Faire valider le périmètre pilote, les personnes habilitées, le responsable de traitement, la durée de conservation et le canal de support. Confirmer les contrats, les droits des usagers et la procédure d’incident selon la [passation de la #106](../finalisation-produit/CONFIDENTIALITE.md).
2. Identifier la dernière sauvegarde vérifiée et le déploiement compatible. Inventorier les migrations réelles en attente. La migration `contexte_navigation` est additive. L’application bascule sur les lectures historiques si la RPC est absente pendant une transition de schéma. Appliquer la migration uniquement après autorisation.
3. Valider le budget du pilote sur les quotas déjà disponibles. Vérifier les volumes Vercel, le nombre de lectures PostgREST, la taille et la croissance des objets, ainsi que l’âge des travaux. Relever le niveau avant ouverture. Aucun changement de plan ni service payant supplémentaire.
4. Déployer le SHA approuvé suivant la [procédure existante](../finalisation-produit/DEPLOIEMENT-ROLLBACK.md). Vérifier la connexion, la supervision, l’isolement des rôles et les tests de base avec les profils de contrôle autorisés. Ouvrir à un établissement et deux enseignants volontaires. Élargir ensuite établissement par établissement en comparant erreurs, temps de réponse et backlog.
5. Suspendre l’élargissement si le service renvoie des erreurs persistantes, si un accès franchit les frontières d’un établissement, si un travail n’est pas repris après son bail ou si le coût calculé dépasse l’enveloppe. Relever heure, route, SHA, latence, codes HTTP, état de file et périmètre, sans consigner de donnée scolaire ni de jeton.

## Surveillance du pilote

| Indicateur | Où le vérifier | Seuil de décision proposé |
| --- | --- | --- |
| Disponibilité et récupération de la base | `/api/v1/etat`, état public et journaux Vercel/Supabase | Enquêter après deux `503` successifs à 15 secondes d’intervalle. La sonde peut conserver un résultat normal jusqu’à 15 secondes. |
| Latence et erreurs de navigation | Métriques par route côté hébergeur et contrôle de parcours de l’établissement pilote | Suspendre l’ouverture au prochain établissement si le p95 des parcours courants dépasse 2 s ou si les `5xx` dépassent 1 % sur 15 min à trafic significatif. Confirmer avec un nouveau contrôle de parcours. |
| Auth, travaux et confidentialité | Codes et contextes techniques, supervision propriétaire et contrôles croisés | Vérifier le retour de la connexion après indisponibilité. Traiter un franchissement de cloisonnement comme un incident immédiat. Investiguer un bail expiré qui reste en attente au-delà de la prochaine exécution prévue. |
| Coûts et quotas | Tableau d’utilisation des plans en vigueur pendant le pilote | Examiner l’écart hebdomadaire des invocations, appels et octets. Suspendre l’élargissement si la prévision atteint 80 % du quota inclus. |

Faire approuver ces seuils par les responsables du pilote. Le cron existant suit le plan en vigueur. Relever également les réveils de file et les délais observés avant de convenir d’un objectif de traitement asynchrone.

## Réponse aux incidents et retour arrière

| Situation | Vérification immédiate | Reprise |
| --- | --- | --- |
| Service de données dégradé | État public, logs Supabase et Vercel, délais et erreurs de connexion | Attendre le rétablissement du service, puis valider les parcours de contrôle avant d’élargir le pilote. |
| Auth indisponible | Distinguer une indisponibilité du fournisseur d’un mauvais secret ou d’une vraie limite par compte | Vérifier une connexion de recette dès la reprise et contrôler le compteur d’échecs. |
| File de travaux retardée | Depuis la supervision propriétaire, vérifier l’âge des travaux, les échecs récents et la cadence du cron | Laisser expirer le bail avant toute reprise manuelle. Vérifier qu’un ancien worker ne peut plus confirmer le travail. Conserver la cadence de cron compatible avec le plan. |
| Données ou objets manquants | Comparer les inventaires, empreintes, états et droits de la source | Isoler l’établissement et suspendre les écritures concernées. Restaurer les données et le stockage dans une cible distincte avant remise à disposition. |
| Régression après bascule | Vérifier l’effet sur l’identité, les droits, la file et le dernier SHA compatible | Revenir à la version Vercel approuvée. La migration additive peut rester en place. Rejouer les contrôles de droits et d’intégrité avant réouverture. |

Les délais mesurés sur une pile jetable constituent un exercice de reprise. Ils n’établissent ni délai de reprise garanti ni délai maximal de perte de données pour un établissement réel.

## Rejouer les mesures et la restauration

Le [rapport de mesures](MESURES.md) indique les versions comparées et les caractéristiques du banc. Prévoir Node.js 24, npm et Docker. Les deux builds utilisent le même PostgreSQL et les mêmes ressources. Lancer les mesures seules sur la machine. Depuis la branche de travail, créer le worktree du socle et compiler les deux versions sans identifiants hébergés.

```bash
git worktree add --detach ../study-socle-106 13a2fef58624e7b105ab1fc4c5561f64347b50c2
(cd ../study-socle-106 && npm ci && APP_ENV=recette npm run build)
npm ci
APP_ENV=recette npm run build
```

Démarrer une base jetable et des rôles équivalents à ceux de PostgREST. Utiliser des noms de conteneurs et des ports libres. Les valeurs d’authentification ci-dessous sont exclusivement fictives.

```bash
docker network create study-multi-local
docker run -d --name study-multi-pg --network study-multi-local \
  -p 127.0.0.1:55322:5432 -e POSTGRES_DB=study_multi \
  -e POSTGRES_PASSWORD=study-fictif-banc postgres:17-alpine
until docker exec study-multi-pg pg_isready -h 127.0.0.1 -U postgres -d study_multi; do sleep 1; done
docker exec -i study-multi-pg psql -v ON_ERROR_STOP=1 -U postgres -d study_multi <<'SQL'
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
SQL
export BANC_POSTGRES=postgresql://postgres:study-fictif-banc@127.0.0.1:55322/study_multi
export BANC_POSTGREST=http://127.0.0.1:55323
export BANC_JWT_FICTIF=study-fictif-cle-banc-isole-uniquement
export STUDY_ENV_ISOLE=1
(cd ../study-socle-106 && APP_ENV=recette WORKER_DATABASE_URL="$BANC_POSTGRES" node scripts/migrations.mjs --appliquer)
APP_ENV=recette WORKER_DATABASE_URL="$BANC_POSTGRES" node scripts/migrations.mjs --appliquer
docker run -d --name study-multi-rest --network study-multi-local \
  -p 127.0.0.1:55323:3000 \
  -e PGRST_DB_URI=postgresql://postgres:study-fictif-banc@study-multi-pg:5432/study_multi \
  -e PGRST_DB_SCHEMAS=study -e PGRST_DB_ANON_ROLE=anon -e PGRST_DB_POOL=12 \
  -e PGRST_JWT_SECRET="$BANC_JWT_FICTIF" public.ecr.aws/supabase/postgrest:v16.6
until curl -fsS "$BANC_POSTGREST/" > /dev/null; do sleep 1; done
BANC_VERIFIER_CORRECTIFS=1 node --no-warnings --conditions=react-server \
  scripts/recette-multi/charge.mjs ../study-socle-106 . | tee pic.jsonl
BANC_ETALEMENT_MS=20000 node --no-warnings --conditions=react-server \
  scripts/recette-multi/charge.mjs ../study-socle-106 . | tee arrivées-étalées.jsonl
# Contrôles de navigation administrative au clavier dans Chromium.
node node_modules/playwright-core/cli.js install chromium
BANC_VERIFIER_INTERFACE=1 node --no-warnings --conditions=react-server \
  scripts/recette-multi/charge.mjs . | tee interface-admin.jsonl
docker rm -f study-multi-rest study-multi-pg
docker network rm study-multi-local
```

Lancer les workflows existants depuis la branche dédiée pour la restauration avec Auth et Storage réels, la suite connectée, les budgets publics et la perte de connexion du navigateur.

```bash
gh workflow run recette-multi.yml --ref codex/multi-etablissements-resilience
gh workflow run recette-connectee.yml --ref codex/multi-etablissements-resilience
gh run list --branch codex/multi-etablissements-resilience
```
