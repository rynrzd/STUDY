# Sécurité et comptes

Les parcours passent par le BFF. Les politiques RLS filtrent classe, matière et rôle, et les pièces restent en buckets privés avec vérification applicative avant signature. Le contrôle d’origine se trouve dans `proxy.ts` et `csrf.ts`. Les documents importés et les sorties HTML restent couverts par les tests de limites, d’extraction et de rendu. Les tâches planifiées et webhooks ont des authentifications dédiées. La sonde publique ne renvoie qu’un état.

| Priorité | Situation observée | Correctif et test | Commit |
| --- | --- | --- | --- |
| P0 | Les pages de l’exploitation déclenchaient des lectures service-role derrière une garde de layout. Le segment page et le layout peuvent démarrer en parallèle, laissant une lecture inutile précéder le contrôle. | Garde appelée avant les lectures, rôle et capacité contrôlés, MFA vérifiée. Le scénario réel teste anonyme, professeur, élève, admin de lycée et propriétaire après TOTP. | `3f29d26` · `45d92bb` |
| P0 | Une requête de copie ou sa validation pouvait terminer après un changement de compte, ou réécrire un ancien tableau après une suppression. | Vérifier le propriétaire avant chaque écriture, annuler les lectures à la sortie et fusionner les retraits avec les copies réellement présentes. La recette croisée en navigateur reste nécessaire sur la tête finale. | `10da380` |
| P1 | Le worker ouvrait Cache Storage pendant le parcours connecté. | Suppression de l’écriture de cache par le worker, purge à l’activation, secours sans données de session. Tests d’interception et reprise réseau. | `32aa790` · `69eb9b8` |
| P1 | L’analyse d’indexation dépendait d’une liste incomplète et de métadonnées héritées. | Autorisation par route et domaine, noindex HTTP, sitemap canonique, robots pour Vercel Preview. Test sur réponses Googlebot locales. | `04ea4f3` |

**Dépendances.** `npm ci`, `npm audit --json` et `npm audit --omit=dev --json` ont réussi avec zéro alerte aux deux périmètres au moment de la mesure. La #106 ne modifie ni dépendance ni lockfile.

**Frontières vérifiées dans le code.** Le client privilégié reste serveur. La CSP à nonce protège le rendu dynamique. Les pages publiques précompilées gardent la politique adaptée au script d’amorçage. Les exports CSV, pièces jointes, TLS et jetons de bail sont couverts par #96/#98 et les suites existantes. La politique de contrôle d’origine et les limites de corps sont inchangées.

**Risques à lever avant pilote.** Une panne GoTrue après consommation d’une invitation impose aujourd’hui une réémission. La stratégie d’exclusion par profil de la #63 ne peut pas être reprise telle quelle. Vérifier la réémission concurrente, la suspension pendant l’activation et la reprise avec Auth réel. Rejouer chaque frontière par profil, la révocation et les accès Storage expirés. Les tests Google/iCloud dépendent de comptes de test consentants et d’une configuration de fournisseur dédiée.
