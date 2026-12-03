# Mission #102 — état de la reprise du 3 décembre 2026

**Travail en cours ; mission ouverte et PR #100 en brouillon.** Aucun déploiement ni aucune fusion. La mission #103 est confirmée en pause et son travail conservé ; le catalogue commun reste accessible par les mêmes exports, sans duplication.

La reprise part de `90b59473b2c1e2ff9cf36b28369d241b1d19eae9`. Le lot éditorial validé conserve les 327 chapitres et 1 028 exercices historiques et ajoute 138 exercices originaux de mathématiques et physique-chimie. Les empreintes de préservation couvrent chaque ancienne leçon et activité. Un autre lot disciplinaire est en rédaction ; aucun contenu non vérifié n'est compté comme livré.

| Périmètre | Preuves acquises et limites |
|---|---|
| Contenus | 1 166 exercices, 20 chapitres à dix ; 307 sous dix, 2 104 activités encore nécessaires au minimum. [Rapport pédagogique](REPRISE-PEDAGOGIE.md), [inventaire calculé](preuves/objectif-exercices.json). Toutes les filières ne sont pas couvertes ; absence de relecture professorale indépendante. |
| Auth/Storage | 27 contrôles HTTP réels sur Supabase local jetable : authentification, droits, fichiers, expiration d'URL signée, révocation de refresh token et nettoyage. [Rapport](REPRISE-SECURITE.md). Aucun test sur données scolaires réelles. |
| Inscription | 31 contrôles, trois profils synthétiques ; OTP effectivement lu dans Mailpit. Ce succès ne certifie pas tous les parcours d'établissement et d'élève. |
| Code | `a80af02` : 12 299 tests unitaires, lint, typecheck, frontière client et build réussis. SQL 421/422 : seul échec, assertion de trois exercices devenue obsolète ; corrigée avec maintien des trois difficultés et ajout du seuil de dix, en attente du résultat du nouveau SHA. |
| Navigateur | Les défauts de focus sur titre caché, cibles tactiles, mouvement réduit, contraste et largeur Studio sont corrigés à partir des traces réelles. Les nouveaux résultats sont reliés au SHA avant toute certification. [Rapport UI](REPRISE-DESIGN.md). |
| Dépendances | Huit vulnérabilités de développement corrigées par verrouillage ciblé ; audits complets et production à zéro, sur installation fraîche de CI. |
| Performance | Six cas publics réussis sur `a80af02` : trois pages, deux profils, trois mesures chacun. LCP mobile médian 468–848 ms, CLS 0, JS 174–209 ko. [Mesures brutes](preuves/reprise/performance-a80af02.json). Mesure localhost, pas une mesure de terrain ni des écrans authentifiés. |
| Restauration | Contrôle réel ciblé Auth et Storage ajouté au workflow. La réussite et sa portée doivent être établies par son rapport ; aucun PITR ou plan de reprise d'établissement complet certifié. |

## Relire et rejouer

La [CI de recette](../../.github/workflows/recette-connectee.yml) conserve rapports et captures sur les échecs comme sur les réussites. Elle démarre sa propre pile, applique toutes les migrations, provisionne les buckets privés et compile l'application. Aucun secret historique n'est chargé quand `STUDY_ENV_ISOLE=1`. Les jobs navigateur utilisent Chromium réel ; aucune assertion en échec n'est neutralisée pour obtenir du vert.

Les commandes et limites historiques restent dans [RECETTE](RECETTE.md). Pour une version précise, lire les deux runs GitHub Actions du **SHA complet de la tête de PR**, et non un ancêtre ou le dernier job isolé réussi. Les premiers échecs sont conservés et distingués des résultats après correction.

Les rapports spécialisés donnent les critères de qualité et leurs preuves. Un 9/10 global reste non démontré tant que les parcours complets, la profondeur des chapitres et la couverture pédagogique demandée restent incomplets. Aucun score n'est déduit mécaniquement du nombre de tests.
