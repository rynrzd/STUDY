# Architecture et contrat #105

Branche `codex/pedagogie-adaptative-v1`, dépendante de #100. Départ vérifié : `1d950eca8d83e2720343a17281445609fa51ec6a`, tête non fusionnée de #100. Les vérifications GitHub de ce départ comprenaient code/RLS/build verts, design rouge et recette connectée annulée. Le dossier #102 reste une preuve historique ; sa clôture globale n'a pas été supposée.

## Sources et frontières

- Banque éditoriale : mêmes `RESSOURCES_BANQUE`, `PARCOURS_BANQUE` et identifiants. Aucun catalogue parallèle. Les empreintes du socle protègent 327 fiches, 327 leçons et 1 347 exercices.
- Contenus professeur : tables existantes `notions`, `notion_prerequis`, `exercices`, `exercice_versions`, `lessons` et Studio. Seules les dernières versions publiées et accessibles alimentent les conseils.
- Progression : `tentatives` réelles et `etats_revision` existants. Les réponses rédigées non évaluées restent distinctes. Aucun historique simulé dans le produit.
- Support dérivé : nouveau document Studio privé, état `a_verifier`, provenance document/révision conservée dans `content_versions.body`. L'original et les cours déjà publiés ne sont pas réécrits.

## Parcours

`Réviser → action serveur authentifiée → plan recalculé sous JWT utilisateur → pedagogie_ouvrir → session existante → revision_tenter → correction → reviser_avancer → bilan`.

Le choix 5/10/20 minutes borne le plan à 2/5/10 activités. L'objectif est un ID de notion revérifié dans les suggestions actuelles. Aucun ID d'exercice envoyé par le formulaire ne fait autorité. La durée reste une estimation, sans minuteur de pression.

La reprise liste cinq séances inachevées au maximum. L'état de chaque question est lu par les RPC existantes ; une correction reste visible jusqu'au geste « suivant ». Un extrait du cours utilise les **blocs publiés figés**, pas le brouillon courant du professeur.

## Contrat SQL additif

Migrations additives préparées avec Supabase CLI : `20261203220223_pedagogie_adaptative.sql` et `20261204064922_pedagogie_observations_notions.sql`. Aucun projet hébergé ni migration de production.

| Objet | Contrat |
|---|---|
| `pedagogie_preferences` | Préférences privées par `owner_id`, suggestions et durée 5/10/20. RLS forcée. |
| `sessions_entrainement.pedagogie_cle` | UUID de geste, unique par propriétaire lorsqu'il est présent. Colonnes anciennes conservées. |
| `sessions_entrainement.pedagogie_duree` | Nullable pour les anciennes séances. |
| `pedagogie_ouvrir(text,uuid[],uuid,smallint)` | Validation actuelle des droits, dernière version publiée, bornes, rejeu sans deuxième séance. |
| `revision_tenter(...)` | Signature inchangée. Sérialisation par élève ; session/propriétaire/version vérifiés en base ; un événement par question de séance, même avec deux clés différentes. |
| `pedagogie_classe(uuid)` | Professeur affecté seulement ; effectif actuel, fenêtre 90 jours, dénominateurs et masquage. Aucun nom ni réponse individuelle. |
| `pedagogie_deriver(uuid,uuid,uuid,jsonb)` | Invoker : source privée courante, corps borné, création atomique d'un brouillon distinct. |
| `pedagogie_observations(uuid[],boolean)` | Invoker, identité de session uniquement ; lots de 50 notions, huit évaluées et huit non évaluées par notion, dates non futures. |
| `pedagogie_activites(uuid,integer)` | Invoker, cours/année courants, dernière version publiée, pages de 100 par curseur ; compte et dernier essai propres à la version. |
| `studio_documents.pedagogie_cle` | Rejeu du geste de préparation sans double document. |

Événements : `client_attempt_id` reste le contrat des tentatives ; `pedagogie_cle` identifie l'ouverture ou la dérivation. Les nouvelles actions ne changent pas les endpoints ni les contrats #103. Les champs supplémentaires TypeScript de `Suggestion` et les métadonnées `Activite.essais/derniereTentative` sont optionnels pour préserver les aperçus existants. Au bilan, recommencer ouvre une nouvelle séance volontaire sous la même validation SQL ; les événements historiques ne sont pas effacés.

## Coordination Codex 2

Le périmètre a été publié dans [#105](https://github.com/rynrzd/STUDY/issues/105#issuecomment-7393581571). Aucun accusé de réception de l'autre chat n'est revendiqué. Les chemins exacts et dépendances sont dans [PASSATION](PASSATION.md). Aucun changement de comptes, navigation globale, PWA, SEO, configuration d'hébergement, secrets ou branche #103/#104.
