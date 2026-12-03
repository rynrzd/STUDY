# Recette, preuves et décision

## État de réception

**NO-GO clôture globale #105 et production.** Le code de ce lot est développé et poussé ; la mission entière ne peut pas être déclarée 9/10 avec 1 854 activités encore manquantes et sans validation d'usage/pédagogique indépendante. #105 reste ouverte, PR en brouillon, dépendante de #100. Aucune fusion ou mise en production.

## Vérifications de code

Le commit fonctionnel `cdafe87e77bc3a1b6f5d019890f6cb9c4e56f8cb` passe [la CI GitHub](https://github.com/rynrzd/STUDY/actions/runs/47222718020) : typecheck, contrôle des imports client, lint, 12 319 tests unitaires, build et 427 tests SQL/RLS. Les cinq scénarios SQL nouveaux portent sur préférences, ouverture/tentative, entrées invalides/changement de classe, Studio et agrégats. Les tests déterministes couvrent aussi dates civiles, consolidation à échéance, doublons, incertitude, plafonds, rédaction non évaluée et propriétés sur des historiques variés.

Les assertions existantes n'ont pas été diminuées. ESLint émet toujours deux messages internes de résolution de `TSNonNullExpression`, sans diagnostic ni code de sortie en échec. Le dernier run exact de branche/PR doit être consulté pour la tête documentaire finale ; ne pas attribuer silencieusement les résultats d'un ancêtre à une autre tête.

## Parcours connecté réel

[Rapport](preuves/connectee/rapport.json) et captures : trois professeurs Auth réels (maths, histoire-géographie, multi-matières), plusieurs classes/niveaux, un élève rattaché et un élève hors du cours. Identités exclusivement synthétiques.

- Publication d'une leçon avec version figée, notion et exercices par PostgREST sous JWT professeur.
- Refus inter-classe via requête directe ; ouvertures et réponses concurrentes, puis preuve du nombre de lignes en base.
- Connexion élève dans Chromium, Réviser, choix de durée, indice, réponse, correction, rechargement sans double tentative, exercice suivant et bilan.
- Simulation de panne réseau, conservation de la réponse et reprise après retour en ligne.
- Désactivation des suggestions, vérifiée dans le navigateur et en base.
- Suivi professeur avec petite cohorte masquée ; création du support dérivé dans le Studio, original inchangé et second professeur exclu via HTTP.
- Largeurs 320/390/768/1280/1440 px, réduction du mouvement et captures anonymisées ; absence de débordement horizontal vérifiée. Le défilement préalable des captures permet d'afficher les sections différées existantes.
- Nettoyage des seuls terrains de recette puis absence des profils vérifiée.

Les parcours des comptes, adhésions complexes, remises/corrections officielles et navigation globale déjà traités dans #102 ne sont pas refondus. Leur recette globale antérieure n'est pas transformée en réussite par ce nouveau scénario ciblé. Aucun service temps réel n'est configuré dans cette pile.

## Studio réel

[Rapport](preuves/studio/rapport.json) : PDF synthétique de trois pages, DOCX avec tableau/image, quatre exports A4 portrait originaux/dérivés ; texte des blocs comparé, original inchangé, fichier vide et PDF corrompu refusés. Les images sont volontairement exclues du support de révision avec alerte, et restent dans l'original. Les tableaux structurés sont conservés.

La capture `docx-revision.png` a été ouverte et vérifiée : tableau et unités lisibles, contenu dans la page et pagination réelle. Les fixtures et leurs captures originales de #102 sont réutilisées. Le corpus ne certifie pas la fidélité universelle à Word, l'OCR de tous les scans, les documents volumineux ou tous les supports d'impression.

## Anomalies et corrections

| Anomalie | Cause et correctif | Preuve/statut |
|---|---|---|
| P1 : consolidation jamais révisée | Exclusion systématique dans les suggestions ; retour à échéance en date civile Paris | Test `notionAProposer`, corrigé |
| P1 : faux état vide après erreur de lecture | Réponses Supabase ignorées ; état indisponible explicite | Lectures du moteur/progression, corrigé |
| P1 : séance étrangère/événements concurrents | Validation BFF seule ; vérification propriétaire/version et sérialisation ajoutées à la RPC | SQL et deux appels HTTP concurrents, corrigé |
| P1 : ancien contenu pilotant le conseil | Tentatives toutes versions confondues ; seules les versions actuelles pilotent le conseil | Algorithme et sélection serveur, corrigé |
| P2 : tableau illisible dans le support dérivé | Aplatissement en texte contenant des tabulations ; reprise du tableau structuré | Premier diagnostic conservé, comparaison PDF après correction verte |
| P2 : raison et liste trop comprimées sur mobile | Style partagé en flex ; titre/explication en blocs et liste de suggestions en grille responsive | Capture corrigée de Réviser |
| Recette : alias élève invalide | Fixture hors du format opaque requis ; fixture corrigée | Règle applicative conservée |
| Recette : leçon sans version publiée | Fixture violant la contrainte ; création d'une version figée avant publication | Contrainte conservée |
| Recette : nettoyage bloqué par versions publiées | Garde d'immutabilité et dépendances ; démontage local transactionnel ciblé | Nettoyage vérifié, RLS/journal préservés |
| Recette : alerte ambiguë | Annonceur Next et alerte applicative partagent le rôle ; sélection du texte d'erreur réel | Assertion d'erreur réseau conservée |
| Environnement : image PostgreSQL non extractible | Docker VFS et espace disque ; PostgreSQL 17 léger avec les mêmes services Auth/REST/Storage | Migrations et recette locales réelles, sans projet hébergé |

## Grille de réception

Aucune note arbitraire n'est produite. Un critère vérifié n'établit pas à lui seul 9/10 dans la dimension entière.

| Dimension | Preuve actuelle | Manque avant 9/10 global |
|---|---|---|
| Richesse | 1 416 exercices ; 57 chapitres à dix ; socle préservé | 1 854 activités et relecture disciplinaire |
| Pertinence | Top-1 93,125 %, top-3 96,25 %, refus 40/40 | Évaluation externe après gel, six erreurs hors top-3 |
| Logique | Moteur déterministe, dates, idempotence, contenu versionné | Validation longitudinale et grands historiques |
| Intuitivité | Séance avec objectif/durée/reprise, panne rejouée | Mesures d'usage avec élèves/professeurs réels |
| Design | Identité conservée, correction locale du panneau | Revue visuelle indépendante et défauts transverses #102 |
| Fonctionnalités | Parcours ciblé réel et Studio dérivé | Recette exhaustive des cas de toutes les fonctionnalités |
| Sécurité | RLS/SQL, HTTP croisé, concurrence, corpus synthétique | Audit transverse du périmètre Codex 2 et revue de conservation |
| Performance | CPU, EXPLAIN, RPC locales sous budget | Charge authentifiée multi-élèves et réseau réaliste |
| Mobile | Chromium aux cinq largeurs | Safari/iOS réel, lecteurs d'écran et revue clavier complète |

## Rejouer

```sh
npm ci
npm run typecheck
npm run lint
npm run test:unite
npm run test:rls -- --test-concurrency=1
npm run verifier:fuites-client
npm run build
git diff --check
node --no-warnings scripts/pedagogie-adaptative/couverture.mjs
node --no-warnings scripts/pedagogie-adaptative/recherche.mjs apres
node --conditions=react-server --no-warnings scripts/pedagogie-adaptative/studio.mjs
```

Pour le connecté, préparer la pile jetable de #102 (`scripts/recette-isolee/`, workflow historique), appliquer les migrations et provisionner les buckets privés. Démarrer l'application locale au port 3101 avec le lanceur isolé, puis :

```sh
node scripts/recette-isolee/lancer.mjs -- node --conditions=react-server scripts/pedagogie-adaptative/connectee.mjs
```

Chromium est pris à `/usr/bin/chromium`, ou via `CHROMIUM_PATH`. Aucun `.env` réel, clé ou jeton ne doit être ajouté au dépôt. Les JSON/captures contiennent uniquement résultats et données fictives.
