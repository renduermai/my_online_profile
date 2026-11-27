import {mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const kinds=new Set(['home','about','projects','videos','articles','honors','timeline','skills','gallery','contact','custom']);
const objectName=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png|pdf)$/;
const slug=/^[a-z0-9]([a-z0-9-]{0,78}[a-z0-9])?$/;
const asText=value=>typeof value==='string'?value:'';
const asOrder=value=>Number.isSafeInteger(value)?value:0;
const plainUrl=value=>{
 if(!value)return '';
 const url=new URL(value);
 if(!['https:','http:','mailto:'].includes(url.protocol)||url.username||url.password)throw new Error('公开链接必须使用 HTTPS、HTTP 或 mailto。');
 return url.href;
};

export function makeSnapshot(source,id){
 if(!Array.isArray(source?.items)||!Array.isArray(source?.modules)||source.demo)throw new Error('需要真实内容快照。');
 const refs=new Set();
 function mediaRef(value){
  const name=value.slice(6);
  if(!value.startsWith('media:')||!objectName.test(name))throw new Error('发布图片和 PDF 请使用媒体库引用码。');
  refs.add(name);
  return '/release/'+id+'/'+name;
 }
 const content=value=>asText(value).replace(/media:([0-9a-f-]{36}\.(?:webp|jpg|png|pdf))(?![a-z0-9.])/gi,full=>mediaRef(full));
 function translation(value){
  const details=Object.fromEntries(Object.entries(value?.details||{}).map(([k,v])=>[k,k==='PDF 简历'||k==='微信二维码'?(v?mediaRef(v):''):content(v)]));
  return {title:asText(value?.title),summary:asText(value?.summary),body:content(value?.body),details};
 }
 const modules=source.modules.filter(m=>kinds.has(m.kind)).map(m=>({id:asText(m.id),kind:m.kind,enabled:m.enabled===true,position:asOrder(m.position),zh:asText(m.zh),en:asText(m.en),description:asText(m.description),description_en:asText(m.description_en),href:plainUrl(asText(m.href))}));
 const enabled=new Set(modules.filter(m=>m.enabled&&!m.href).map(m=>m.kind));
 const items=source.items.filter(i=>i.status==='published'&&(i.kind==='home'||enabled.has(i.kind))).map(i=>{
  if(!slug.test(i.slug)||!i.zh?.title?.trim())throw new Error('公开内容需要有效网址标识及中文标题。');
  return {id:asText(i.id),kind:i.kind,slug:i.slug,status:'published',featured:i.featured===true,position:asOrder(i.position),category:asText(i.category),date:asText(i.date),cover:i.cover?mediaRef(i.cover):'',link:plainUrl(asText(i.link)),zh:translation(i.zh),en:translation(i.en)};
 });
 return {snapshot:{id,demo:false,items,modules},refs:[...refs]};
}

function hasSignature(buffer,name){
 if(name.endsWith('.pdf'))return buffer.subarray(0,5).toString()==='%PDF-';
 if(name.endsWith('.png'))return buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(name.endsWith('.jpg'))return buffer[0]===255&&buffer[1]===216&&buffer[2]===255;
 return buffer.subarray(0,4).toString()==='RIFF'&&buffer.subarray(8,12).toString()==='WEBP';
}
export async function stageSnapshot(source,id,readMedia){
 if(!/^[0-9a-f-]{36}$/.test(id))throw new Error('Invalid release ID.');
 const {snapshot,refs}=makeSnapshot(source,id);
 const assets=resolve('public','release');
 const dir=resolve(assets,id);
 await rm(assets,{recursive:true,force:true});
 await mkdir(dir,{recursive:true});
 await mkdir('.snapshot',{recursive:true});
 for(const name of refs){
  const buffer=Buffer.from(await readMedia(name));
  if(buffer.length>10485760||!hasSignature(buffer,name))throw new Error('无效的媒体文件或超出大小上限 '+name);
  await writeFile(resolve(dir,name),buffer,{flag:'wx'});
 }
 await writeFile(resolve(dir,'version.json'),JSON.stringify({id}));
 await writeFile('.snapshot/public.json',JSON.stringify(snapshot));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const file=process.argv[2];
 if(!file)throw new Error('Usage: npm run snapshot -- input.json [media-directory]');
 const dir=resolve(process.argv[3]||'.snapshot/media');
 await stageSnapshot(JSON.parse(await readFile(file,'utf8')),crypto.randomUUID(),name=>readFile(resolve(dir,name)));
}
