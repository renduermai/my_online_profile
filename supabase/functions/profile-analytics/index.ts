import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
const origins=new Set((Deno.env.get('PROFILE_ANALYTICS_ORIGINS')||'').split(',').map(value=>value.trim()).filter(Boolean));
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 if(!origins.has(origin)||req.method!=='POST')return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin'};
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
  const response=await db.rpc('profile_count',{metric_event:event,metric_path:path});
  return new Response(null,{status:response.error?503:204,headers});
 }catch{return new Response(null,{status:400,headers});}
});
