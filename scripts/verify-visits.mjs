import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,secret=process.env.SUPABASE_SECRET_KEY,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(!url||new URL(url).hostname!=='bkayxwjagjvexrhfyqbk.supabase.co'||!secret||!key)throw Error('Correct project credentials required');
const start=new Date().toISOString(),origin='https://myrenduermai.com';
const question='发布验收：请用一句话介绍这个作品集。';
const visit=await fetch(url+'/functions/v1/profile-analytics',{method:'POST',headers:{Origin:origin,'Content-Type':'text/plain'},body:JSON.stringify({event:'page',path:'/'})});
assert.equal(visit.status,204);
const ai=await fetch(url+'/functions/v1/ai-chat',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({path:'/',messages:[{role:'user',content:question}]}),signal:AbortSignal.timeout(55000)});
assert.equal(ai.status,200);assert.ok((await ai.json()).content);
const rejected=await fetch(url+'/functions/v1/profile-analytics',{method:'POST',headers:{Origin:'https://unauthorized.example','Content-Type':'text/plain'},body:'{}'});
assert.equal(rejected.status,403);
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const service=createClient(url,secret,opts),admin=createClient(url,key,opts);
const checked=r=>{if(r.error)throw Error(r.error.message);return r.data;};
const link=checked(await service.auth.admin.generateLink({type:'magiclink',email:'1124742205@qq.com'}));
checked(await admin.auth.verifyOtp({type:'magiclink',token_hash:link.properties.hashed_token}));
try{
 const rows=checked(await admin.from('profile_visit_events').select('event,ip,created_at,question').gte('created_at',start));
 const page=rows.find(r=>r.event==='visit'),chat=rows.find(r=>r.event==='ai-question'&&r.question===question);
 assert.ok(page);assert.ok(chat);assert.ok(page.ip);assert.ok(chat.ip);
 console.log(JSON.stringify({visitStatus:visit.status,aiStatus:ai.status,visitArchived:!!page,questionArchived:!!chat,clientIpPresent:!!page.ip&&!!chat.ip,serverTimestampPresent:!!page.created_at&&!!chat.created_at,foreignOriginStatus:rejected.status}));
}finally{await admin.auth.signOut({scope:'local'});}
