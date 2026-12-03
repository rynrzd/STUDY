# Contrat d’intégration #105 / #106

La #106 possède comptes, accès, sécurité transverse, navigation, styles globaux, PWA, performance, SEO, supervision et infrastructure. La #105 possède catalogue, recherche et progression pédagogiques, vues métier, devoirs et Studio. Les deux branches partent de la reprise #102. La branche #106 est indépendante et la PR #107 cible la branche #100.

Interfaces à garder stables pendant l’intégration :

- Routes d’inscription, OTP, connexion, déconnexion, invitation, application et administration. Préserver la destination par rôle, l’activation et la MFA.
- Identifiants catalogue, de professeur, de matière, de classe et de séance. Conserver les formes d’API, profils et préférences déjà utilisées dans les parcours métier.
- `Coque`, tokens et navigation responsive gardent leur rôle de chrome. Les vues métier peuvent réutiliser boutons, cartes et états existants. L’enregistrement du worker se fait depuis le layout racine. Les copies explicites gardent leur autorisation serveur.
- `PAGES_INDEXABLES` contient exclusivement des routes de vitrine publiques. La liste CSP des pages prérendues est maintenue séparément dans le proxy. Les contenus scolaires restent sur leurs routes authentifiées.
- Les changements de workflow, layout, inscription, compte et sécurité de la #106 sont dans des commits dédiés. Examiner chaque conflit avant la recette des deux branches.

Lorsque les deux branches ont une tête candidate, créer `codex/integration-105-106` au même point de comparaison, intégrer les deux SHA, inspecter les migrations et rejouer CI et scénarios croisés. Réception avec les deux responsables avant toute demande de fusion. Les branches et tickets #103 et #104 restent hors chantier.

La préintégration locale de `0fb2629` avec `f93df1e` (#105) a compilé sans conflit et passé 12 320 tests unitaires. La comparaison avec `11e0750` confirme une fusion textuelle sans conflit. Le seul ajustement #106 dans la vue Studio porte sur les classes CSS de sa grille. La fiche de devoir réutilise le contrôle personnel « Fait », avec la même action et les mêmes droits. La RPC de supervision s’applique après les migrations du socle et ne dépend ni du catalogue ni du moteur adaptatif. Rejouer cette préintégration sur les deux têtes candidates avant de publier la branche d’intégration.
