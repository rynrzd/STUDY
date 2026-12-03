# Passation #105

## Livré

- Branche dédiée issue du SHA réel #102 ; PR dépendante de #100, toujours brouillon.
- Corpus de 200 requêtes gelé avant optimisation, rapports avant/intermédiaire/après et test de seuils.
- Recherche générale améliorée, même catalogue et mêmes identifiants.
- 69 activités SVT, dix chapitres à dix, préservation cryptographique de l'intégralité du socle.
- Séances 5/10/20 minutes, objectif explicite, reprise, difficulté conseillée, révision à échéance, incertitude et suggestions désactivables.
- RPC idempotentes et bornées, test réel de concurrence ; statistiques anonymes avec dénominateurs et non-évaluation distincte.
- Support Studio privé dérivé, éditable, à vérifier, export A4 ; source préservée et tableaux conservés.
- Tests, mesures, exports et captures reproductibles dans ce dossier et `scripts/pedagogie-adaptative/`.

## Réservation des chemins et compatibilité

Le contrat de périmètre a été communiqué dans [#105](https://github.com/rynrzd/STUDY/issues/105#issuecomment-7393581571). Une réponse de l'autre chat n'a pas été observée ; aucune coordination synchronisée n'est inventée.

Codex 1 a modifié les modules banque/recherche, `src/lib/revision/`, `src/lib/v6/{revision,progression,adaptatif}.ts`, `src/app/app/reviser/`, l'entraînement, `src/components/study/Progression.tsx`, les pages métier Studio et leurs composants propres, ainsi qu'une migration additive et les tests de ce périmètre. `src/lib/v6/fiches.ts` et les signatures des RPC historiques restent inchangés.

Pour Codex 2 : ne pas écraser les actions de Réviser, l'appel au panneau adaptatif ou la nouvelle migration lors d'un travail sur la coque. Les champs ajoutés à `Suggestion` et `NotionSuivie` sont optionnels pour conserver les aperçus historiques. Les anciens entraînements restent lisibles sans `pedagogie_cle/duree`. Les pages ne demandent pas de nouveau fournisseur ni de clé.

**Aucun changement** dans #103/#104, leurs branches, les comptes, `src/proxy.ts`, les layouts/navigation globaux, PWA, SEO, `next.config.ts`, dépendances/lockfile, DNS ou configuration Vercel. Aucun workflow transverse n'a été modifié. Le nouveau scénario connecté doit être branché à une CI dédiée par coordination ultérieure ; il est actuellement rejouable localement sur la pile isolée.

## Restant et décision

**NO-GO clôture de #105, fusion et production.** La banque doit encore recevoir 1 854 activités originales dans 270 chapitres ; le contrôle humain des disciplines et l'évaluation externe de recherche manquent. La pagination des observations par notion sera nécessaire au-delà des fenêtres serveur actuelles. Les objectifs modifiables concernent la séance, pas un nouveau profil permanent.

La création libre de leçons/devoirs, les rattachements explicites et propositions contextualisées déjà présents sont conservés. Les remises/corrections officielles, les autorisations transverses et la navigation de Codex 2 n'ont pas été réimplémentées. Les limites Auth/Safari/temps réel de #102 restent à recevoir séparément. Aucun 9/10 global n'est revendiqué.

Avant intégration future : faire intégrer/recevoir le socle #100, rebaser ce lot avec conservation des IDs et migrations, rejouer code/RLS/connecté/exports, puis soumettre toute opération de production à une autorisation distincte. Retour arrière de ce lot : revenir au code parent en environnement de recette ; ne pas supprimer des tentatives ou supports créés. Les colonnes ajoutées sont compatibles avec l'ancien code. Ne jamais appliquer un rollback SQL destructif sur des données réelles.
