# Intégration de la mission #102

La branche `codex/finaliser-mission-102` réunit #100, #107 et #108, sans fusion dans main. **327 chapitres, 3 270 activités corrigées, trois difficultés partout**, préservation des 1 689 activités de la tête finale #100. [Décisions, preuves et réception de cette intégration](INTEGRATION-102.md).

La réception technique complète dépend du run de la tête exacte de la PR d’intégration. Aucun GO production ou validation professorale n’est déduit des tests automatisés.

## État historique de la branche #100 avant intégration

# Mission #102 — état de la reprise du 4 décembre 2026

**Travail en cours ; mission ouverte et PR #100 en brouillon.** [Reprise technique du 4 décembre, contrôles et limites](FINALISATION-2026-12-04.md). Aucune mise en production ni aucune fusion. La mission #103 est confirmée en pause et son travail conservé ; le catalogue commun reste accessible par les mêmes exports, sans duplication.

La reprise du 4 décembre part de la tête vérifiée `1d950eca8d83e2720343a17281445609fa51ec6a` de la PR #100. Le catalogue conserve les 327 chapitres et 1 028 exercices historiques du SHA `90b5947`. Les ajouts cumulés en mathématiques, physique-chimie, histoire, géographie, NSI, français, anglais, SVT, SES et philosophie portent le total à 1 689 exercices. Les empreintes de préservation couvrent chaque ancienne leçon et activité.

| Périmètre | Preuves acquises et limites |
|---|---|
| Contenus | 1 689 exercices, 97 chapitres à dix ; 230 sous dix, 1 581 activités encore nécessaires au minimum. [Rapport pédagogique](REPRISE-PEDAGOGIE.md), [inventaire calculé](preuves/objectif-exercices.json). Toutes les filières ne sont pas couvertes ; absence de relecture professorale indépendante. |
| Auth/Storage | 27 contrôles HTTP réels sur Supabase local jetable : authentification, droits, fichiers, expiration d'URL signée, révocation de refresh token et nettoyage. [Rapport](REPRISE-SECURITE.md). Aucun test sur données scolaires réelles. |
| Inscription | 31 contrôles, trois profils synthétiques ; OTP effectivement lu dans Mailpit. Ce succès ne certifie pas tous les parcours d'établissement et d'élève. |
| Code | `68fecbc` : job code/compilation réussi ; SQL 422/422 sur la tête initiale `1d950ec`. Typecheck et lint ciblé réussis après le lot français ; CI à revalider sur sa tête finale. |
| Navigateur | `68fecbc` : 120/120 contrôles UI sur cinq largeurs et suite navigateur existante réussis. Sept régressions d'erreur persistante et champs tronqués corrigées. [Rapport UI](REPRISE-DESIGN.md). Les parcours connectés complets restent à confirmer. |
| Dépendances | Huit vulnérabilités de développement corrigées par verrouillage ciblé ; audits complets et production à zéro, sur installation fraîche de CI. |
| Performance | Six cas publics réussis sur `a80af02` : trois pages, deux profils, trois mesures chacun. LCP mobile médian 468–848 ms, CLS 0, JS 174–209 ko. [Mesures brutes](preuves/reprise/performance-a80af02.json). Mesure localhost, pas une mesure de terrain ni des écrans authentifiés. |
| Restauration | Contrôle réel ciblé Auth et Storage ajouté au workflow. La réussite et sa portée doivent être établies par son rapport ; aucun PITR ou plan de reprise d'établissement complet certifié. |

## Relire et rejouer

La [CI de recette](../../.github/workflows/recette-connectee.yml) conserve rapports et captures sur les échecs comme sur les réussites. Elle démarre sa propre pile, applique toutes les migrations, provisionne les buckets privés et compile l'application. Aucun secret historique n'est chargé quand `STUDY_ENV_ISOLE=1`. Les jobs navigateur utilisent Chromium réel ; aucune assertion en échec n'est neutralisée pour obtenir du vert.

Les commandes et limites historiques restent dans [RECETTE](RECETTE.md). Pour une version précise, lire les deux runs GitHub Actions du **SHA complet de la tête de PR**, et non un ancêtre ou le dernier job isolé réussi. Les premiers échecs sont conservés et distingués des résultats après correction.

Les rapports spécialisés donnent les critères de qualité et leurs preuves. Un 9/10 global reste non démontré tant que les parcours complets, la profondeur des chapitres et la couverture pédagogique demandée restent incomplets. Aucun score n'est déduit mécaniquement du nombre de tests.
