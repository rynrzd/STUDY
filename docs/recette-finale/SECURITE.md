# Sécurité — preuves et frontière de l'évaluation

## Actualisation du 3 décembre 2026

La [revue actuelle](REPRISE-SECURITE.md) remplace les constats historiques devenus obsolètes ci-dessous : une vraie pile locale Supabase de CI exécute GoTrue/PostgREST/Storage, et 27 contrôles adversariaux ont réussi, y compris les refus d'accès croisés, l'expiration d'URL signée courte et la révocation de refresh token. Un JWT d'accès déjà émis reste soumis à sa durée de validité ; aucune révocation instantanée universelle n'est revendiquée.

Le contrat de révocation fournisseur transmet désormais un JWT plutôt qu'un UUID ; les erreurs de lecture/retrait MFA ne sont plus assimilées à un succès. Quatorze tests ciblés sont réussis. Le verrouillage de dix-sept entrées de développement a été mis à jour de façon ciblée ; `npm ci`, lint et audits complets/production de CI ont réussi avec **zéro vulnérabilité connue**, sans changement de dépendance de production.

Les gardes exigent explicitement le mode recette, l'isolement et des URL loopback ; un fichier `.env` historique ne peut plus remplir silencieusement les valeurs absentes de la pile. Aucune base hébergée ni aucun secret de production n'est modifié. Une restauration réelle ciblée d'un compte synthétique et d'un objet privé est ajoutée au workflow ; son résultat doit être vérifié avant de la déclarer réussie. Elle ne représente pas une restauration d'établissement, de MFA ou un PITR.

## Revue historique du 2 décembre 2026

## Actions et données

Aucune base hébergée n'a reçu de requête d'écriture. La référence du seul projet visible correspond à la configuration historique ; le nom STUDY-DEV désigne son organisation et ne prouve pas l'isolement de ce projet. Aucun compte distant, bucket, domaine, secret ou fournisseur n'a été modifié. La création d'un projet distinct a été refusée ; seuls les environnements éphémères locaux et de CI sont utilisés.

Les données SQL viennent de `supabase/seed/seed_recette.sql` ou sont créées dans une instance PGlite indépendante. Les identités de ces tests ne sont pas des comptes Supabase Auth. Les fichiers Studio, adresses `example.test` et captures sont synthétiques. Aucun export réel ni identifiant d'élève réel n'entre dans ce dossier.

## Contrôles exécutés

- **19 scénarios SQL locaux** : publication/brouillon avec profils fictifs, accès exact entre matières/classes, autre établissement isolé, niveau commun et aliases de classe, copie/version/preuve et échéance. Rapport intégral `preuves/parcours-sql-local.txt`.
- **422 tests SQL/RLS en CI** sur le premier correctif ; les migrations, contraintes, fonctions et politiques sont les vraies migrations du dépôt. Les suites finales doivent être reliées au SHA final par la PR.
- **Frontière client** : le script d'import récursif ne trouve plus de chemin depuis un composant client vers le catalogue complet ou les modules serveur sensibles. Il ignore les imports de type et les références d'actions serveur. Ce contrôle ne remplace pas une analyse du bundle de production.
- **Recherche** : le cache ne contient que l'index du catalogue éditorial public et immuable. Il ne contient aucun jeton, choix de classe, résultat de session ou contenu privé. Matière, niveau, voie et série sont filtrés avant la recherche.
- **Dépendances** : `npm audit --omit=dev --json`, zéro vulnérabilité connue. Pas d'`audit fix`, de mise à jour aveugle ou de modification du lockfile.
- **Navigateur** : erreurs console/page contrôlées sur le périmètre public local. Aucun appel de création de compte n'est exécuté.

Les protections existantes de CSRF, sessions, import ZIP, références privées, limites d'image et RLS sont conservées. Aucune clé privilégiée n'a été ajoutée à un client ou aux preuves. Aucun élargissement de droit n'a été introduit ; seuls des rattachements de contenus éditoriaux ont évolué.

## Non certifié

Les tests PGlite ne valident pas GoTrue, PostgREST, Storage, SMTP, Google OAuth, l'expiration réelle de JWT ou les réglages Vercel. Il reste à exécuter les requêtes HTTP authentifiées adversariales, l'accès aux pièces jointes d'autrui, les URL signées expirées, les sessions révoquées, les limites OTP, les comptes en attente puis refusés/acceptés et le changement de compte sur appareil partagé. Il n'y a pas de conclusion de conformité RGPD ou de test d'intrusion complet.

Le contrôle de disponibilité des sources a rencontré Cloudflare 403. Il ne tente aucun contournement et ne prétend pas avoir validé toutes les pages. Les lectures web institutionnelles séparées sont distinguées du rapport HTTP brut.

## Conditions de go sécurité

Environnement Auth/Storage isolé autorisé ; migrations depuis vide et depuis la version précédente ; essais de refus par API et navigateur ; restauration testée avec données synthétiques ; revue des variables preview/production sans valeurs de secrets dans les journaux. La mise en production requiert toujours une autorisation séparée.
