import type { Metadata } from 'next';
import './style.css';
import './admin.css';
export const metadata:Metadata = {
 title:{default:'renduermai · 个人作品集',template:'%s · renduermai'},
 description:'renduermai 的个人介绍、作品集与 AI 项目实验室。',
 metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://myrenduermai.com'),
 openGraph:{type:'website',title:'renduermai · 个人作品集',description:'个人介绍、作品集与 AI 项目实验室。',images:[{url:'/share.png',width:1200,height:630,alt:'renduermai · Portfolio / AI Project Lab'}]},
 twitter:{card:'summary_large_image',images:['/share.png']},
 icons:{icon:'/icon.svg'}
};
export default function Layout({children}:{children:React.ReactNode}) {
 return <html lang="zh-CN" suppressHydrationWarning><body>{children}</body></html>;
}
