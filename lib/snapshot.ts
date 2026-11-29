import fs from 'node:fs';
import path from 'node:path';
import demo from '../content/demo.json';
import {sections,toolProjectSlugs,type Snapshot} from './schema';
export function readSnapshot():Snapshot {
 const name = process.env.PROFILE_SNAPSHOT_FILE || path.join(process.cwd(),'.snapshot','public.json');
 if (fs.existsSync(name)){
  const snapshot:Snapshot=JSON.parse(fs.readFileSync(name,'utf8'));
  if(process.env.REQUIRE_RELEASE==='1'&&(snapshot.demo||!snapshot.id||snapshot.preview))throw new Error('A published snapshot is required.');
  return snapshot;
 }
 if (process.env.REQUIRE_RELEASE === '1') throw new Error('A published snapshot is required.');
 return demo as Snapshot;
}
export function navigation(snapshot:Snapshot) {
 const modules = snapshot.modules.length ? snapshot.modules : Object.entries(sections).map(([kind,[zh,en]],position)=>({id:kind,kind:kind as keyof typeof sections,zh,en,position,enabled:true,description:'',description_en:'',href:''}));
 return modules.filter(m=>m.enabled && (m.kind==='home'||m.kind==='tools'||m.href||snapshot.items.some(i=>i.kind===m.kind))).sort((a,b)=>a.position-b.position);
}
export function pageData(snapshot:Snapshot,kind:keyof typeof sections,slug?:string):Snapshot {
 const visible=new Set(navigation(snapshot).map(module=>module.kind));
 const items=snapshot.items.filter(item=>{
  if(item.kind==='home')return true;
  if(!visible.has(item.kind))return false;
  if(kind==='home')return item.kind==='contact'||item.featured&&['projects','videos','articles'].includes(item.kind);
  return (kind==='tools'?item.kind==='tools'||toolProjectSlugs.has(item.slug):item.kind===kind)&&(!slug||item.slug===slug);
 });
 return {demo:snapshot.demo,preview:snapshot.preview,id:snapshot.id,modules:[],items};
}
