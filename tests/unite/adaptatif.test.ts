import assert from "node:assert/strict";
import test from "node:test";
import { choisirActivites, evidenceNotion, notionAProposer, retardRevision, type Observation, type Activite } from "../../src/lib/revision/adaptatif.ts";
const maintenant = Date.parse("2026-12-03T12:00:00Z");
const observation = (id: string, correct: boolean | null, autres: Partial<Observation> = {}): Observation => ({ id, versionId: id, notionId: "n", correct, aide: false, difficulte: 2, date: "2026-12-01T12:00:00Z", ...autres });
const activite = (versionId: string, autres: Partial<Activite> = {}): Activite => ({ versionId, exerciceId: versionId, notionId: "n", kind: "qcm", difficulte: 1, ...autres });

test("démarrage, rédaction, abandons : aucune erreur ou maîtrise inventée", () => {
  assert.equal(evidenceNotion([], maintenant).maitrise, null);
  const e = evidenceNotion([observation("texte", null)], maintenant);
  assert.equal(e.evaluees, 0); assert.equal(e.nonEvaluees, 1);
  assert.equal(e.erreurs, 0); assert.equal(e.incertitude, "pas_evalue");
});
test("deux réussites sans aide augmentent la difficulté, une erreur la réduit", () => {
  assert.equal(evidenceNotion([observation("a", true), observation("b", true)], maintenant).difficulteConseillee, 3);
  assert.equal(evidenceNotion([observation("a", true, { aide: true }), observation("b", true)], maintenant).difficulteConseillee, 2);
  assert.equal(evidenceNotion([observation("a", false)], maintenant).difficulteConseillee, 1);
});
test("doublons, dates invalides/futures, ordre, incertitude et récence", () => {
  const observations = [observation("a", false), observation("b", true), observation("c", true), observation("d", true)];
  assert.deepEqual(evidenceNotion(observations, maintenant), evidenceNotion([...observations].reverse().concat(observations), maintenant));
  assert.equal(evidenceNotion([observation("a", true, { date: "invalide" }), observation("b", false, { date: "2027-01-01" })], maintenant).evaluees, 0);
  assert.equal(evidenceNotion(observations, maintenant).incertitude, "moderee");
  assert.equal(evidenceNotion(observations.map(o => ({ ...o, date: "2026-09-01" })), maintenant).incertitude, "forte");
});
test("séance bornée, inédits, pause, entrelacement et épuisement sans boucle", () => {
  const activites = [activite("a"), activite("b"), activite("c", { notionId: "m" }), activite("d", { difficulte: 2 })];
  assert.deepEqual(choisirActivites(activites, [], maintenant, 5).map(a => a.versionId), ["a", "c"]);
  assert.equal(choisirActivites([activite("a"), activite("a")], [], maintenant, 20).length, 1);
  assert.equal(choisirActivites(activites, [observation("a", false, { date: "2026-12-03T11:50:00Z" })], maintenant, 20).some(a => a.versionId === "a"), false);
  assert.equal(choisirActivites([], [], maintenant, 10).length, 0);
});
test("échéance civile Paris aux changements d'heure et de jour", () => {
  assert.equal(retardRevision("2026-12-03", Date.parse("2026-12-03T23:30:00Z")), 1);
  assert.equal(retardRevision("2026-10-24", Date.parse("2026-10-25T12:00:00Z")), 1);
  assert.equal(retardRevision("2026-12-04", maintenant), 0);
});
test("notion consolidée : revient à échéance, respecte le refus et repart après changement de contenu",()=>{
  const etat={statut:"consolide",prochaine:"2026-12-03",rappels:true};
  assert.equal(notionAProposer(etat,4,maintenant),true);
  assert.equal(notionAProposer({...etat,prochaine:"2026-12-04"},4,maintenant),false);
  assert.equal(notionAProposer({...etat,rappels:false},4,maintenant),false);
  assert.equal(notionAProposer({...etat,prochaine:"2026-12-04"},0,maintenant),true);
});
test("propriétés déterministes sur des historiques synthétiques variés", () => {
  for (let graine = 0; graine < 80; graine++) {
    const obs = Array.from({ length: graine % 13 }, (_, i) => observation(String(i), (graine + i) % 3 === 0 ? null : i % 2 === 0, { difficulte: (i % 3 + 1) as 1 | 2 | 3 }));
    const e = evidenceNotion(obs, maintenant);
    assert.ok(e.maitrise === null || e.maitrise >= 0 && e.maitrise <= 1);
    assert.ok(e.erreurs <= e.evaluees && e.evaluees <= 8);
    const activites = Array.from({ length: 20 }, (_, i) => activite(String(i), { notionId: String(i % 3) }));
    for (const duree of [5, 10, 20] as const) {
      const choix = choisirActivites(activites, obs, maintenant, duree);
      assert.ok(choix.length <= (duree === 5 ? 2 : duree === 10 ? 5 : 10));
      assert.equal(new Set(choix.map(a => a.exerciceId)).size, choix.length);
      assert.deepEqual(choix, choisirActivites([...activites].reverse(), obs, maintenant, duree));
    }
  }
});
test("l'historique borné par notion conserve le cooldown et le compte exact par version",()=>{
  const a=activite("ancien",{essais:9,derniereTentative:"2026-12-03T11:50:00Z"});
  assert.deepEqual(choisirActivites([a],[],maintenant,5),[]);
  assert.deepEqual(choisirActivites([{...a,derniereTentative:"2026-12-01T10:00:00Z"},activite("neuf")],[],maintenant,5).map(a=>a.versionId),["neuf","ancien"]);
});
