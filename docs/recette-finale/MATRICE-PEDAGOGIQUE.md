# Matrice pédagogique et limites de couverture

Consultation institutionnelle : **2 décembre 2026**. L'inventaire exact par matière et niveau provient de `node --conditions=react-server scripts/recette-finale/banque.mjs` : [table calculée](preuves/matrice-catalogue.md), [données et évaluation](preuves/banque.json).

## Enseignements réellement pertinents

| Matières du catalogue | Niveaux / cadre | Référence |
|---|---|---|
| Mathématiques | Seconde GT ; première/terminale générale et technologique, selon enseignement commun/spécialité/option | [Mathématiques](https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt) |
| Français | Seconde et première GT ; pas un enseignement commun de terminale | [Français](https://eduscol.education.gouv.fr/5793/programmes-et-ressources-en-francais-voie-gt) |
| Anglais, espagnol, allemand, italien, chinois | Seconde/première/terminale GT, selon les langues et options proposées par l'établissement | [Langues vivantes](https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt) |
| Physique-chimie | Seconde GT ; spécialité générale et enseignements propres aux séries technologiques | [Physique-chimie](https://eduscol.education.gouv.fr/5829/programmes-et-ressources-en-physique-chimie-voie-gt) |
| SVT | Seconde GT ; spécialité générale du cycle terminal | [SVT](https://eduscol.education.gouv.fr/5835/programmes-et-ressources-en-sciences-de-la-vie-et-de-la-terre-voie-gt) |
| Histoire-géographie | Seconde GT et cycle terminal ; contenus distincts entre voies | [Histoire-géographie](https://eduscol.education.gouv.fr/5799/programmes-et-ressources-en-histoire-geographie-voie-gt) |
| Philosophie | Terminale générale et technologique ; aucune philosophie commune en seconde/première | [Philosophie](https://eduscol.education.gouv.fr/5826/programmes-et-ressources-en-philosophie-voie-gt) |
| SES | Seconde GT puis spécialité générale en première/terminale | [SES](https://eduscol.education.gouv.fr/5838/programmes-et-ressources-en-sciences-economiques-et-sociales-voie-gt) |
| NSI | Spécialité de première/terminale générale ; ne pas assimiler à SNT | [NSI](https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g) |
| Sciences de l'ingénieur | Option de seconde GT et spécialité générale du cycle terminal ; cadre distinct de STI2D | [SI](https://eduscol.education.gouv.fr/5832/programmes-et-ressources-en-sciences-de-l-ingenieur-voie-gt) |
| STI2D | Première/terminale technologique ; les options de seconde CIT/SI ne constituent pas une seconde STI2D | [STI2D](https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d) |
| AC, EE, ITEC, SIN | Enseignements spécifiques de terminale STI2D ; des notions préparatoires relèvent d'I2D en première | [Programme du cycle terminal STI2D](https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d) |
| ETLV | Cycle terminal technologique, selon la série ; pas un enseignement de seconde | [ETLV](https://eduscol.education.gouv.fr/5868/ressources-en-enseignement-technologique-en-langue-vivante-etlv-au-cycle-terminal-de-la-voie-technologique) |
| EPS | Seconde/première/terminale GT | [EPS](https://eduscol.education.gouv.fr/5784/programmes-et-ressources-en-education-physique-et-sportive-eps-voie-gt) |
| Enseignement scientifique | Première/terminale générale | [Enseignement scientifique](https://eduscol.education.gouv.fr/5790/programmes-et-ressources-en-enseignement-scientifique-voie-g) |
| SNT | Seconde GT | [SNT, page canonique corrigée](https://eduscol.education.gouv.fr/5841/programmes-et-ressources-en-sciences-numeriques-et-technologie-voie-gt) |
| HGGSP, HLP, LLCER | Spécialités de première/terminale générale | [HGGSP](https://eduscol.education.gouv.fr/5802/programmes-et-ressources-en-histoire-geographie-geopolitique-et-sciences-politiques-voie-g), [HLP](https://eduscol.education.gouv.fr/5805/programmes-et-ressources-en-humanites-litterature-et-philosophie-voie-g), [LLCER](https://eduscol.education.gouv.fr/5814/programmes-et-ressources-en-langues-litteratures-et-cultures-etrangeres-et-regionales-voie-g) |
| Latin, grec ancien | LCA optionnel de lycée ; LLCA en spécialité générale au cycle terminal, à distinguer du simple libellé de langue | [LCA](https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt) |
| Arts | Ici principalement arts plastiques ; options/spécialité selon niveau et offre réelle | [Arts plastiques](https://eduscol.education.gouv.fr/5772/programmes-et-ressources-en-arts-plastiques-voie-gt) |
| Économie-gestion, management | Regroupements fonctionnels du catalogue, rattachés aux enseignements STMG ; pas des intitulés interchangeables avec toutes les spécialités officielles | [STMG](https://eduscol.education.gouv.fr/5862/programmes-et-ressources-en-serie-stmg) |
| Technologie | Ressources transversales ; **ne représente pas un enseignement autonome de lycée** | [Contexte technologique](https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d) |

Les 32 matières de l'interface ne correspondent donc pas à 32 programmes officiels autonomes. Les liens désignent des programmes de référence, jamais une validation institutionnelle des textes AvecStudy.

## Lacunes identifiées

- Les dix chapitres de mathématiques comprennent quatre fiches transversales, sans chapitre étiqueté seconde. Même situation de couverture insuffisante de seconde dans plusieurs langues et en physique ; l'existence de fiches transversales ne suffit pas à couvrir ces programmes.
- SES et SI n'ont pas de chapitre spécifiquement étiqueté seconde. Dix chapitres de philosophie ne constituent pas une couverture de toutes les notions du programme.
- EPS et Technologie sont uniquement transversaux. Les séries technologiques autres que STI2D/STMG ne disposent pas d'un corpus spécifique complet.
- Les trois anciennes fiches AC/EE/ITEC étiquetées première sont maintenant rattachées à la terminale. Chaque enseignement spécifique conserve dix chapitres. Les notions préparatoires d'I2D en première ne justifient pas de présenter AC/EE/ITEC/SIN comme des enseignements spécifiques de première. Le niveau des trois scénarios historiques a été corrigé, avec les mêmes assertions d'accès et d'association, puis une interdiction explicite en première a été ajoutée. [Cadre institutionnel consulté](https://www.education.gouv.fr/reussir-au-lycee/la-voie-technologique-au-lycee-7574).
- Les contenus de latin/grec, arts et langues demandent une validation plus fine des options, niveaux et offres d'établissement.
- Le niveau de rédaction et les corrections n'ont pas été validés par un professeur de chaque discipline. Les champs méthode, exemple et pièges ne sont pas systématiquement séparés dans toutes les anciennes fiches.

## Recherche : protocole et résultats

Le script contient 20 requêtes positives et 10 négatives, séparées des cinq tests de développement. Il ne modifie aucun mot-clé du catalogue. Corpus petit, conçu par le même intervenant : ce n'est pas une évaluation indépendante par des enseignants et ce n'est pas une preuve de recherche sémantique.

Première annotation : 19/20 top-1, 20/20 top-3, 10/10 refus corrects. Le cas allemand contenait un ID inexistant dans l'oracle (`allemand-1-subordonnees`). Après vérification du vrai chapitre `allemand-1-weil-dass`, annotation corrigée et contrôle d'existence ajouté : 20/20 top-1 et top-3, 10/10 refus. **Aucun réglage du moteur après consultation de ce résultat.** L'état initial est conservé dans `preuves/evaluation-initiale.json`.

La recherche reste lexicale : mots entiers, préfixes prudents, une faute sur mots longs et rapprochement des pluriels. Les sigles et chiffres ne sont pas corrigés approximativement. La recherche ne fabrique pas un cours absent. Les propositions issues d'un support restent fondées sur ses passages et doivent être validées par le professeur ; aucune nouvelle IA ni clé de fournisseur n'a été ajoutée.

## Checklist de relecture humaine encore requise

- Contrôler chaque formule avec hypothèses, domaine, unité et calcul indépendant.
- Vérifier le sens et l'unicité de chaque correction, les distracteurs QCM et les trois niveaux d'activité.
- Relire les langues avec un spécialiste ; distinguer observation, traduction, interprétation et opinion.
- Rattacher les notions au programme applicable et à l'année d'entrée en vigueur, notamment les mathématiques renouvelées en 2026/2027.
- Compléter méthodes, exemples travaillés, pièges, activités graphiques et raisonnements manquants sans multiplier des variantes triviales.
- Documenter les droits et la provenance des textes et illustrations ajoutés.

Le contrôle HTTP automatisé a rencontré une protection Cloudflare (403). `preuves/sources.json` conserve ces réponses comme **contrôles bloqués**, pas comme liens tous cassés. Les pages mathématiques, philosophie, STI2D, LCA, SNT, STMG et enseignement scientifique ont été lues séparément par l'outil de consultation web.
