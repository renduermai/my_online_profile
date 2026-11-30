import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
const origins=new Set((Deno.env.get('PROFILE_DISPATCH_ORIGINS')||'').split(',').map(x=>x.trim()).filter(Boolean));
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 if(!origins.has(origin))return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return new Response(null,{status:405,headers});
 const auth=req.headers.get('authorization')||'';
 if(!auth.startsWith('Bearer '))return new Response(null,{status:401,headers});
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data}=await db.auth.getUser(auth.slice(7));
 if(!data.user)return new Response(null,{status:401,headers});
 if((await db.rpc('profile_is_admin')).data!==true)return new Response(null,{status:403,headers});
 const service=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
 const body=await req.json().catch(()=>({}));
 const {data:job,error}=await db.from('profile_releases').select('id,status,created_at,started_at').in('status',['queued','building']).order('created_at').limit(1).maybeSingle();
 if(error)return new Response(null,{status:500,headers});
 if(!job)return new Response(null,{status:204,headers});
 if(body.action==='status'){
  // Only a version served by the configured deployment origin proves publication.
  const site=Deno.env.get('PROFILE_RELEASE_SITE_URL');
  if(!site)return new Response(null,{status:503,headers});
  try{
   const version=await fetch(new URL('/current-release.json?t='+Date.now(),site),{cache:'no-store',signal:AbortSignal.timeout(8000)});
   const home=await fetch(new URL('/?release-check='+Date.now(),site),{cache:'no-store',signal:AbortSignal.timeout(8000)});
   if(version.ok&&(await version.json()).id===job.id&&home.ok&&(await home.text()).includes('name="profile-release" content="'+job.id+'"')){
    const done=await service.from('profile_releases').update({status:'deployed',finished_at:new Date().toISOString(),deployment_url:site,error:null}).eq('id',job.id).eq('status','building');
    return new Response(null,{status:done.error?500:204,headers});
   }
  }catch{/* Keep the previous deployment and retry verification later. */}
  const age=Date.now()-Date.parse(job.started_at||job.created_at);
  // A claimed build may still deploy after a timeout; do not unlock it blindly.
  if(job.status==='queued'&&age>30*60*1000){
   const failed=await service.from('profile_releases').update({status:'failed',finished_at:new Date().toISOString(),error:'30 分钟内构建器未接单，请检查 EdgeOne 连接后重新发布。'}).eq('id',job.id).eq('status','queued');
   if(failed.error)return new Response(null,{status:500,headers});
  }
  return new Response(null,{status:204,headers});
 }
 if(job.status!=='queued')return new Response(null,{status:409,headers});
 const hook=Deno.env.get('PROFILE_EDGEONE_DEPLOY_HOOK')?.trim();
 if(!hook)return new Response(null,{status:503,headers});
 try{
  const parsed=new URL(hook);
  if(parsed.protocol!=='https:'||parsed.hostname!=='pages-api.edgeone.ai'||!/^\/v1\/webhook\/[a-f0-9]+$/.test(parsed.pathname)||parsed.search||parsed.hash)throw new Error('Invalid hook');
 }catch{return new Response(JSON.stringify({error:'invalid_webhook_secret'}),{status:503,headers:{...headers,'Content-Type':'application/json'}});}
 try{
  const result=await fetch(hook,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(10000)});
  const payload=await result.json().catch(()=>null);
  const accepted=result.ok&&payload?.code===0&&payload?.data?.res?.code===0&&typeof payload?.data?.res?.deploymentId==='string';
  if(accepted)return new Response(null,{status:204,headers});
  // Return diagnostic codes only; never return the hook URL or provider payload.
  return new Response(JSON.stringify({error:'edgeone_trigger_rejected',httpStatus:result.status,code:payload?.code??null,nestedCode:payload?.data?.res?.code??null}),{status:502,headers:{...headers,'Content-Type':'application/json'}});
 }catch(error){
  const detail=(error instanceof Error?error.message:'unknown').replaceAll(hook,'[redacted]').replace(/https?:\/\/[^\s"']+/g,'[url]').replace(/[a-f0-9]{32,}/gi,'[redacted]').slice(0,300);
  return new Response(JSON.stringify({error:'edgeone_trigger_network',kind:error instanceof Error?error.name:'unknown',detail}),{status:502,headers:{...headers,'Content-Type':'application/json'}});
 }
});
