import {readFile,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createClient} from '@supabase/supabase-js';
import {stageSnapshot} from './snapshot.mjs';
import {mergeReleaseSource} from './release-source.mjs';

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret=process.env.SUPABASE_SECRET_KEY;
if (!url || new URL(url).hostname!=='bkayxwjagjvexrhfyqbk.supabase.co' || !secret)
  throw new Error('Correct Supabase project and build secret are required.');
const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
const checked=result=>{if(result.error)throw new Error(result.error.message);return result.data;};
const queued=checked(await db.from('profile_releases').select('id').eq('status','queued').order('created_at').limit(1).maybeSingle());
const job=queued
 ? checked(await db.from('profile_releases').update({status:'building',started_at:new Date().toISOString()}).eq('id',queued.id).eq('status','queued').select('id,payload').maybeSingle())
 : checked(await db.from('profile_releases').select('id,payload').eq('status','deployed').order('finished_at',{ascending:false}).limit(1).maybeSingle());
if(!job)throw new Error('No available release, or queued release was claimed by another build.');
try {
  const baseline=JSON.parse(await readFile('scripts/import/publish-source.json','utf8'));
  const source=mergeReleaseSource(baseline,job.payload);
  await stageSnapshot(source,job.id,async name=>{
    try {return await readFile(new URL('../public/brand-media/'+name,import.meta.url));}
    catch(error){if(error.code!=='ENOENT')throw error;}
    const blob=checked(await db.storage.from('profile-private').download(name));
    return blob.arrayBuffer();
  });
  for (const args of [['run','check'],['test'],['run','build']]) {
    await new Promise((resolve,reject)=>{
      const child=spawn(process.execPath,[process.env.npm_execpath,...args],{stdio:'inherit',env:{...process.env,REQUIRE_RELEASE:'1',NODE_OPTIONS:'--max-old-space-size=768'}});
      child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error('Build command failed: '+args.join(' '))));
    });
  }
  const html=await readFile('out/index.html','utf8');
  if(!html.includes('name="profile-release" content="'+job.id+'"'))throw new Error('Built homepage snapshot does not match the claimed release.');
  await writeFile('out/current-release.json',JSON.stringify({id:job.id}));
  // Keep building until the dispatcher verifies this ID on the deployed site.
  console.log('Build ready for hosting; release '+job.id);
} catch(error) {
  await db.from('profile_releases').update({status:'failed',finished_at:new Date().toISOString(),error:'构建失败，请查看 EdgeOne 构建日志。'}).eq('id',job.id).eq('status','building');
  throw error;
}
