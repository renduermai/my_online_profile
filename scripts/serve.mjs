import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
const root=resolve(process.env.PROFILE_DIST_DIR||'out');
const ports=Number(process.env.PORT||3000);
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.txt':'text/plain; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.xml':'application/xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.pdf':'application/pdf'};
createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+sep))throw new Error('invalid path');
  if((await stat(file)).isDirectory())file=resolve(file,'index.html');
  if(!(await stat(file)).isFile())throw new Error('invalid file');
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);
 }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});const fallback=createReadStream(resolve(root,'404.html'));fallback.on('error',()=>res.end('404'));fallback.pipe(res);}
}).listen(ports,'127.0.0.1',()=>console.log('http://localhost:'+ports));
