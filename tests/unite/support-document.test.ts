import { test } from "node:test";
import assert from "node:assert/strict";
import { supportDepuisDocument } from "../../src/lib/revision/support-document.ts";
import { relireDocument, type DocumentCours } from "../../src/lib/document-cours.ts";
const source: DocumentCours = { version:1, format:"pdf", titre:"Mesures électriques", blocs:[
  {type:"titre",niveau:1,texte:"La loi d'Ohm",origine:{page:1}},
  {type:"encadre",intitule:"Définition",texte:"La loi d'Ohm relie U = R × I. Une résistance de 10 Ω sous 0,35 A reçoit 3,5 V.",origine:{page:1}},
  {type:"paragraphe",texte:"Attention : les unités doivent être des volts, des ohms et des ampères.",origine:{page:1}},
  {type:"image",fileId:null,alt:"Circuit",origine:{page:1}},
],rapport:{pagesLues:1,blocsExtraits:4,imagesConservees:0,alertes:[]}};
test("support dérivé fidèle aux extraits, source intacte, activités explicites et validation requise", () => {
  const avant=JSON.stringify(source); const support=supportDepuisDocument(source,"revision-fictive");
  assert.ok(support); assert.equal(JSON.stringify(source),avant);
  assert.ok(relireDocument(support));
  const texte=JSON.stringify(support);
  assert.ok(texte.includes(source.blocs[1]!.type === "encadre" ? source.blocs[1]!.texte : "invalide"));
  assert.ok(texte.includes("page 1")); assert.ok(texte.includes("Propositions d'activités à relire"));
  assert.ok(support.rapport.alertes.some(a=>a.gravite==="verifier"));
  assert.equal(support.blocs.some(b=>b.type==="image"),false);
});
test("document vide, image seule et fragments bruts : aucun support simulé", () => {
  for(const blocs of [[],[source.blocs[3]!],[{type:"brut" as const,texte:"illisible"}]]) assert.equal(supportDepuisDocument({...source,blocs},"r"),null);
});
