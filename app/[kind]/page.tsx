import {notFound} from 'next/navigation';
import {sections,type Kind} from '../../lib/schema';
import {readSnapshot,navigation,pageData} from '../../lib/snapshot';
import {Portfolio} from '../portfolio';
export function generateStaticParams(){
 const params=navigation(readSnapshot()).filter(m=>m.kind!=='home'&&!m.href&&(m.kind==='tools'||readSnapshot().items.some(i=>i.kind===m.kind))).map(({kind})=>({kind}));
 return params.length?params:[{kind:'__empty__'}];
}
export async function generateMetadata({params}:{params:Promise<{kind:Kind}>}){const {kind}=await params;return {title:sections[kind]?.[0]};}
export default async function Section({params}:{params:Promise<{kind:Kind}>}){const {kind}=await params;const data=readSnapshot();const nav=navigation(data);if(!nav.some(m=>m.kind===kind))return notFound();return <Portfolio data={pageData(data,kind)} nav={nav} kind={kind}/>;}
