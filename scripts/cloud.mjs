import {appendFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';
import {stageSnapshot} from './snapshot.mjs';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SECRET_KEY;
if(!url||!key)throw new Error('Cloud release requires Supabase URL and secret key.');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const [command,id,outcome]=process.argv.slice(2);
function data(result){if(result.error)throw new Error(result.error.message);return result.data;}
if(command==='claim'){
 const queued=data(await db.from('profile_releases').select('id').eq('status','queued').order('created_at').limit(1).maybeSingle());
 if(queued){
  const job=data(await db.from('profile_releases').update({status:'building',started_at:new Date().toISOString()}).eq('id',queued.id).eq('status','queued').select('id').maybeSingle());
  if(job)await appendFile(process.env.GITHUB_OUTPUT,'id='+job.id+'\n');
 }
}else if(command==='stage'){
 const job=data(await db.from('profile_releases').select('payload').eq('id',id).eq('status','building').single());
 await stageSnapshot(job.payload,id,async name=>{
  const blob=data(await db.storage.from('profile-private').download(name));
  return blob.arrayBuffer();
 });
}else if(command==='finish'){
 const success=outcome==='success';
 const update={status:success?'deployed':'failed',finished_at:new Date().toISOString(),error:success?null:'云端任务未成功。请检查本次 GitHub Actions 日志。',deployment_url:success?process.env.NEXT_PUBLIC_SITE_URL||null:null};
 const row=data(await db.from('profile_releases').update(update).eq('id',id).eq('status','building').select('id').maybeSingle());
 if(!row)throw new Error('Release was no longer building.');
}else throw new Error('Unknown cloud release command.');
