// Same authenticated RPC + dispatcher used by the admin Publish button.
import {createClient} from '@supabase/supabase-js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,secret=process.env.SUPABASE_SECRET_KEY;
if(!url||new URL(url).hostname!=='bkayxwjagjvexrhfyqbk.supabase.co'||!key||!secret)throw Error('Correct project credentials required');
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const service=createClient(url,secret,opts),admin=createClient(url,key,opts);
const checked=r=>{if(r.error)throw Error(r.error.message);return r.data;};
const link=checked(await service.auth.admin.generateLink({type:'magiclink',email:'1124742205@qq.com'}));
const session=checked(await admin.auth.verifyOtp({type:'magiclink',token_hash:link.properties.hashed_token})).session;
try{
 if(checked(await admin.rpc('profile_is_admin'))!==true)throw Error('Administrator required');
 const active=checked(await admin.from('profile_releases').select('id,status').in('status',['queued','building']));
 let id=active[0]?.id;
 const statusOnly=process.argv[2]==='status';
 if(!id&&!statusOnly)id=checked(await admin.rpc('profile_queue'));
 const response=await fetch(url+'/functions/v1/profile-dispatch',{method:'POST',headers:{Origin:'https://myrenduermai.com',Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify(statusOnly?{action:'status'}:{}),signal:AbortSignal.timeout(20000)});
 if(!response.ok&&response.status!==409)throw Error('Dispatcher rejected release '+id+' (HTTP '+response.status+')');
 console.log(JSON.stringify({id,dispatchStatus:response.status}));
 console.log(JSON.stringify(checked(await admin.from('profile_releases').select('id,status,deployment_url').order('created_at',{ascending:false}).limit(1))));
}finally{await admin.auth.signOut({scope:'local'});}
