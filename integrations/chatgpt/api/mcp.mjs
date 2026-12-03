import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import catalogue from '../catalogue.json' with { type: 'json' };

import { uri, html } from '../ui.mjs';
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
// The demo has no verified level or track metadata. Never claim a match on those filters.
const generiques = new Set('je tu me moi un une des du de d le la les l en sur pour avec et ou au aux a exercice exercices exo exos faire fais donne veux revise reviser revision niveau classe seconde premiere terminale lycee facile difficile moyen'.split(' '));
const correspond = (q, termes) => termes.some(t => t && inclus(q,t));
function rechercher(requete, limite) {
  const q = normaliser(requete);
  const domaines = new Set(catalogue.filter(x => correspond(q,[x.matiere,...x.aliasesMatiere].map(normaliser))).map(x=>x.matiere));
  // A track name may also be a subject in the demo; don't let it override a named discipline.
  const disciplines = [...domaines].filter(x=> !['STI2D','STMG'].includes(x));
  const filtres = disciplines.length ? disciplines : [...domaines];
  const candidats = catalogue.filter(x=>!filtres.length || filtres.includes(x.matiere));
  const precis = candidats.map(x=>({x,score:Math.max(0,...[x.titre,...x.aliases].map(normaliser).filter(t=>t && inclus(q,t)).map(t=>50+valeur(t).length))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  const motsMatiere = new Set(candidats.flatMap(x=>[x.matiere,...x.aliasesMatiere].flatMap(valeur)));
  const motsSujet = valeur(q).filter(t=>!generiques.has(t)&&!motsMatiere.has(t)&&!['sti2d','stmg','generale','technologique'].includes(t));
  const trouves = precis.length ? precis.map(x=>x.x) : filtres.length && !motsSujet.length ? candidats : [];
  return {resultats:trouves.slice(0,limite).map(question), catalogue:'demonstration', niveau_verifie:false,
    ...(trouves.length?{}:{message:'Aucun exercice correspondant dans la démonstration publique. La banque complète n’est pas encore intégrée.'})};
}
function nombre(s) {
  const v = s.trim().replaceAll(',', '.');
  if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)) return Number(v);
  const fraction = v.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  return fraction && Number(fraction[2]) !== 0 ? Number(fraction[1])/Number(fraction[2]) : NaN;
}
const texteComparable = s => s.normalize('NFC').trim().replace(/\s+/gu,' ').replaceAll('’',"'").toLocaleLowerCase('fr');
function evaluer(x, reponse, unite) {
  if (x.format === 'numerique') {
    if (x.unite && unite !== x.unite) return {statut:'unite_a_verifier', unite_attendue:x.unite};
    if (!x.unite && unite) return {statut:'unite_a_verifier'};
    const n = nombre(reponse), attendu = nombre(x.reponse);
    if (!Number.isFinite(n)) return {statut:'format_invalide'};
    if (!Number.isFinite(attendu)) return {statut:'non_evaluable'};
    return {statut:Math.abs(n-attendu)<=1e-9*Math.max(1,Math.abs(attendu))?'correct':'incorrect', tolerance_relative:1e-9};
  }
  if (x.format === 'choix' || x.format === 'ordre') {
    if (x.format === 'choix' && !x.choix?.some(v=>texteComparable(v)===texteComparable(reponse))) return {statut:'format_invalide'};
    return {statut:texteComparable(x.reponse)===texteComparable(reponse)?'correct':'incorrect'};
  }
  return {statut:'non_evaluable'};
}
function construire() {
  const serveur = new McpServer({ name: 'avecstudy', version: '0.1.0' }, {
    instructions: 'Catalogue de démonstration public d’AvecStudy. Ne pas demander de données scolaires personnelles. Lors d’un exercice, montrer l’énoncé sans correction, puis appeler aider_exercice seulement sur demande ou après une tentative. Ne pas inventer de résultat si la recherche est vide.',
  });
  serveur.registerResource('revision-ui', uri, {mimeType:'text/html;profile=mcp-app'}, async()=>({contents:[{uri,mimeType:'text/html;profile=mcp-app',text:html,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]}},'openai/widgetCSP':{connect_domains:[],resource_domains:[]}}}]}));
  const interfaceMeta = {ui:{resourceUri:uri},'openai/outputTemplate':uri};
  serveur.registerTool('ouvrir_avecstudy', {
    title:'Ouvrir AvecStudy',description:'Ouvre le choix de profil et le questionnaire de révision sans compte. Aucun accès aux données privées.',
    inputSchema:{},annotations:lecture,_meta:interfaceMeta,
  },()=>sortie({profils:['invite','eleve','professeur'],connexion_compte:'non_active',message:'Choisis ton profil. Sans interface, indique ton niveau, ta filière et ta matière pour réviser.'}));
  serveur.registerTool('revision_invite', {
    title:'Réviser sans compte',description:'Prépare une révision publique sans enregistrer le profil. Le catalogue de démonstration ne vérifie pas encore le niveau ou la filière.',
    inputSchema:{niveau:z.enum(['Seconde','Première','Terminale']),filiere:z.enum(['Générale','STI2D','STMG','STL','ST2S','STD2A','STHR','S2TMD','STAV','Professionnelle','Autre']),matiere:z.string().trim().min(1).max(80)},annotations:lecture,_meta:{'openai/widgetAccessible':true},
  },({niveau,filiere,matiere})=>sortie({...rechercher(matiere,5),preferences:{niveau,filiere},profil_persistant:false}));
  serveur.registerTool('chercher_exercices', {
    title: 'Chercher des exercices AvecStudy',
    description: 'Cherche dans les exercices publics du lycée par matière ou notion. Retourne des énoncés sans révéler les réponses. Ne cherche pas dans les comptes ou les classes.',
    inputSchema: { requete: z.string().trim().min(1).max(120), limite: z.number().int().min(1).max(5).default(3) },
    annotations: lecture, _meta:interfaceMeta,
  }, ({ requete, limite }) => {
    return sortie(rechercher(requete, limite));
  });
  serveur.registerTool('aider_exercice', {
    title: 'Obtenir un indice ou un corrigé',
    description: 'Donne un indice sans révéler la réponse, ou le corrigé si l’élève le demande ou après sa tentative. Utilise uniquement un identifiant renvoyé par chercher_exercices.',
    inputSchema: { exercice_id: id, aide: z.enum(['indice','corrige']) },
    annotations: lecture, _meta:{'openai/widgetAccessible':true},
  }, ({ exercice_id, aide }) => {
    const x = index.get(exercice_id);
    if (!x) return { ...sortie({ message: 'Exercice introuvable dans le catalogue public.' }), isError: true };
    return sortie({ id: x.id, titre: x.titre, source, ...(aide === 'indice' ? { indice: x.indice }
      : { reponse: x.reponse, explication: x.explication }) });
  });
  serveur.registerTool('construire_session_revision', {
    title: 'Préparer une courte séance de révision',
    description: 'Sélectionne des exercices publics distincts dans la démonstration. Ne garantit pas le niveau ou la difficulté et ne sauvegarde aucune réponse.',
    inputSchema: {requete:z.string().trim().min(1).max(120), limite:z.number().int().min(1).max(5).default(3)},
    annotations:lecture,
  }, ({requete,limite})=>{
    const r = rechercher(requete,limite);
    return sortie({...r, nombre:r.resultats.length, duree_indicative_minutes:r.resultats.length*3, progression_verifiee:false});
  });
  serveur.registerTool('evaluer_reponse', {
    title:'Vérifier une réponse à un exercice public',
    description:'Évalue une tentative explicite sur un QCM, un calcul ou un ordre de mots. Ne donne pas le corrigé et ne stocke aucune réponse. Fournir l’unité séparément si nécessaire.',
    inputSchema:{exercice_id:id,reponse:z.string().trim().min(1).max(500),unite:z.string().trim().max(20).optional()},
    annotations:lecture,_meta:{'openai/widgetAccessible':true},
  }, ({exercice_id,reponse,unite})=>{
    const x=index.get(exercice_id);
    if (!x) return {...sortie({message:'Exercice public introuvable.'}),isError:true};
    return sortie({id:x.id,...evaluer(x,reponse,unite)});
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
