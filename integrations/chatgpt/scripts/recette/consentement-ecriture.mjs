// The bridge is a fixture. The widget, MCP, OAuth token and SQL writes are real.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

export async function verifierConsentementEcriture({browser,carte,call,compter}){
  const contexte=await browser.newContext();
  try{
    const page=await contexte.newPage();
    const depart=await compter();
    let demandes=0;
    await page.exposeBinding('outilRecette',async({frame},name,args)=>{
      assert.equal(frame,page.mainFrame());
      assert.equal(name,'enregistrer_tentative');
      demandes++;
      return call(name,args);
    });
    const hote='https://hote-fictif.test';
    const html=readFileSync(new URL('../../ui.generated.html',import.meta.url));
    await contexte.route('**/*',route=>{
      const url=route.request().url();
      if(url===hote+'/carte')return route.fulfill({contentType:'text/html',body:html});
      if(url!==hote+'/')return route.abort();
      return route.fulfill({contentType:'text/html',body:`<iframe title="Exercice"></iframe><script>
      const frame=document.querySelector('iframe');
      window.onmessage=async e=>{
        if(e.source!==frame.contentWindow||e.origin!==location.origin)return;
        const {id,method,params}=e.data;
        const send=m=>frame.contentWindow.postMessage({jsonrpc:'2.0',...m},location.origin);
        if(method==='ui/initialize')send({id,result:{protocolVersion:'2026-01-26',hostInfo:{name:'Recette',version:'1'},hostCapabilities:{serverTools:{},updateModelContext:{}},hostContext:{}}});
        else if(method==='tools/call')send({id,result:await window.outilRecette(params.name,params.arguments)});
        else if(id!==undefined)send({id,result:{}});
        if(method==='ui/notifications/initialized'){
          send({method:'ui/notifications/tool-input',params:{arguments:{}}});
          send({method:'ui/notifications/tool-result',params:await window.carteRecette()});
        }
      };
      frame.src='/carte';
      </script>`});
    });
    await page.exposeBinding('carteRecette',()=>carte);
    await page.goto(hote);
    const widget=page.frameLocator('iframe');
    const bouton=widget.getByRole('button',{name:'Valider et enregistrer',exact:true});
    await bouton.waitFor();
    await widget.getByRole('radio').first().check();
    assert.equal(demandes,0);
    assert.equal(await compter(),depart);
    await bouton.click();
    await widget.getByText('Tentative enregistrée dans AvecStudy.',{exact:true}).waitFor();
    assert.equal(demandes,1);
    assert.equal(await compter(),depart+1);
    assert.ok(await widget.getByRole('button',{name:'Enregistré',exact:true}).isDisabled());
  }finally{await contexte.close();}
}
