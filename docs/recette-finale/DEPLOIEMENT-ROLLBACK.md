# Plan de déploiement et retour arrière — non exécuté

**État : NO-GO.** PR #100 conservée en brouillon. Aucune fusion vers main et aucune commande de déploiement, DNS, domaine ou migration de production. Les pushes sur la branche servent à la revue et à la CI.

## Avant autorisation

1. Relever le SHA exact de la tête de PR et attendre la fin de ses jobs code/build et SQL/RLS. Archiver les liens et résultats. Ne pas confondre une CI réussie d'un ancêtre avec celle de la tête.
2. Terminer la recette connectée sur la pile Supabase locale et jetable de CI. Un projet hébergé supplémentaire n'est pas nécessaire pour cette recette. Vérifier séparément les variables preview/production avant toute autorisation de déploiement, sans imprimer leurs valeurs.
3. Vérifier les migrations déjà présentes dans #100 et dans main : ce lot #102 n'ajoute **aucune migration**. Leur application éventuelle appartient à une procédure séparée, avec état exact de la base et revue des changements.
4. Réaliser sauvegarde et restauration sur un environnement isolé. Ne jamais déposer une sauvegarde de données scolaires dans GitHub. Les scripts de garde existants doivent rester actifs.
5. Présenter le SHA, les résultats, les écarts non résolus et la procédure de retour à l'utilisateur. Une autorisation explicite de production est nécessaire.

## Si un déploiement est ultérieurement autorisé

Capturer les versions de code et schéma avant changement. Déployer uniquement le SHA approuvé, contrôler connexion, lecture élève/professeur et refus inter-classe. Les robots, sitemap et canonical doivent être vérifiés sur le domaine de recette puis sur le domaine approuvé ; les pages privées restent non indexables.

Le simple READY de Vercel ne valide ni Auth, ni les migrations, ni la remise d'une copie. Toute preview destinée à des écritures de recette doit viser la base isolée autorisée. Aucune preview branchée sur la production n'est utilisée pour nos tests.

## Retour arrière

- Pour les changements #102 : retour au déploiement de code précédemment approuvé. Les identifiants éditoriaux, exercices et ressources sont conservés ; aucune transformation de données persistantes n'est nécessaire.
- Les devoirs peuvent conserver une ancienne référence de banque ; le code revalide sa compatibilité avec matière/niveau et ne doit pas supprimer les tentatives historiques. Vérifier ce cas avant la bascule.
- Pour des migrations antérieures incluses dans #100 : appliquer le plan correspondant à leur version exacte, après restauration vérifiée. Ne pas choisir un ancien script de rollback au seul motif qu'il existe dans le dépôt. Un rollback SQL destructeur n'est jamais implicite.
- Une restauration Auth/Storage complète n'a pas été exécutée dans cette reprise. Aucun temps de reprise ni perte maximale de données n'est annoncé comme mesuré.
- Le nouveau contrôle `scripts/recette-finale/restauration-locale.mjs` sauvegarde, supprime puis restaure uniquement un compte et un objet synthétiques dans la pile locale. Il exige l'égalité des données Auth, la reconnexion réelle et l'égalité des octets Storage. Son rapport de CI est requis pour conclure ; même réussi, il ne certifie pas le plan de reprise complet ni un RTO de production.
