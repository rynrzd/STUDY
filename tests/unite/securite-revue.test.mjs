import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { z } from 'zod';
import * as decompression from '../../src/lib/decompression-office.ts';
import * as formats from '../../src/lib/formats-documents.ts';
import { docx } from './fabriquer-documents.ts';
import { formulaireBorne } from '../../src/lib/corps-borne.ts';

// Exécute les vrais modules TS, seules les frontières I/O sont remplacées.
function charger(path, dependances, contexte = {}) {
  const source = readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }, fileName: path });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: (nom) => {
    if (!(nom in dependances)) throw new Error(`Dépendance inattendue : ${nom}`);
    return dependances[nom];
  }, Buffer, URL, console: { error() {} }, process, ...contexte });
  return exports;
}
function depotPour(error) {
  return charger('src/lib/depot-authentification.ts', {
    'server-only': {}, './chiffrement.ts': {}, './authentification.ts': {},
    './supabase-serveur.ts': { clientExploitation: () => ({ rpc: async () => ({ error }) }) },
  }).DepotSupabase;
}
test('une révocation refusée par la base remonte à l’appelant', async () => {
  const Depot = depotPour({ code: 'DB_UNAVAILABLE' });
  await assert.rejects(new Depot().revoquerSessions('test', 'test'), /révocation/);
  await assert.rejects(new Depot().revoquerSession(Buffer.alloc(32), 'test'), /révocation/);
});
for (const scenario of [
  { label: 'succès fournisseur local', partout: false, error: null, personne: { profileId: 'test' }, fin: '1' },
  { label: 'panne du fournisseur', partout: true, error: null, erreurFournisseur: true, personne: { profileId: 'test' }, fin: 'locale' },
  { label: 'succès global', partout: true, error: null, personne: { profileId: 'test' }, fin: 'partout' },
  { label: 'panne globale', partout: true, error: { code: 'DB_UNAVAILABLE' }, personne: { profileId: 'test' }, fin: 'locale' },
  { label: 'session introuvable', partout: true, error: null, personne: null, fin: 'locale' },
  { label: 'panne révocation simple', partout: false, error: { code: 'DB_UNAVAILABLE' }, personne: null, fin: 'locale' },
  { label: 'succès simple', partout: false, error: null, personne: null, fin: '1' },
]) {
  test(`déconnexion : ${scenario.label}, suppression locale toujours effectuée`, async () => {
    const cookies = [];
    const portees = [];
    const { POST } = charger('src/app/deconnexion/route.ts', {
      'next/server': { NextResponse: { redirect: (url, status) => ({ url: String(url), status, cookies: { set: (...args) => cookies.push(args) }, headers: new Headers() }) } },
      '@/lib/depot-authentification': { DepotSupabase: depotPour(scenario.error) },
      '@/lib/session': { cookieSessionSupprime: () => ({ name: 'session', secure: true }), empreinteJeton: () => Buffer.alloc(32), NOM_COOKIE_SESSION: 'session' },
      '@/lib/session-serveur': { sessionIdentification: async () => scenario.personne, jetonsDe: async () => ({ expireLe: new Date(Date.now()+60_000) }) },
      '@/lib/corps-borne': { formulaireBorne },
      '@/lib/fournisseur-supabase': { FournisseurSupabase: class {
        async revoquerSessions(_jetons, portee) {
          portees.push(portee);
          if (scenario.erreurFournisseur) throw new Error('indisponible');
        }
      } },
    });
    const body = new URLSearchParams({partout: scenario.partout ? 'oui' : 'non'});
    const response = await POST(new Request('https://example.test/deconnexion', { method:'POST', headers:{cookie:'session=opaque'}, body }));
    assert.deepEqual(portees, scenario.personne ? [scenario.partout ? 'global' : 'local'] : []);
    assert.equal(response.url, `https://example.test/connexion?fin=${scenario.fin}`);
    assert.equal(cookies[0][2].maxAge, 0);
    assert.equal(response.headers.get('Clear-Site-Data'), '"cache", "storage"');
  });
}
function worker() {
  const handlers = {}, stored = new Map([['study-hors-ligne-v1', new Map([['/app/hors-ligne', new Response('COMPTE A')]])], ['autre-app', new Map()]]);
  let offline = false, response, claimed = false;
  const waits = [];
  const caches = {
    keys: async () => [...stored.keys()], delete: async (k) => stored.delete(k),
    open: async (k) => {
      if (!stored.has(k)) stored.set(k, new Map());
      return { match: async (r) => stored.get(k).get(r.url ?? r), put: async (r, v) => stored.get(k).set(r.url ?? r, v) };
    },
  };
  vm.runInNewContext(readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8'), {
    self: { location: { origin: 'https://example.test' }, addEventListener: (k, f) => handlers[k] = f, skipWaiting: async () => {}, clients: { claim: async () => { claimed = true; } } },
    caches, URL, Response, fetch: async () => { if (offline) throw Error('offline'); return new Response('COMPTE B'); },
  });
  return { handlers, stored, get claimed() { return claimed; }, offline: () => { offline = true; },
    async fetch(path, mode = 'navigate', method = 'GET') {
      response = undefined;
      handlers.fetch({ request: { method, url: `https://example.test${path}`, mode }, respondWith: (p) => response = p, waitUntil: (p) => waits.push(p) });
      const r = await response; await Promise.all(waits); return r;
    },
  };
}
test('activation du worker : anciens caches Study purgés, autres applications conservées', async () => {
  const w = worker(); let done;
  w.handlers.activate({ waitUntil: p => done = p }); await done;
  assert.equal(w.stored.has('study-hors-ligne-v1'), false);
  assert.equal(w.stored.has('autre-app'), true);
  assert.equal(w.claimed, true);
});
test('HTML connecté jamais stocké ; secours neutre ; API et mutations non interceptées', async () => {
  const w = worker();
  assert.equal(await (await w.fetch('/app/hors-ligne')).text(), 'COMPTE B');
  assert.equal(w.stored.size, 2, 'aucun nouveau cache HTML');
  w.offline();
  const response = await w.fetch('/app/hors-ligne');
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /COMPTE [AB]/);
  const connexion = await w.fetch('/connexion');
  assert.equal(connexion.status, 503);
  assert.doesNotMatch(await connexion.text(), /COMPTE [AB]/);
  assert.equal(await w.fetch('/api/v1/etat'), undefined);
  assert.equal(await w.fetch('/documents/identifiant-synthetique'), undefined);
  assert.equal(await w.fetch('/deconnexion', 'navigate', 'POST'), undefined);
  assert.equal(await w.fetch('/api/v6/recherche', 'cors'), undefined);
});
test('aucune ressource publique n’est enregistrée dans Cache Storage', async () => {
  const w = worker();
  assert.equal(await w.fetch('/_next/static/chunk.js', 'cors'), undefined);
  assert.equal(await w.fetch('/fonts/manrope.woff2', 'cors'), undefined);
  assert.deepEqual([...w.stored.keys()], ['study-hors-ligne-v1', 'autre-app']);
});
test('la limite pièce laisse une marge de transport multipart sous 4,5 MB', async () => {
  const { TAILLE_MAX_PIECE, CORPS_MAX_PIECE } = await import('../../src/lib/v6/limites-pieces.ts');
  const body = new FormData(); body.set('fichier', new File([new Uint8Array(TAILLE_MAX_PIECE)], 'cours.pdf'));
  const bytes = await new Request('https://example.test', { method: 'POST', body }).arrayBuffer();
  assert.ok(bytes.byteLength < CORPS_MAX_PIECE);
  assert.ok(CORPS_MAX_PIECE < 4_500_000);
});

test("un envoi en attente reste lié à l’auteur affiché dans l’onglet", async () => {
  const moi = '00000000-0000-4000-8000-000000000001';
  const autre = '00000000-0000-4000-8000-000000000002';
  const requetes = [];
  const { envoyerMessage } = charger('src/app/app/messagerie/actions.ts', {
    'next/cache': {}, zod: {z},
    '@/lib/v6/contexte': { idRequete: () => 'fictif', contexteApp: async () => ({ jeton: 'fictif', personne: { profileId: moi } }) },
    '@/lib/v6/erreurs': {}, '@/lib/v6/messagerie': {},
    '@/lib/supabase-serveur': {clientUtilisateur: () => ({rpc: async nom => {
      requetes.push(nom);
      return {data:[{id:'message',created_at:'2026-12-01'}],error:null};
    }})},
  });
  const message = {salon:moi, clientId:moi, corps:'message fictif', parent:null, lecon:null, exercice:null, accuse:false, kind:'message'};
  assert.equal((await envoyerMessage({...message, auteurAttendu:autre})).ok, false);
  assert.equal(requetes.length, 0);
  assert.equal((await envoyerMessage({...message, auteurAttendu:moi})).ok, true);
  assert.deepEqual(requetes, ['salon_envoyer']);
});

test("un document Word de recette est refusé pour un message avant toute écriture", async () => {
  const { deposerPieceJointe } = charger("src/lib/documents.ts", {
    "node:crypto": {}, "server-only": {}, "./formats-documents.ts": formats,
    "./decompression-office.ts": decompression,
    "./supabase-serveur.ts": {
      clientUtilisateur: () => assert.fail("réservation inattendue"),
      clientExploitation: () => assert.fail("écriture de stockage inattendue"),
    },
  });
  const fichier = new File([docx([{ texte: "Exercice fictif" }])], "exercice.docx", {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const resultat = await deposerPieceJointe({ genre: "message", fichier });
  assert.equal(resultat.etat, "refus");
  assert.match(resultat.message, /Dans un salon/);
});

test("les anciennes copies migrent seulement pour leur propriétaire sur un appareil autorisé", () => {
  const entrees = new Map();
  const stockage = {
    get length() { return entrees.size; },
    key: i => [...entrees.keys()][i], getItem: cle => entrees.get(cle) ?? null,
    setItem: (cle, valeur) => entrees.set(cle, valeur), removeItem: cle => entrees.delete(cle),
  };
  const { GardienBrouillons } = charger("src/components/study/connexion/NettoyageLocal.tsx", {
    "react/jsx-runtime": { jsx: (_composant, props) => props.value },
    react: { createContext: () => ({}), useState: initialiser => initialiser() },
  }, { window: { localStorage: stockage, sessionStorage: stockage } });
  const monter = (proprietaire, copiesAutorisees) => GardienBrouillons({ proprietaire, copiesAutorisees });
  entrees.set("study-proprietaire", "Alice");
  entrees.set("study-hors-ligne-v1", "séance fictive");
  assert.equal(monter("Alice", true), "Alice");
  assert.equal(entrees.get("study-hors-ligne-v2:Alice"), "séance fictive");
  assert.equal(entrees.has("study-hors-ligne-v1"), false);
  entrees.set("study-eval-Alice-copie", "réponse fictive");
  assert.equal(monter("Alice", false), null);
  assert.deepEqual([...entrees.keys()], ["study-proprietaire"]);
  entrees.set("study-hors-ligne-v1", "ancienne séance");
  assert.equal(monter("Bilal", true), "Bilal");
  assert.deepEqual([...entrees], [["study-proprietaire", "Bilal"]]);
});
