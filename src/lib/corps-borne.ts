/** Contrôle les octets reçus avant le décodage du formulaire ou du texte. */
export class CorpsTropLong extends Error {}

export async function lireCorpsBorne(requete: Request, maximum: number): Promise<Uint8Array<ArrayBuffer>> {
  if (Number(requete.headers.get("content-length")) > maximum) throw new CorpsTropLong();
  const lecteur = requete.body?.getReader();
  if (!lecteur) return new Uint8Array();
  const fragments: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await lecteur.read();
      if (done) break;
      total += value.byteLength;
      if (total > maximum) {
        void lecteur.cancel().catch(() => undefined);
        throw new CorpsTropLong();
      }
      fragments.push(value);
    }
    const contenu = new Uint8Array(total);
    let offset = 0;
    for (const fragment of fragments) {
      contenu.set(fragment, offset);
      offset += fragment.length;
    }
    return contenu;
  } finally {
    lecteur.releaseLock();
  }
}

export async function formulaireBorne(requete: Request, maximum: number): Promise<FormData> {
  const contenu = await lireCorpsBorne(requete, maximum);
  return new Response(contenu, { headers: { "content-type": requete.headers.get("content-type") ?? "" } }).formData();
}
