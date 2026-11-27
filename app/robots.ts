import {readSnapshot} from '../lib/snapshot';
export const dynamic='force-static';
export default function robots(){return {rules:{userAgent:'*',disallow:readSnapshot().demo?'/':'/admin/'},sitemap:(process.env.NEXT_PUBLIC_SITE_URL||'https://myrenduermai.com')+'/sitemap.xml'};}
