# AvecStudy — revue UX et sécurité du 30 novembre 2026

Cette revue répond aux deux listes de 20 points transmises en capture. Elles ne
sont **pas** des normes d'audit : les « signes d'un site fait par l'IA » sont des
préférences esthétiques ; les 20 points de sécurité ne remplacent ni un test
d'intrusion ni un audit externe. Les conclusions ci-dessous distinguent le code,
les tests automatisés et ce qui reste à vérifier sur le site déployé.

## 1. Les 20 points de design

| N° | Point de la capture | Constat / décision |
| --- | --- | --- |
| 1 | Flèches | Présentes pour la navigation et le retour en arrière. **Conservées** : elles servent l'accessibilité. |
| 2 | Petits points | Les quatre points indiquent les étapes de l'inscription. **Conservés** : leur sens est explicite. |
| 3 | Surtitres | Utilisés notamment dans l'inscription. **À alléger** sur les écrans secondaires. |
| 4 | Fonds crème | Identité rose pâle / blanc cassé. **Conservée** pour cohérence ; éviter les contrastes trop faibles. |
| 5 | Mot en italique | Présent ponctuellement dans le marketing. **Non bloquant** ; éviter l'emphase décorative. |
| 6 | Étincelles | Icônes décoratives sur certaines pages. **À réserver** aux usages réellement liés à l'assistance. |
| 7 | Tout en cartes | Certaines interfaces sont chargées en cartes. **Corrigé dans l'éditeur** : davantage de surface d'écriture et plan simplifié. |
| 8 | Le mot « simple » | Pas de surutilisation notable repérée dans les principaux libellés. **Surveiller** les promesses vagues. |
| 9 | Sections numérotées | Pertinentes pour les quatre étapes du formulaire ; numéros décoratifs retirés du plan de l'éditeur. |
| 10 | Rond vert | Les indicateurs d'état restent utiles si leur libellé est clair. **Pas un défaut en soi**. |
| 11 | Halo flou | Des effets visuels sont présents dans l'accueil et l'inscription. **À limiter** si la lisibilité en souffre. |
| 12 | Instrument Serif | Cette police n'est pas employée par la charte du site. **Aucun changement**. |
| 13 | Bordures à gauche | Pas de systématisation gênante relevée dans l'éditeur. **À contrôler visuellement**. |
| 14 | Trois blocs | Quelques présentations marketing suivent ce rythme ; c'est un choix éditorial, **pas une erreur fonctionnelle**. |
| 15 | Pastilles | Utilisées pour des états et des filtres. **Conservées** lorsqu'elles portent une information. |
| 16 | Le mot « vrai » | Pas de répétition promotionnelle notable repérée. **Aucun changement**. |
| 17 | Chiffres inventés | Pas de statistiques de popularité inventées identifiées sur les écrans examinés. **Ne pas ajouter de chiffres non sourcés**. |
| 18 | Phrases de deux mots | Pas de problème technique ; privilégier des titres précis et naturels. |
| 19 | Apparition au scroll | Animation existante, avec prise en compte de `prefers-reduced-motion`. **Conserver uniquement si discrète**. |
| 20 | Effet pixel | Aucun effet pixel systématique identifié. **Aucun changement**. |

**Amélioration principale réalisée :** le Studio permet de mettre en forme un
bloc en gras ou en italique avec un retour visuel dans le même écran, sans
expliquer le Markdown au professeur. Le plan est moins chargé, les blocs déjà
créés montrent un aperçu rendu, et le contenu est échappé avant affichage.

**Autre amélioration :** inscription professeur en quatre étapes maintenue,
mais lycée désormais obligatoire (nom d'au moins deux caractères) avant la
demande du code. L'appui sur Entrée dans le champ du lycée ne valide plus le
compte implicitement ; seul le bouton de continuation déclenche l'inscription.
Les classes peuvent encore être renseignées plus tard.

## 2. Les 20 contrôles de sécurité

Statuts : **contrôlé** signifie vérifié dans le code et/ou en base ; **partiel**
signifie qu'une vérification réelle reste nécessaire ; **sans objet** signifie
que la fonctionnalité n'existe pas dans ce produit.

| N° | Point de la capture | Statut | Preuve et limite |
| --- | --- | --- | --- |
| 1 | Clés API serveur | Contrôlé | Configuration `src/lib/config.ts` : séparation public/secret, refus des variables publiques privilégiées. Vérifier également les paramètres Vercel. |
| 2 | `.env` dans `.gitignore` | Contrôlé | Fichiers `.env` ignorés ; seuls des exemples sont suivis par Git. |
| 3 | Historique Git | Partiel | Recherche par noms de fichiers sur l'historique : pas de `.env` réel retrouvé. **Pas d'analyse exhaustive des valeurs de secrets**. |
| 4 | Auth solide | Contrôlé | Supabase Auth, code de vérification, sessions applicatives contrôlées. Tester les flux réels après déploiement. |
| 5 | Droits vérifiés | Contrôlé | Affectations et adhésions contrôlées par serveur et RLS ; tests de permissions interclasses. |
| 6 | RLS activé | Contrôlé | Requête de base : 135 tables applicatives sur 135 avec RLS, dans `public`, `study` et `study_prive`. Cela ne démontre pas à lui seul l'exhaustivité des politiques. |
| 7 | Admin protégé | Contrôlé | Rôles vérifiés, sessions et MFA pour les parcours administrateur ; tests RLS. |
| 8 | API sécurisée | Partiel | Actions et routes applicatives avec contrôles d'accès ; pas de campagne de fuzzing ou pentest externe. |
| 9 | Formulaires | Contrôlé | Validation côté serveur avec Zod ; lycée désormais obligatoire dans l'action d'inscription et dans l'interface. |
| 10 | Échapper les saisies | Contrôlé | Affichage React et rendu de texte sans injection HTML ; tests anti-balisage dans le Studio. |
| 11 | Requêtes | Contrôlé | Requêtes SQL paramétrées via l'API Supabase et des RPC ; politiques RLS ; tests de refus croisés. |
| 12 | Mots de passe hachés | Contrôlé | Mots de passe délégués à Supabase Auth, aucun stockage applicatif du secret en clair. |
| 13 | Limiter les requêtes | Partiel | Comptage des échecs de connexion et des demandes de code côté application. Vérifier quotas/rate limits au frontal et à Supabase en production. |
| 14 | Paiements côté serveur | Sans objet | Pas de paiement bancaire en ligne : facturation sur devis. |
| 15 | Headers de sécurité | Contrôlé | `next.config.ts` : HSTS en prod, `nosniff`, anti-frame, Permissions-Policy ; `src/proxy.ts` : CSP. Le `style-src` conserve `unsafe-inline`, à durcir à terme. |
| 16 | Pas de debug en prod | Partiel | Pas de trace de débogage évidente dans les principales routes, mais revue exhaustive des logs déployés encore à faire. |
| 17 | Aucun fichier sensible | Partiel | Fichiers secrets non versionnés selon les vérifications de noms et `.gitignore`. Contrôle complet de l'historique et des artefacts de build restant. |
| 18 | Dépendances à jour | Contrôlé sur branche | `pdfjs-dist` actualisé de 6.1.200 à 6.4.299 pour corriger l'avis GHSA-hq66-cqwq-w95j ; `unpdf` actualisé à 1.9.1 pour maintenir la même version de PDF.js dans son worker. L'extracteur fixe également explicitement le moteur PDF. `npm audit --omit=dev` : aucune vulnérabilité remontée. |
| 19 | Contrôler les uploads | Contrôlé | Taille bornée, signature réelle des fichiers (`src/lib/formats-documents.ts`), stockage privé, contrôles d'images. Les archives DOCX ont un précontrôle de taille décompressée. |
| 20 | Double authentification | Partiel | MFA prévu et appliqué aux fonctions sensibles d'administration ; pas de 2FA obligatoire généralisée à tous les comptes élèves et professeurs. |

### Vérifications exécutées

- Suite unitaire : **399 réussis, 0 échec** ; typage TypeScript et compilation
  de production Next.js : réussis.
- Tests d'intégration RLS : **408 réussis, 0 échec**.
- Consultation des recommandations Supabase : pas d'alerte de sécurité critique ;
  plusieurs tables techniques sans politique d'accès restent volontairement
  inaccessibles aux rôles applicatifs.
- `npm audit --omit=dev` : **0 vulnérabilité signalée** après mise à jour.
- **Limite de la revue navigateur :** le Chromium du conteneur n'est pas
  exécutable ; impossible d'affirmer qu'un parcours complet réel a été rejoué
  sur PC et mobile dans cette session.

### Avant mise en production

1. Tester dans un vrai navigateur l'inscription : compte → matières → lycée
   obligatoire / classes facultatives → code, y compris la touche Entrée.
2. Vérifier dans Vercel les variables de production, le comportement des mails,
   les cookies et les en-têtes HTTP sur le domaine public.
3. Tester l'import de PDF sur un déploiement de prévisualisation, notamment
   les scans OCR et les figures vectorielles.
4. Ne pas confondre le **nom de lycée déclaré à l'inscription** avec une
   **adhésion vérifiée** à un établissement. L'unicité des classes entre
   professeurs du même lycée doit être assurée par des enregistrements partagés
   et des contraintes en base, pas par les métadonnées de l'utilisateur.
