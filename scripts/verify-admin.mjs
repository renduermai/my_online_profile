// Explicit release verification: disposable draft records and one private image.
// Credentials and admin sessions exist in process memory only.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';
import {makeSnapshot} from './snapshot.mjs';
import {mergeReleaseSource} from './release-source.mjs';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,secret=process.env.SUPABASE_SECRET_KEY,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(new URL(url).hostname!=='bkayxwjagjvexrhfyqbk.supabase.co'||!secret||!key)throw Error('Correct project credentials required');
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const service=createClient(url,secret,opts),admin=createClient(url,key,opts),anon=createClient(url,key,opts);
const checked=result=>{if(result.error)throw Error(result.error.message);return result.data;};
const link=checked(await service.auth.admin.generateLink({type:'magiclink',email:'1124742205@qq.com'}));
checked(await admin.auth.verifyOtp({token_hash:link.properties.hashed_token,type:'magiclink'}));
assert.equal(checked(await admin.rpc('profile_is_admin')),true);
assert.ok((await anon.from('profile_entries').select('id').limit(1)).error);
assert.ok((await anon.from('profile_visit_events').select('id').limit(1)).error);
assert.ok(Array.isArray(checked(await admin.from('profile_visit_events').select('id').limit(1))));
console.log('Admin login and live archive/anonymous permissions: PASS');
for(const row of checked(await admin.from('profile_media').select('path').eq('name','release-verification-temporary.jpg').eq('category','发布自检临时素材').eq('archived',false))){
 checked(await admin.rpc('profile_archive_media',{object_path:row.path}));
 checked(await service.storage.from('profile-private').remove([row.path]));
}
const ids=[],media=crypto.randomUUID()+'.jpg';let uploaded=false,registered=false;
try{
 const modules=checked(await admin.from('profile_modules').select('*'));
 const original=await readFile('public/greet/1.jpg');
 checked(await admin.storage.from('profile-private').upload(media,original,{contentType:'image/jpeg'}));uploaded=true;
 checked(await admin.from('profile_media').insert({path:media,name:'release-verification-temporary.jpg',category:'发布自检临时素材',bytes:original.length}));registered=true;
 for(const kind of ['work','career','greetings']){
  const id=crypto.randomUUID();ids.push(id);
  const record={id,kind,slug:'release-check-'+id,status:'draft',position:9999,cover:kind==='greetings'?'media:'+media:'',zh:{title:'发布自检临时记录',summary:'',body:'**Markdown 自检**',details:{}},en:{title:'Release verification',summary:'',body:'',details:{}}};
  checked(await admin.from('profile_entries').insert(record));
  checked(await admin.from('profile_entries').update({zh:{...record.zh,title:'修改后的临时记录'}}).eq('id',id));
  const saved=checked(await admin.from('profile_entries').select('*').eq('id',id).single());assert.equal(saved.zh.title,'修改后的临时记录');
  const snapshot=makeSnapshot({modules,items:[{...saved,status:'published'}]},crypto.randomUUID());
  assert.equal(snapshot.snapshot.items[0].zh.body,'**Markdown 自检**');
  if(kind==='greetings')assert.match(snapshot.snapshot.items[0].cover,/^\/release\//);
  checked(await admin.from('profile_entries').update({status:'hidden'}).eq('id',id));
  const hidden=checked(await admin.from('profile_entries').select('*').eq('id',id).single());assert.equal(makeSnapshot({modules,items:[hidden]},crypto.randomUUID()).snapshot.items.length,0);
  checked(await admin.from('profile_entries').delete().eq('id',id));
  assert.equal(checked(await admin.from('profile_entries').select('id').eq('id',id)).length,0);
  assert.equal(mergeReleaseSource({items:[{kind,slug:record.slug}]},{modules,items:[]}).items.length,0);
  console.log(kind+': live create/edit/hide/delete + Markdown/media snapshot: PASS');
 }
 const tools=checked(await admin.from('profile_entries').select('kind,slug,status').in('slug',['gh-boss-ocr','gh-simple-claude','gh-mp3-to-txt']));assert.equal(tools.length,3);assert.ok(tools.every(i=>i.kind==='tools'));
 console.log('Tool classification and storage upload: PASS');
}finally{
 if(ids.length)checked(await admin.from('profile_entries').delete().in('id',ids));
 if(registered)checked(await admin.rpc('profile_archive_media',{object_path:media}));
 if(uploaded)checked(await service.storage.from('profile-private').remove([media]));
 await admin.auth.signOut({scope:'local'});
 console.log('Disposable draft/media cleanup complete');
}
