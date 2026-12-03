# Réconciliation des travaux historiques

`main` était à `321d82b1534a0c04f9e7fb3366d1c937a851db54`. La #102 était ouverte, avec #100 en brouillon à `1d950eca8d83e2720343a17281445609fa51ec6a`. La [CI générale](https://github.com/rynrzd/STUDY/actions/runs/47174352319) était verte. Dans la [recette connectée](https://github.com/rynrzd/STUDY/actions/runs/47174352178), Auth/Storage, sauvegarde-restauration d’un compte et d’un objet synthétiques, et inscription OTP étaient verts. Le job UI échouait et le scénario navigateur connecté avait été annulé. La #106 part de cette tête pour conserver les résultats disponibles.

Comparaison par diff depuis la base de chaque PR, puis comparaison des fichiers concernés avec `main` et le socle #100. Le nombre de fichiers identiques ne mesure que l’égalité octet à octet. Une refonte ou un squash peut reprendre le comportement avec des fichiers différents.

| PR | SHA | Identiques main / socle | Disposition |
| --- | --- | --- | --- |
| #101 | `c5344a16` | 0/7 · 0/7 | Repris dans #106 pour le titre, WebSite, Open Graph, sitemap et robots. Garde HTTP par hôte, PNG et tests adaptés au socle. |
| #91 | `dc9c02d1` | 2/7 · 2/7 | Fonctions classes partagées, matières et tests intégrés et prolongés par #97. L’ancienne migration 0092 ferait doublon avec 20261201004503 à 506. Son obligation d’une affectation préexistante contredit le parcours autonome en service. |
| #81 | `3d495347` | 37/41 · 35/41 | Intégré par #96 et #98 avec migrations 20261201004507 et 508. Conserver protections CSV et archives, TLS, droits et jetons de bail actuels. Écarter les anciennes migrations concurrentes. |
| #80 | `d38cbe76` | 5/9 · 5/9 | Placement des figures, export et validation de dates repris par #95. La logique métier Studio et professeur relève de #105. |
| #76 | `6ad65e25` | 0/16 · 0/16 | Refactorisation concurrente. Le socle possède déjà la coque et les surfaces Liquid Glass. Évaluer les écarts de vues métier dans #105 avec les tokens et la navigation existants. |
| #66 | `848df2fa` | 0/7 · 0/7 | Séquence OTP déjà intégrée et adaptée dans `CodeConfirmation` et `animation-confirmation`. Garder mouvement réduit et succès après validation serveur. |
| #63 | `c81ea3bd` | 0/5 · 0/5 | L’ancien 0089 entre en conflit avec le 0089 des classes et de la MFA. #98 a ajouté la consommation avant appel Auth. La coordination Auth/SQL en panne reste à vérifier avec deux tentatives successives. |
| #9 | `07e2adbf` | 0/4 · 0/4 | Résultats français et méthodes présents dans l’accueil actuel. Garder la recherche et les identifiants de #100/#105. |
| #3 | `990fc6e0` | 0/4 · 0/4 | Ancienne composition R2 remplacée par l’accueil immersif et l’aperçu PDF. Réintégrer ce snapshot ferait reculer ces parcours. |
| #2 | `961ef5d1` | 5/9 · 5/9 | Clés par compte et garde de brouillons présentes. #106 renforce les écritures tardives de copies locales lors de la bascule de compte. |
| #1 | `6a1b9e63` | 2/3 · 2/3 | La commande `worker` garde la condition `react-server` et le test de démarrage existe. |

#24 est la demande parente. L’export avant/après, le choix du document d’origine et la mise en page de #25 sont présents. Les primitives transverses de #26 sont reprises dans les styles partagés. Le parcours de création par étapes de #27 est intégré par #90, ainsi que l’aperçu et les contrôles de date ultérieurs. Le dépôt et l’accusé de #28 sont intégrés via #54/#55. La synthèse #59 reste pertinente pour les scénarios réels et les pannes de fournisseurs. Aucun ticket historique n’a été fermé.
