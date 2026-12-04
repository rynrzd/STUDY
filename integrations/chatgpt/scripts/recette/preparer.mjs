import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const dossier=new URL('../../../../tests/.tmp/plugin-stack/',import.meta.url);
if(existsSync(new URL('../plugin-recette.env',dossier)))throw Error('Configuration déjà présente : la réutiliser ; ne pas régénérer les clés des sessions de recette.');
const status=JSON.parse(readFileSync(new URL('../plugin-stack-status.json',dossier)));
for(const key of ['API_URL','DB_URL'])if(!['127.0.0.1','localhost'].includes(new URL(status[key]).hostname))throw Error('Pile locale obligatoire');
if(!status.ANON_KEY||!status.SERVICE_ROLE_KEY)throw Error('Statut local incomplet');
const cert=new URL('../plugin-tls/',dossier);mkdirSync(cert,{recursive:true});
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','2','-keyout',new URL('key.pem',cert).pathname,'-out',new URL('cert.pem',cert).pathname,'-subj','/CN=AvecStudy recette locale','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore'});
const origin='https://127.0.0.1:3443';
const env={NODE_ENV:'production',APP_ENV:'recette',APP_ORIGIN:origin,SITE_BASE:origin,SUPABASE_URL:status.API_URL,SUPABASE_PUBLISHABLE_KEY:status.ANON_KEY,SUPABASE_SECRET_KEY:status.SERVICE_ROLE_KEY,WORKER_DATABASE_URL:status.DB_URL,SESSION_ENCRYPTION_KEY:randomBytes(32).toString('base64'),SESSION_ENCRYPTION_KEY_VERSION:'1',STUDENT_ALIAS_DOMAIN:'exemple-recette.test',BILLING_MODE:'manual_public',AVECSTUDY_CHATGPT_OAUTH:'1',CHATGPT_OAUTH_RESOURCE:'https://127.0.0.1:3444/mcp',CHATGPT_OAUTH_CLIENT_ID:'avecstudy-recette-103',CHATGPT_OAUTH_REDIRECT_URI:'https://chatgpt.com/connector/callback',CHATGPT_OAUTH_SIGNING_KEY:randomBytes(32).toString('base64'),NEXT_TELEMETRY_DISABLED:'1',STUDY_ENV_ISOLE:'1',RECETTE_TLS_CERT:new URL('cert.pem',cert).pathname,RECETTE_TLS_KEY:new URL('key.pem',cert).pathname};
// A different login for the private OAuth schema, provisioned only in this test DB.
const db=new URL(status.DB_URL);db.username='avecstudy_chatgpt';db.password=randomBytes(24).toString('hex');env.CHATGPT_OAUTH_DATABASE_URL=db.href;
writeFileSync(new URL('../plugin-recette.env',dossier),Object.entries(env).map(([k,v])=>k+'='+v).join('\n')+'\n',{mode:0o600});
process.stdout.write('Configuration et certificat de recette locaux créés ; aucune valeur sensible affichée.\n');
