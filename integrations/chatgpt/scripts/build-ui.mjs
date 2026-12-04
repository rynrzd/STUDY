import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const root=new URL('../',import.meta.url);
const {outputFiles}=await build({entryPoints:[new URL('ui/widget.mjs',root).pathname],bundle:true,format:'esm',minify:true,write:false,target:'es2022',charset:'utf8'});
const html=readFileSync(new URL('ui/widget.html',root),'utf8')
  .replace('/*STYLE*/',()=>readFileSync(new URL('ui/widget.css',root),'utf8'))
  .replace('/*SCRIPT*/',()=>outputFiles[0].text.replaceAll('</script','<\\/script'));
writeFileSync(new URL('ui.generated.html',root),html);
process.stdout.write(JSON.stringify({ui_bytes:Buffer.byteLength(html)}));
