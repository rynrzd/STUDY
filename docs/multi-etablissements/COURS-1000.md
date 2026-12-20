# Ouverture de Mes cours par 1 000 élèves fictifs

Le test est réservé à la base jetable locale study_multi, sans fournisseur Auth externe. Il crée 34 classes sur deux établissements et 1 000 profils, avec un cookie et une session synthétique distincts par profil. Chaque requête doit ouvrir /app/cours en HTTP 200, montrer son propre espace et exclure celui de la classe témoin de l’autre établissement. Le chronomètre mesure la réception du corps intégral. Les élèves sont déjà connectés. Le test ne mesure ni la connexion, ni le temps de rendu sur le téléphone, ni les dépôts de PDF.

## Reproduction

Utiliser la configuration PostgreSQL 17 et PostgREST 16.6 locale de [LANCEMENT.md](LANCEMENT.md) dans une base neuve. Appliquer les migrations du candidat uniquement, y compris les deux migrations 20261220. Le script refuse un schéma de sessions externe. Depuis le dépôt compilé, avec les variables BANC_POSTGRES, BANC_POSTGREST, BANC_JWT_FICTIF et STUDY_ENV_ISOLE du banc :

```sh
BANC_ELEVES=1 BANC_INSTANCES=5 node --no-warnings --conditions=react-server scripts/recette-multi/charge.mjs .
```

Sans BANC_ELEVES, le scénario historique mélange visiteurs, deux élèves, un professeur et un exploitant. Sans BANC_INSTANCES, une seule instance Next.js est utilisée. Changer le nombre d’instances change la capacité disponible. Aucun paramètre de déploiement n’est modifié par ce test.

## Mesures locales du 20 décembre 2026

Même machine de test, cinq processus Next.js préchauffés, PostgreSQL 17.12, PostgREST 16.6 avec 12 connexions, départs simultanés. À 1 000 élèves, le p95 passe de 8 901 ms à 7 633 ms après présélection des cours candidats, puis à 6 428 ms avec la lecture groupée. Les vérifications d’appartenance et de droit d’enseignement restent en place. La nouvelle lecture fonctionne avec les permissions de l’appelant et remplace trois appels publics sous session par un seul. La lecture de session reste indépendante. L’application continue à fonctionner sur le schéma précédent si la nouvelle RPC est absente.

| Élèves | Conformes | p95 | Maximum | Au-delà de 7 s |
|---:|---:|---:|---:|---:|
| 100 | 100 | 904 ms | 911 ms | 0 |
| 500 | 500 | 3 719 ms | 3 747 ms | 0 |
| 1 000 | 1 000 | 6 428 ms | 6 474 ms | 0 |

[Mesures brutes de cette exécution](preuves/cours-1000.jsonl). Un passage local sous le seuil ne garantit pas la même capacité sur l’hébergement cible. Répéter avant déploiement et conserver également les passages qui dépassent le seuil.
