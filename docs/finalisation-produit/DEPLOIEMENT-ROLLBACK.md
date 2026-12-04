# Déploiement, reprise et Search Console

**NO-GO production** tant que la recette connectée, les limites de restauration et les contrôles du pilote restent ouverts. La branche #106 et la future branche d’intégration sont désactivées dans le déclencheur Git de Vercel. Les builds utilisent une prévisualisation loopback ou un runner isolé. La migration additive `20261203232000_supervision_travaux.sql` est réservée à la recette jetable tant que la bascule reste en attente d’autorisation. Les paramètres DNS et les secrets hébergés restent en place.

1. Après accord, identifier SHA, projet, environnement, périmètre et opérateur. Confirmer l’indépendance des variables de recette, exécuter toutes les suites, conserver métriques et inventaire des migrations effectivement en attente.
2. Faire une sauvegarde autorisée, vérifier le retour sur une base isolée et relever le dernier déploiement compatible. Si l’intégration #105 ajoute des migrations, valider l’ordre et la compatibilité ascendante avant toute bascule.
3. Avec autorisation distincte, appliquer la procédure Vercel du projet. Vérifier la sonde, la connexion et le rôle de compte de contrôle. Interrompre en cas d’erreur d’accès, perte de données, retard anormal ou régression de parcours.
4. Revenir au déploiement compatible précédent selon [la procédure Vercel du dépôt](../09-deploiement-vercel.md). Si une migration rend l’ancienne application incompatible, suspendre les écritures et choisir en équipe une correction ou une restauration validée. Recontrôler santé, RLS, reprise et intégrité avant réouverture.

**Indexation.** Après mise en ligne approuvée, vérifier le domaine canonique, les réponses Googlebot, le sitemap et le noindex des aperçus et espaces privés. Dans Search Console, le propriétaire peut vérifier la propriété, inspecter l’accueil et soumettre le sitemap. Contrôler ensuite les pages retenues et les erreurs d’exploration.
