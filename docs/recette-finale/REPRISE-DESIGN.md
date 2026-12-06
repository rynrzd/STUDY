# Reprise #102 — design, intuitivité et mobile

## Deuxième passage connecté sur `5857192`

Le [job 144918353019](https://github.com/rynrzd/STUDY/actions/runs/47296836961/job/144918353019) ne signale plus les six premières cibles ou l'onglet précédemment corrigés. Un terrain contenant maintenant des séances révèle cinq nouveaux défauts : « Gérer les classes », « Désigner », « Importer un document », « Créer un devoir » et débordement de la liste de séances à 320 px. Les quatre cibles reçoivent 44 px ; les autres liens d'outils du même groupe sont alignés. La première colonne de la grille Studio reçoit min-width:0 et les titres/détails de lignes peuvent couper un mot long au lieu de déborder. Aucune troncature du titre n'est ajoutée.

La revue selon le skill React de Vercel porte sur le diff : aucun nouvel effet, écouteur, état, appel distant ou import client n'est ajouté par ces corrections de classes ; les formulaires et boutons conservent leurs sémantiques et leurs gestionnaires. La validation visuelle après ce deuxième correctif reste à établir par la CI sur les huit largeurs.

## Écrans connectés du 4 décembre

Le [job 144909119120 sur `2b2085c`](https://github.com/rynrzd/STUDY/actions/runs/47294005933/job/144909119120) atteint les pages d'administration et de professeur avec des comptes réels synthétiques. Il révèle six défauts de rendu : liens « Tous les imports », nom du professeur, « Gérer mes classes », « Ouvrir le Studio » et bouton favori sous 24 px, plus un onglet long débordant à 320 px. Les pages synthétiques précédemment vertes ne couvraient pas ces éléments.

Les cinq cibles reçoivent une hauteur minimale de 44 px ; les onglets mobiles peuvent se réduire et passer sur plusieurs lignes dans leur conteneur. Les textes et l'identité visuelle sont conservés. TypeScript et lint doivent être complétés par la même recette sur huit largeurs ; aucune réussite après correction n'est encore revendiquée ici.

## Reprise du 4 décembre : sept contrôles rouges supplémentaires

La tête de départ est 1d950eca8d83e2720343a17281445609fa51ec6a. Le [job UI 144496030687](https://github.com/rynrzd/STUDY/actions/runs/47174352178/job/144496030687) exécute les 120 contrôles : cinq erreurs d'établissement toujours affichées après correction et deux troncatures de classe/matière à 320/390 px. Les anciens défauts de focus ne sont pas reproduits.

Le formulaire efface maintenant son erreur locale d'établissement uniquement quand le nouveau nom satisfait le même schéma que la validation ; les autres erreurs ne sont pas supprimées. L'état aria-invalid reflète aussi cette erreur locale. Les champs d'enseignement passent sur une colonne sous 480 px ; les champs prénom/nom et la composition générale restent inchangés.

Le typecheck complet et le lint du composant ont terminé avec code 0 dans le checkout indépendant de #102. La preuve navigateur après correction doit venir du même harnais, avec les 120 assertions conservées, sur le nouveau SHA ; aucune réussite n'est déduite du seul changement de CSS.

**Résultat après correction : 120/120 contrôles UI réussis** sur `68fecbc4329571d70ffb49ecf160d94d7f7751f6`, [job navigateur 144897868653](https://github.com/rynrzd/STUDY/actions/runs/47290620944/job/144897868653). Les cinq largeurs et toutes les assertions restent actives. Les deux tests du harnais d'actions passent aussi (1 289 et 1 287 ms). La suite navigateur existante réussit dans son [job distinct](https://github.com/rynrzd/STUDY/actions/runs/47290620944/job/144897869058). La recette des pages synthétiques et de l'inscription ne certifie pas les parcours connectés complets.

## Périmètre et état des preuves

Reprise depuis `90b59473b2c1e2ff9cf36b28369d241b1d19eae9`. L'identité baie/blush, la composition de connexion et les quatre étapes professeur sont conservées. Les captures déjà présentes dans `preuves/` décrivent cette version de référence ; elles ne sont pas présentées comme de nouvelles exécutions.

Au moment de la préparation du harnais, **aucun nouveau rendu local n'a abouti** et aucun correctif visuel n'est déclaré validé. Le poste Windows a rencontré successivement une dépendance incomplète, un refus de lancement Edge dans la sandbox, une séparation du loopback entre serveur sandbox et Edge hors sandbox, puis une compilation locale trop lente. Une copie des dépendances dont le lockfile est identique a rétabli leur disponibilité ; les essais Turbopack et Webpack ont ensuite été arrêtés pour libérer les ressources. Aucun test n'a été changé en succès pour ces raisons. `preuves/design-local-bloque.txt` conserve une trace d'échec locale.

Le layout `/apercu` renvoie intentionnellement `notFound()` lorsque `NODE_ENV=production`. La recette UI utilise donc un job distinct avec `next dev`, `APP_ENV=developpement`, aucune configuration Supabase et des données synthétiques. Le parcours connecté dispose de son propre job et ne se confond pas avec cette recette.

## Recette reproductible

Le job `design-mobile` de `.github/workflows/recette-connectee.yml` installe Chromium sur Ubuntu et exécute `scripts/recette-finale/design-mobile.mjs` sur `127.0.0.1:3102`. Les erreurs produisent un code de sortie non nul. Les rapports et captures sont joints à l'artefact `recette-design-<SHA>`, y compris si le job échoue ; aucun `continue-on-error` n'est utilisé.

Le harnais vérifie les largeurs **320, 390, 768, 1280 et 1440 px** sur la connexion, l'inscription et la leçon de géographie :

- HTTP 200, titre présent, hydratation et absence de débordement horizontal ;
- indice, réponse obligatoire, correction progressive, réinitialisation et retour à la leçon ;
- activation du bouton Continuer au clavier, focus après changement d'étape, matière et établissement obligatoires ;
- interprétation de « Première STI2D2 », retour et conservation du compte et de la matière ;
- cibles tactiles de 44 px pour les commandes ciblées, réduction des animations et progression conservée à quatre étapes ;
- absence d'erreur JavaScript observée pendant les scénarios.

`RECETTE_DESIGN_PHASE=avant` ou `apres` distingue les rapports. Un rapport `interrompu` conserve l'erreur fatale ; il ne signifie pas que les assertions ont réussi. `node --check scripts/recette-finale/design-mobile.mjs` et `git diff --check` ont terminé avec code 0 lors de la préparation. Ils ne valident pas les parcours navigateur.

## Défaut de focus reproduit et cause observée

La [CI 47111927842](https://github.com/rynrzd/STUDY/actions/runs/47111927842), sur `a80af0274611596465565a27539c72985a02b338`, produit **110 contrôles exécutés, dont 10 échecs de focus**. L'artefact GitHub `15722581366` contient les captures et `apres/rapport.json`. Les cibles tactiles de 44 px et la réduction du mouvement passent aux cinq largeurs sur cette version ; cela ne suffit pas à valider le formulaire entier.

L'instrumentation limitée au test observe les appels réels de `HTMLElement.focus` sans déplacer le focus à la place du produit. Dans les dix échecs, le titre a bien `tabIndex=-1`, aucun ancêtre `inert`, mais **`visibility:hidden` au moment de l'appel**. Le navigateur ignore donc cet appel. La trace réfute l'hypothèse d'un callback simplement annulé avant tout appel.

Le correctif fait attendre, par `requestAnimationFrame`, la visibilité réelle de l'étape et la présence de ses rectangles avant le transfert unique du focus. Il ne modifie ni les animations ni les assertions. L'attente est annulée au nettoyage de l'effet ; l'étape précédente n'est enregistrée qu'après le transfert.

**Rouge → vert vérifié :** [run 47171350101, job 144485260246](https://github.com/rynrzd/STUDY/actions/runs/47171350101/job/144485260246), tête de PR `818170a08e75f5ff2d6c67564cd8a76a45aaf70b`, fusion temporaire testée `242a3ed0579c9f05d532f1ba3e4fdb57bd57f30f` : **110/110 contrôles réussis, zéro échec**, rapport du `2026-12-03T18:15:04.947Z`. Les dix observations de focus montrent désormais `visibility:visible` et le bon identifiant actif. Le [rapport complet avec provenance](preuves/reprise/design-818170a.json) et [deux captures inspectées](preuves/reprise/design-818170a/README.md) sont conservés. La tentative locale de typecheck/lint avait été interrompue sous contrainte mémoire et ne figure pas parmi les réussites.

## Barème de lecture des captures et notes de périmètre

Ces notes concernent les trois écrans effectivement capturés et le formulaire parcouru ; elles ne certifient pas tous les espaces privés de l'application. Chaque critère vaut deux points. Les évaluations de lisibilité et d'identité sont des jugements de revue visuelle, distingués des assertions automatiques.

| Dimension | Décomposition après le focus validé sur `818170a` | Note de ce périmètre |
|---|---|---|
| Design | Identité baie/blush 2 ; hiérarchie des titres 2 ; cohérence des trois écrans 2 ; lisibilité des valeurs sur petit écran 1 ; feedback d'erreur 1 | **8/10** |
| Intuitivité | Quatre étapes explicites 2 ; retour/conservation 2 ; guidage des champs 1 ; clavier et focus 2 ; tâches mesurées avec des utilisateurs 0 | **7/10** |
| Mobile | Cinq largeurs sans débordement 2 ; commandes ciblées de 44 px 2 ; réduction des animations 2 ; lisibilité à 320 px 1 ; essai Safari sur appareil réel 0 | **7/10** |

La capture `classes-320.png` a été inspectée dans les artefacts `a80af02` et `818170a` : la composition et la progression tiennent dans l'écran, mais les valeurs classe/matière sont tronquées dans les deux colonnes. Le message d'établissement vide demeure affiché après remplissage jusqu'à une nouvelle validation. Ces observations expliquent les points non attribués. La preuve verte du focus ajoute un point au critère clavier ; elle ne remplace ni les essais utilisateurs ni Safari.

Deux assertions supplémentaires par largeur ciblent ces défauts : disparition du message après correction du lycée et largeur du texte de classe/matière dans les champs. Les **110 assertions existantes sont conservées** ; le harnais passe à 120 contrôles. Leur cycle rouge → vert est suivi séparément, sans annoncer leur réussite à partir du passage à 110 contrôles.

## Défauts constatés dans les espaces connectés

Le [job 144263470421](https://github.com/rynrzd/STUDY/actions/runs/47109313930/job/144263470421) échoue avec 40 défauts et sept scénarios interrompus. Il fournit notamment des reproductions UI réelles :

- 15 défauts de contraste sur cinq routes connectées : marque compacte blanche, point rose et bordure du bouton de repli ;
- liens « Voir le guide » et « Gérer l'effectif » hauts de 20 px aux largeurs 320 et 360 px ;
- pilule de cours Studio qui déborde à 320 px et sort de l'écran.

Les correctifs ciblent `espace-prive.css`, `ChoixCours.tsx`, `GuideDemarrage.tsx` et la page des classes professeur. La marque et le bouton de repli emploient un dégradé baie plus foncé avec une couleur de fond explicite ; les liens concernés mesurent au moins 44 px ; les noms de cours Studio peuvent revenir à la ligne dans la largeur disponible, sans troncature du texte. Les autres défauts du job, notamment MFA, routes canoniques et parcours de devoirs interrompus, restent suivis séparément.

Calcul WCAG des couleurs choisies, **distinct d'une mesure du rendu final** : blanc sur les deux extrémités du dégradé **7,21:1 et 9,35:1** ; point rose **5,61:1 et 7,27:1** ; bordure foncée sur le fond `#f8f7f9` **8,75:1**. Le contrôle Chromium existant doit confirmer le fond effectivement rendu et la disparition des 15 échecs. Le lint ciblé des trois composants modifiés et `git diff --check` ont terminé avec code 0. Les contrôles navigateur ne sont pas déclarés verts avant leur réexécution.

## Notes et limites

Les notes globales **design, intuitivité, mobile et performances restent non certifiées** tant que les résultats du job sur le SHA final ne sont pas examinés. Le barème ci-dessus explicite une évaluation limitée, sans attribution complaisante de 9/10 à la version finale ou à ses parcours connectés.

Même un passage complet de ce harnais ne valide ni Safari sur iPhone, ni un lecteur d'écran, ni des sessions professeur/élève authentifiées, ni des tests utilisateurs chronométrés. Les temps de navigation enregistrés incluent la compilation et `networkidle` en développement : **ce ne sont pas des Web Vitals de production ni un score Lighthouse**. Les performances doivent être mesurées séparément sur un build de production et un environnement de test.
