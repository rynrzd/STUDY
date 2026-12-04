// #105 : parcours officiel conservé, sur le terrain autonome synthétique #102.
// Aucun compte existant, service hébergé ou règle d'authentification n'est modifié.
import assert from'node:assert/strict';
import{randomBytes}from'node:crypto';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import pg from'pg';import{createClient}from'@supabase/supabase-js';import{chromium}from'playwright-core';
import{demonterEtablissement,demonterProfils}from'../recette/nettoyage.mjs';
const local=u=>['localhost','127.0.0.1'].includes(new URL(u).hostname);
if(process.env.STUDY_ENV_ISOLE!=='1'||process.env.APP_ENV!=='recette'||![process.env.SITE_BASE,process.env.SUPABASE_URL,process.env.WORKER_DATABASE_URL].every(local))throw Error('Pile jetable locale obligatoire');
const service=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{db:{schema:'study'},auth:{persistSession:false,autoRefreshToken:false}});
const db=new pg.Client({connectionString:process.env.WORKER_DATABASE_URL});await db.connect();
const ids=[],preuves=[];let org,navigateur,erreur,phase='terrain';
const verifier=(condition,controle)=>{assert.ok(condition,controle);preuves.push({controle,reussi:true});console.log('ok',controle)};
const creerCompte=async(email)=>{const password=`Test-${randomBytes(24).toString('hex')}!`;const r=await service.auth.admin.createUser({email,password,email_confirm:true});assert.equal(r.error,null);ids.push(r.data.user.id);return{id:r.data.user.id,email,password}};
const rpc=async(c,fn,p)=>{const r=await c.rpc(fn,p);assert.equal(r.error,null,`${fn}: ${r.error?.message}`);return r.data};
const attendre=async(q,p,condition)=>{for(let i=0;i<80;i++){const lignes=(await db.query(q,p)).rows;if(condition(lignes))return lignes;await new Promise(r=>setTimeout(r,150))}throw Error('Écriture attendue absente : '+phase)};
const ouvrir=async(compte,largeur)=>{const contexte=await navigateur.newContext({viewport:{width:largeur,height:900},reducedMotion:'reduce'}),page=await contexte.newPage();page.setDefaultTimeout(20000);await page.goto(`${process.env.SITE_BASE}/connexion`);await page.fill('#identifiant',compte.email);await page.fill('#motDePasse',compte.password);await page.getByTestId('connexion-valider').click();await page.waitForURL(/\/app(?:\/|$)/,{timeout:30000});await page.waitForLoadState('networkidle',{timeout:30000});return{contexte,page}};
// Chromium accepte le cookie Secure sur le loopback HTTP ; le client HTTP
// auxiliaire de Playwright ne le fait pas. Lire depuis le navigateur exerce
// exactement la session du parcours, sans copier de cookie ni de jeton.
const telecharger=(page,route)=>page.evaluate(async url=>{
 const r=await fetch(url,{credentials:"same-origin",redirect:"manual"});const b=new Uint8Array(await r.arrayBuffer());
 return{statut:r.status,mime:r.headers.get("content-type"),nom:r.headers.get("content-disposition"),taille:b.length,signature:String.fromCharCode(...b.slice(0,5))};
},route);
const voir=async(page,route)=>{const r=await page.goto(`${process.env.SITE_BASE}${route}`,{waitUntil:'networkidle'});assert.ok(r&&r.status()<500);return page.locator('body').innerText()};
await mkdir('docs/pedagogie-adaptative/preuves/connectee',{recursive:true});
try{
 const prof=await creerCompte(`prof-remises-${randomBytes(6).toString('hex')}@example.test`);
 org=await rpc(service,'professeur_autonome_preparer',{p_profile:prof.id,p_prenom:'Professeur',p_nom:'Synthétique remises',p_email:prof.email,p_matieres:['Mathématiques']});
 const publicClient=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{db:{schema:'study'},auth:{persistSession:false,autoRefreshToken:false}});
 const entree=await publicClient.auth.signInWithPassword({email:prof.email,password:prof.password});assert.equal(entree.error,null);
 const classe=async(libelle)=>{const r=await rpc(publicClient,'classe_autonome_creer',{p_organisation:org,p_libelle:libelle,p_matiere:'Mathématiques'});return(Array.isArray(r)?r[0]:r).espace};
 const espace=await classe('Première générale 1'),autre=await classe('Première générale 2');
 const classes=(await db.query('select id,class_id from study.teaching_spaces where id=any($1::uuid[])',[[espace,autre]])).rows;
 const eleves=[];for(let i=0;i<3;i++){
  const c=await creerCompte(`${randomBytes(12).toString('hex')}@${process.env.STUDENT_ALIAS_DOMAIN}`);eleves.push(c);
  await db.query("insert into study.profiles(id,first_name,last_name,professional_email) values($1,'Élève',$2,$3)",[c.id,`Synthétique ${i+1}`,c.email]);
  await db.query("insert into study.organization_memberships(organization_id,profile_id,roles,local_login,account_state,must_change_password,activated_at) values($1,$2,array['eleve']::study.role_type[],$3,'actif',false,now())",[org,c.id,`eleve.${i+1}`]);
  await db.query("insert into study_prive.auth_aliases(organization_id,profile_id,local_login,alias,kind) values($1,$2,$3,$4,'alias_technique')",[org,c.id,`eleve.${i+1}`,c.email]);
  await db.query('insert into study.class_enrollments(organization_id,profile_id,class_id,starts_on) values($1,$2,$3,current_date)',[org,c.id,classes.find(c=>c.id===(i===2?autre:espace)).class_id]);
 }
 navigateur=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await ouvrir(prof,1280),a=await ouvrir(eleves[0],390),b=await ouvrir(eleves[1],390),temoin=await ouvrir(eleves[2],1280);
 phase='création libre';const titre='Devoir original hors catalogue 105',consigne='Compare deux démarches et justifie ton raisonnement, sans sujet imposé par la banque.';
 await voir(p.page,'/professeur/devoirs/nouveau');
 const carte=p.page.locator(`input[type=radio][name=cours][value="${espace}"]`);await carte.locator('..').click();
 await p.page.getByTestId('devoir-suivant').click();await p.page.getByTestId('devoir-titre-champ').fill(titre);await p.page.getByTestId('devoir-consigne').fill(consigne);await p.page.getByTestId('mode-numerique').check();
 await p.page.getByTestId('devoir-date').fill(new Date(Date.now()+86400000).toISOString().slice(0,10));await p.page.getByTestId('devoir-heure').fill('23:59');
 await p.page.getByTestId('devoir-suivant').click();await p.page.getByTestId('devoir-garder-brouillon').click();
 const devoir=(await attendre('select id,state from study.assignments where organization_id=$1 and title=$2',[org,titre],r=>r.length===1))[0];
 verifier(devoir.state==='brouillon','création libre hors catalogue : brouillon réel, aucune recherche obligatoire');
 verifier(!(await voir(a.page,`/app/devoirs/${devoir.id}`)).includes(consigne),'brouillon inaccessible à l’élève');
 phase='publication';await voir(p.page,`/professeur/devoirs/${devoir.id}`);await p.page.getByTestId('devoir-publication').click();await attendre('select state from study.assignments where id=$1',[devoir.id],r=>r[0]?.state==='publiee');
 await voir(a.page,`/app/devoirs/${devoir.id}`);await a.page.getByTestId('remise-formulaire').waitFor();verifier((await a.page.locator('body').innerText()).includes(consigne),'publication explicite visible dans la classe');
 verifier(!(await voir(temoin.page,`/app/devoirs/${devoir.id}`)).includes(consigne),'publication invisible à l’autre classe');
 phase='remise';const octets=await readFile('docs/recette-finale/preuves/studio/source-trois-pages.pdf');
 await a.page.getByTestId('remise-fichier').setInputFiles({name:'copie-synthetique-105.pdf',mimeType:'application/pdf',buffer:octets});await a.page.getByTestId('remise-envoyer').click();
 const copie=(await attendre(`select v.id,v.file_id,v.late from study.submission_versions v join study.submissions s on s.id=v.submission_id where s.assignment_id=$1 and s.profile_id=$2`,[devoir.id,eleves[0].id],r=>r.length===1))[0];
 verifier(Boolean(copie.file_id)&&copie.late===false,'remise officielle : une version avec fichier, à l’heure, écrite en base');
 await a.page.getByTestId('remise-accuse').waitFor();verifier(/^R-[0-9A-F]{8}$/u.test((await a.page.getByTestId('remise-reference').innerText()).trim()),'accusé affiché après enregistrement avec référence');
 await voir(a.page,`/app/devoirs/${devoir.id}`);const lien=await a.page.getByTestId('telecharger-ma-copie').first().getAttribute('href');
 const propre=await telecharger(a.page,lien);
 verifier(propre.statut===200&&propre.signature==='%PDF-'&&propre.taille===octets.length,'rechargement : l’auteur retrouve et télécharge les octets PDF de sa copie');
 const interditB=await telecharger(b.page,lien);
 verifier(interditB.statut===404&&interditB.signature!=='%PDF-'&&!interditB.nom,'un camarade de la même classe ne reçoit ni copie ni nom de fichier');
 const interditTemoin=await telecharger(temoin.page,lien);
 verifier(interditTemoin.statut===404&&interditTemoin.signature!=='%PDF-'&&!interditTemoin.nom,'une autre classe ne reçoit ni copie ni nom de fichier');
 await voir(a.page,`/app/devoirs/${devoir.id}/preuve`);await a.page.getByTestId('preuve-details').waitFor();verifier((await a.page.getByTestId('preuve-date').innerText()).includes('Paris'),'preuve durable : date en heure de Paris');
 phase='correction professeur';await voir(p.page,`/professeur/devoirs/${devoir.id}`);const ligne=p.page.locator(`[data-testid=suivi-ligne][data-eleve="${eleves[0].id}"]`);const lienProf=await ligne.getByTestId('telecharger-copie').getAttribute('href');
 const copieProf=await telecharger(p.page,lienProf);verifier(copieProf.statut===200&&copieProf.signature==='%PDF-'&&copieProf.taille===octets.length,'le professeur autorisé ouvre réellement les octets de la copie');
 await ligne.getByTestId('ouvrir-correction').click();await p.page.getByTestId('correction-commentaire-champ').fill('Retour individuel 105 : justification à développer.');await p.page.getByTestId('correction-publier').click();
 await attendre('select published_at from study.feedback where submission_version_id=$1',[copie.id],r=>Boolean(r[0]?.published_at));
 verifier((await voir(a.page,`/app/devoirs/${devoir.id}`)).includes('Retour individuel 105'),'la correction publiée est reçue par son destinataire');
 verifier(!(await voir(b.page,`/app/devoirs/${devoir.id}`)).includes('Retour individuel 105'),'un camarade ne reçoit pas la correction individuelle');
 await a.page.screenshot({path:'docs/pedagogie-adaptative/preuves/connectee/remise-correction-390.png',fullPage:true});
 await voir(p.page,`/professeur/devoirs/${devoir.id}`);await p.page.locator(`[data-testid=suivi-ligne][data-eleve="${eleves[0].id}"]`).getByTestId('ouvrir-correction').click();await p.page.getByTestId('correction-retirer').click();
 await attendre('select published_at from study.feedback where submission_version_id=$1',[copie.id],r=>r.length===1&&r[0].published_at===null);
 verifier(!(await voir(a.page,`/app/devoirs/${devoir.id}`)).includes('Retour individuel 105'),'retrait de publication : correction à nouveau masquée');
 verifier(Number((await db.query('select count(*) n from study.tentatives where profile_id=any($1::uuid[])',[ids])).rows[0].n)===0,'les remises officielles ne créent aucune tentative adaptative');
}catch(e){erreur=e;console.error('ECHEC',phase,e.message)}finally{
 await navigateur?.close();
 const fichiers=org?(await db.query('select bucket,storage_key from study.files where organization_id=$1',[org])).rows:[];
 if(org)await demonterEtablissement(db,org).catch(e=>{erreur??=e});
 for(const bucket of new Set(fichiers.map(f=>f.bucket))){
  const retrait=await service.storage.from(bucket).remove(fichiers.filter(f=>f.bucket===bucket).map(f=>f.storage_key));
  if(retrait.error)erreur??=retrait.error;
 }
 const objets=Number((await db.query('select count(*) n from storage.objects where name=any($1::text[])',[fichiers.map(f=>f.storage_key)])).rows[0].n);
 preuves.push({controle:'fichiers synthétiques retirés du stockage, absence vérifiée',reussi:objets===0});if(objets)erreur??=Error('Objets synthétiques résiduels');
 await demonterProfils(db,ids).catch(e=>{erreur??=e});
 for(const id of ids){const r=await service.auth.admin.deleteUser(id);if(r.error)erreur??=r.error}
 const n=Number((await db.query('select count(*) n from study.profiles where id=any($1::uuid[])',[ids])).rows[0].n);preuves.push({controle:'nettoyage des seuls comptes synthétiques et vérification en base',reussi:n===0});if(n)erreur??=Error('Résidus synthétiques');
 await db.end();await writeFile('docs/pedagogie-adaptative/preuves/compatibilite-remises.json',JSON.stringify({date:new Date().toISOString(),phase,erreur:erreur?.message??null,preuves},null,2)+'\n');
}
if(erreur)process.exitCode=1;
