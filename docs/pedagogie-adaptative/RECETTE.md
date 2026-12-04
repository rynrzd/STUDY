# Recette, preuves et décision

## État de réception

**GO pour revue du périmètre #105 livré.** Les 327 chapitres atteignent dix activités corrigées, les historiques sont lus par notion, et les parcours élève/professeur/Studio ont des preuves réelles en recette isolée. PR #108 toujours brouillon dépendant de #100. **Aucune fusion ni production.** La grille ci-dessous distingue mesures vérifiables et validations de terrain non réalisées ; aucune note globale 9/10 n'est inventée.

## Vérifications de code

12 324 tests unitaires et 429 tests SQL/RLS passent localement, avec typecheck, lint, contrôle des imports client, build et `git diff --check`. Les sept scénarios SQL #105 couvrent aussi grands historiques, pagination, dates futures, remplacement de version, archivage, changement de classe et révocation. Le test génératif déterministe du moteur conserve plafonds, unicité et invariance d'ordre.

Le contrôle des contenus exige dix activités par chapitre et conserve l'intégralité du socle par empreintes. Vingt recalculs supplémentaires sont indépendants des corrigés. Les tests existants ne sont pas affaiblis : les deux anciennes attentes d'identité d'objet sont remplacées par une comparaison de tout le contenu historique et de son préfixe exact, complétée par le total final de dix. ESLint émet deux messages internes connus sur `TSNonNullExpression`, sans diagnostic ni échec.

La CI GitHub de la tête finale est liée dans la PR. Le run historique [f93df1e](https://github.com/rynrzd/STUDY/actions/runs/47225597301) reste une preuve du premier lot, pas une certification silencieuse de la nouvelle tête.

## Parcours connecté réel

47 contrôles connectés passent : 30 adaptatifs/Studio et 17 sur les remises officielles, nettoyage compris. [Rapport adaptatif](preuves/connectee/rapport.json), [rapport des remises](preuves/compatibilite-remises.json) et captures : trois professeurs Auth réels (maths, histoire-géographie, multi-matières), plusieurs classes/niveaux, un élève rattaché et un élève hors du cours. Identités exclusivement synthétiques.

- Publication d'une leçon avec version figée, notion et exercices par PostgREST sous JWT professeur.
- Refus inter-classe via requête directe ; ouvertures et réponses concurrentes, puis preuve du nombre de lignes en base.
- Connexion élève dans Chromium, Réviser, choix de durée, indice, réponse, correction, rechargement sans double tentative, exercice suivant et bilan.
- Simulation de panne réseau, conservation de la réponse et reprise après retour en ligne.
- Recommencement volontaire : source inconnue refusée, nouvelle séance sans tentative fabriquée, ancien bilan préservé.
- Désactivation des suggestions, vérifiée dans le navigateur et en base.
- Suivi professeur avec petite cohorte masquée ; création du support dérivé dans le Studio, original inchangé et second professeur exclu via HTTP.
- Largeurs 320/390/768/1280/1440 px, réduction du mouvement et captures anonymisées ; absence de débordement horizontal vérifiée. Le défilement préalable des captures permet d'afficher les sections différées existantes.
- Nettoyage des seuls terrains de recette puis absence des profils vérifiée.

Les comptes, adhésions et navigation globale de #102 ne sont pas refondus. La [recette des remises](preuves/compatibilite-remises.json) ajoute un parcours métier avec professeur, deux élèves de même classe et un témoin d'une autre classe : création de devoir hors catalogue sans recherche, brouillon invisible, publication explicite, dépôt PDF et accusé, rechargement et preuve durable, octets PDF accessibles au professeur/auteur, 404 sans fichier ni nom pour les autres, correction individuelle publiée puis retirée. Aucune tentative adaptative n'est créée par ces remises officielles. Nettoyage vérifié en base.

Le harnais administratif historique est resté bloqué pendant l'amorçage ; son terrain a été nettoyé. La recette métier réutilise le parcours autonome déjà validé, sans modifier l'authentification. Les téléchargements sont vérifiés par `fetch` dans Chromium authentifié : son client HTTP auxiliaire ne transmet pas le cookie Secure sur le loopback HTTP. Le test exige les vrais octets PDF, pas un 200 de page de connexion.

## Studio réel

[Rapport](preuves/studio/rapport.json) : PDF synthétique de trois pages, DOCX avec tableau/image, quatre exports A4 portrait originaux/dérivés ; texte des blocs comparé, original inchangé, fichier vide et PDF corrompu refusés. Les images sont volontairement exclues du support de révision avec alerte, et restent dans l'original. Les tableaux structurés sont conservés.

La capture `docx-revision.png` a été ouverte et vérifiée : tableau et unités lisibles, contenu dans la page et pagination réelle. Les fixtures et leurs captures originales de #102 sont réutilisées. [Limites Studio](preuves/studio/rapport-limites.json) : document synthétique de cinquante pages, ordre des cinquante marqueurs et chiffres conservés, original intact, deux exports supplémentaires A4 dont les textes sont comparés. Cinquante et une pages, taille excessive et scan illisible sont explicitement refusés. Les fins des exports longs ont été rendues et ouvertes visuellement ; aucun contenu n'est coupé hors page. La revue a détecté un sujet d'activité issu d'un titre tronqué : sélection d'expressions entières corrigée, test de régression et nouvel export vérifiés.

Ces six exports et ces fixtures ne certifient pas la fidélité universelle à Word, tous les scans ni toutes les imprimantes.

## Anomalies et corrections

| Anomalie | Cause et correctif | Preuve/statut |
|---|---|---|
| P1 : historique rare absent | Fenêtre globale de 400/500 tentatives ; lectures par notion, métadonnées paginées et compte exact par version | 600 réponses ailleurs, 113 exercices, date future, révocation ; corrigé |
| P2 : sujet tronqué dans une activité Studio | Fragment de titre partiel reconnu comme notion ; expressions entières, début lexical et contrôle des limites de mots | Régression et export long régénéré ; corrigé |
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
| Richesse | 3 270 exercices ; 327 chapitres à dix ; socle préservé | Relecture professorale indépendante |
| Pertinence | Top-1 94,375 %, top-3 97,5 %, refus 40/40 | Évaluation externe après gel, quatre erreurs hors top-3 |
| Logique | Moteur déterministe, dates, idempotence, contenu versionné | Validation longitudinale en usage réel |
| Intuitivité | Séance avec objectif/durée/reprise, panne rejouée | Mesures d'usage avec élèves/professeurs réels |
| Design | Identité conservée, correction locale du panneau | Revue visuelle indépendante et défauts transverses #102 |
| Fonctionnalités | Parcours adaptatif, remises/corrections et Studio dérivé réels | Étude d’usage et cas externes au périmètre |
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
node --no-warnings scripts/pedagogie-adaptative/recherche.mjs final
node --conditions=react-server --no-warnings scripts/pedagogie-adaptative/studio.mjs
node --conditions=react-server --no-warnings scripts/pedagogie-adaptative/studio-limites.mjs
```

Pour le connecté, préparer la pile jetable de #102 (`scripts/recette-isolee/`, workflow historique), appliquer les migrations et provisionner les buckets privés. Démarrer l'application locale au port 3101 avec le lanceur isolé, puis :

```sh
node scripts/recette-isolee/lancer.mjs -- node --conditions=react-server scripts/pedagogie-adaptative/connectee.mjs
node scripts/recette-isolee/lancer.mjs -- node --conditions=react-server scripts/pedagogie-adaptative/compatibilite-remises.mjs
```

Chromium est pris à `/usr/bin/chromium`, ou via `CHROMIUM_PATH`. Aucun `.env` réel, clé ou jeton ne doit être ajouté au dépôt. Les JSON/captures contiennent uniquement résultats et données fictives.
