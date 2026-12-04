import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { RESSOURCES_BANQUE, affectationsDeLaBanque, ressourcesPour, cleMatiereBanque } from "../../src/lib/banque-informations.ts";
const lignes = async nom => (await readFile(new URL(`../../tests/fixtures/pedagogie-adaptative/${nom}.tsv`, import.meta.url), "utf8")).trim().split(/\r?\n/u).map(l => l.split("|"));
const positifs = (await lignes("recherche")).flatMap(([id, classe, ...queries]) => {
  const fiche = RESSOURCES_BANQUE.find(r => r.id === id);
  if (!fiche) throw new Error(`Annotation inconnue : ${id}`);
  return queries.map(requete => ({ matiere: fiche.matiere, classe, requete, attendus: [id] }));
});
const negatifs = (await lignes("refus")).map(([matiere, classe, requete]) => ({ matiere, classe, requete, attendus: [] }));
const corpus = [...positifs, ...negatifs];
if (corpus.length !== 200 || new Set(corpus.map(c => `${c.matiere}/${c.classe}/${c.requete}`)).size !== 200) throw new Error("200 requêtes distinctes requises");
const empreinte = createHash("sha256").update(JSON.stringify(corpus)).digest("hex");
const resultats = corpus.map((cas, i) => {
  const [banque] = affectationsDeLaBanque([cas.matiere], [], [{ matiere: cas.matiere, classe: cas.classe }]);
  const depart = performance.now();
  const trouves = ressourcesPour(banque, cas.requete);
  const ids = trouves.map(r => r.id);
  const repondable = cas.attendus.length > 0;
  return { ...cas, id: i + 1, trouves: ids.slice(0, 5), ms: performance.now() - depart,
    horsMatiere: trouves.some(r => cleMatiereBanque(r.matiere) !== cleMatiereBanque(cas.matiere)),
    top1: repondable ? cas.attendus.includes(ids[0]) : ids.length === 0,
    top3: repondable ? ids.slice(0, 3).some(id => cas.attendus.includes(id)) : ids.length === 0 };
});
const repondables = resultats.filter(r => r.attendus.length);
const refus = resultats.filter(r => !r.attendus.length);
const rapport = { corpusSha256: empreinte, date: new Date().toISOString(), repondables: repondables.length,
  top1: repondables.filter(r => r.top1).length / repondables.length,
  top3: repondables.filter(r => r.top3).length / repondables.length,
  refus: refus.length, refusCorrects: refus.filter(r => r.top1).length,
  horsMatiere: resultats.filter(r => r.horsMatiere).length, resultats };
const phase = process.argv[2] ?? "courant";
if (!/^[a-z-]+$/.test(phase)) throw new Error("Phase invalide");
await mkdir("docs/pedagogie-adaptative/preuves", { recursive: true });
await writeFile(`docs/pedagogie-adaptative/preuves/recherche-${phase}.json`, JSON.stringify(rapport, null, 2) + "\n");
console.log(JSON.stringify({ ...rapport, resultats: undefined }));
console.log("Erreurs :", resultats.filter(r => !r.top1).map(r => ({ id: r.id, q: r.requete, attendus: r.attendus, trouves: r.trouves })));

// Budgets de réception sur le corpus gelé ; aucune modification des annotations.
assert.ok(rapport.top1 >= 0.90, `top-1 insuffisant : ${rapport.top1}`);
assert.ok(rapport.top3 >= 0.95, `top-3 insuffisant : ${rapport.top3}`);
assert.equal(rapport.refusCorrects, rapport.refus, "les sujets absents restent refusés");
assert.equal(rapport.horsMatiere, 0, "aucun résultat ne traverse les matières");
