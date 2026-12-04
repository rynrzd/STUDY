import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { codeStable } from "../recette/totp.mjs";

assert.equal(process.env.STUDY_ENV_ISOLE, "1");
assert.equal(process.env.APP_ENV, "recette");
const url = new URL(process.env.SUPABASE_URL);
assert.equal(url.protocol, "http:");
assert.ok(["127.0.0.1", "localhost"].includes(url.hostname), "Pile Auth jetable locale obligatoire");
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const service = createClient(url.href, process.env.SUPABASE_SECRET_KEY, options);
const usager = () => createClient(url.href, process.env.SUPABASE_PUBLISHABLE_KEY, options);
function reussi(resultat, contexte) {
  assert.ok(!resultat.error, contexte);
  return resultat.data;
}
const terrain = JSON.parse(await readFile("tests/.tmp/coffre-etablissement/terrain.json", "utf8"));
const client = usager();
reussi(await client.auth.signInWithPassword(terrain.comptes.admin), "Connexion de l’administrateur restauré");
const { id, totp } = reussi(await client.auth.mfa.enroll({
  factorType: "totp", friendlyName: `Recette ${randomBytes(8).toString("hex")}`,
}), "Enrôlement TOTP");
const invalide = await client.auth.mfa.challengeAndVerify({ factorId: id, code: "abcdef" });
assert.ok(invalide.error, "Le mauvais TOTP est refusé");
reussi(await client.auth.mfa.challengeAndVerify({ factorId: id, code: await codeStable(totp.secret) }), "Vérification TOTP");
assert.equal(reussi(await client.auth.mfa.getAuthenticatorAssuranceLevel(), "Assurance Auth").currentLevel, "aal2");
reussi(await client.auth.mfa.unenroll({ factorId: id }), "Nettoyage du facteur temporaire");
reussi(await client.auth.signOut({ scope: "local" }), "Fermeture de la session administrateur");
const eleve = reussi(await client.auth.signInWithPassword(terrain.comptes.eleve), "Connexion avec un autre compte");
assert.equal(eleve.user.id, terrain.comptes.eleve.id);
assert.equal(reussi(await client.auth.mfa.getAuthenticatorAssuranceLevel(), "Assurance élève").currentLevel, "aal1");

// generateLink retourne le véritable OTP de la pile locale sans envoyer de courriel.
for (const type of ["signup", "invite"]) {
  const email = `auth-${type}-${randomBytes(8).toString("hex")}@recette.test`;
  const password = `Recette!${randomBytes(22).toString("base64url")}`;
  const { properties } = reussi(await service.auth.admin.generateLink({ type, email, password }), "Génération locale du jeton");
  const otp = properties.email_otp;
  assert.match(otp, /^\d{6}$/u);
  const compte = usager();
  const verification = { email, type: type === "signup" ? "email" : "invite" };
  assert.ok((await compte.auth.verifyOtp({ ...verification, token: otp === "000000" ? "111111" : "000000" })).error);
  const verifie = reussi(await compte.auth.verifyOtp({ ...verification, token: otp }), "Validation du vrai OTP");
  assert.equal(verifie.user.email, email);
  assert.ok((await compte.auth.verifyOtp({ ...verification, token: otp })).error);
  reussi(await service.auth.admin.deleteUser(verifie.user.id), "Nettoyage du compte de recette");
}
console.log(JSON.stringify({ authentification: "GoTrue 2.199.0", mfaAal2: true, mauvaisTotpRefuse: true, changementDeCompteAal1: true,
  otpInscription: true, otpInvitation: true, mauvaisOtpRefuse: true, rejeuOtpRefuse: true, emailCapture: false }));
