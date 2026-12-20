import { App, applyDocumentTheme, applyHostStyleVariables } from '@modelcontextprotocol/ext-apps';
import katex from 'katex';
import { decouperFormules } from '../../../src/lib/formules.ts';
const app = new App({name:'AvecStudy',version:'0.2.0'});
const $ = id => document.getElementById(id);
const node = (tag,text,cls) => {const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e;};
function contenuPedagogique(tag,texte,cls){
  const element=node(tag,null,cls);
  for(const morceau of decouperFormules(texte??'')){
    if(morceau.type==='texte'){element.append(morceau.valeur);continue;}
    const formule=node('span',null,morceau.bloc?'formule bloc':'formule');
    try{katex.render(morceau.tex,formule,{output:'mathml',displayMode:morceau.bloc,trust:false,maxExpand:100,maxSize:20});}
    catch{formule.replaceChildren(node('code',morceau.source));}
    element.append(formule);
  }
  return element;
}
let ready=false, current={}, preferences={}, connected=false, sync=false, busy=false;
const status = text => {$('status').textContent=text;};
async function call(name,args={}) {
  if(!ready)throw Error('La connexion à ChatGPT est indisponible. Demande à ChatGPT de reprendre la révision.');
  const r=await app.callServerTool({name,arguments:args});
  if(r.isError)throw Error(r.structuredContent?.message ?? 'Action non confirmée. Réessaie ; tu peux continuer sans compte.');
  return r._meta?.widget??r.structuredContent??{};
}
function button(label,fn,cls) {
  const b=node('button',label,cls);b.type='button';b.onclick=async()=>{
    if(busy)return;busy=true;b.disabled=true;b.setAttribute('aria-busy','true');
    try{await fn();}catch(e){status(e.message);}finally{busy=false;b.disabled=false;b.removeAttribute('aria-busy');}
  };return b;
}
function theme(ctx) {
  if(ctx?.theme)applyDocumentTheme(ctx.theme);
  if(ctx?.styles?.variables)applyHostStyleVariables(ctx.styles.variables);
  if(ctx?.safeAreaInsets)for(const [k,v] of Object.entries(ctx.safeAreaInsets))document.body.style.setProperty('padding-'+k,v+'px');
}
async function remember(data) {
  // Only public exercise identifiers and voluntarily selected learning filters.
  const {chapitre_id,exercice_id,difficulte,exclus,niveau,voie,serie}=data.contexte;
  const contexte={chapitre_id,exercice_id,difficulte,exclus,niveau,voie,serie};
  if(contexte.exercice_id)await app.updateModelContext({structuredContent:{avecstudy:contexte}}).catch(()=>{});
}
function source(data) {
  const f=$('footer');f.replaceChildren(node('span',data.provenance==='editorial_avecstudy'?'Banque AvecStudy · ':'AvecStudy · '));
  try{const u=new URL(data.source);if(['https://eduscol.education.gouv.fr','https://avecstudy.fr'].includes(u.origin)&&!u.username&&!u.password){const a=node('a','Référence du cours');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';f.append(a);}}catch{/* No fabricated reference. */}
}
function render(data) {
  if(!data||typeof data!=='object')return;
  if(data.connexion_compte==='connecte') {
    // A previous school card or a connected user's draft belongs to its session.
    if(connected || current.catalogue==='scolaire'){
      current={};preferences={};
      $('content').replaceChildren();$('footer').replaceChildren();
    }
    connected=true;sync=data.synchronisation===true;
    $('connect').textContent=sync?'Compte connecté · synchronisation':'Compte connecté · lecture seule';
    status(sync?'Tes réponses seront enregistrées quand tu choisiras « Valider et enregistrer ».':'Compte connecté.');
    // Do not lose the active exercise after optional account connection.
    if(current.resultats?.length){
      current={...current,compte:{roles:data.roles,matieres:data.matieres,synchronisation:data.synchronisation}};
      const validate=$('content').querySelector('button[type=submit]');
      if(validate&&!validate.dataset.saved)validate.textContent=sync?'Valider et enregistrer':'Valider';
    }
    else render({vue:'accueil',compte:data,matieres:[...new Set((data.matieres??[]).map(x=>x.matiere))],message:'Quelle matière veux-tu réviser ?'});
    return;
  }
  if(data.vue && !data.compte){
    connected=false;sync=false;$('connect').textContent='Connecter mon compte';
  }
  if(data.compte){
    connected=true;sync=data.compte.synchronisation===true;
    $('connect').textContent=sync?'Compte connecté · synchronisation':'Compte connecté · lecture seule';
  }
  for(const key of ['niveau','voie','serie'])if(data.contexte?.[key])preferences[key]=data.contexte[key];
  $('connect').hidden=!data.connexion_disponible&&!connected;
  current=data;preferences={...preferences,...data.preferences};
  const content=$('content');content.replaceChildren();$('footer').replaceChildren();
  status(data.vue==='accueil'?'':data.message??'');
  if(data.vue==='accueil') {
    content.append(node('h1','Quelle matière veux-tu réviser ?'));
    if(data.precision)content.append(node('p',data.precision));
    const subjects=node('div',null,'subjects');
    for(const m of data.matieres??[])subjects.append(button(m,async()=>render(await call('demarrer_revision',{requete:m,...preferences}))));
    content.append(subjects);
    const form=node('form'),label=node('label','Ou choisis une notion');label.htmlFor='notion';
    const input=node('input');input.id='notion';input.type='text';input.placeholder='Ex. dérivation, trigonométrie…';input.maxLength=120;input.required=true;
    const submit=node('button','Commencer à réviser','primary');submit.type='submit';
    form.append(label,input,submit);form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;submit.disabled=true;try{render(await call('demarrer_revision',{requete:input.value,...preferences}));}catch(err){status(err.message);}finally{busy=false;submit.disabled=false;}};
    content.append(form);
    // Filters are optional and only shown when still unknown, never a gateway screen.
    if(!preferences.niveau||!preferences.voie){
      const details=node('details'),summary=node('summary','Adapter à mon niveau');details.append(summary);
      for(const [key,title,options] of [['niveau','Niveau',[['','Tous les niveaux'],['seconde','Seconde'],['premiere','Première'],['terminale','Terminale']]],['voie','Filière',[['','Toutes les filières'],['generale','Générale'],['technologique','Technologique'],['professionnelle','Professionnelle']]]]){
        if(preferences[key])continue;
        const l=node('label',title),s=node('select');s.id=key;l.htmlFor=key;
        for(const [v,t] of options){const o=node('option',t);o.value=v;s.append(o);}s.onchange=()=>{if(s.value)preferences[key]=s.value;else delete preferences[key];};details.append(l,s);
      }
      const series=node('select');series.setAttribute('aria-label','Série technologique');
      for(const v of ['','STI2D','STMG','STL','ST2S','STD2A','STHR','S2TMD','STAV']){const o=node('option',v||'Série, si connue');o.value=v;series.append(o);}
      series.onchange=()=>{if(series.value){preferences.serie=series.value;preferences.voie='technologique';}else delete preferences.serie;};details.append(series);
      details.append(button('Appliquer',async()=>render(await call('ouvrir_avecstudy',preferences))));content.append(details);
    }
    $('connect').hidden=!data.connexion_disponible&&!connected;
    $('footer').append(node('span',connected?'Connexion facultative.':'Sans compte, aucune réponse n’est enregistrée.'));
    return;
  }
  if(data.vue==='cours'||data.parties) {
    content.className='course';content.append(node('div',data.matiere,'eyebrow'),node('h1',data.titre));
    if(data.resume)content.append(contenuPedagogique('p',data.resume));
    for(const p of data.parties??[]){content.append(node('h2',p.titre));for(const t of p.paragraphes??[])content.append(contenuPedagogique('p',t));}
    if(data.vocabulaire?.length){const d=node('details');d.append(node('summary','Les mots à retenir'));for(const v of data.vocabulaire)d.append(node('p',v.terme+' — '+v.definition));content.append(d);}
    content.append(button('M’entraîner',async()=>render(await call('lister_exercices',{chapitre_id:data.id,limite:1})),'primary'));source(data);return;
  }
  const x=data.resultats?.[0];
  if(!x){content.append(node('p',data.message??'Aucun résultat dans la banque actuelle.','empty'),button('Choisir une autre notion',async()=>render(await call('ouvrir_avecstudy',preferences))));return;}
  if(!x.question){
    content.append(node('h1','Choisis un chapitre'));
    for(const c of data.resultats)content.append(button(c.titre,async()=>render(await call('consulter_cours',{chapitre_id:c.id}))));return;
  }
  content.className='';
  content.append(node('div',[x.matiere,x.difficulte].filter(Boolean).join(' · '),'eyebrow'),node('h1',x.titre));
  if(x.contexte)content.append(contenuPedagogique('p',x.contexte));if(x.extrait)content.append(contenuPedagogique('p',x.extrait));
  content.append(contenuPedagogique('p',x.question,'question'));
  const form=node('form'), field=node('fieldset'), legend=node('legend','Ta réponse');field.append(legend);
  let input;
  if(x.choix?.length)for(const [i,v] of x.choix.entries()){
    const l=node('label',null,'choice'),r=node('input');r.type='radio';r.name='answer';r.value=String(v);r.dataset.index=i;r.required=true;l.append(r,contenuPedagogique('span',v));field.append(l);
  }else{input=node('textarea');input.id='answer';input.maxLength=500;input.required=true;input.setAttribute('aria-label','Ta réponse');input.placeholder=x.format==='calcul'?'Indique ton résultat et tes étapes.':'Écris ta réponse et ton raisonnement.';if(x.format==='numerique')input.inputMode='decimal';field.append(input);}
  form.append(field);
  const feedback=node('div',null,'feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  const controls=node('div',null,'controls'),validate=node('button',sync?'Valider et enregistrer':'Valider','primary');validate.type='submit';controls.append(validate);
  let pending=null,done=false;
  form.onsubmit=async ev=>{
    ev.preventDefault();if(busy||done)return;
    const selected=form.querySelector('input:checked'),answer=input?.value??selected?.value;
    if(!answer?.trim())return;
    busy=true;validate.disabled=true;
    try{
      let r;
      if(sync){
        const scolaire=x.origine==='scolaire';
        pending??={origine:scolaire?'scolaire':'editorial',client_id:crypto.randomUUID(),...(scolaire?{version:x.version_id}:{chapitre_id:x.chapitre_id,exercice_id:x.exercice_id_site}),reponse:scolaire?(selected?{index:Number(selected.dataset.index)}:x.format==='numerique'?{valeur:answer.trim()}:{texte:answer}):answer};
        // Lock the submitted payload while a possibly committed request is retried.
        field.disabled=true;r=await call('enregistrer_tentative',pending);
        if(!r.synchronise)throw Error('Enregistrement non confirmé. Réessaie pour confirmer la même tentative.');
        done=true;
      }else{
        if(x.origine==='scolaire')throw Error('Connecte ton compte pour valider cet exercice scolaire.');
        r=await call('evaluer_reponse',{exercice_id:x.id,reponse:answer,avec_corrige:true});
      }
      feedback.replaceChildren(node('strong',({correct:'Bonne réponse !',incorrect:'Pas encore, reprenons ensemble.',non_evaluable:'Compare ton raisonnement au corrigé.'})[r.statut]??'Vérifie ta réponse.'));
      if(r.synchronise)feedback.append(node('p','Tentative enregistrée dans AvecStudy.'));
      if(r.explication)feedback.append(contenuPedagogique('p',[r.reponse,r.explication].filter(Boolean).join(' — ')));
      if(done)validate.dataset.saved='true';
      validate.textContent=done?'Enregistré':validate.textContent;
    }catch(err){feedback.textContent=err.message;}finally{busy=false;validate.disabled=done;}
  };
  if(x.origine!=='scolaire')controls.append(button('Indice',async()=>{const r=await call('aider_exercice',{exercice_id:x.id,aide:'indice'});feedback.replaceChildren(node('strong','Un indice'),contenuPedagogique('p',r.indice??'Indice indisponible.'));}));
  form.append(controls,feedback);content.append(form);
  if(x.provenance==='editorial_avecstudy'){
    const nav=node('div',null,'controls');
    const next=async action=>render(await call('poursuivre_revision',{...preferences,exercice_id:x.id,action,exclus:data.contexte?.exclus??[x.id]}));
    nav.append(button('Plus difficile',()=>next('plus_difficile')),button('Exercice suivant →',()=>next('suivant'),'next'));content.append(nav);
  }
  source(x);
  if(x.provenance==='editorial_avecstudy')void remember({...data,contexte:{...data.contexte,exercice_id:x.id,chapitre_id:x.chapitre_id}});
}
$('connect').onclick=async()=>{if(busy)return;busy=true;try{render(await call('connecter_compte'));}catch(e){status(e.message);}finally{busy=false;}};
app.ontoolresult=r=>{
  if(r.structuredContent?.presentation==='carte_interactive'&&!r._meta?.widget){
    status('Les données de la carte sont indisponibles. Rouvre la carte AvecStudy.');
    return;
  }
  render(r._meta?.widget??r.structuredContent);
};
app.onhostcontextchanged=theme;
try{await app.connect();ready=true;theme(app.getHostContext());}catch{status('La carte nécessite une connexion à ChatGPT. Rouvre AvecStudy pour reprendre la révision.');}
