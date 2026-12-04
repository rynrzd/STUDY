# Passation #105

## Livraison

La branche dédiée `codex/pedagogie-adaptative-v1` part du SHA réel #102 `1d950ec`. La PR #108 reste brouillon dépendant de #100, sans fusion ni production.

- Banque unique : 327 chapitres, 3 270 exercices corrigés, dix partout, trois niveaux ; 327 fiches, 327 leçons et 1 347 exercices historiques inchangés par empreintes.
- Recherche : corpus gelé de 200 requêtes, top-1 94,375 %, top-3 97,5 %, refus 40/40, zéro résultat hors matière, erreurs publiées.
- Moteur : observations réelles par notion, difficulté, récence, incertitude, échéances et prérequis déclarés ; pagination et compte exact par version ; aucune note officielle ou inférence sensible.
- Élève : objectifs de séance 5/10/20 minutes, aide, correction, reprise sans doublon, nouveau départ volontaire conservant l'historique, suggestions désactivables.
- Professeur : agrégats anonymes et petits effectifs masqués ; création libre, remises et corrections officielles vérifiées sans les refondre.
- Studio : original intact, brouillon dérivé modifiable à valider, tableaux conservés, pertes signalées, six exports A4 vérifiés ; import de cinquante pages et refus des limites dépassées.

## Chemins et contrat Codex 2

Le périmètre a été publié dans [#105](https://github.com/rynrzd/STUDY/issues/105#issuecomment-7393581571). Aucun accusé de réception de l'autre chat n'est inventé.

Les modifications sont dans `src/lib/banque-*`, `src/lib/revision/`, `src/lib/v6/{revision,progression,adaptatif}.ts`, Réviser/Entraînements, les composants métier de progression et les pages Studio métier, les deux migrations additives, les tests et `scripts/pedagogie-adaptative/`. Les signatures des RPC historiques et `src/lib/v6/fiches.ts` sont conservées. Les types supplémentaires sont optionnels ; les anciennes séances sans métadonnées adaptatives restent lisibles.

Ne pas écraser les actions Réviser, l'affichage du bilan/recommencement, le panneau adaptatif ou les migrations lors d'un travail sur la coque. La correction de sujet tronqué dans `propositions-depuis-cours.ts` conserve les méthodes existantes et ajoute un test négatif.

Aucun changement des comptes, du proxy, des layouts/navigation globaux, PWA, SEO, `next.config.ts`, dépendances/lockfile, DNS, configuration Vercel ou workflows. Aucune intervention sur #103/#104 ou la branche de l'autre Codex. Les nouvelles recettes sont rejouables localement ; leur branchement à une CI navigateur transverse est une dépendance de coordination, pas une modification dissimulée.

## Réception et intégration future

**GO pour revue du périmètre livré**, sous les preuves et limites détaillées dans [RECETTE](RECETTE.md). La quantité de banque et les grands historiques ne sont plus des lacunes ouvertes. Aucun défaut critique connu du périmètre livré ne doit être ignoré ; consulter la CI de la tête exacte de la PR.

Les mesures synthétiques ne sont pas une validation professorale ou une étude longitudinale avec élèves réels. Aucune note globale 9/10, certification exhaustive des programmes, validation Safari/iOS ou conformité légale n'est inventée. Ces limites de portée sont explicites dans la grille ; elles ne sont pas présentées comme des fonctionnalités développées.

**NO-GO fusion automatique et production**, conformément à la mission. Avant intégration : recevoir le socle #100, rebaser si nécessaire en conservant IDs et migrations, puis rejouer les contrôles. Retour arrière en recette : revenir au code parent ; les colonnes additives sont compatibles avec l'ancien code. Ne pas supprimer des réponses, supports ou données réelles par un rollback destructif.
