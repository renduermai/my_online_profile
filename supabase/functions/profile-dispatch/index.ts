import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
const origins=new Set((Deno.env.get('PROFILE_DISPATCH_ORIGINS')||'').split(',').map(x=>x.trim()).filter(Boolean));
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 if(!origins.has(origin))return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return new Response(null,{status:405,headers});
 const auth=req.headers.get('authorization')||'';
 if(!auth.startsWith('Bearer '))return new Response(null,{status:401,headers});
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data}=await db.auth.getUser(auth.slice(7));
 if(!data.user)return new Response(null,{status:401,headers});
 if((await db.rpc('profile_is_admin')).data!==true)return new Response(null,{status:403,headers});
 const {count,error}=await db.from('profile_releases').select('id',{count:'exact',head:true}).eq('status','queued');
 if(error||!count)return new Response(null,{status:409,headers});
 const token=Deno.env.get('PROFILE_GITHUB_ACTIONS_TOKEN');
 if(!token)return new Response(null,{status:503,headers});
 const api='https://api.github.com/repos/renduermai/my_online_profile/actions/workflows/release.yml/dispatches';
 try{
  const result=await fetch(api,{method:'POST',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},body:JSON.stringify({ref:Deno.env.get('PROFILE_DEFAULT_BRANCH')||'main'})});
  return new Response(null,{status:result.ok?204:502,headers});
 }catch{return new Response(null,{status:502,headers});}
});
