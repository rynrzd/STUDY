import { writeFile } from "node:fs/promises";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";

const urls = [...new Set(RESSOURCES_BANQUE.map((r) => r.source))];
const resultats = [];
for (let i = 0; i < urls.length; i += 3) {
  resultats.push(...await Promise.all(urls.slice(i, i + 3).map(async (url) => {
    if (new URL(url).hostname !== "eduscol.education.gouv.fr") throw new Error("Source hors domaine institutionnel");
    try {
      const reponse = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      const html = await reponse.text();
      const titre = html.match(/<title[^>]*>([\s\S]*?)<\/title>/iu)?.[1]?.replace(/\s+/gu, " ").trim() ?? "";
      return { url, destination: reponse.url, statut: reponse.status, titre };
    } catch (e) { return { url, statut: "non vérifié", erreur: e.message }; }
  })));
}
await writeFile(new URL("../../docs/recette-finale/preuves/sources.json", import.meta.url),
  JSON.stringify({ date: new Date().toISOString(), limite: "Disponibilité HTTP et titre uniquement ; aucune validation disciplinaire des fiches.", resultats }, null, 2));
console.log(JSON.stringify({ sources: resultats.length, disponibles: resultats.filter((r) => r.statut === 200).length,
  aVerifier: resultats.filter((r) => r.statut !== 200) }));
if (resultats.some((r) => r.statut !== 200)) process.exitCode = 1;
