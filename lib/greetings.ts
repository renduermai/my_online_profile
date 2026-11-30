import {byPriority,type Snapshot} from './schema';
export type GreetingItem={kind:'text';value:string}|{kind:'image';src:string};
export function greetingItems(data:Snapshot,lang:'zh'|'en'):GreetingItem[]{
 if(!data.modules.some(m=>m.kind==='greetings'&&m.enabled))return [];
 return byPriority(data.items.filter(i=>i.kind==='greetings')).flatMap((entry):GreetingItem[]=>{
  if(entry.cover)return /^\/greet\/[1-4]\.jpg$|^\/release\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(entry.cover)?[{kind:'image',src:entry.cover}]:[];
  const value=(entry[lang].title||entry.zh.title).trim();
  return value?[{kind:'text',value}]:[];
 });
}
