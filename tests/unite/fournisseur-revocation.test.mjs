import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import ts from "typescript";

// Le module de production est exécuté ; seules ses frontières de configuration
// et d'I/O sont remplacées. Aucun projet Supabase réel n'est contacté.
function fournisseur({ exploitation, authentification }) {
  const source = readFileSync(new URL("../../src/lib/fournisseur-supabase.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const dependances = {
    "server-only": {},
    "./config.ts": {},
    "./supabase-serveur.ts": {
      clientExploitation: () => exploitation,
      clientAuthentification: () => authentification,
    },
  };
  vm.runInNewContext(outputText, {
    exports, Date, URL,
    require(nom) {
      if (!(nom in dependances)) throw new Error(`Dépendance inattendue : ${nom}`);
      return dependances[nom];
    },
  });
  return new exports.FournisseurSupabase();
}

const jetons = {
  accessToken: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzeW50aGV0aXF1ZSJ9.c2lnbmF0dXJl",
  refreshToken: "rafraichissement-synthetique",
  expireLe: new Date("2030-01-01T00:00:00Z"),
  niveauAssurance: "aal1",
};

test("révocation fournisseur : le vrai SDK transmet le JWT utilisateur, jamais son UUID", async () => {
  let requete;
  const client = createClient("https://supabase.example.test", "cle-publiable-synthetique", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async (url, options) => {
      requete = { url: String(url), headers: new Headers(options.headers) };
      return new Response(null, { status: 204 });
    } },
  });
  await fournisseur({ exploitation: client }).revoquerSessions(jetons);
  assert.equal(requete.url, "https://supabase.example.test/auth/v1/logout?scope=global");
  assert.equal(requete.headers.get("authorization"), `Bearer ${jetons.accessToken}`);
});

test("révocation fournisseur : un refus Auth remonte sans révéler le jeton", async () => {
  const client = createClient("https://supabase.example.test", "cle-publiable-synthetique", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async () => new Response(JSON.stringify({ message: jetons.accessToken, code: "bad_jwt" }), {
      status: 401, headers: { "content-type": "application/json" },
    }) },
  });
  await assert.rejects(fournisseur({ exploitation: client }).revoquerSessions(jetons), (erreur) => {
    assert.match(erreur.message, /Revocation refusee/);
    assert.ok(!erreur.message.includes(jetons.accessToken));
    return true;
  });
});

test("reprise MFA : un facteur refusé au retrait ne produit pas de faux succès", async () => {
  const identite = fournisseur({ authentification: {
    auth: {
      setSession: async () => ({ error: null }),
      mfa: { unenroll: async () => ({ error: { code: "service_unavailable" } }) },
    },
  } });
  await assert.rejects(identite.retirerFacteur(jetons, "facteur-synthetique"), /Retrait du second facteur refuse/);
});

test("enrôlement MFA : une liste de facteurs indisponible ne signifie pas une liste vide", async () => {
  const identite = fournisseur({ authentification: {
    auth: {
      setSession: async () => ({ error: null }),
      mfa: { listFactors: async () => ({ data: null, error: { code: "service_unavailable" } }) },
    },
  } });
  await assert.rejects(identite.listerFacteurs(jetons), /Lecture des facteurs refusee/);
});
