# Recette connectée locale uniquement

Node 24, dépendances du site et du module, Chromium, Supabase CLI 3.5.0. Ne jamais utiliser un projet Supabase distant ou des comptes réels. Les scripts refusent les hôtes hors `127.0.0.1` et un jeu de profils ne correspondant pas aux 13 fixtures du dépôt.

1. Préparer une pile Supabase jetable dans `tests/.tmp/plugin-stack` (`project_id = "avecstudy-plugin-103"`, API 54321, DB 54322, PostgreSQL 17). Désactiver SMTP et stockage pour cette recette. Exclure les services inutilisés : realtime, storage-api, mailpit, imgproxy, postgres-meta, studio, edge-runtime, logflare, vector et supavisor. Utiliser un réseau de test dont les ports publiés sont liés à `127.0.0.1`.
2. Si le driver Docker est `vfs`, `image-compacte.py` peut préparer une archive PostgreSQL aplatie à partir du digest officiel. Il exige un binaire `crane` vérifié et ne charge ni ne pousse l’image lui-même. Voir le digest et l’adaptation exacte dans la preuve Docker. L’adaptation `Dockerfile.gotrue`/`wget-loopback` est réservée à l’environnement dont le proxy casse les sondes BusyBox locales ; ne pas ignorer les healthchecks.
3. Sauver `supabase status --workdir tests/.tmp/plugin-stack -o json` dans `tests/.tmp/plugin-stack-status.json` avec permissions 600, sans l’afficher. Depuis la racine, lancer `node integrations/chatgpt/scripts/recette/preparer.mjs`. Le script refuse de remplacer une configuration existante. Les clés et certificats sont temporaires et ignorés par Git.
4. Appliquer les migrations exclusivement locales : `node --env-file=tests/.tmp/plugin-recette.env scripts/migrations.mjs --appliquer`. Construire le site et le module une fois : `npm run build`, puis `npm run build --prefix integrations/chatgpt`.
5. Depuis la racine :

```sh
NODE_EXTRA_CA_CERTS="$PWD/tests/.tmp/plugin-tls/cert.pem" \
node --env-file=tests/.tmp/plugin-recette.env --conditions=react-server \
integrations/chatgpt/scripts/recette/connectee.mjs
```

La première exécution demande une base sans profils, puis importe les fixtures du dépôt. `--reprendre` autorise explicitement la réutilisation de cette seule base fictive et le renouvellement des mots de passe des trois identités fixes. Le test démarre et arrête ses serveurs Next/MCP/TLS/Chromium. Il conserve la base pour inspection, et écrit rapport/captures sans jetons dans `docs/chatgpt-plugin/preuves/recette-connectee`.

Les requêtes API et MCP, l’Auth, le consentement, les RPC et les comptages SQL sont réels. La réponse de redirection OAuth est interceptée avant le réseau extérieur. Le callback et le client sont des fixtures, le certificat local est accepté dans Chromium : cette recette ne prouve pas une installation ou un OAuth natifs ChatGPT. Voir `docs/chatgpt-plugin/VALIDATIONS-RESTANTES.md` pour les limites et la compatibilité des branches.

Ne pas versionner `.env`, clés, certificats, exports Auth ou logs bruts. Nettoyer par noms/labels de test après inventaire ; aucun `prune --volumes` global.
