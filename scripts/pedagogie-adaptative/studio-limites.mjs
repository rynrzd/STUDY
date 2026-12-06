import assert from'node:assert/strict';
import{mkdir,writeFile}from'node:fs/promises';
import PDFDocument from'pdfkit';
import sharp from'sharp';
import{getDocumentProxy,extractText}from'unpdf';
import{extraire,TAILLE_MAXIMALE_IMPORT}from'../../src/lib/extraction.ts';
import{fabriquerPdfCours}from'../../src/lib/export-pdf.ts';
import{REGLAGES_PAR_DEFAUT,texteDuBloc}from'../../src/lib/document-cours.ts';
import{supportDepuisDocument}from'../../src/lib/revision/support-document.ts';
const dossier='docs/pedagogie-adaptative/preuves/studio';await mkdir(dossier,{recursive:true});
const pdf=async(pages,scan=false)=>{
 const doc=new PDFDocument({size:'A4',autoFirstPage:false});const blocs=[];
 const fini=new Promise((res,rej)=>{doc.on('data',b=>blocs.push(b));doc.on('end',()=>res(Buffer.concat(blocs)));doc.on('error',rej)});
 doc.registerFont('corps','node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf');
 for(let i=1;i<=pages;i++){
  doc.addPage();
  if(scan)doc.image(await sharp({create:{width:512,height:512,channels:3,background:'#ffffff'}}).png().toBuffer(),50,50,{width:450});
  else doc.font('corps').fontSize(12).text(`PAGE_${String(i).padStart(3,'0')} — Température : 12,5 °C ; énergie : 2,4 kWh. L'indice et l'unité doivent rester fidèles.`,50,60);
 }
 doc.end();return fini;
};
const resultats=[];
const long=await pdf(50);await writeFile(`${dossier}/source-cinquante-pages.pdf`,long);
const source=await extraire(long),original=JSON.stringify(source);
const texte=source.blocs.map(texteDuBloc).join('\n');let position=-1;
for(let i=1;i<=50;i++){const marque=`PAGE_${String(i).padStart(3,'0')}`;const suivante=texte.indexOf(marque);assert.ok(suivante>position,marque);position=suivante}
assert.ok(texte.includes('12,5')&&texte.includes('2,4'),'chiffres conservés');
const derive=supportDepuisDocument(source,'limites-105');assert.ok(derive);assert.equal(JSON.stringify(source),original);
for(const[nom,document]of[['long-original',source],['long-revision',derive]]){
 const octets=await fabriquerPdfCours(document,{...REGLAGES_PAR_DEFAUT,modele:'fiche'});await writeFile(`${dossier}/${nom}.pdf`,octets);
 const lecteur=await getDocumentProxy(new Uint8Array(octets)),vue=(await lecteur.getPage(1)).getViewport({scale:1});
 assert.ok(Math.abs(vue.width-595.28)<1&&Math.abs(vue.height-841.89)<1);
 const sortie=String((await extractText(lecteur,{mergePages:true})).text);
 const marques=document.blocs.map(texteDuBloc).join(' ').match(/PAGE_\d{3}/gu)??[];
 for(const marque of marques)assert.ok(sortie.includes(marque),`${nom}/${marque}`);
 resultats.push({nom,pages:lecteur.numPages,marques:marques.length,octets:octets.length,alertes:document.rapport.alertes});
}
for(const[nom,octets]of[['cinquante-et-une-pages',await pdf(51)],['taille-depassee',Buffer.alloc(TAILLE_MAXIMALE_IMPORT+1)]]){
 await assert.rejects(()=>extraire(octets));resultats.push({nom,refuse:true});
}
const scan=await pdf(1,true);await writeFile(`${dossier}/source-scan-illisible.pdf`,scan);
let erreurScan;try{const lu=await extraire(scan);assert.ok(lu.rapport.alertes.length>0&&lu.blocs.every(b=>!texteDuBloc(b).trim()),'scan vide sans faux texte')}catch(e){erreurScan=e.message}
assert.ok(erreurScan&&!erreurScan.startsWith('scan vide'),'scan illisible explicitement refusé');resultats.push({nom:'scan-illisible',refuse:true,message:erreurScan});
await writeFile(`${dossier}/rapport-limites.json`,JSON.stringify({date:new Date().toISOString(),resultats},null,2)+'\n');
console.log('50 pages, ordre et chiffres ; deux exports A4 ; 51 pages, taille excessive et scan illisible refusés');
