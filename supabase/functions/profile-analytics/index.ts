import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
import {visitAddress,visitPath} from '../_shared/visit.ts';
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
const origins=new Set(['https://myrenduermai.com','https://www.myrenduermai.com','https://preview.myrenduermai.com','http://localhost:3001','http://localhost:3002',...(Deno.env.get('PROFILE_ANALYTICS_ORIGINS')||'').split(',').map(value=>value.trim()).filter(Boolean)]);
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 if(!origins.has(origin))return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type','Cache-Control':'no-store'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return new Response(null,{status:405,headers});
 if((Number(req.headers.get('content-length'))||0)>1024)return new Response(null,{status:413,headers});
 try{
  const reader=req.body?.getReader();
  let text='';let size=0;const decoder=new TextDecoder();
  if(!reader)return new Response(null,{status:400,headers});
  while(true){
   const part=await reader.read();if(part.done)break;
   size+=part.value.byteLength;
   if(size>1024){await reader.cancel();return new Response(null,{status:413,headers});}
   text+=decoder.decode(part.value,{stream:true});
  }
  const {event,path}=JSON.parse(text+decoder.decode());
  if(typeof event!=='string'||typeof path!=='string')return new Response(null,{status:400,headers});
  if(!['page','work','outbound','resume-view','resume-download','board-jump'].includes(event))return new Response(null,{status:400,headers});
  if(event==='page'){
   const saved=await db.from('profile_visit_events').insert({event:'visit',ip:visitAddress(req),path:visitPath(path)});
   if(saved.error)return new Response(null,{status:503,headers});
  }
  const response=await db.rpc('profile_count',{metric_event:event,metric_path:path});
  return new Response(null,{status:response.error?503:204,headers});
 }catch{return new Response(null,{status:400,headers});}
});
