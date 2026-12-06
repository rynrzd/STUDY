import { configCompte,protectedMetadata } from '../compte.mjs';
export default function metadata(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.writeHead(405,{Allow:'GET'}).end();
  try{const c=configCompte();if(!c)return res.writeHead(404).end();
    return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(protectedMetadata(c)));
  }catch{return res.writeHead(503).end();}
}
