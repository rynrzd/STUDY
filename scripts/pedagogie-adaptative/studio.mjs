import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {getDocumentProxy,extractText} from 'unpdf';
import {extraire} from '../../src/lib/extraction.ts';
import {fabriquerPdfCours} from '../../src/lib/export-pdf.ts';
import {REGLAGES_PAR_DEFAUT,texteDuBloc} from '../../src/lib/document-cours.ts';
import {supportDepuisDocument} from '../../src/lib/revision/support-document.ts';
const dossier='docs/pedagogie-adaptative/preuves/studio';await mkdir(dossier,{recursive:true});
const resultats=[];
for(const [nom,fichier] of [['pdf','source-trois-pages.pdf'],['docx','source-tableau-image.docx']]) {
 const octets=await readFile(`docs/recette-finale/preuves/studio/${fichier}`);
 const source=await extraire(octets);const avant=JSON.stringify(source);
 const derive=supportDepuisDocument(source,'revision-synthetique');assert.ok(derive,'support explicite à partir du texte réel');
 assert.equal(JSON.stringify(source),avant,'original intact');
 for(const [type,document] of [['original',source],['revision',derive]]){
  const sortie=await fabriquerPdfCours(document,{...REGLAGES_PAR_DEFAUT,modele:'fiche'});
  await writeFile(`${dossier}/${nom}-${type}.pdf`,sortie);
  const lecteur=await getDocumentProxy(new Uint8Array(sortie));
  const texte=String((await extractText(lecteur,{mergePages:true})).text).replace(/\s+/gu,' ');
  const vue=(await lecteur.getPage(1)).getViewport({scale:1});
  assert.ok(Math.abs(vue.width-595.28)<1&&Math.abs(vue.height-841.89)<1,'A4 portrait réel');
  for(const bloc of document.blocs.filter(b=>b.type==='paragraphe'||b.type==='encadre')) {
    const contenu=texteDuBloc(bloc).replace(/\s+/gu,' ').trim();
    if(contenu.length<1000 && !texte.includes(contenu))await writeFile(`${dossier}/diagnostic-${nom}-${type}.json`,JSON.stringify({attendu:contenu,texte},null,2));
    if(contenu.length<1000)assert.ok(texte.includes(contenu),`${nom}/${type}: texte intégral de bloc conservé`);
  }
  resultats.push({nom,type,pages:lecteur.numPages,largeur:vue.width,hauteur:vue.height,sourceOctets:octets.length,exportOctets:sortie.length,alertes:document.rapport.alertes});
 }
}
for(const [nom,octets] of [['vide',Buffer.alloc(0)],['corrompu',Buffer.from('%PDF-1.7 pas un PDF')]]) {
 let refuse=false;try{await extraire(octets)}catch{refuse=true}assert.ok(refuse,nom);resultats.push({nom,refuse});
}
await writeFile(`${dossier}/rapport.json`,JSON.stringify({date:new Date().toISOString(),limite:'Corpus synthétique, fidélité des textes vérifiée ; images exclues du support dérivé et avertissement conservé.',resultats},null,2)+'\n');
console.log('4 exports A4 réels vérifiés, original inchangé, fichiers vide/corrompu refusés');
