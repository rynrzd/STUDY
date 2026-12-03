# Performances

Le protocole de #102 est conservé. Chaque scénario recharge trois fois un build de production local, avec un contexte neuf. Le profil mobile 390 px ajoute 150 ms de latence, 200 Kio/s en réception et un ralentissement CPU ×4. Le profil bureau mesure 1280 px. Rapports bruts dans les artefacts du job « Budgets publics ». Les budgets LCP 2 500 ms, FCP 1 800 ms, CLS 0,1, TTFB 800 ms et JS 450 Kio restent actifs.

| Route | LCP départ, bureau / mobile | CLS départ | JS départ |
| --- | ---: | ---: | ---: |
| Accueil | 192 / 596 ms | 0 | 174 097 octets |
| Connexion | 192 / 932 ms | 0 | 179 341 octets |
| Inscription professeur | 236 / 896 ms | 0 | 208 991 octets |

Départ mesuré sur `1d950ec`, Node 24, Chromium Playwright 153 sous Debian 13. Pour reproduire, lancer `next start` avec une origine loopback et `SITE_BASE`, puis `node scripts/recette-finale/performance-locale.mjs`. Le script `charge-publique.mjs` ajoute 48 GET par route, quatre clients et une limite de 10 s par requête. Il calcule la latence complète p50/p95 et les requêtes par seconde. Les pages d’inscription et de connexion se chargent localement sans base dans cette mesure.

Les mesures terrain, INP terrain, capacités d’un hébergement réel et volumes de données de plusieurs lycées restent hors de ce laboratoire. Le coût des requêtes scolaires doit être mesuré avec un jeu de données isolé et représentatif avant d’ajouter des index ou un cache.
