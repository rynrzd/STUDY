# AvecStudy

## Vérifier la version candidate

La recherche publique et le plugin utilisent le même classement éditorial dans `src/lib/banque-catalogue.ts`. Les aperçus locaux et les méthodes de français restent disponibles. Les exercices libres n’enregistrent aucune tentative. Le Studio propose la comparaison des pages signalées lors de l’import PDF.

- Application sous Node 22 ou 24 — `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:unite`, `npm run test:rls` puis `npm run build`.
- Plugin sous Node 24 dans `integrations/chatgpt` — `npm ci`, `npm run build`, `npm test` puis `CHROMIUM_PATH=/chemin/vers/chromium npm run test:ui`.
- Avant diffusion, vérifier la migration `20261205000100_audit_final_acces.sql`, les parcours connectés sur une pile isolée, la restauration et les résultats de charge du commit retenu. Le banc de charge affiche aussi le maximum et les dépassements de sept secondes.

## Archives des livraisons précédentes

Les notes ci-dessous décrivent des versions antérieures. L’inscription professeur utilise désormais une confirmation par courriel.

Intégration #102 : [327 chapitres × 10 activités, décisions et recette](docs/recette-finale/INTEGRATION-102.md). Branche distincte de main ; aucune mise en production autorisée.

État de la reprise **#102, décembre 2026** : [dossier de recette actuel](docs/recette-finale/README.md).
La PR [#100](https://github.com/rynrzd/STUDY/pull/100) reste en brouillon ; aucune fusion ni mise en production n'est autorisée.
Le catalogue commun est enrichi sans supprimer les contenus historiques. La mission #103 est temporairement en pause.
Les résultats de septembre ci-dessous sont historiques : le code courant possède notamment une inscription professeur avec confirmation par courriel.

Plateforme pédagogique d'établissement. **Sans IA.** Financée par le lycée,
utilisable en classe et à la maison.

Ce dépôt applique le cahier des charges **v2.0** du 14 septembre 2026, puis le
**cahier de finition V1** du 15 septembre 2026, qui fixe trois décisions :

- **vente sur devis uniquement** — plus aucun prestataire de paiement, plus
  aucun paiement par carte ;
- **aucun courrier électronique** — personne n'a d'adresse dans AvecStudy, et
  toute réinitialisation est un geste humain ;
- **hébergement Vercel** pour l'application web ; le worker et le temps réel
  vivent ailleurs.

Elles sont consignées dans
[`docs/01-decisions-architecture.md`](docs/01-decisions-architecture.md).
Ailleurs, quand ce README et le cahier des charges divergent, **le cahier des
charges fait foi**.

## État historique — septembre 2026

L'état de livraison détaillé est dans
[`docs/10-finition-v1.md`](docs/10-finition-v1.md). Résumé :

| Lot | Périmètre | État |
|---|---|---|
| 0 — Cadrage | inventaire, décisions, modèle de menace, migrations, tests | **fait** |
| 1 — Fondations | design system, connexion BFF, activation, administration, import | **fait**, vérifié sur la base réelle |
| 2 — Parcours pédagogique | bibliothèque, séance, devoir, copie, correction | schéma + lecture élève |
| 3 — Entraide et révisions | groupes, discussion, brouillon partagé, modération, quiz | schéma seulement |
| 4 — Commercial | landing, demande de devis, administration commerciale | **fait** |
| 5 — Pilote | revue indépendante, restauration, charge, accessibilité, DPA | non commencé |

**Le projet Supabase est branché, migré et vérifié** (16 septembre 2026) :
vingt migrations appliquées, structure identique à ce que produisent les
migrations, buckets privés créés, compte propriétaire amorcé, et une recette de
44 contrôles jouée sur la vraie base sans un seul défaut.

**Vercel** : le dépôt est relié au projet `study`, chaque commit de
`finition-v1` produit une Preview, et `avecstudy.fr` est servi par Vercel.
La Production suit `main` : le domaine sert donc encore l'ancien site tant que
`finition-v1` n'est pas fusionnée. Les URL de Preview sont derrière
l'authentification Vercel.

Deux pièges rencontrés, pour mémoire : l'hôte `db.<ref>.supabase.co` n'a plus
d'enregistrement IPv4 — il faut le **Session pooler** — et PostgREST garde un
cache du schéma que le lanceur de migrations recharge désormais tout seul.

## Démarrer

```bash
npm install
cp .env.example .env.local     # puis remplir
npm run diagnostic             # dit ce qui manque, sans afficher aucune valeur
npm run dev                    # http://localhost:3100
```

Le site public fonctionne sans base. La connexion, les demandes de devis et
l'administration demandent un projet Supabase migré : voir
[`docs/05-branchement-supabase.md`](docs/05-branchement-supabase.md).

L'exposition du schéma `study` à PostgREST est posée par la migration `0018` :
il n'y a plus de case à cocher à ne pas oublier dans le tableau de bord, et
`study_prive` ne peut pas être exposé — la migration échoue si on essaie.

## Vérifier

```bash
npm run verifier:base    # projet joignable, schema expose, base accessible
npm run verifier:schema  # structure reelle comparee aux migrations, axe par axe
npm run verifier:site    # recette du site servi : routes, structure, securite
npm run recette:reelle   # parcours complets sur le vrai projet Supabase
npm run typecheck        # TypeScript strict
npm run lint             # ESLint
npm run build            # build de production
npm run test:unite       # sessions, CSRF, connexion, devis, mots de passe, import
npm run test:rls         # isolation et parcours complets sur PostgreSQL réel
npm run test:navigateur  # suite navigateur réelle ; serveur local démarré requis
npm run diagnostic       # état de la configuration, sans secrets
npm run db:dictionnaire  # régénère docs/03-dictionnaire-de-donnees.md
```

Les tests de base tournent sur PostgreSQL 17 embarqué avec les migrations de
production : ce qui est vérifié, ce sont les politiques RLS, les contraintes et
les déclencheurs réels. Aucun Docker, aucune base distante, aucun lycée réel.

## Exploitation

```bash
npm run migrations:verifier     # liste ce qui reste à appliquer, n'écrit rien
npm run migrations:appliquer    # une transaction par fichier, refuse la prod sans confirmation
npm run seed:test               # données fictives ; refuse une base non jetable
npm run buckets:verifier        # liste les buckets attendus, tous privés
npm run bootstrap:editeur       # compte propriétaire, idempotent
npm run worker                  # file de travaux
npm run restauration:test       # contrôle une base restaurée, produit une preuve horodatée
```

Chacune de ces commandes existe et retourne un résultat interprétable. Celles
qui dépendent d'un service absent le disent et sortent en échec — jamais un faux
succès.

## Organisation

```
docs/                      décisions, menaces, dictionnaire, branchement,
                           exploitation, sans-courrier, Vercel, finition V1
scripts/                   migrations, seed, worker, bootstrap, diagnostic
src/app/(public)/          landing et pages publiques
src/app/connexion/         entrée privée
src/app/activation/        choix du mot de passe à la première connexion
src/app/administration/    espace du compte propriétaire
src/app/etablissement/     espace de l'administrateur du lycée, import de rentrée
src/app/mes-cours/         espace élève et enseignant (lecture via RLS)
src/components/site/       chrome public, landing, formulaires
src/lib/                   sessions, CSRF, chiffrement, identité, connexion,
                           devis, import, tableur, identité légale
src/proxy.ts               CSP à nonce, refus des mutations d'origine étrangère
supabase/migrations/       20 migrations : schéma, contraintes, RLS, schéma privé
tests/unite/               logique applicative, sans base
tests/db/                  isolation et parcours complets sur PostgreSQL réel
```

## Le compte propriétaire

Un seul compte gère la plateforme. Il se crée par un script, jamais par une
route web et jamais par une promotion automatique :

```bash
STUDY_EDITEUR_IDENTIFIANT=rayan \
STUDY_EDITEUR_MOT_DE_PASSE='une phrase de passe longue et unique' \
npm run bootstrap:editeur -- --prenom Rayan --nom Tifouti
```

Le secret passe par l'environnement, **jamais en argument** : un argument reste
dans l'historique du shell et dans la liste des processus.

Il se connecte ensuite sur `/connexion` avec le code réservé **`AVECSTUDY`**,
qu'aucun établissement ne peut porter.

**Ce compte contrôle** : établissements, années scolaires, personnes, rôles,
classes, groupes, matières, affectations, inscriptions, demandes commerciales,
devis, contrats, règlements, journal d'audit — sur tous les établissements.

**Ce compte ne lit pas** : copies, corrections, annotations, notes personnelles,
messages d'entraide, brouillons partagés. Pour cela, il demande un accès
d'assistance, qu'un administrateur du lycée approuve, avec motif, portée,
expiration et journal.

Cette frontière vient du chapitre 09 du cahier des charges. Elle protège les
élèves, et elle protège aussi l'exploitant le jour où un délégué à la protection
des données demande qui peut lire une copie. Sept tests la vérifient, dont un
qui échoue si quelqu'un ajoute une politique la contournant.

## Règles qui ne se négocient pas

1. **Aucune IA.** Pas de chatbot, de génération de cours, de correction
   automatique, de transcription ni d'analyse d'écriture.
2. **Aucun paiement élève ou professeur.** Une licence annuelle, souscrite par
   l'établissement.
3. **L'accès va par classe.** Une séance publiée en Seconde 1 ne s'affiche pas
   en Seconde 2, même avec le même enseignant.
4. **Cacher un menu ne protège pas une ressource.** Toute autorisation est
   vérifiée côté serveur, au plus près de la donnée.
5. **Ne jamais résoudre un refus RLS** en désactivant la sécurité ou en
   généralisant `service_role`. Ne jamais résoudre un échec d'accès à un fichier
   en passant un bucket en public.
6. **Ne jamais écrire « sécurisé », « conforme », « terminé » ou « fonctionne »**
   sur la seule foi d'un build.
7. **Une fonctionnalité non livrée est absente**, jamais simulée comme réussie
   ni annoncée au public comme « en construction ».
8. **L'absence de configuration produit une erreur contrôlée**, jamais un repli
   silencieux.
9. **L'exploitant ne lit pas le travail des élèves** sans accès d'assistance
   approuvé par l'établissement.
10. **Aucune mention légale n'est inventée.** Un SIRET absent s'affiche « en
    cours de publication », jamais sous la forme d'un numéro plausible.

## Trois informations encore attendues

Elles ne peuvent pas être déduites du code, et ne seront pas devinées :

1. SIREN et SIRET officiels ;
2. adresse professionnelle à publier ;
3. adresse de contact publique.

À reporter dans [`src/lib/identite-legale.ts`](src/lib/identite-legale.ts),
nulle part ailleurs : les pages légales, le pied de page et la politique de
confidentialité les reprennent automatiquement.

## L'ancien prototype

`../study-ai-v3` (Study AI+) est conservé comme **référence historique**. Rien
n'en est repris : ni le code, ni l'authentification `localStorage`, ni les clés.
Voir [`docs/00-inventaire-prototype.md`](docs/00-inventaire-prototype.md).
