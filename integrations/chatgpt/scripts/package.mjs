// Build a self-contained, private test package. Never publishes or invents an MCP endpoint.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { uri } from '../ui.mjs';
import { empreinteBanque, lireBanque } from '../banque.mjs';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root),out=new URL('avecstudy/',dist);
const endpoint=process.env.AVECSTUDY_PACKAGE_MCP_URL;
if(!endpoint)throw Error('AVECSTUDY_PACKAGE_MCP_URL requis : URL HTTPS du déploiement plugin vérifié.');
const u=new URL(endpoint);
if(u.protocol!=='https:'||u.pathname!=='/mcp'||u.username||u.password||u.search||u.hash)throw Error('Endpoint HTTPS /mcp requis sans secrets.');
// Verify the deployed revision actually exposes the new workflow, not an old preview.
const {Client}=await import('@modelcontextprotocol/sdk/client/index.js');
const {StreamableHTTPClientTransport}=await import('@modelcontextprotocol/sdk/client/streamableHttp.js');
const client=new Client({name:'avecstudy-package-check',version:'0.2.0'});
try{
 await client.connect(new StreamableHTTPClientTransport(u));
 const tools=(await client.listTools()).tools;
 for(const name of ['ouvrir_avecstudy','demarrer_revision','poursuivre_revision','consulter_cours'])if(!tools.some(t=>t.name===name))throw Error('Déploiement incomplet : '+name);
 const outilsAvecCarte=tools.filter(t=>t._meta?.ui?.resourceUri||t._meta?.['openai/outputTemplate']);
 if(outilsAvecCarte.length!==1||outilsAvecCarte[0].name!=='ouvrir_carte_exercice'||outilsAvecCarte[0]._meta?.ui?.resourceUri!==uri)throw Error('Le déploiement ne réserve pas la carte au parcours explicite.');
 const resource=await client.readResource({uri});
 const local=readFileSync(new URL('ui.generated.html',root),'utf8');
 if(resource.contents[0]?.text!==local)throw Error('Le composant déployé diffère du build local.');
 const home=await client.callTool({name:'ouvrir_avecstudy',arguments:{}});
 if(home.structuredContent?.message!=='Quelle matière veux-tu réviser ?')throw Error('Accueil déployé non conforme.');
 if(home.structuredContent.connexion_disponible)throw Error('Le package invité exige un déploiement public sans comptes activés. Préparer une configuration OAuth de recette séparée.');
 const banque=lireBanque();
 if(!banque.length||home._meta?.catalogue_version!==empreinteBanque(banque))throw Error('La banque déployée diffère du build local ou sa version est absente.');
}finally{await client.close();}
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const p of ['plugin.json','skills','assets','api','server.mjs','ui.mjs','ui.generated.html','banque.mjs','recherche.generated.mjs','banque.generated.json','revision.mjs','compte.mjs','catalogue.json','package-lock.json','vercel.json'])cpSync(new URL(p,root),new URL(p,out),{recursive:true});
const pkg=JSON.parse(readFileSync(new URL('package.json',root)));
pkg.scripts={start:'node server.mjs'};delete pkg.devDependencies;
writeFileSync(new URL('package.json',out),JSON.stringify(pkg,null,2)+'\n');
writeFileSync(new URL('mcp.json',out),JSON.stringify({$schema:'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',mcpServers:{avecstudy:{type:'streamable-http',url:u.href,extensions:{'com.openai':{auth:{type:'none'}}}}}},null,2)+'\n');
writeFileSync(new URL('INSTALLATION.md',out),'# AvecStudy — version privée de recette\n\nInstaller le package dans un client compatible Agent Plugins ou via un marketplace local ChatGPT Desktop. La connexion MCP utilise le déploiement HTTPS indiqué dans mcp.json. Choisir Configurer pour lancer l’accueil ; une installation ne garantit pas un lancement automatique.\n\nLe serveur et son UI compilée sont aussi inclus : npm ci --omit=dev --ignore-scripts puis npm start (Node 24). Aucun secret nécessaire en invité. Le compte OAuth reste désactivé sur cette preview ; sa recette distincte reste à compléter avant ouverture aux comptes réels.\n\nCe package ne vaut pas approbation ni publication publique par OpenAI.\n');
const files=[];
function walk(dir,prefix=''){for(const entry of readdirSync(dir,{withFileTypes:true})){if(entry.isSymbolicLink())throw Error('Lien symbolique interdit');const p=prefix+entry.name;if(entry.isDirectory())walk(new URL(entry.name+'/',dir),p+'/');else files.push({path:p,sha256:createHash('sha256').update(readFileSync(new URL(entry.name,dir))).digest('hex')});}}
walk(out);writeFileSync(new URL('CONTENU.json',out),JSON.stringify({source_commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root.pathname,encoding:'utf8'}).trim(),endpoint:u.href,files},null,2)+'\n');
execFileSync('python3',['-c',`import pathlib,zipfile
r=pathlib.Path(${JSON.stringify(out.pathname)})
with zipfile.ZipFile(${JSON.stringify(new URL('avecstudy-0.2.0.zip',dist).pathname)},'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(r.rglob('*')):
  if p.is_file(): z.write(p,'avecstudy/'+str(p.relative_to(r)))`]);
process.stdout.write(JSON.stringify({archive:new URL('avecstudy-0.2.0.zip',dist).pathname,endpoint:u.href,files:files.length}));
