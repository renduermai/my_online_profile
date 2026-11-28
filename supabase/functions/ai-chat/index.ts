import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
const origins=new Set((Deno.env.get('PROFILE_ANALYTICS_ORIGINS')||'').split(',').map(value=>value.trim()).filter(Boolean));

const SYSTEM='你是「小新」个人网站的 AI 助手。小新（Shane）零基础转行 AI：本科哈尔滨理工，硕士华东师范大学；先后在明略科技、爱奇艺、bilibili、SMG、马上消费工作；技能包括 SQL、Python、LangChain、RAG、LangGraph/LangSmith、Excel；做过 B 站视频（空城计算器、小新的转行日记）、微信公众号技术文章、GitHub 开源项目。用友好、简洁、第一人称代「小新」回答访客问题，涉及岗位匹配时结合以上经历。';

Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin','Content-Type':'application/json'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(!origins.has(origin)||req.method!=='POST')return new Response(JSON.stringify({error:'forbidden'}),{status:403,headers});
 try{
  if((Number(req.headers.get('content-length'))||0)>4096)return new Response(JSON.stringify({error:'too large'}),{status:413,headers});
  const {messages}=await req.json();
  if(!Array.isArray(messages)||messages.length>20)return new Response(JSON.stringify({error:'bad request'}),{status:400,headers});
  const {data:rows}=await db.from('profile_settings').select('key,value').in('key',['ai_key','ai_base','ai_model']);
  const cfg=Object.fromEntries((rows||[]).map(r=>[r.key,r.value]));
  if(!cfg.ai_key)return new Response(JSON.stringify({error:'AI 未配置'}),{status:503,headers});
  const res=await fetch((cfg.ai_base||'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/,'')+'/chat/completions',{
   method:'POST',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.ai_key},
   body:JSON.stringify({model:cfg.ai_model||'qwen-plus',messages:[{role:'system',content:SYSTEM},...messages]})
  });
  const json=await res.json();
  if(!res.ok)return new Response(JSON.stringify({error:json?.error?.message||'upstream error'}),{status:502,headers});
  return new Response(JSON.stringify({content:json?.choices?.[0]?.message?.content||'（无回复）'}),{status:200,headers});
 }catch(e){return new Response(JSON.stringify({error:String(e)}),{status:500,headers});}
});
