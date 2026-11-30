'use client';
import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {backendUrl,bucket,db} from '../../lib/supabase';
import {blankEntry,sections,type Entry,type Kind,type Module,type Snapshot} from '../../lib/schema';
import {Editor} from './editor';
import {MediaLibrary,prepare,type Medium} from './media';
import {VisitEvents} from './visit-events';

const tabs=['概览','内容','媒体库','模块','发布中心','访问统计','灵石区'] as const;
const dispatchUrl=process.env.NEXT_PUBLIC_DISPATCH_URL||(backendUrl?backendUrl.replace(/\/$/,'')+'/functions/v1/profile-dispatch':null);
type Release={id:string;status:'queued'|'building'|'deployed'|'failed';created_at:string;finished_at:string|null;error:string|null;deployment_url:string|null;reused_from:string|null};
type Metric={day:string;event:string;path:string;hits:number};
const releaseColumns='id,status,created_at,finished_at,error,deployment_url,reused_from';
const statusText={queued:'排队中',building:'构建与部署中',deployed:'已部署',failed:'失败'};
const statusNames={draft:'草稿',published:'待随快照公开',hidden:'隐藏'};
const date=(value?:string|null)=>value?new Date(value).toLocaleString('zh-CN'):'未知';
const config={site:'正式网站地址',edge:'EdgeOne 项目地址',expires:'域名到期时间',plan:'云服务套餐',cost:'预计年度成本',backup:'最近独立备份时间',sha:'GitHub 当前提交版本',ai_key:'AI Key（灵石区 ai-chat）',ai_base:'AI 接口地址',ai_model:'AI 模型'};
const message=(error:unknown)=>error instanceof Error?error.message:typeof error==='object'&&error&&'message' in error?String(error.message):String(error);
function check<T extends {error:unknown}>(result:T):T{if(result.error)throw result.error;return result;}

export function Admin(){
 const [access,setAccess]=useState<'loading'|'signed-out'|'denied'|'ready'|'offline'>('loading');
 const verify=useCallback(async()=>{
  if(!db){setAccess('offline');return;}
  const session=await db.auth.getSession();
  if(session.error||!session.data.session){setAccess('signed-out');return;}
  const result=await db.rpc('profile_is_admin');
  setAccess(result.error?'offline':result.data===true?'ready':'denied');
 },[]);
 useEffect(()=>{
  void verify();
  if(!db)return;
  const {data}=db.auth.onAuthStateChange((event,session)=>{
   if(!session)setAccess('signed-out');
   else if(event==='SIGNED_IN'||event==='TOKEN_REFRESHED')setTimeout(()=>void verify(),0);
  });
  return ()=>data.subscription.unsubscribe();
 },[verify]);
 const [loginError,setLoginError]=useState('');
 const [loginBusy,setLoginBusy]=useState(false);
 async function login(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!db)return;
  const fields=new FormData(e.currentTarget);
  setLoginBusy(true);setLoginError('');
  try{check(await db.auth.signInWithPassword({email:String(fields.get('email')),password:String(fields.get('password'))}));await verify();}
  catch(e){setLoginError(message(e));}finally{setLoginBusy(false);}
 }
 return <div className="admin"><main>
  <header className="admin-header"><div><a href="/">renduermai</a><h1>网站管理</h1></div>{db&&(access==='ready'||access==='denied'||access==='offline')&&<button onClick={()=>void db?.auth.signOut()}>退出登录</button>}</header>
  {access==='loading'&&<p>正在检查会话…</p>}
  {access==='offline'&&<section className="admin-box"><h2>{db?'暂时无法验证后台权限':'Supabase 尚未配置'}</h2><p>{db?'请检查项目是否可用，以及数据库迁移是否已经执行。':'在 .env.local 填写 Supabase 项目 URL 和 Publishable Key，然后重新构建网站。'}</p>{db&&<button onClick={()=>void verify()}>重试</button>}</section>}
  {access==='denied'&&<p role="alert">此账号未获管理员授权。</p>}
  {access==='signed-out'&&<form onSubmit={login} className="admin-box login"><h2>管理员登录</h2><label>电子邮箱<input autoComplete="username" name="email" type="email" required/></label><label>密码<input autoComplete="current-password" name="password" type="password" required/></label>{loginError&&<p role="alert">{loginError}</p>}<button className="admin-primary" disabled={loginBusy}>登录</button></form>}
  {access==='ready'&&db&&<Dashboard client={db}/>}
 </main></div>;
}

function Dashboard({client}:{client:SupabaseClient}){
 const [tab,setTab]=useState<typeof tabs[number]>('概览');
 const [entries,setEntries]=useState<Entry[]>([]);
 const [modules,setModules]=useState<Module[]>([]);
 const [media,setMedia]=useState<Medium[]>([]);
 const [releases,setReleases]=useState<Release[]>([]);
 const [published,setPublished]=useState<Snapshot|null>(null);
 const [stats,setStats]=useState<Metric[]>([]);
 const [settings,setSettings]=useState<Record<string,string>>({});
 const [search,setSearch]=useState('');
 const [kind,setKind]=useState<Kind|'all'>('all');
 const [coverUrls,setCoverUrls]=useState<Record<string,string>>({});
 const [selected,select]=useState<string[]>([]);
 const [active,setActive]=useState<Entry|null>(null);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [connected,setConnected]=useState(false);
 const reload=useCallback(async()=>{
  const [docs,mods,files,jobs,counts,configs,live]=await Promise.all([
   client.from('profile_entries').select('*').order('position'),
   client.from('profile_modules').select('*').order('position'),
   client.from('profile_media').select('*').eq('archived',false).order('created_at',{ascending:false}),
   client.from('profile_releases').select(releaseColumns).order('created_at',{ascending:false}).limit(30),
   client.from('profile_daily').select('*').gte('day',new Date(Date.now()-29*86400000).toISOString().slice(0,10)).order('day',{ascending:false}),
   client.from('profile_settings').select('*'),
   client.from('profile_releases').select('payload').eq('status','deployed').order('finished_at',{ascending:false}).limit(1).maybeSingle()
  ]);
  const err=[docs,mods,files,jobs,counts,configs,live].find(x=>x.error)?.error;
  if(err){setConnected(false);throw err;}
  setConnected(true);setEntries(docs.data||[]);setModules(mods.data||[]);setMedia(files.data||[]);setReleases(jobs.data||[]);setStats(counts.data||[]);
  setSettings(Object.fromEntries((configs.data||[]).map(row=>[row.key,row.value])));
  setPublished(live.data?.payload||null);
 },[client]);
 useEffect(()=>{void reload().catch(e=>setError(message(e)));},[reload]);
 const pending=releases.some(r=>r.status==='queued'||r.status==='building');
 useEffect(()=>{
  if(tab!=='发布中心'&&!pending)return;
  let checking=false;
  const timer=setInterval(()=>void (async()=>{
   if(checking)return;
   checking=true;
   try{
    const endpoint=dispatchUrl;
    if(pending&&endpoint){
     const {data}=await client.auth.getSession();
     if(data.session)await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action:'status'}),signal:AbortSignal.timeout(12000)});
    }
    await reload();
   }catch{/* A transient status failure must not erase the last known state. */}
   finally{checking=false;}
  })(),15000);
  return ()=>clearInterval(timer);
 },[client,tab,pending,reload]);
 async function run(callback:()=>Promise<void>,noticeText='已保存'){
  setError('');setNotice('');setBusy(true);
  try{await callback();await reload();setNotice(noticeText);}catch(e){setError(message(e));}finally{setBusy(false);}
 }
 async function resolveMedia(ref:string){
  if(/^\/greet\/[1-4]\.jpg$/.test(ref))return ref;
  if(!ref.startsWith('media:'))return /^https?:\/\//.test(ref)?ref:'';
  const result=await client.storage.from(bucket).createSignedUrl(ref.slice(6),3600);
  return result.data?.signedUrl||'';
 }
 const deployed=releases.find(r=>r.status==='deployed');
 const previous=releases.filter(r=>r.status==='deployed')[1];
 const visible=entries.filter(i=>(kind==='all'||i.kind===kind)&&[i.zh.title,i.en.title,i.slug,i.category].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 const totals=stats.reduce((sum,row)=>sum+(row.event==='page'?row.hits:0),0);
 const lastEdit=entries.map(x=>x.updated_at||'').sort().at(-1);
 const queuedItems=entries.filter(i=>i.status==='published'&&(i.kind==='home'||modules.some(m=>m.kind===i.kind&&m.enabled&&!m.href)));
 const queuedIds=new Set(queuedItems.map(i=>i.id));
 const publicById=new Map((published?.items||[]).map(i=>[i.id,i]));
 const payloadText=(entry:Entry)=>JSON.stringify([entry.kind,entry.slug,entry.featured,entry.priority,entry.position,entry.category,entry.date,entry.cover,entry.link,entry.keywords,entry.zh,entry.en]);
 const changeCount=queuedItems.filter(i=>!publicById.has(i.id)||payloadText(i)!==payloadText(publicById.get(i.id)!)).length+(published?.items||[]).filter(i=>!queuedIds.has(i.id)).length;
 useEffect(()=>{
  const refs=[...new Set(entries.map(i=>i.cover).filter(c=>c.startsWith('media:')))];
  if(!refs.length){setCoverUrls({});return;}
  let alive=true;
  void Promise.all(refs.map(async ref=>[ref,await resolveMedia(ref)] as const)).then(pairs=>{if(alive)setCoverUrls(Object.fromEntries(pairs));});
  return ()=>{alive=false;};
 },[entries,client]);
 const toggleDisplay=async(entry:Entry)=>{
  const next=entry.status==='published'?'hidden':'published';
  await run(async()=>{check(await client.from('profile_entries').update({status:next}).eq('id',entry.id));},next==='published'?'已设为展示，发布后生效':'已隐藏，发布后生效');
 };
 const uploadCover=async(entry:Entry,file:File)=>{
  if(!file.type.startsWith('image/'))throw new Error('封面请选择图片。');
  await run(async()=>{
   const {asset,extension}=await prepare(file,entry.kind!=='greetings');
   if(asset.size>10*1024*1024)throw new Error('图片超过 10 MiB。');
   const path=crypto.randomUUID()+'.'+extension;
   const result=await client.storage.from(bucket).upload(path,asset,{contentType:asset.type,upsert:false});
   if(result.error)throw result.error;
   const metadata=await client.from('profile_media').insert({path,name:file.name,category:'封面-'+sections[entry.kind][0],bytes:asset.size});
   if(metadata.error)throw metadata.error;
   check(await client.from('profile_entries').update({cover:'media:'+path}).eq('id',entry.id));
  },'封面已更新，发布后前端生效');
 };
 const clearCover=async(entry:Entry)=>{
  await run(async()=>{check(await client.from('profile_entries').update({cover:''}).eq('id',entry.id));},'封面已清除，发布后生效');
 };
 const uploadGreeting=async(file:File)=>{
  if(!file.type.startsWith('image/'))throw new Error('请选择 JPEG、PNG 或 WebP 图片。');
  const {asset,extension}=await prepare(file,false);
  if(asset.size>10*1024*1024)throw new Error('图片超过 10 MiB。');
  const path=crypto.randomUUID()+'.'+extension;
  check(await client.storage.from(bucket).upload(path,asset,{contentType:asset.type,upsert:false}));
  check(await client.from('profile_media').insert({path,name:file.name,category:'欢迎循环',bytes:asset.size}));
  return 'media:'+path;
 };
 const savePriority=async(entry:Entry,value:string)=>{
  const trimmed=value.trim();
  if(trimmed&&!/^\d+$/.test(trimmed)){setError('优先级请填 0 或正整数，留空表示不设置。');return;}
  const priority=trimmed?Number(trimmed):null;
  if(priority!==null&&!Number.isSafeInteger(priority)){setError('优先级数字过大。');return;}
  if(priority===entry.priority)return;
  await run(async()=>{check(await client.from('profile_entries').update({priority}).eq('id',entry.id));},priority===null?'优先级已清除，发布后生效':'优先级已保存，发布后生效');
 };
 const save=async(value:Entry)=>run(async()=>{
  if(!value.zh.title.trim()&&value.status==='published')throw new Error('公开内容需要中文标题。');
  const {updated_at,...record}=value;
  const query=client.from('profile_entries');
  if(updated_at){
   const result=check(await query.update(record).eq('id',record.id).eq('updated_at',updated_at).select('id').maybeSingle());
   if(!result.data)throw new Error('记录已被更新，请重新打开后再编辑。');
  }else check(await query.insert(record));
  setActive(null);
 });
 function queue(id?:string){
  void run(async()=>{
   const endpoint=dispatchUrl;
   if(!endpoint)throw new Error('自动发布尚未接通，请先完成云端发布配置。内容已保存。');
   check(await client.rpc('profile_queue',id?{previous_release:id}:{}));
    const {data}=await client.auth.getSession();
    if(!data.session)throw new Error('登录已过期，请重新登录。');
    const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token}});
    if(!response.ok)throw new Error('发布任务已保存，但云端触发失败。请在发布中心重试连接。');
  },'发布请求已入队。云端任务接单后会更新状态。');
 }
 function retryDispatch(){
  void run(async()=>{
   const endpoint=dispatchUrl;
   const {data}=await client.auth.getSession();
   if(!endpoint||!data.session)throw new Error('请检查自动发布配置和登录状态。');
   const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token},signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw new Error('云端连接失败，请检查 EdgeOne 构建配置。');
  },'已重新通知云端接单。');
 }
 function exportDraft(){
  const payload=JSON.stringify({modules,items:entries},null,2);
  const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='profile-draft-'+new Date().toISOString().slice(0,10)+'.json';link.click();URL.revokeObjectURL(url);
  setError('');setNotice('已导出整站草稿数据。可在本机执行 npm run preview -- <导出文件> [媒体备份目录] 生成预览。');
 }

 return <>
  <nav className="admin-nav" aria-label="后台模块">{tabs.map(name=><button key={name} aria-pressed={tab===name} onClick={()=>{setTab(name);setActive(null);setNotice('');}}>{name}</button>)}</nav>
  {error&&<p className="admin-error" role="alert">{error}</p>}{notice&&<p className="admin-notice" role="status">{notice}</p>}
  {tab==='概览'&&<section className="admin-box"><h2>概览</h2><dl className="resources">
   <dt>数据库</dt><dd>{connected?'已连接':'未验证'}</dd><dt>最近更新</dt><dd>{date(lastEdit)}</dd><dt>最近发布</dt><dd>{date(deployed?.finished_at)}</dd><dt>当前发布版本</dt><dd>{deployed?.id||'暂无'}</dd>
   <dt>编辑库草稿</dt><dd>{entries.filter(i=>i.status==='draft').length}</dd><dt>已公开作品</dt><dd>{published?(['videos','articles','projects'] as const).map(k=>sections[k][0]+' '+published.items.filter(i=>i.kind===k).length).join(' · '):'暂无发布版本'}</dd>
   <dt>近 30 天页面访问</dt><dd>{process.env.NEXT_PUBLIC_ANALYTICS_URL?totals:'未配置采集'}</dd></dl></section>}
  {tab==='内容'&&(active?<Editor key={active.id} initial={active} save={save} close={()=>setActive(null)} resolveMedia={resolveMedia} uploadGreeting={uploadGreeting}/>:<section className="admin-box">
   <div className="tool-row"><input aria-label="搜索内容" placeholder="搜索标题、标识或分类" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="内容类型" value={kind} onChange={e=>setKind(e.target.value as Kind|'all')}><option value="all">所有内容</option>{Object.entries(sections).map(([k,v])=><option key={k} value={k}>{v[0]}</option>)}</select><button className="admin-primary" onClick={()=>setActive(blankEntry(kind==='all'?'projects':kind))}>新增</button>
   <select aria-label="批量设置状态" value="" disabled={!selected.length||busy} onChange={e=>{const status=e.target.value;void run(async()=>{check(await client.from('profile_entries').update({status}).in('id',selected));select([]);});}}><option value="">批量设置状态</option>{Object.entries(statusNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
   <div className="admin-scroll"><table><thead><tr><th>选择</th><th>展示</th><th>封面</th><th>优先级</th><th>标题</th><th>类型</th><th>状态</th><th>排序</th><th>操作</th></tr></thead><tbody>{visible.map(i=><tr key={i.id}><td><input type="checkbox" aria-label={'选择 '+i.slug} checked={selected.includes(i.id)} onChange={e=>select(e.target.checked?[...selected,i.id]:selected.filter(x=>x!==i.id))}/></td><td><button className={'display-toggle'+(i.status==='published'?' on':'')} disabled={busy} aria-label={(i.status==='published'?'隐藏 ':'展示 ')+i.slug} onClick={()=>void toggleDisplay(i)}>{i.status==='published'?'● 展示':'○ 隐藏'}</button></td><td><div className="cover-cell">{i.cover&&(coverUrls[i.cover]||/^https?:\/\//.test(i.cover)||/^\/greet\/[1-4]\.jpg$/.test(i.cover)?<img src={coverUrls[i.cover]||i.cover} alt="封面"/>:<span className="cover-loading">…</span>)}<label className="cover-upload" title="上传封面">＋<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void uploadCover(i,file);}}/></label>{i.cover&&<button className="cover-clear" disabled={busy} title="清除封面" onClick={()=>void clearCover(i)}>×</button>}</div></td><td><input className="priority-input" type="number" min="0" step="1" aria-label={'优先级 '+i.slug} title="数字越小越靠前，留空则不设置" defaultValue={i.priority??''} placeholder="—" disabled={busy} onBlur={e=>void savePriority(i,e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}}}/></td><td>{i.zh.title||i.slug}{i.featured?' ★':''}</td><td>{sections[i.kind][0]}</td><td>{statusNames[i.status]}</td><td>{i.position}</td><td><div className="tool-row"><button onClick={()=>setActive(i)}>编辑</button><button disabled={busy} onClick={()=>{if(confirm('删除这条编辑库记录？当前公开快照保留到下一次发布。'))void run(async()=>{check(await client.from('profile_entries').delete().eq('id',i.id));select(selected.filter(x=>x!==i.id));},'记录已删除');}}>删除</button></div></td></tr>)}</tbody></table></div>
   {!visible.length&&<p>没有匹配的内容。</p>}
  </section>)}
  {tab==='媒体库'&&<MediaLibrary client={client} media={media} busy={busy} run={run}/>}
  {tab==='模块'&&<section className="admin-box"><h2>导航与模块</h2>{modules.map(m=><form className="module-form" key={m.id} onSubmit={e=>{
    e.preventDefault();const data=new FormData(e.currentTarget);
    void run(async()=>{check(await client.from('profile_modules').update({zh:data.get('zh'),en:data.get('en'),position:Number(data.get('position')),enabled:data.has('enabled'),href:data.get('href')||'',description:data.get('description'),description_en:data.get('description_en')}).eq('id',m.id));});
   }}><h3>{sections[m.kind][0]}</h3><div className="admin-grid"><label>中文名<input name="zh" defaultValue={m.zh} required/></label><label>英文名<input name="en" defaultValue={m.en} required/></label><label>排序<input name="position" type="number" defaultValue={m.position}/></label>{m.kind!=='home'&&<label>自定义链接<input name="href" defaultValue={m.href}/></label>}<label>中文介绍<input name="description" defaultValue={m.description}/></label><label>英文介绍<input name="description_en" defaultValue={m.description_en}/></label></div><label className="check"><input type="checkbox" name="enabled" defaultChecked={m.enabled}/>显示导航</label><button disabled={busy}>保存模块</button></form>)}</section>}
  {tab==='发布中心'&&<section className="admin-box"><h2>发布中心</h2><p>当前版本 {deployed?.id||'暂无'} · {date(deployed?.finished_at)}</p><p>最近编辑 {date(lastEdit)} · 有 {changeCount} 条内容与当前公开版不同。各条内容可在编辑界面预览。</p>
   <div className="tool-row"><button className="admin-primary" disabled={busy||pending} onClick={()=>queue()}>发布当前编辑库</button>{previous&&<button disabled={busy||pending} onClick={()=>queue(previous.id)}>回滚到上一正常版本</button>}<button disabled={busy} onClick={()=>void run(async()=>{},'已刷新')}>刷新</button><button disabled={busy} onClick={exportDraft}>导出整站草稿数据</button></div>
   {releases.some(r=>r.status==='queued')&&<button disabled={busy} onClick={retryDispatch}>重试连接云端</button>}
   {!releases.length&&<p>暂无发布记录。</p>}
   {releases.map(r=><div key={r.id} className="module-form"><strong>{statusText[r.status]}</strong><p>{r.id} · {date(r.created_at)}</p>{r.error&&<p>{r.error}</p>}{r.deployment_url&&<a href={r.deployment_url} target="_blank" rel="noreferrer">查看部署</a>} {r.status==='failed'&&<button disabled={busy||pending} onClick={()=>queue(r.id)}>重试此快照</button>}{r.status==='deployed'&&r.id!==deployed?.id&&<button disabled={busy||pending} onClick={()=>queue(r.id)}>重新部署此快照</button>}</div>)}
  </section>}
  {tab==='访问统计'&&<><VisitEvents client={client}/><section className="admin-box"><h2>访问统计 · 最近 30 天</h2><p>页面浏览 {totals}</p><div className="admin-scroll"><table><thead><tr><th>日期</th><th>事件</th><th>页面或作品</th><th>次数</th></tr></thead><tbody>{stats.map(r=><tr key={r.day+r.event+r.path}><td>{r.day}</td><td>{r.event}</td><td>{r.path}</td><td>{r.hits}</td></tr>)}</tbody></table></div></section></>}
  {tab==='灵石区'&&<section className="admin-box"><h2>灵石区</h2><dl className="resources">
   <dt>本地网站</dt><dd><a href="http://localhost:3000">http://localhost:3000</a></dd><dt>管理后台</dt><dd>{typeof location!=='undefined'?location.origin+'/admin/':'未知'}</dd>
   <dt>GitHub</dt><dd><a href="https://github.com/renduermai/my_online_profile">renduermai/my_online_profile</a></dd><dt>Supabase 项目</dt><dd>{backendUrl||'未配置'}</dd><dt>数据库</dt><dd>{connected?'已连接，容量未知':'未验证'}</dd><dt>媒体用量</dt><dd>{(media.reduce((n,m)=>n+m.bytes,0)/1048576).toFixed(2)} MiB 活跃文件 · 项目配额未知</dd><dt>EdgeOne 部署</dt><dd>{deployed?'最近记录 '+date(deployed.finished_at):'未知'}</dd><dt>HTTPS</dt><dd>{settings.site?.startsWith('https://')?'已填 HTTPS 地址，证书状态未知':'未知'}</dd>
   <dt>公开认证参数</dt><dd>已配置</dd><dt>云端密钥状态</dt><dd>未知，可通过 GitHub Actions 检查</dd><dt>恢复文档</dt><dd><a href="https://github.com/renduermai/my_online_profile/blob/main/RECOVERY.md">RECOVERY.md</a></dd>
  </dl><form className="module-form" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);void run(async()=>{check(await client.from('profile_settings').upsert(Object.keys(config).map(key=>({key,value:String(data.get(key)||'')}))));});}}><h3>手动维护</h3><div className="admin-grid">{Object.entries(config).map(([key,label])=><label key={key}>{label}<input name={key} defaultValue={settings[key]||''} placeholder="未知"/></label>)}</div><button disabled={busy}>保存</button></form></section>}
 </>;
}
