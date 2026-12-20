import { createServer } from 'node:http';
import handler from './api/mcp.mjs';
import metadata from './api/oauth-metadata.mjs';
export const creerServeur = () => createServer((req,res) => {
  if (['/.well-known/oauth-protected-resource','/.well-known/oauth-protected-resource/mcp'].includes(req.url)) return metadata(req,res);
  if (req.url !== '/mcp') return res.writeHead(404).end();
  void handler(req,res);
});
if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  const port = Number(process.env.PORT ?? 3101);
  creerServeur().listen(port, '127.0.0.1', () => process.stdout.write('MCP : http://127.0.0.1:'+port+'/mcp\n'));
}
