# Performances

Le protocole de #102 est conservé. Chaque scénario recharge trois fois un build de production local, avec un contexte neuf. Le profil mobile 390 px ajoute 150 ms de latence, 200 Kio/s en réception et un ralentissement CPU ×4. Le profil bureau mesure 1280 px. Rapports bruts dans les artefacts du job « Budgets publics ». Les budgets LCP 2 500 ms, FCP 1 800 ms, CLS 0,1, TTFB 800 ms et JS 450 Kio restent actifs.

Les builds `1d950ec` et `4b24814` sont mesurés successivement sur la même machine (Node 24, Chromium Playwright 153 sous Debian 13). Les 18 observations par build et les mesures de charge sont disponibles dans les rapports [de départ](preuves/performance-depart.json) et [#106](preuves/performance-106.json). Le [job CI sur 4b24814](https://github.com/rynrzd/STUDY/actions/runs/47219237472/job/144656771566) confirme les six budgets et les trois moteurs PWA.

| Route | LCP départ, bureau / mobile | LCP #106, bureau / mobile | JS départ → #106 |
| --- | ---: | ---: | ---: |
| Accueil | 192 / 484 ms | 124 / 588 ms | 174 097 → 174 200 octets |
| Connexion | 120 / 856 ms | 144 / 880 ms | 179 343 → 179 438 octets |
| Inscription professeur | 172 / 896 ms | 168 / 848 ms | 208 992 → 209 198 octets |

CLS mesuré à 0 pour les six scénarios des deux builds. Pour reproduire, lancer `next start` avec une origine loopback et `SITE_BASE`, puis `node scripts/recette-finale/performance-locale.mjs`.

| Route | p50 / p95 départ | p50 / p95 #106 |
| --- | ---: | ---: |
| Accueil | 37 / 59 ms | 43 / 70 ms |
| Connexion | 61 / 80 ms | 66 / 110 ms |
| Inscription professeur | 55 / 142 ms | 57 / 92 ms |

Le script `charge-publique.mjs` envoie 48 GET par route via quatre clients, avec un délai maximal de 10 s par requête. Le build s’exécute sans base pendant ces mesures. L’accueil mobile et le p95 de connexion ont augmenté dans ce passage. L’inscription mobile et son p95 ont diminué. Ces écarts ne montrent pas une accélération générale.

Les mesures terrain, INP terrain, capacités d’un hébergement réel et volumes de données de plusieurs lycées restent hors de ce laboratoire. Le coût des requêtes scolaires doit être mesuré avec un jeu de données isolé et représentatif avant d’ajouter des index ou un cache.
