import {notFound} from 'next/navigation';
import {type Kind} from '../../../lib/schema';
import {readSnapshot,navigation,pageData} from '../../../lib/snapshot';
import {Portfolio} from '../../portfolio';
export function generateStaticParams(){
 const data=readSnapshot();
 const available=new Set(navigation(data).filter(m=>!m.href).map(m=>m.kind));
 const params=data.items.filter(x=>x.kind!=='home'&&available.has(x.kind)).map(({kind,slug})=>({kind,slug}));
 return params.length?params:[{kind:'__empty__',slug:'__empty__'}];
}
export async function generateMetadata({params}:{params:Promise<{kind:Kind;slug:string}>}){const {kind,slug}=await params;const entry=readSnapshot().items.find(i=>i.kind===kind&&i.slug===slug);return {title:entry?.zh.title,description:entry?.zh.summary};}
export default async function Detail({params}:{params:Promise<{kind:Kind;slug:string}>}){const {kind,slug}=await params;const data=readSnapshot();const nav=navigation(data);const entry=data.items.find(i=>i.kind===kind&&i.slug===slug);if(!entry||!nav.some(m=>m.kind===kind))return notFound();return <Portfolio data={pageData(data,kind,slug)} nav={nav} kind={kind} entry={entry}/>;}
