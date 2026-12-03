import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const exercices = PARCOURS_BANQUE.flatMap((p) => p.exercices).filter((e) => e.id.includes("-revision-nsi-"));
const resultat = spawnSync(process.platform === "win32" ? "python" : "python3", [fileURLToPath(new URL("algorithmes-nsi.py", import.meta.url))], {
  input: JSON.stringify(exercices), encoding: "utf8", timeout: 30_000,
  env: { ...process.env, PYTHONIOENCODING: "utf-8" },
});
if (resultat.error || resultat.status !== 0) {
  console.error(resultat.error?.message ?? resultat.stderr);
  process.exitCode = 1;
} else {
  const rapport = { date: new Date().toISOString(), ...JSON.parse(resultat.stdout) };
  const dossier = new URL("../../docs/recette-finale/preuves/reprise/", import.meta.url);
  await mkdir(dossier, { recursive: true });
  await writeFile(new URL("algorithmes-nsi.json", dossier), JSON.stringify(rapport, null, 2));
  console.log(`${rapport.reussis} contrôles Python/SQL réussis, ${rapport.echecs} échec.`);
}
