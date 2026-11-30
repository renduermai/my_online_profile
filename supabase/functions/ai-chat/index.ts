import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
import {visitAddress,visitPath} from '../_shared/visit.ts';
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
const origins=new Set(['https://myrenduermai.com','https://www.myrenduermai.com','https://preview.myrenduermai.com','http://localhost:3001','http://localhost:3002',...(Deno.env.get('PROFILE_AI_ORIGINS')||'').split(',').map(x=>x.trim()).filter(Boolean)]);
const SYSTEM='你是小新（Shane）个人作品集的 AI 助手。本科哈尔滨理工，硕士华东师范；经历包括明略科技、爱奇艺、bilibili、SMG、马上消费。技能包括 SQL、Python、LangChain、RAG、LangGraph/LangSmith、Excel。作品包括 B 站视频、公众号技术文章及 GitHub 项目。请友好简洁回答，未提供的信息不要编造。';
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Access-Control-Allow-Origin':origins.has(origin)?origin:'null','Access-Control-Allow-Headers':'content-type, authorization, apikey, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','Content-Type':'application/json','Cache-Control':'no-store'};
 const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
 if(!origins.has(origin))return reply(403,{error:'来源未授权。'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{error:'仅支持 POST。'});
 try{
  const raw=await req.text();if(new TextEncoder().encode(raw).length>32768)return reply(413,{error:'对话内容过长，请缩短后重试。'});
  let input;try{input=JSON.parse(raw);}catch{return reply(400,{error:'请求格式无效。'});}
  const messages=input?.messages;
  if(!Array.isArray(messages)||!messages.length||messages.length>10||messages.some(m=>!['user','assistant'].includes(m?.role)||typeof m?.content!=='string'||m.content.length>8000)||messages.at(-1).role!=='user')return reply(400,{error:'对话格式不正确或过长。'});
  // Always read current server-side settings; keys never enter static snapshots.
  const logged=await db.from('profile_visit_events').insert({event:'ai-question',ip:visitAddress(req),path:visitPath(input.path),question:messages.at(-1).content});
  if(logged.error)console.warn('AI question archive unavailable');
  const {data:rows,error}=await db.from('profile_settings').select('key,value').in('key',['ai_key','ai_base','ai_model']);
  if(error)return reply(503,{error:'无法读取后台 AI 配置，请检查 profile_settings 的服务端读取权限。'});
  const cfg=Object.fromEntries((rows||[]).map(r=>[r.key,r.value.trim()]));
  if(!cfg.ai_key||!cfg.ai_base||!cfg.ai_model)return reply(503,{error:'请站长在后台保存 AI Key、接口地址和模型名。'});
  let url:URL;try{url=new URL(cfg.ai_base);}catch{return reply(503,{error:'后台 AI 接口地址格式错误，请填写纯 HTTPS 地址。'});}
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)return reply(503,{error:'后台 AI 接口地址必须是有效的 HTTPS 地址。'});
  if(!url.pathname.replace(/\/$/,'').endsWith('/chat/completions'))url.pathname=url.pathname.replace(/\/$/,'')+'/chat/completions';
  const res=await fetch(url,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.ai_key},body:JSON.stringify({model:cfg.ai_model,messages:[{role:'system',content:SYSTEM},...messages.map(m=>({role:m.role,content:m.content}))],max_tokens:1024,stream:false}),signal:AbortSignal.timeout(45000)});
  const json=await res.json().catch(()=>null);
  if(!res.ok)return reply(502,{error:res.status===401||res.status===403?'模型认证失败，请检查后台 Key、接口区域和模型权限。':res.status===429?'模型调用额度或频率受限，请稍后重试。':'模型调用失败，请检查后台模型名和接口地址。',upstreamStatus:res.status});
  const content=json?.choices?.[0]?.message?.content;
  if(typeof content!=='string'||!content.trim())return reply(502,{error:'模型没有返回有效文本，请检查模型配置。'});
  return reply(200,{content});
 }catch(error){return reply(502,{error:error instanceof Error&&['TimeoutError','AbortError'].includes(error.name)?'模型响应超时，请稍后重试。':'AI 服务连接失败，请检查后台接口地址或稍后重试。'});}
});
