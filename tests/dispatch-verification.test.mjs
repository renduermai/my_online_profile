import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';
async function checkPublication(homeId){
 const id='00000000-0000-4000-8000-000000000001',updates=[];
 const chain={select:()=>chain,in:()=>chain,order:()=>chain,limit:()=>chain,maybeSingle:async()=>({data:{id,status:'building',created_at:new Date().toISOString(),started_at:new Date().toISOString()},error:null})};
 const admin={auth:{getUser:async()=>({data:{user:{id:'admin'}}})},rpc:async()=>({data:true}),from:()=>chain};
 const service={from:()=>({update:value=>({eq:()=>({eq:async()=>{updates.push(value);return {error:null};}})})})};
 let handler,calls=0;
 const source=(await readFile('supabase/functions/profile-dispatch/index.ts','utf8')).replace(/^import .*$/gm,'');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,{Request,Response,URL,AbortSignal,Date,createClient:()=>calls++?service:admin,Deno:{env:{get:name=>name==='PROFILE_DISPATCH_ORIGINS'||name==='PROFILE_RELEASE_SITE_URL'?'https://myrenduermai.com':''},serve:fn=>{handler=fn;}},fetch:async url=>new URL(url).pathname==='/current-release.json'?Response.json({id}):new Response('<meta name="profile-release" content="'+homeId+'"/>')});
 const response=await handler(new Request('https://test.example',{method:'POST',headers:{Origin:'https://myrenduermai.com',Authorization:'Bearer admin-session','Content-Type':'application/json'},body:JSON.stringify({action:'status'})}));
 assert.equal(response.status,204);return updates;
}
test('a fresh version JSON cannot mark a stale homepage as deployed',async()=>{
 assert.equal((await checkPublication('old-release')).length,0);
});
test('matching homepage and version marker mark the release deployed',async()=>{
 const updates=await checkPublication('00000000-0000-4000-8000-000000000001');
 assert.equal(updates.length,1);assert.equal(updates[0].status,'deployed');
});
