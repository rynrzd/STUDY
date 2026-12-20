// Resolve build dependencies inside this isolated module, including in Vercel.
import { build } from 'esbuild';
import { unlinkSync } from 'node:fs';
const file=new URL('./.export.generated.mjs',import.meta.url);
await build({
  entryPoints: [new URL('../../../src/lib/banque-catalogue.ts', import.meta.url).pathname],
  outfile: new URL('../recherche.generated.mjs', import.meta.url).pathname,
  bundle: true, platform: 'node', format: 'esm', target: 'node24',
});
try {
  await build({entryPoints:[new URL('./export-banque.mjs',import.meta.url).pathname],outfile:file.pathname,bundle:true,platform:'node',format:'esm',target:'node24',alias:{zod:import.meta.resolve('zod').replace('file://','')}});
  await import(file.href);
}finally{try{unlinkSync(file);}catch{/* Nothing to clean if compilation failed. */}}
