'use client';
import {useState,type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {bucket} from '../../lib/supabase';
export type Medium={path:string;name:string;category:string;bytes:number};
export async function prepare(file:File,compress:boolean){
 if(file.type==='application/pdf')return {asset:file,extension:'pdf'};
 const mime:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
 if(!mime[file.type])throw new Error('请选择 JPEG、PNG、WebP 或 PDF。');
 if(!compress)return {asset:file,extension:mime[file.type]};
 const bitmap=await createImageBitmap(file);
 try{
  const ratio=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
  const context=canvas.getContext('2d');if(!context)throw new Error('当前浏览器无法压缩图片。');
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',0.83));
  return blob?.type==='image/webp'&&blob.size<file.size?{asset:blob,extension:'webp'}:{asset:file,extension:mime[file.type]};
 }finally{bitmap.close();}
}
export function MediaLibrary({client,media,busy,run}:{client:SupabaseClient;media:Medium[];busy:boolean;run:(action:()=>Promise<void>,notice?:string)=>Promise<void>}){
 const [preview,setPreview]=useState<{url:string;name:string;pdf:boolean}|null>(null);
 const [copied,setCopied]=useState('');
 const [replacement,setReplacement]=useState<Medium|null>(null);
 function upload(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=e.currentTarget;const data=new FormData(form);const file=data.get('file');
  if(!(file instanceof File)||!file.size)return;
  void run(async()=>{
   const {asset,extension}=await prepare(file,data.has('compress'));
   if(asset.size>10*1024*1024)throw new Error('文件超过 10 MiB。');
   const path=crypto.randomUUID()+'.'+extension;
   const result=await client.storage.from(bucket).upload(path,asset,{contentType:asset.type,upsert:false});
   if(result.error)throw result.error;
   const metadata=await client.from('profile_media').insert({path,name:String(data.get('name')||file.name),category:String(data.get('category')||''),bytes:asset.size});
   if(metadata.error)throw metadata.error;
   setReplacement(null);form.reset();
  },replacement?'新版文件已上传，请使用新引用码更新内容。':'已上传到私有媒体库');
 }
 return <section className="admin-box"><h2>媒体库</h2>
  <p>使用引用码填写封面、二维码和简历。正文插图使用 <code>![说明](media:文件名)</code>。</p>
  <form onSubmit={upload} key={replacement?.path||'upload'}>
   <div className="admin-grid"><label>{replacement?'替换 '+replacement.name:'文件'}<input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required/></label><label>显示名称<input name="name" defaultValue={replacement?.name}/></label><label>分类<input name="category" defaultValue={replacement?.category}/></label></div>
   <label className="check"><input type="checkbox" name="compress" defaultChecked/>尝试压缩图片</label><div className="tool-row"><button className="admin-primary" disabled={busy}>{replacement?'上传替换版本':'上传'}</button>{replacement&&<button type="button" onClick={()=>setReplacement(null)}>取消替换</button>}</div>
  </form>
  {preview&&<div className="module-form"><button onClick={()=>setPreview(null)}>关闭预览</button>{preview.pdf?<p><a href={preview.url} target="_blank" rel="noreferrer">打开 PDF</a></p>:<img className="admin-preview" src={preview.url} alt={preview.name}/>}</div>}
  <div className="admin-scroll"><table><thead><tr><th>文件</th><th>分类</th><th>大小</th><th>引用码和操作</th></tr></thead><tbody>{media.map(m=><tr key={m.path}><td>{m.name}</td><td>{m.category}</td><td>{(m.bytes/1024).toFixed(1)} KiB</td><td><code>media:{m.path}</code><div className="tool-row"><button onClick={()=>void navigator.clipboard.writeText('media:'+m.path).then(()=>setCopied(m.path)).catch(()=>setCopied(''))}>{copied===m.path?'已复制':'复制'}</button>
    <button onClick={()=>void client.storage.from(bucket).createSignedUrl(m.path,300).then(({data})=>{if(data)setPreview({url:data.signedUrl,name:m.name,pdf:m.path.endsWith('.pdf')});})}>预览</button>
    <button onClick={()=>setReplacement(m)}>替换</button><button disabled={busy} onClick={()=>void run(async()=>{const result=await client.rpc('profile_archive_media',{object_path:m.path});if(result.error)throw result.error;},'已归档')}>归档</button></div></td></tr>)}</tbody></table></div>
 </section>;
}
