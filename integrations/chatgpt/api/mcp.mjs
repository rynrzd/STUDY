import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import catalogue from '../catalogue.json' with { type: 'json' };

const source = 'https://avecstudy.fr/';
const normaliser = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const valeur = (s) => normaliser(s).split(' ').filter(Boolean);
const inclus = (texte, mot) => (' '+texte+' ').includes(' '+mot+' ');
const sortie = (donnees) => ({ structuredContent: donnees, content: [{ type: 'text', text: JSON.stringify(donnees) }] });
const index = new Map(catalogue.map(x => [x.id, x]));
const lecture = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const id = z.string().min(1).max(180);
function question({ id, titre, matiere, question, contexte, extrait, format, choix, mots, unite }) {
  return { id, titre, matiere, question, contexte, extrait, format, choix, mots, unite, source };
}
function score(exercice, requete) {
  const termes = [exercice.titre, ...exercice.aliases].map(normaliser);
  const matieres = [exercice.matiere, ...exercice.aliasesMatiere].map(normaliser);
  return Math.max(0,
    ...termes.filter(x => x && inclus(requete, x)).map(x => 50 + valeur(x).length),
    ...matieres.filter(x => x && inclus(requete, x)).map(x => 10 + valeur(x).length));
}
function construire() {
  const serveur = new McpServer({ name: 'avecstudy', version: '0.1.0' }, {
    instructions: 'Catalogue de démonstration public d’AvecStudy. Ne pas demander de données scolaires personnelles. Lors d’un exercice, montrer l’énoncé sans correction, puis appeler aider_exercice seulement sur demande ou après une tentative. Ne pas inventer de résultat si la recherche est vide.',
  });
  serveur.registerTool('chercher_exercices', {
    title: 'Chercher des exercices AvecStudy',
    description: 'Cherche dans les exercices publics du lycée par matière ou notion. Retourne des énoncés sans révéler les réponses. Ne cherche pas dans les comptes ou les classes.',
    inputSchema: { requete: z.string().trim().min(1).max(120), limite: z.number().int().min(1).max(5).default(3) },
    annotations: lecture,
  }, ({ requete, limite }) => {
    const q = normaliser(requete);
    const trouves = catalogue.map(x => ({ x, score: q ? score(x,q) : 0 }))
      .filter(x => x.score > 0).sort((a,b) => b.score-a.score);
    // If a notion matched, do not pad results with unrelated subject-level matches.
    const precis = trouves.filter(x => x.score >= (trouves[0]?.score >= 50 ? 50 : 1));
    return sortie({ resultats: precis.slice(0,limite).map(({x}) => question(x)),
      ...(precis.length ? {} : { message: 'Aucun exercice public ne correspond. Essaie une autre notion ou une matière.' }) });
  });
  serveur.registerTool('aider_exercice', {
    title: 'Obtenir un indice ou un corrigé',
    description: 'Donne un indice sans révéler la réponse, ou le corrigé si l’élève le demande ou après sa tentative. Utilise uniquement un identifiant renvoyé par chercher_exercices.',
    inputSchema: { exercice_id: id, aide: z.enum(['indice','corrige']) },
    annotations: lecture,
  }, ({ exercice_id, aide }) => {
    const x = index.get(exercice_id);
    if (!x) return { ...sortie({ message: 'Exercice introuvable dans le catalogue public.' }), isError: true };
    return sortie({ id: x.id, titre: x.titre, source, ...(aide === 'indice' ? { indice: x.indice }
      : { reponse: x.reponse, explication: x.explication }) });
  });
  return serveur;
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin) {
    let autorise = false;
    try { autorise = ['https://chatgpt.com','https://www.chatgpt.com','https://platform.openai.com'].includes(new URL(origin).origin); } catch { /* Reject invalid origins. */ }
    if (!autorise) return res.writeHead(403).end();
  }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
  const serveur = construire();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { void serveur.close(); });
  try {
    await serveur.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch {
    if (!res.headersSent) res.writeHead(500, {'Content-Type':'application/json'})
      .end(JSON.stringify({jsonrpc:'2.0', id:null, error:{code:-32603,message:'Erreur interne'}}));
    else if (!res.writableEnded) res.end();
  }
}
