import {navigation,readSnapshot} from '../lib/snapshot';
export const dynamic='force-static';
export default function sitemap(){const base=process.env.NEXT_PUBLIC_SITE_URL||'https://myrenduermai.com';const data=readSnapshot();if(data.demo||data.preview)return [];const nav=navigation(data);return [{url:base},...nav.filter(m=>m.kind!=='home'&&!m.href).map(m=>({url:base+'/'+m.kind+'/'})),...data.items.filter(i=>i.kind!=='home'&&nav.some(m=>m.kind===i.kind)).map(i=>({url:base+'/'+i.kind+'/'+i.slug+'/'}))];}
