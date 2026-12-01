# AvecStudy — rapport de refonte cohérence pédagogique et classes partagées

**État : modifications préparées pour revue, non déployées en production.**

Ce rapport décrit le code de la branche issue de l'inscription partagée (#97), pas
une fonctionnalité déjà disponible aux utilisateurs de `avecstudy.fr`.

## 1. Parcours professeur conservé

- L'inscription reste en quatre étapes : compte, matières, lycée/classes et vérification.
- Deux parcours sont préservés : créer ses propres cours sans annuaire, ou
  demander le rattachement à une classe existante d'un lycée enregistré.
- Le professeur qui reçoit un code de classe peut désormais le saisir à
  l'inscription (option facultative dans le parcours libre). Après vérification
  de son adresse, la demande de rattachement est préremplie : il choisit la
  matière déclarée et envoie sa demande. Un lien de confirmation par e-mail
  suit la même destination. Le code **ne donne pas d'accès immédiat**.
- Le propriétaire d'une classe dispose d'un code temporaire, affiché une seule
  fois, pour ses collègues. Il accepte ou refuse ensuite leur demande, avec
  la **matière demandée** visible dans le panneau de validation.
- Tant que la validation scolaire est en attente, le professeur reste dans
  son espace personnel, peut importer des supports privés et explorer la
  banque. Ni les élèves ni les cours de la classe demandée ne sont visibles.

## 2. Une vraie classe pour plusieurs matières

- L'identifiant de classe est commun aux professeurs approuvés ; les espaces
  d'enseignement restent distincts par matière.
- Le code de classe existant ne vaut jamais permission : les demandes et les
  affectations sont vérifiées dans la base.
- Un contrôle canonique empêche les faux doublons typographiques
  `Première STI2D 2` / `1STI2D2` **pour la création libre d'une classe**.
  Les imports administratifs historiques conservent leur fonctionnement :
  les classes scolaires sont sélectionnées par ID, sans fusion automatique.
  `Terminale STI2D2` demeure une autre classe. `2sti2d` reste ambigu : le
  chiffre final n'est pas interprété abusivement comme Seconde.
- Le niveau scolaire est enregistré **pour toute la classe** par son
  responsable, puis lu par les ressources des professeurs et des élèves.
  Avant d'avoir une classe, un professeur peut enregistrer un niveau privé
  pour filtrer sa banque ; il ne modifie pas les classes d'autrui.

## 3. Banque, leçons et exercices

La banque éditoriale réelle contient maintenant :

| Indicateur | Valeur |
| --- | ---: |
| Matières avec chapitres | 32 / 32 |
| Chapitres détaillés, fiches associées | 105 |
| Exercices corrigés | 318 |
| Minimum par matière | 2 chapitres |
| Chapitres ajoutés dans cette modification | 4 |
| Exercices ajoutés dans cette modification | 12 |

Les quatre ajouts ciblent les suites arithmétiques, la dérivation en première
technologique, les mers et océans en terminale technologique et l'analyse
des figures de style en première. Chacun a au moins deux parties, des repères,
un vocabulaire, un exercice de découverte, un d'application et un
d'approfondissement, avec indices et corrections. Les références Éduscol
sont des **références**, pas des extraits de cours officiels.

Les fiches de la banque sont présentées en cartes compactes. Les pages de
leçon utilisent une progression par étapes, un bloc essentiel, un lexique et
un panneau de méthode. Le lecteur peut choisir « Découvrir », « Pratiquer »
ou « Aller plus loin » : la méthode et l'exercice conseillé se mettent à jour.
Chaque question conserve son lien de retour vers la partie correspondante.

Les cours publiés par les professeurs possèdent déjà une logique spécifique
de rapprochement entre texte de séance, entraînement et chapitre public ;
elle est conservée. Si le thème est absent ou ambigu, le moteur ne doit pas
inventer une correspondance. **105 chapitres ne couvrent pas intégralement
les programmes, et aucune promesse de 5 000 exercices par notion n'est faite.**

## 4. Sécurité et migrations

La base reçoit trois migrations dépendantes de la migration de rattachement
partagé (#97) :

1. `20261201004504_niveaux_banque_professeurs.sql` : préférences privées,
   lecture/écriture isolées par RLS.
2. `20261201004505_alias_noms_classes.sql` : clé canonique et contrôle sous
   verrou transactionnel de la création **autonome**, sans modifier les
   imports administratifs existants.
3. `20261201004506_niveau_commun_classe.sql` : niveau partagé, écriture
   restreinte au responsable ou à l'administration, lecture par membres.

Avant la mise en production : faire un **export sauvegardé et restaurable**, 
auditer les noms de classes existants, appliquer les migrations dans l'ordre, vérifier
les politiques RLS et la connexion de comptes réels dans deux matières.
La migration de sécurité de #96 reste un autre lot à examiner séparément.

## 5. Recette automatisée du 1er décembre 2026

| Contrôle | Résultat observé |
| --- | --- |
| `npm run test:unite` | **12 258 / 12 258 réussis** |
| `npm run test:rls` | **418 / 418 réussis**, base PostgreSQL isolée |
| `npm run typecheck` | Réussi |
| `npm run lint` | Réussi |
| `npm run build` | Compilation de production Next.js **réussie** |
| `git diff --check` | Aucune erreur d'espacement |

Ces tests couvrent notamment les anciennes importations scolaires (qui
restent non fusionnées), le refus d'une classe autonome créée sous un alias,
l'isolation des préférences de niveau de chaque professeur, les autorisations
du responsable sur le niveau collectif et l'accès élève limité à sa classe.
Les suites unitaires contrôlent aussi les contenus éditoriaux et les liens
entre exercices et sections des leçons.

### Parcours à vérifier avant ouverture réelle

1. Un professeur d'histoire crée `Première STI2D 2` avec le niveau Première.
2. Il communique un code temporaire à un professeur de mathématiques.
3. Celui-ci inscrit son compte avec le code, confirme son e-mail, sélectionne
   mathématiques et demande à rejoindre la classe sans en créer une autre.
4. Le responsable voit son nom, son rôle et sa matière, puis l'approuve.
5. Les cours d'histoire et de maths apparaissent dans **la même classe**,
   mais dans deux enseignements distincts.
6. Chaque professeur publie une leçon ; un élève consulte sa méthode et les
   exercices liés. Si le thème n'existe pas dans la banque, le site garde
   la leçon et ses questions dérivées de sa source, sans inventer de chapitre.
7. Pendant une demande en attente, le professeur ne voit aucun cours ni
   membre de la classe demandée, et conserve ses propres brouillons privés.

### Limites restant à lever

- **Recette visuelle manuelle non terminée :** le navigateur de capture du
  poste d'intégration n'était pas disponible. Le nouveau composant de leçon
  est responsive dans son code et compilé, mais les captures iPhone/ordinateur
  doivent être contrôlées avant le passage en ligne.
- **Pas de recette authentifiée sur la Supabase réelle.** Les tests SQL
  utilisent PostgreSQL embarqué ; ils ne sont pas un test de migration
  sur la base de production.
- Les questions issues de textes de professeurs dépendent du texte lisible,
  de la notion identifiée et de la source. Pour un support scanné, insuffisant
  ou un sujet absent de la banque, aucune correction inventée n'est garantie.
- Deux chapitres par matière restent insuffisants pour couvrir les programmes
  complets. Un contrôle éditorial par des enseignants est encore requis.

## 6. Évaluation : objectif 8,5/10

**8,5/10 est une appréciation provisoire du lot fonctionnel et de ses tests,
pas une note certifiée du site réellement déployé.** La séparation des
matières, les permissions et la compilation sont confirmées. La note finale
de la version en ligne dépendra des essais authentifiés et visuels et de
l'application réversible des migrations.

L'exposition au public attend un export récupérable et un test de restauration,
la validation des trois migrations en plus de celle de #97, puis la recette
avec un professeur principal, un collègue et un élève. **Aucune modification
de la base de production n'a été effectuée dans ce lot.**
