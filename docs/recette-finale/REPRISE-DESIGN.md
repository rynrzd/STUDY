# Reprise #102 — design, intuitivité et mobile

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

## Anomalies à reproduire avant correction

L'examen de `FormulaireEtapes.tsx` montre que le changement d'étape ne déplace actuellement pas le focus vers le nouveau titre. La feuille `inscription-fluide.module.css` définit une flèche retour de 37 px (34 px sur téléphone), un retrait de classe de 30 px et l'affichage du mot de passe de 40 px. Les assertions navigateur ont été ajoutées pour constater ces comportements dans le produit rendu avant toute correction. Ce constat de code ne remplace pas leur reproduction dans Chromium.

## Notes et limites

Les notes globales **design, intuitivité, mobile et performances restent non certifiées** tant que les résultats du job sur le SHA final ne sont pas examinés. Les captures de référence montrent une identité cohérente et une mise en page lisible ; elles ne suffisent pas à attribuer 9/10 à la version finale ni à ses parcours connectés.

Même un passage complet de ce harnais ne valide ni Safari sur iPhone, ni un lecteur d'écran, ni des sessions professeur/élève authentifiées, ni des tests utilisateurs chronométrés. Les temps de navigation enregistrés incluent la compilation et `networkidle` en développement : **ce ne sont pas des Web Vitals de production ni un score Lighthouse**. Les performances doivent être mesurées séparément sur un build de production et un environnement de test.
