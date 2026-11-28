import {readSnapshot} from '../lib/snapshot';
export const dynamic='force-static';
export default function robots(){const data=readSnapshot();return {rules:{userAgent:'*',disallow:data.demo||data.preview?'/':'/admin/'},sitemap:(process.env.NEXT_PUBLIC_SITE_URL||'https://myrenduermai.com')+'/sitemap.xml'};}
