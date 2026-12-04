import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

test("le corpus de recherche conserve son identité avec des fichiers CRLF", () => {
  const dossier = mkdtempSync(join(tmpdir(), "avecstudy-recherche-"));
  try {
    const script = fileURLToPath(new URL("../../scripts/pedagogie-adaptative/recherche.mjs", import.meta.url));
    const sortie = execFileSync(process.execPath, ["--conditions=react-server", script, "portabilite"], { cwd: dossier, encoding: "utf8" });
    const bilan = JSON.parse(sortie.split(/\r?\n/u)[0]);
    assert.equal(bilan.corpusSha256, "3c16bc72703f7c2cf76f6c3061a1cb288a683c2fc362f24523b51878b028b221");
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
});
