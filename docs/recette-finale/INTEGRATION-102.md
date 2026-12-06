# Intégration de réception #102 — AvecStudy

Branche distincte `codex/finaliser-mission-102`, PR brouillon dépendante de #100. Aucune fusion dans main, écriture de production ou modification du chantier ChatGPT #103/#104.

## Sources effectivement réunies

- #100 : `57f22864286616252b23875f51ec984c54831337` ; correctifs de recette, notifications, suivi personnel et boutons de correction.
- #108 / #105 : `f06ffab021fa79090428da7e5c158311210eebd4` ; compléments pédagogiques, révision adaptative, Studio métier et deux migrations additives.
- #107 / #106 : `13a2fef58624e7b105ab1fc4c5561f64347b50c2` ; comptes, sécurité transverse, navigation, PWA, supervision et exploitation.

Ces têtes ont été revérifiées à distance avant publication. Leurs branches d’origine restent intactes. La PR d’intégration cible la branche #100, dont les workflows acceptent cette dépendance ; main reste inchangée.

## Catalogue : conservation et complétude

**327 chapitres, 3 270 activités, dix par chapitre et trois difficultés partout.** Les 1 689 activités de #100 sont conservées intégralement, avec leurs identifiants, énoncés, indices et corrections. Les compléments de #108 remplissent les 1 581 places restantes ; ils ne sont pas ajoutés une deuxième fois aux chapitres déjà complétés entre-temps dans #100. Il n’existe qu’un catalogue actif.

Les conflits SVT sont résolus en faveur du lot plus récent de #100, déjà vérifié par ses onze recalculs. Les variantes SVT alternatives de #108 restent sur sa branche ; elles ne sont pas concaténées avec des identifiants incompatibles. Les recalculs du test d’intégration portent sur les données du lot effectivement retenu, en conservant six contrôles quantitatifs indépendants. Les autres compléments et fonctions de #108 sont intégrés.

Le test historique du socle `1d950ec` conserve ses empreintes, avec une exception documentée : la fiche de dissertation française a été corrigée dans #100 vers la voie générale. Le test exige ce rattachement, puis compare les autres champs à l’empreinte historique. Un nouveau snapshot `socle-c0147b6.json` protège en plus **toutes les fiches, leçons et 1 689 activités de la tête récente**, sans exception. Les assertions sur les dix activités, leurs difficultés et l’unicité ne sont pas abaissées.

[Inventaire exécuté](preuves/objectif-exercices.json) · [table par matière](preuves/objectif-exercices.md).

## Résolution des finitions

Les cibles de 44 px et les protections de largeur de #100 sont conservées lorsqu’elles sont plus exigeantes que les variantes 24 px de #107. Les améliorations d’erreurs accessibles et de grille de #107 sont réunies avec le parcours d’inscription à quatre étapes. Le helper de recette conserve la sélection stricte des formulaires visibles, les octets lus par Chromium et les délais bornés ; la seule préférence partagée entre contextes est le lycée public, jamais une session Auth.

La mémoire de compte et les caches privés suivent les protections de #107. Notifications, case « fait », remises officielles, Studio de révision et tentatives adaptatives conservent leurs rôles séparés. Aucun changement de fournisseur IA ou nouveau service payant.

## Vérifications acquises et limites des preuves

Sur les sources applicatives assemblées : **12 335 tests unitaires**, typecheck, lint, frontière client et build de production réussis. L’essai initial de build avec un node_modules partagé par symlink a été refusé par l’isolation de Turbopack ; un `npm ci` propre au worktree a corrigé cette préparation. Ce refus n’est pas compté comme une réussite.

Le corpus gelé de 200 requêtes conserve son SHA-256 `3c16bc72703f7c2cf76f6c3061a1cb288a683c2fc362f24523b51878b028b221` : **94,375 % top-1, 97,5 % top-3, 40/40 refus et zéro résultat hors matière**. Les erreurs sont publiées ; le moteur n’a pas été ajusté pour masquer ces cas. La CI échoue désormais si l’un des budgets 90 % / 95 % / refus / matières régresse.

Six exports A4 réels sont relus. Le document de 50 pages conserve ordre et chiffres ; vide, fichier corrompu, 51 pages, taille excessive et scan illisible sont refusés. Il ne s’agit pas d’une certification de fidélité pour tous les documents possibles.

[Résumé structuré local](preuves/integration-102/validation.json) · [recherche et erreurs](../pedagogie-adaptative/preuves/recherche-courant.json) · [Studio](../pedagogie-adaptative/preuves/studio/rapport.json) · [limites Studio](../pedagogie-adaptative/preuves/studio/rapport-limites.json).

Le run final doit rejouer SQL/RLS, Auth/Storage, inscription OTP, comptes et MFA, publication/remise/correction, accès croisés, restauration synthétique, mobile, PWA et HTTP. Le workflow d’intégration ajoute les parcours adaptatifs, leur compatibilité avec les remises officielles et les exports Studio dans la même pile jetable. Les rapports et captures de tous ces scénarios sont archivés même en cas d’échec. La description de la PR donne les liens et verdicts du **SHA complet de sa tête** après observation ; aucun succès des parents n’est attribué automatiquement à l’assemblage.

## Réception

**NO-GO production et mise en service scolaire.** La clôture technique n’est acquise qu’après recette intégrée verte. La relecture professorale indépendante, le pilote à deux enseignants, Safari/iOS et Android sur appareils physiques, Google/iCloud avec comptes autorisés et la restauration d’un établissement complet restent des limites distinctes. Les documents d’exploitation et de confidentialité de #107 restent à faire valider par les responsables concernés. Aucun 9/10 global ni conformité juridique n’est inventé.

Le contrôle Vercel du site peut être distingué de celui du projet ChatGPT : ce dernier cherche `integrations/chatgpt`, absent hors de la branche #104. Ses réglages et sa publication restent hors de cette intégration.
