import { readFileSync, writeFileSync } from "node:fs";
// Le statut de démarrage peut contenir des clés locales : ne publier que les
// lignes de diagnostic, sans identifiants, chaînes de connexion ou JWT.
const lignes = readFileSync("tests/.tmp/supabase-start.log", "utf8").split(/\r?\n/u)
  .filter((ligne) => /error|failed|invalid|unhealthy|unknown|not found|denied|fatal|timeout/iu.test(ligne))
  .filter((ligne) => !/secret|password|api.?key|service.?role|authorization/iu.test(ligne))
  .map((ligne) => ligne.replace(/eyJ[A-Za-z0-9_.-]+/gu, "[JWT supprimé]")
    .replace(/postgres(?:ql)?:\/\/[^\s]+/gu, "[connexion supprimée]")
    .replace(/([?&](?:token|key)=)[^\s&]+/giu, "$1[secret supprimé]"));
const diagnostic = lignes.slice(-80).join("\n") || "La pile n'a pas démarré ; aucun diagnostic expurgé disponible.";
writeFileSync("tests/.tmp/rapports/pile-echec.txt", diagnostic + "\n");
console.error(diagnostic);
