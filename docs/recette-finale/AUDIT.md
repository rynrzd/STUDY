# Reprise de la mission #102

## État courant — 3 décembre 2026

Le [point d'entrée actuel](README.md) et les dossiers [pédagogie](REPRISE-PEDAGOGIE.md), [design](REPRISE-DESIGN.md) et [sécurité](REPRISE-SECURITE.md) prolongent la recette initiale depuis `90b5947`. Les 327 chapitres et 1 028 exercices initiaux sont protégés par empreintes ; le premier lot ajoute 138 exercices originaux, soit 1 166. Les lacunes de profondeur et de couverture restent bloquantes, sans note de 9/10 attribuée artificiellement.

La pile Supabase de CI est désormais réelle, locale et jetable (GoTrue, PostgreSQL, PostgREST, Storage, Mailpit), sans projet hébergé. Les 27 contrôles Auth/Storage et les 31 contrôles d'inscription avec OTP ont réussi ; ils ne suffisent pas à déclarer tous les parcours professeur/élève réussis. L'audit npm complet est passé de huit vulnérabilités de développement à zéro. Les détails et limites figurent dans les documents spécialisés.

Les mentions ci-dessous d'absence de recette Auth/Storage, de 1 028 exercices au total et de dépendances non modifiées décrivent **l'état historique du 2 décembre**, avant ces corrections. Elles ne décrivent pas la tête actuelle. #103 est confirmée en pause, sans changement de sa branche ; le travail courant reste exclusivement sur #102 et PR #100, en brouillon.

## Rapport historique du 2 décembre 2026

## Décision

**NO-GO production et clôture globale.** Les correctifs ci-dessous sont livrés sur la PR [#100, toujours en brouillon](https://github.com/rynrzd/STUDY/pull/100). Aucune fusion, migration distante, création de compte distant, modification de secret ou mise en production n'a été effectuée. L'utilisateur a demandé de poursuivre les tests locaux uniquement après identification du projet existant comme cible de la configuration historique.

## Reprise sans duplication

- Départ vérifié : `main=321d82b1534a0c04f9e7fb3366d1c937a851db54`, PR #100=`c593a9a6fd31d66d900431f895571a43235915be`. Main est entièrement ancêtre de la branche ; aucun conflit à résoudre, aucune réécriture de l'historique.
- AGENTS.md, README, CI, scripts et migrations lus. La modification de niveau de titre dans AGENTS.md vient du générateur Next installé.
- #59, #24, #25, #26, #27 et #28 sont des missions historiques encore ouvertes. Leurs anciens diagnostics ne sont pas assimilés à des défauts actuels. #29 est fermé : rail conservé.
- Les parcours de création/publication, preuve de remise, original Studio, approbation des classes et protection des matières existent déjà. Les tests existants sont conservés. Les anciennes branches de sécurité/inscription ne sont pas réimportées ; aucune migration ajoutée.
- Le README décrit en partie septembre 2026, notamment l'absence de courriel, alors que le code courant dispose d'un parcours professeur avec confirmation. La présente recette décrit le code courant ; le README historique n'est pas une preuve d'exécution de ce parcours.

## Anomalies corrigées

| Réf. | Gravité | Reproduction / cause | Correctif | Preuve / commit |
|---|---|---|---|---|
| C01 | P0 CI | Test catalogue : 20 objectifs de 19 chapitres sont sous 20 caractères | Objectifs disciplinaires précisés ; seuil inchangé, diagnostic du test explicite | `preuves/p0-avant.txt`, `p0-apres.txt` ; `d82de2b` |
| C02 | P1 | « Roterdam » ne trouve rien ; question avec mots de liaison mal exploitée | Termes normalisés, faute unique sur mots longs, sigles exacts, mots de liaison ignorés | `banque-recherche-recette.test.ts` ; `b20e0bb` |
| C03 | P1 | « PWM » classe une application avant le chapitre de la notion | Pondération titre/notions et ancrage du chapitre ; cache d'index éditoriaux | Même test ; `b20e0bb` |
| C04 | P1 performance | Trois formulaires client atteignent le catalogue complet via `contexteDeClasse` | Module léger séparé, compatibilité des exports serveur préservée ; garde-fou étendu | `catalogue-client-avant.txt`, `catalogue-client-apres.txt` ; `b20e0bb` |
| C05 | P1 contenu | Dérivation absente en première générale malgré une introduction déjà compatible | Fiche existante ouverte aux deux voies de première ; ID, exercices et tentatives préservés | `derivation-avant.txt`, `recherche-ciblee-apres.txt` ; `b20e0bb` |
| C06 | P1 source | Deux modules SNT utilisent l'ancien chemin /5820 au lieu de la page actuelle /5841 | Référence canonique corrigée ; assertion sur toutes les fiches SNT | `source-snt-avant.txt`, `source-snt-apres.txt` ; `9b7a01e` |
| C07 | P1 niveau | Trois fiches AC/EE/ITEC sont présentées dans les enseignements spécifiques de première STI2D | Rattachement à la terminale, dix chapitres conservés par enseignement ; scénarios historiques reclassés, interdiction explicite en première | `niveaux-sti2d-avant.txt`, `niveaux-sti2d-apres.txt` ; `10864e0` |

Les fiches de C01 concernent AC, allemand, EE, espagnol, ETLV, français, ITEC, latin, LLCER, physique, SIN et STI2D. Le catalogue exécuté reste à **327 chapitres, 1 028 exercices, 32 matières**, dix chapitres minimum par matière et dix-sept en histoire-géographie. Les identifiants sont uniques. Ce minimum ne démontre pas une couverture complète de chaque programme et niveau.

## Grille de réception

Une dimension atteint 9/10 seulement si au moins neuf critères sur dix disposent d'une preuve, avec aucun défaut critique connu sur son périmètre. « Non mesuré » ne rapporte aucun point. Les conditions manquantes ci-dessous empêchent de certifier la note globale demandée ; les chiffres de tests ne sont pas des notes de qualité pédagogique.

| Dimension | Éléments prouvés | Conditions encore nécessaires pour 9/10 | Verdict |
|---|---|---|---|
| Richesse | Volumes, unicité, objectifs, corrections et rattachements structurels | Couverture des notions essentielles par niveau, relecture de toutes les corrections, méthodes/pièges spécifiques partout | 9 non démontré |
| Pertinence | Jeu séparé de 30 requêtes ; fautes, accents, alphabets, incompatibilités | Corpus indépendant plus grand, ambiguïtés et synonymes sans correspondance lexicale | 9 non certifié hors corpus |
| Logique | Associations cours/exercices, niveaux, matières, SQL/RLS | Recette de modification/archivage/révocation via l'application authentifiée | 9 non démontré |
| Intuitivité | Trois étapes d'inscription, retour et conservation ; captures | Tâches chronométrées par utilisateurs, création devoir ≤2 min et remise ≤60 s | 9 non mesuré |
| Design | Identité conservée ; vérification visuelle de captures mobile et PC | Revue des écrans authentifiés, contrastes instrumentés, revue clavier complète | 9 non démontré |
| Fonctionnalités | Conversion/export locaux, formulaires, tests métier et SQL existants | Auth/OTP, publication, remise, correction et notifications de bout en bout | 9 non démontré |
| Sécurité | SQL/RLS, frontière client, audit npm, aucune donnée réelle | Supabase Auth/Storage, jetons révoqués, tests serveur HTTP authentifiés, restauration hébergée | 9 non démontré |
| Performance | Index réutilisé ; suppression de trois imports lourds client | Build final, budget JS mesuré, Lighthouse et appareil modeste en conditions reproductibles | 9 non mesuré |
| Mobile | 320/390/768/1280/1440 px, hydratation, console, absence de débordement | Safari iPhone réel, clavier logiciel, lecteur d'écran, parcours connectés | 9 non démontré |

La note globale reste **non attribuée** : donner neuf partout transformerait les essais non réalisés en faux résultats.

## Limites à conserver dans le backlog

- P0 de réception : aucune recette complète Auth/Storage avec six comptes réels dans une base isolée. Création d'un projet distinct refusée par l'utilisateur ; la production reste intouchée.
- P1 pédagogique : le catalogue ne couvre pas exhaustivement tous les niveaux ; voir `MATRICE-PEDAGOGIQUE.md`. Absence de validation par des enseignants.
- P1 UX : chronométrage réel professeur/élève et comparaison complète des écrans authentifiés encore à exécuter.
- P1 exploitation : fidélité documentaire complexe, restauration Auth/Storage, iCloud et Google Sign-In non certifiés.

Les résultats exacts et leurs limites sont détaillés dans `RECETTE.md`, `SECURITE.md` et `PASSATION.md`. La mission globale #102 reste ouverte.
