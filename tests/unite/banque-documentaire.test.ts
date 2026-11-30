import assert from "node:assert/strict";
import { mock } from "node:test";
import test from "node:test";
import { correspondAuSujet, extraireDocumentDocumentaire } from "../../src/lib/banque-documentaire.ts";
import { chercherDocumentsPublics } from "../../src/lib/banque-documentaire-serveur.ts";

const extrait = "Rotterdam est une ville portuaire des Pays-Bas, située dans la province de Hollande-Méridionale. " +
  "Son port est connecté au réseau fluvial et logistique européen. Les infrastructures maritimes et les " +
  "liaisons avec l'arrière-pays permettent de nombreux échanges internationaux, dans un espace transformé par l'industrie.";

test("la recherche libre de Rotterdam accepte une notice correspondante, mais pas un résultat parasite", () => {
  assert.equal(correspondAuSujet("Rotterdam", "Rotterdam", "Ville portuaire des Pays-Bas"), true);
  assert.equal(correspondAuSujet("Rotterdam", "Napoléon", "Empereur français"), false);
  assert.equal(correspondAuSujet("Rotterdam", "Liste de villes Rotterdam", "liste"), false);
  assert.equal(correspondAuSujet("Rotterdam", "Rotterdam (homonymie)", "Page d'homonymie"), false);
});

test("un document externe est identifié, attribuable, limité, et ne fait pas confiance à une URL fournie", () => {
  const document = extraireDocumentDocumentaire("Rotterdam", {
    type: "standard", title: "Rotterdam", description: "Ville portuaire des Pays-Bas",
    extract: `${extrait} ${"Une phrase documentaire répétée. ".repeat(150)}`,
    content_urls: { desktop: { page: "https://example.net/truc" } },
  });
  assert.ok(document);
  assert.equal(document.url, "https://fr.wikipedia.org/wiki/Rotterdam");
  assert.equal(document.licence, "CC BY-SA 4.0");
  assert.equal(document.texte.length, 3600);
  assert.equal(extraireDocumentDocumentaire("Rotterdam", { type: "standard", title: "Paris", extract: extrait }), null);
  assert.equal(extraireDocumentDocumentaire("Rotterdam", { type: "disambiguation", title: "Rotterdam", extract: extrait }), null);
  assert.equal(extraireDocumentDocumentaire("Rotterdam", { type: "standard", title: "Rotterdam", extract: "Trop court" }), null);
});

test("aucune recherche externe quand le champ est vide ou trop court", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => { throw new Error("Il ne faut pas appeler le réseau"); });
  try {
    assert.deepEqual(await chercherDocumentsPublics(""), []);
    assert.deepEqual(await chercherDocumentsPublics("a"), []);
    assert.deepEqual(await chercherDocumentsPublics("xx\nrequête"), []);
    assert.equal(fetchMock.mock.callCount(), 0);
  } finally {
    fetchMock.mock.restore();
  }
});

test("recherche volontaire : API Wikipédia uniquement, filtre les résultats et n'envoie que le mot saisi", async () => {
  const urls: string[] = [];
  const fetchMock = mock.method(globalThis, "fetch", async (input: string | URL | Request) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("/search/page")) return new Response(JSON.stringify({ pages: [
      { key: "Rotterdam", title: "Rotterdam", description: "Ville portuaire" },
      { key: "Napol%C3%A9on", title: "Napoléon", description: "Empereur" },
    ] }), { status: 200 });
    if (url.includes("/summary/Rotterdam")) return new Response(JSON.stringify({
      title: "Rotterdam", type: "standard", extract: extrait, description: "Ville portuaire",
    }), { status: 200 });
    throw new Error("URL inattendue");
  });
  try {
    const documents = await chercherDocumentsPublics("Rotterdam");
    assert.equal(documents.length, 1);
    assert.equal(documents[0]?.titre, "Rotterdam");
    assert.equal(urls.length, 2);
    assert.ok(urls[0]?.includes("q=Rotterdam"));
    assert.ok(urls.every((url) => url.startsWith("https://fr.wikipedia.org/")));
  } finally {
    fetchMock.mock.restore();
  }
});

test("une erreur de réseau externe n'empêche pas de consulter les chapitres internes", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => { throw new Error("réseau coupé"); });
  try {
    assert.deepEqual(await chercherDocumentsPublics("Rotterdam"), []);
  } finally {
    fetchMock.mock.restore();
  }
});
