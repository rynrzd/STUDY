# Données scolaires et pilote

La politique publique existante, les mentions et l’aide restent la référence produit. La politique précise désormais les cookies, les préférences et les séances choisies pour une copie locale. Les mentions d’identité proviennent du référentiel existant du dépôt.

| Traitement | Données limitées au besoin | Flux et durée à valider |
| --- | --- | --- |
| Compte et rattachement | Identité scolaire minimale, classe, matière, rôle, courriel professionnel de l’adulte | Navigateur → BFF Vercel → Auth et PostgreSQL Supabase. Vérifier retrait et purge après départ. |
| Activité scolaire | Cours, devoirs, copies, corrections, messages, historique | Supabase avec droits par classe et matière. Calendrier contractuel de restitution/suppression, y compris sauvegardes. |
| Connexion et audit | Cookie de session, empreinte, niveau d’assurance, journaux d’actions sensibles | Révocation et durées en configuration et migrations. Contrôler que les journaux, outils de support et restaurations respectent la même durée. |
| Copie locale volontaire | Titre, matière, texte de séance et date, selon autorisation | Appareil personnel, retrait manuel ou déconnexion. Vérification des accès au retour réseau. |
| Support et demandes commerciales | Coordonnées de l’adulte, établissement et objet | Pages publiques vers exploitation. Acheminer les demandes de droits vers l’établissement responsable. |

Le responsable de traitement doit valider les bases et finalités, la protection des mineurs et les modalités d’information, les contrats et flux Vercel/Supabase/courriel, les lieux de traitement et transferts, la nécessité d’une AIPD, la conservation par catégorie et la procédure de droits. Il faut nommer les personnes habilitées, tracer les demandes et vérifier accès, rectification, export, effacement ou restitution sur un compte synthétique. Les mentions publiques décrivent le produit. La validation juridique et contractuelle reste à faire.

## Deux professeurs pilotes

Avec l’accord du lycée et de deux professeurs volontaires, démarrer avec une matière et deux classes de recette. Le professeur crée son compte, sélectionne ses matières, indique le lycée puis valide son code. Il crée sa classe ou rejoint une classe existante via la demande prévue, puis vérifie la visibilité avant de publier une séance ou un devoir d’exemple. Distribuer les accès par canal approuvé, à chaque bénéficiaire concerné.

L’élève ouvre le lien, vérifie le rattachement et choisit son mot de passe. Il retrouve le devoir, vérifie date et consigne, puis joint un fichier fictif et contrôle l’accusé. Sur un ordinateur partagé, choisir le mode dédié et fermer sa session en fin d’usage.

Recueillir auprès des enseignants la tâche, le nombre d’étapes, le délai ou l’erreur, l’appareil et une référence de ticket. Recueillir les retours élèves par l’établissement, sans nom, copie ni numéro de classe nominatif. Le support répond via les canaux publics de la page /aide et le référent du lycée.
