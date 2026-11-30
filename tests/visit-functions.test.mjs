import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';
async function functionUnderTest(name,{archiveError=false}={}){
 const inserts=[];
 const db={from:table=>({insert:async row=>{inserts.push({table,...row});return {error:archiveError?{message:'unavailable'}:null};},select:()=>({in:async()=>({data:[{key:'ai_key',value:'test-server-secret'},{key:'ai_base',value:'https://model.example/v1'},{key:'ai_model',value:'test-model'}],error:null})})}),rpc:async()=>({error:null})};
 let handler;
 const helper=(await readFile('supabase/functions/_shared/visit.ts','utf8')).replace(/\bexport /g,'');
 const source=(await readFile(`supabase/functions/${name}/index.ts`,'utf8')).replace(/^import .*$/gm,'');
 const js=ts.transpileModule(helper+'\n'+source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 vm.runInNewContext(js,{Request,Response,URL,TextEncoder,TextDecoder,AbortSignal,console:{warn:()=>{}},createClient:()=>db,Deno:{env:{get:()=>''},serve:fn=>{handler=fn;}},fetch:async()=>Response.json({choices:[{message:{content:'模型回复'}}]})});
 const request=(body,headers={})=>new Request('https://example.test',{method:'POST',headers:{origin:'http://localhost:3002','content-type':'application/json','x-forwarded-for':'203.0.113.10, 10.0.0.1',...headers},body:JSON.stringify(body)});
 return {handler,inserts,request};
}
test('visit collector archives gateway address and server time; rejects foreign origins',async()=>{
 const {handler,inserts,request}=await functionUnderTest('profile-analytics');
 assert.equal((await handler(request({event:'page',path:'/tools/?private=query',ip:'forged',created_at:'1900-01-01'}))).status,204);
 assert.equal(inserts[0].ip,'203.0.113.10');assert.equal(inserts[0].path,'/tools/');assert.equal(inserts[0].created_at,undefined);
 assert.equal((await handler(request({event:'page',path:'/'},{origin:'https://foreign.example'}))).status,403);
 assert.equal(inserts.length,1);
 assert.equal((await handler(new Request('https://example.test',{method:'OPTIONS',headers:{origin:'http://localhost:3002'}}))).status,204);
});
test('AI archives only the submitted question and never returns the server secret',async()=>{
 const {handler,inserts,request}=await functionUnderTest('ai-chat');
 const response=await handler(request({path:'/?tracking=private',messages:[{role:'user',content:'old'},{role:'assistant',content:'previous'},{role:'user',content:'最新问题'}]}));
 assert.equal(response.status,200);assert.equal((await response.text()).includes('test-server-secret'),false);
 assert.equal(inserts.length,1);assert.equal(inserts[0].question,'最新问题');assert.equal(inserts[0].path,'/');
});
test('an unavailable archive does not break an otherwise working AI model',async()=>{
 const {handler,request}=await functionUnderTest('ai-chat',{archiveError:true});
 assert.equal((await handler(request({messages:[{role:'user',content:'你好'}]}))).status,200);
});
