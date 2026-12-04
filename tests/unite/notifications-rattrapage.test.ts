import assert from "node:assert/strict";
import { test } from "node:test";
import { notifications } from "../../src/lib/v6/eleve.ts";

for (const cas of ["rattrapage", "lecture seule", "rattrapage refusé"] as const) {
  test(`notifications élève : ${cas}`, async (t) => {
    const noms = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY"] as const;
    const avant = noms.map((nom) => process.env[nom]);
    Object.assign(process.env, {
      SUPABASE_URL: "https://notifications.example.test",
      SUPABASE_PUBLISHABLE_KEY: "publique-synthetique-pour-test",
      SUPABASE_SECRET_KEY: "privee-synthetique-jamais-utilisee",
    });
    t.after(() => noms.forEach((nom, i) => { if (avant[i] === undefined) delete process.env[nom]; else process.env[nom] = avant[i]; }));
    const appels: string[] = [];
    const intercepter = t.mock.method(globalThis, "fetch", async (input: string | URL | Request, options?: RequestInit) => {
      const requete = new Request(input, options);
      const url = new URL(requete.url);
      assert.equal(url.origin, "https://notifications.example.test");
      assert.equal(requete.headers.get("authorization"), "Bearer jeton-eleve-synthetique");
      assert.notEqual(requete.headers.get("apikey"), process.env.SUPABASE_SECRET_KEY);
      appels.push(url.pathname);
      if (url.pathname.endsWith("/rpc/nouveautes_rattraper")) {
        assert.equal(requete.method, "POST");
        return new Response(JSON.stringify(cas === "rattrapage refusé" ? { code: "42501", message: "refus synthétique" } : null), {
          status: cas === "rattrapage refusé" ? 403 : 200, headers: { "content-type": "application/json" },
        });
      }
      assert.equal(url.pathname, "/rest/v1/nouveautes");
      assert.equal(url.searchParams.get("lu_le"), "is.null");
      assert.equal(url.searchParams.get("limit"), "6");
      return new Response(JSON.stringify([{ id: "notification-test", genre: "devoir_publie", objet: "devoir-test", contexte: { titre: "Devoir synthétique" }, created_at: "2026-12-04T10:00:00Z", lu_le: null }]), { headers: { "content-type": "application/json" } });
    });
    t.after(() => intercepter.mock.restore());
    const resultat = await notifications("jeton-eleve-synthetique", { limite: 6, nonLuesSeulement: true, rattrapage: cas !== "lecture seule" });
    assert.deepEqual(appels, cas === "lecture seule" ? ["/rest/v1/nouveautes"] : ["/rest/v1/rpc/nouveautes_rattraper", "/rest/v1/nouveautes"]);
    assert.equal(resultat?.[0]?.objet, "devoir-test", "la lecture suit le rattrapage, y compris si celui-ci est refusé");
    assert.equal(resultat?.[0]?.luLe, null);
  });
}
