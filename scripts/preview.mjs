import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {makePreviewSnapshot} from './snapshot.mjs';

function hasSignature(buffer,name){
 if(name.endsWith('.pdf'))return buffer.subarray(0,5).toString()==='%PDF-';
 if(name.endsWith('.png'))return buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(name.endsWith('.jpg'))return buffer[0]===255&&buffer[1]===216&&buffer[2]===255;
 return buffer.subarray(0,4).toString()==='RIFF'&&buffer.subarray(8,12).toString()==='WEBP';
}

export async function stagePreview(source,id,readMedia){
 const {snapshot,refs}=makePreviewSnapshot(source,id);
 const dir=resolve('public','release',id);
 await mkdir(dir,{recursive:true});
 await mkdir('.snapshot',{recursive:true});
 const missing=[];
 for(const name of refs){
  try{
   const buffer=Buffer.from(await readMedia(name));
   if(buffer.length>10485760||!hasSignature(buffer,name))throw new Error('invalid media');
   await writeFile(resolve(dir,name),buffer,{flag:'wx'});
  }catch{
   missing.push(name);
  }
 }
 // A preview should still build when a draft references a file that is not in
 // the local media backup; drop the broken reference instead of failing.
 let staged=snapshot;
 if(missing.length){
  let text=JSON.stringify(snapshot);
  for(const name of missing)text=text.split('/release/'+id+'/'+name).join('');
  staged=JSON.parse(text);
 }
 await writeFile(resolve(dir,'version.json'),JSON.stringify({id,preview:true}));
 await writeFile(resolve('.snapshot','preview.json'),JSON.stringify(staged));
 return {snapshot:staged,missing};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const file=process.argv[2];
 if(!file)throw new Error('Usage: npm run preview -- draft-export.json [media-directory]');
 const mediaDir=resolve(process.argv[3]||'.snapshot/media');
 const id=crypto.randomUUID();
 const source=JSON.parse(await readFile(resolve(file),'utf8'));
 const {snapshot,missing}=await stagePreview(source,id,name=>readFile(resolve(mediaDir,name)));
 if(missing.length)console.warn('缺少或无效的媒体文件，预览中已跳过：'+missing.join(', '));
 const npm=process.platform==='win32'?'npm.cmd':'npm';
 const result=spawnSync(npm,['run','build'],{
  cwd:process.cwd(),
  stdio:'inherit',
  shell:process.platform==='win32',
  env:{...process.env,PROFILE_SNAPSHOT_FILE:resolve('.snapshot','preview.json'),PROFILE_DIST_DIR:'out-preview',REQUIRE_RELEASE:'0'}
 });
 if(result.error)throw result.error;
 if(result.status!==0)throw new Error('预览构建失败（退出码 '+result.status+'）。');
 console.log('整站草稿预览已生成：out-preview/ · 条目 '+snapshot.items.length+' 条（含草稿与隐藏）· 仅本地使用，请勿上传。');
}
