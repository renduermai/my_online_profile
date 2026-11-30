'use client';
import {useState,type FormEvent} from 'react';
import {fields,sections,type Entry,type Kind,type Translation} from '../../lib/schema';
import {Rich} from '../portfolio';

export function Editor({initial,save,close,resolveMedia,uploadGreeting}:{initial:Entry;save:(value:Entry)=>Promise<void>;close:()=>void;resolveMedia:(value:string)=>Promise<string>;uploadGreeting:(file:File)=>Promise<string>}) {
 const [value,set]=useState(initial);
 const [lang,language]=useState<'zh'|'en'>('zh');
 const [preview,show]=useState(false);
 const [media,setMedia]=useState('');
 const [previewBody,setPreviewBody]=useState('');
 const [previewDetails,setPreviewDetails]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState(false);
 const [uploadBusy,setUploadBusy]=useState(false);
 const [uploadError,setUploadError]=useState('');
 const greeting=value.kind==='greetings';
 async function selectImage(file:File){setUploadBusy(true);setUploadError('');try{const ref=await uploadGreeting(file);setField('cover',ref);setMedia(await resolveMedia(ref));}catch(error){setUploadError(error instanceof Error?error.message:'上传失败，请重试。');}finally{setUploadBusy(false);}}
 const setField=<K extends keyof Entry>(key:K, field:Entry[K])=>set(current=>({...current,[key]:field}));
 const setText=(key:keyof Translation,field:string|Record<string,string>)=>set(current=>({...current,[lang]:{...current[lang],[key]:field}}));
 const translation=value[lang];
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);try{await save(value);}finally{setBusy(false);}}
 async function showPreview(){
  if(preview){show(false);return;}
  const values=[translation.body,...Object.values(translation.details)];
  const refs=[...new Set(values.flatMap(v=>v.match(/media:[0-9a-f-]{36}\.(?:webp|jpg|png|pdf)/gi)||[]))];
  const resolved=new Map(await Promise.all(refs.map(async ref=>[ref,await resolveMedia(ref)] as const)));
  const translate=(text:string)=>text.replace(/media:[0-9a-f-]{36}\.(?:webp|jpg|png|pdf)/gi,ref=>resolved.get(ref)||'');
  setMedia(await resolveMedia(value.cover));
  setPreviewBody(translate(translation.body));
  setPreviewDetails(Object.fromEntries(Object.entries(translation.details).map(([key,text])=>[key,translate(text)])));
  show(true);
 }
 return <form className="admin-box" onSubmit={submit}>
  <div className="tool-row"><h2>编辑内容</h2><button type="button" onClick={close}>返回列表</button></div>
  {greeting&&<section className="admin-box"><p>每条记录是“你好”区块的一个循环元素。无图片时显示标题文字；上传图片后显示图片，并保留散沙特效。保存后在发布中心发布，前端刷新生效。删除全部记录后循环留空，不会恢复默认内容。</p><label>添加或替换图片（原图，不裁剪）<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadBusy||busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void selectImage(file);}}/></label>{uploadBusy&&<p>图片上传中…</p>}{uploadError&&<p role="alert">{uploadError}</p>}{value.cover&&<><p>当前为图片元素：{value.cover}</p><button type="button" onClick={()=>{setField('cover','');setMedia('');}}>移除图片，改为文字</button>{media&&<img className="admin-preview" src={media} alt="欢迎图片预览"/>}</>}</section>}
  <div className="admin-grid">
   <label>内容类型<select value={value.kind} onChange={e=>{const kind=e.target.value as Kind;set(current=>({...current,kind,slug:kind==='greetings'&&!current.slug?'greeting-'+crypto.randomUUID().slice(0,12):current.slug}));}}>{Object.entries(sections).map(([k,v])=><option key={k} value={k}>{v[0]}</option>)}</select></label>
   <label>网址标识<input required pattern="[a-z0-9]([a-z0-9\-]{0,78}[a-z0-9])?" value={value.slug} onChange={e=>setField('slug',e.target.value)} placeholder="如 project-name"/></label>
   <label>分类<input value={value.category} onChange={e=>setField('category',e.target.value)}/></label>
   <label>关键词（用 | 分隔，最多 3 个）<input value={(value.keywords||[]).join(' | ')} onChange={e=>setField('keywords',e.target.value.split('|').map(k=>k.trim()).filter(Boolean).slice(0,3))} placeholder="LangChain | RAG | Claude"/></label>
   <label>日期<input type={['work','career'].includes(value.kind)?'text':'date'} value={value.date} onChange={e=>setField('date',e.target.value)}/></label>
   <label>排序<input type="number" value={value.position} onChange={e=>setField('position',Number(e.target.value))}/></label>
   <label>优先级（越小越靠前，留空不设置）<input type="number" min="0" value={value.priority??''} onChange={e=>setField('priority',e.target.value===''?null:Number(e.target.value))}/></label>
   <label>状态<select value={value.status} onChange={e=>setField('status',e.target.value as Entry['status'])}><option value="draft">草稿</option><option value="published">待随快照公开</option><option value="hidden">隐藏</option></select></label>
   <label>封面<input value={value.cover} onChange={e=>setField('cover',e.target.value)} placeholder="媒体库引用码或 HTTPS 图片"/></label>
   <label>原文或证明链接<input value={value.link} onChange={e=>setField('link',e.target.value)}/></label>
  </div>
  <label className="check"><input type="checkbox" checked={value.featured} onChange={e=>setField('featured',e.target.checked)}/> 首页精选</label>
  <div className="tool-row"><button type="button" aria-pressed={lang==='zh'} onClick={()=>{language('zh');show(false);}}>中文</button><button type="button" aria-pressed={lang==='en'} onClick={()=>{language('en');show(false);}}>English</button></div>
  <label>{greeting?'循环文字 / 图片名称':'标题'}<input value={translation.title} onChange={e=>setText('title',e.target.value)}/></label>
  <label>摘要<input value={translation.summary} onChange={e=>setText('summary',e.target.value)}/></label>
  <label>正文（Markdown）<textarea rows={8} value={translation.body} onChange={e=>setText('body',e.target.value)}/></label>
  {fields[value.kind].length>0&&<details><summary>扩展字段</summary><div className="admin-grid">{fields[value.kind].map(key=><label key={key}>{key}<textarea rows={2} value={translation.details[key]||''} onChange={e=>setText('details',{...translation.details,[key]:e.target.value})}/></label>)}</div></details>}
  {preview&&<section className="admin-box"><h2>{translation.title}</h2><p>{translation.summary}</p>{media&&<img className="admin-preview" src={media} alt="封面预览"/>}<Rich value={previewBody} preview/>{Object.entries(previewDetails).filter(([,v])=>v).map(([k,v])=><section key={k}><h3>{k}</h3><Rich value={v} preview/></section>)}</section>}
  <div className="tool-row"><button className="admin-primary" disabled={busy||uploadBusy}>保存</button><button type="button" onClick={()=>void showPreview()}>{preview?'关闭预览':'预览'}</button></div>
 </form>;
}
