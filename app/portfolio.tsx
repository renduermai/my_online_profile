'use client';
import './refresh.css';
import './november-update.css';
import {useEffect,useState} from 'react';
import {ArrowUpRight,BookOpen,Boxes,Camera,Code2,Home,Menu,Moon,Sun,UserRound,Video,Mail,Award,History,Layers3,GraduationCap,School,Building2,Clapperboard,Wallet,Wrench,Table2,Database} from 'lucide-react';
import {SiPython,SiLangchain,SiPostgresql,SiLanggraph,SiFastapi,SiPandas} from 'react-icons/si';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {byPriority,safeLink,entryDestination,sections,toolProjectSlugs,type Entry,type Kind,type Module,type Snapshot} from '../lib/schema';
import {track} from '../lib/analytics';
import {HomeBoard} from './home-board';
import {Showcase} from './showcase';
import {ToolCarousel} from './tool-carousel';
import GradientASCII from './GradientASCII';
import {VersionButton} from './version-history';

const icons={home:Home,about:UserRound,projects:Boxes,videos:Video,articles:BookOpen,honors:Award,timeline:History,skills:Code2,gallery:Camera,contact:Mail,custom:Layers3,tools:Wrench,work:Building2,career:GraduationCap,greetings:Home};
const journeyIcons:Record<string,typeof Home>={school:GraduationCap,university:School,company:Building2,media:Clapperboard,video:Video,finance:Wallet};
const skillIcons:Record<string,React.ReactNode>={
 'SQL':<SiPostgresql/>, 'Python':<SiPython/>, 'Langchain':<SiLangchain/>, 'RAG':<Database/>,
 'Langgraph/Langsmith':<SiLanggraph/>, 'Skill':<SiFastapi/>, 'Excel':<Table2/>
};
const radarAxes=[
 {label:'产品',detail:['首页瀑布流','求职Skill','PersonalAI']},
 {label:'数据分析',detail:['首页','会员','金融策略']},
 {label:'传媒洞察',detail:['元宇宙','热点','自媒体']},
 {label:'营销调研',detail:['蚂蚁保','瑞幸','Prada']},
 {label:'AI',detail:['评测','Langchain']}
];
const radarRings=[0.25,0.5,0.75,1];
const radarPoint=(index:number,value:number)=>{const angle=-Math.PI/2+index*2*Math.PI/5;const r=46*value;return [60+r*Math.cos(angle),60+r*Math.sin(angle)] as const;};
const radarPolygon=(values:number[])=>values.map((v,i)=>radarPoint(i,v).join(',')).join(' ');
 const route=(item:Entry)=>'/'+item.kind+'/'+item.slug+'/';
const linkLabel:Partial<Record<Kind,string>>={videos:'B 站原视频',articles:'公众号原文',projects:'项目链接',contact:'打开链接'};

export function Rich({value,preview=false}:{value:string;preview?:boolean}){
 return <div className="prose"><Markdown remarkPlugins={[remarkGfm]} urlTransform={safeLink} components={{img:({src,alt})=>typeof src==='string'&&(src.startsWith('/release/')||preview&&src)?<img src={src} alt={alt||''} loading="lazy"/>:null}}>{value}</Markdown></div>;
}

export function Portfolio({data,nav,kind,entry}:{data:Snapshot;nav:Module[];kind:Kind;entry?:Entry}){
 const [lang,setLang]=useState<'zh'|'en'>('zh');
 const [light,setLight]=useState(false);
 const [menu,setMenu]=useState(false);
 const [year,setYear]=useState('');
 const [category,setCategory]=useState('');
 const [video,setVideo]=useState(false);
 const [articleCategory,setArticleCategory]=useState('');
 const [radarTip,setRadarTip]=useState<{label:string;detail:string[]}|null>(null);
 useEffect(()=>{setLang(localStorage.getItem('lang')==='en'?'en':'zh');setLight(localStorage.getItem('theme')==='light');track('page',location.pathname);},[]);
 useEffect(()=>{document.documentElement.lang=lang==='en'?'en':'zh-CN';},[lang]);
 const t=(zh:string,en:string)=>lang==='en'?en:zh;
 const text=(i:Entry)=>i[lang].title?i[lang]:i.zh;
 const module=nav.find(m=>m.kind===kind);
 const fallback=(k:Kind)=>sections[k][lang==='en'?1:0];
 const label=(k:Kind)=>nav.find(m=>m.kind===k)?.[lang]||fallback(k);
 const profile=data.items.find(i=>i.kind==='home');
 const name=profile?text(profile).title:'小新';
 const profileImage=profile&&safeLink(profile.cover);
 const identity=<>{profileImage?<img className="avatar" src={profileImage} alt={name}/>:<span className="avatar monogram">{name.slice(0,1).toUpperCase()}</span>}<span><strong>{name}</strong><small>{t('个人作品集','Portfolio')}</small></span></>;
 const list=byPriority(data.items.filter(i=>i.kind===kind&&(kind!=='projects'||!toolProjectSlugs.has(i.slug))));
 const filtered=list.filter(i=>(!year||i.date.startsWith(year))&&(!category||i.category===category));
 const bv=entry?.zh.details['BV号']?.trim()||'';
 const validVideo=kind==='videos'&&/^BV[a-zA-Z0-9]{10}$/.test(bv);
 const original=entry&&(safeLink(entry.link)||(validVideo?'https://www.bilibili.com/video/'+bv+'/':''));
 const isHome=kind==='home'&&!entry;
 const navHref=(m:Module)=>isHome?(m.kind==='home'?'#top':'#'+m.kind):(safeLink(m.href)||(m.kind==='home'?'/':'/'+m.kind+'/'));
 const card=(i:Entry)=>{
  const Icon=icons[i.kind];
  const cover=safeLink(i.cover);
  const path=route(i);
  return <a className="work-card" href={entryDestination(i)} target="_blank" rel="noopener noreferrer" key={i.id}
   onClick={()=>{track('work',path);}}>
   {cover?<img className="cover" src={cover} alt="" loading="lazy"/>:<div className={'cover cover-'+i.kind}><Icon size={28} strokeWidth={1.5}/></div>}
   <div className="card-copy"><strong>{text(i).title}<ArrowUpRight size={16}/></strong>{text(i).summary&&<p>{text(i).summary}</p>}{(i.category||i.date)&&<small>{[i.category,i.date].filter(Boolean).join(' · ')}</small>}</div>
  </a>;
 };
 const articleCard=(i:Entry,index:number)=>{
  const link=/^https?:\/\//.test(i.link)?safeLink(i.link):route(i);
  const path=route(i);
  const words=(i.keywords||[]).slice(0,3);
  return <a className="article-item" href={link} key={i.id}
   target={link!==path?'_blank':undefined} rel={link!==path?'noreferrer':undefined}
   onClick={()=>{track('work',path);if(link!==path)track('outbound',path);}}>
   <span className="article-num">{index+1}</span>
   <span className="article-copy">
    <span className="article-head">{words.map(w=><small className="article-tag" key={w}>{w}</small>)}<strong>{text(i).title}</strong></span>
   </span>
  </a>;
 };
 const ArticleList=({all}:{all:Entry[]})=>{
  const cats=[...new Set(all.map(i=>i.category).filter(Boolean))].sort();
  const shown=articleCategory?all.filter(i=>i.category===articleCategory):all;
  return <>{cats.length>0&&<div className="article-filters"><button className={articleCategory===''?'active':''} onClick={()=>setArticleCategory('')}>{t('全部','All')}</button>{cats.map(c=><button key={c} className={articleCategory===c?'active':''} onClick={()=>setArticleCategory(c)}>{c}</button>)}</div>}
   <div className="article-list">{shown.map((item,index)=>articleCard(item,index))}</div></>;
 };
 const content=(i:Entry)=><><Rich value={text(i).body}/>{Object.entries(text(i).details).filter(([,value])=>value.trim()).map(([key,value])=><section className="detail-part" key={key}><h2>{key}</h2>{key==='PDF 简历'&&safeLink(value)?<p><a href={safeLink(value)} target="_blank" rel="noreferrer" onClick={()=>track('resume-view',route(i))}>{t('在线预览','View PDF')}</a> · <a href={safeLink(value)} download onClick={()=>track('resume-download',route(i))}>{t('下载简历','Download PDF')}</a></p>:key==='微信二维码'&&safeLink(value)?<img width="160" src={safeLink(value)} alt={key}/>:<Rich value={value}/>}</section>)}</>;
 const toolSlugs=toolProjectSlugs;
 const byKind=(k:Kind)=>byPriority(data.items.filter(i=>k==='tools'?i.kind==='tools'||toolSlugs.has(i.slug):i.kind===k&&(k!=='projects'||!toolSlugs.has(i.slug))));
 const block=(id:string,title:string,children:React.ReactNode,more?:Kind)=><section className="home-block" id={id}><header className="block-head"><h2>{title}</h2>{more&&nav.some(m=>m.kind===more)&&<a href={'/'+more+'/'}>{t('查看全部','View all')} <ArrowUpRight size={15}/></a>}</header>{children}</section>;
 const journeyList=<ol className="journey">{byKind('timeline').map(i=>{const cover=safeLink(i.cover);return <li className="journey-item" key={i.id} tabIndex={0} aria-label={text(i).title}>{cover?<img className="journey-logo" src={cover} alt={text(i).title}/>:<Building2 size={24} strokeWidth={1.6}/>}<div className="journey-tip" role="tooltip">{text(i).title}</div></li>;})}</ol>;
 return <div className={'site '+(light?'light':'dark')+(kind==='home'&&!entry?' no-sidebar':'')} id="top">
  <div className="ambient-ascii" aria-hidden="true"><GradientASCII colors={['#3b2453','#957eaa','#6d6677','#201c23']} shape="rise" characters=" =+xX0S8#@" cellSize={11} density={0.78} glyphOpacity={0.99} gradientOpacity={0.53} depthOfField={0.08} softness={0.34} scale={1.3} flow={1.55} speed={0.05} grain={0.04} dpr={1} style={{}} mouseInteraction={false} clickEffect="none"/></div>
  {kind==='home'&&!entry&&<div className="floating-prefs"><VersionButton lang={lang}/><button onClick={()=>{const next=lang==='zh'?'en':'zh';setLang(next);localStorage.setItem('lang',next);}}>{lang==='zh'?'EN':'中文'}</button></div>}
  <div className="mobile"><a className="brand" href="/">{identity}</a><button aria-label={t('展开导航','Menu')} aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu size={20}/></button></div>
  <aside className={menu?'sidebar expanded':'sidebar'}><a className="brand desktop" href="/">{identity}</a>
   <nav aria-label={t('主导航','Main navigation')}>{nav.map(m=>{const Icon=icons[m.kind];return <a key={m.id} className={kind===m.kind?'current':''} aria-current={kind===m.kind?'page':undefined} href={navHref(m)} onClick={()=>setMenu(false)}><Icon size={17}/>{m[lang]||fallback(m.kind)}</a>;})}</nav>
   <div className="sidebar-journey" id="timeline">{journeyList}</div>
   <div className="prefs"><VersionButton lang={lang}/><button onClick={()=>{const next=lang==='zh'?'en':'zh';setLang(next);localStorage.setItem('lang',next);}}>{lang==='zh'?'EN':'中文'}</button></div>
  </aside>
  <main className="canvas"><div className="reading">
   {data.preview&&<p className="preview-banner">{t('草稿预览 · 含未公开内容，仅本地查看，请勿上传','Draft preview · Unpublished content · Local only, do not upload')}</p>}
   {data.demo&&<p className="demo">{t('本地预览 · 内容为占位示例','Local preview · Placeholder content')}</p>}
   {entry?<article className="detail">
    <a href={'/'+kind+'/'} className="back">{t('返回','Back')} · {label(kind)}</a>
    <h1>{text(entry).title}</h1>{(entry.category||entry.date)&&<small>{[entry.category,entry.date].filter(Boolean).join(' · ')}</small>}
    {text(entry).summary&&<p className="lede">{text(entry).summary}</p>}
    {safeLink(entry.cover)&&<img className="detail-cover" src={safeLink(entry.cover)} alt={text(entry).title}/>}
    {validVideo&&(video?<iframe className="player" title={text(entry).title} src={'https://player.bilibili.com/player.html?autoplay=0&bvid='+bv} allowFullScreen/>:<button onClick={()=>setVideo(true)}>{t('加载 B 站播放器','Load Bilibili player')}</button>)}
    {original&&<p><a className="action" href={original} target="_blank" rel="noreferrer" onClick={()=>track('outbound',route(entry))}>{t(linkLabel[kind]||'查看证明或原文','Open original')} <ArrowUpRight size={15}/></a></p>}
    {content(entry)}
   </article>:isHome?<>
    <HomeBoard data={data} lang={lang}/>
    {block('skills',t('我的技能','Skills'),<div className="skills-layout"><div className="skill-list">{byKind('skills').map(i=>{const raw=i.zh.details['掌握程度']||'';const pct=Math.max(0,Math.min(100,parseInt(raw,10)||0));return <div className="skill" key={i.id}><div className="skill-head"><span className="skill-name">{skillIcons[text(i).title]||<Code2 size={15}/>}{text(i).title}</span><span>{pct}%</span></div><div className="skill-track"><div className="skill-fill" style={{width:pct+'%'}}/></div></div>;})}</div>
     <div className="radar-wrap"><svg className="radar" viewBox="0 0 120 120" role="img" aria-label={t('经历雷达图','Experience radar chart')}>
      {radarRings.map(r=><polygon key={r} points={radarPolygon(radarAxes.map(()=>r))} className="radar-ring"/>)}
      {radarAxes.map((_,i)=>{const [x,y]=radarPoint(i,1);return <line key={i} x1="60" y1="60" x2={x} y2={y} className="radar-axis"/>;})}
      <polygon points={radarPolygon([0.82,0.78,0.72,0.68,0.88])} className="radar-shape"/>
      {radarAxes.map((a,i)=>{const [x,y]=radarPoint(i,1.22);return <g key={a.label} className="radar-node" onMouseEnter={()=>setRadarTip(a)} onMouseLeave={()=>setRadarTip(null)}><circle cx={x} cy={y} r="13" className="radar-hit"/><text x={x} y={y+3} textAnchor="middle" className="radar-label">{a.label}</text></g>;})}
     </svg>{radarTip&&<div className="radar-tip"><strong>{radarTip.label}</strong><span>{radarTip.detail.join('、')}</span></div>}</div>
    </div>)}
    <div id="projects"><Showcase items={byKind('projects')} title={t('我的项目','My Projects')} subtitle={t('从真实问题出发，把想法变成可使用的作品。','Turning real problems into useful things.')} lang={lang}/></div>
    {block('articles',t('我的技术文章','Tech Articles'),<ArticleList all={byKind('articles')}/>,'articles')}
    <div id="videos"><Showcase items={byKind('videos').filter(i=>i.category==='空城计算器')} title={t('我的社区影响','Community Impact')} subtitle={t('空城计算器 · 把复杂知识讲清楚。','Making complex ideas easier to understand.')} lang={lang}/>
    <Showcase items={byKind('videos').filter(i=>i.category==='小新的转行日记')} title={t('小新的转行日记',"Shane’s Career Change Diary")} subtitle={t('持续学习，记录每一次真实的进步。','Learning in public, one step at a time.')} lang={lang}/></div>
    {block('tools',t('小工具','Tools'),<ToolCarousel items={byKind('tools')} lang={lang}/>)}
    {block('work',t('工作成果','Work'),<div className="work-detail">{byKind('work').map(i=><section className="work-entry" key={i.id}><header><strong>{text(i).title}</strong><span>{i.date}</span></header><Rich value={text(i).body}/></section>)}</div>)}
    {block('career',t('职业规划','Career Plan'),<div className="career-detail">{[...new Set(byKind('career').map(i=>i.category))].map(category=><section key={category}><h3>{category}</h3>{byKind('career').filter(i=>i.category===category).map(i=><div className="career-item" key={i.id}><strong>{text(i).title}</strong><Rich value={text(i).body}/></div>)}</section>)}</div>)}
    {block('contact',t('联系我','Contact'),<div className="contact-details"><div><a href="mailto:1124742205@qq.com">{t('邮箱','Email')}：1124742205@qq.com</a><p>{t('微信','WeChat')}：<span>xiaoxinxiaoxin110</span></p></div><img className="contact-qr" src="/contact/wechat.png" alt={t('微信联系二维码','WeChat contact QR code')}/></div>)}
   </>:kind==='tools'?<section className="home-block"><header className="section-title"><h1>{label(kind)}</h1></header><ToolCarousel items={byKind('tools')} lang={lang}/></section>:<>
    <header className="section-title"><h1>{label(kind)}</h1><p className="lede">{module&&(lang==='en'?module.description_en:module.description)}</p></header>
    <div className="filters">{kind==='timeline'&&<select aria-label={t('年份','Year')} value={year} onChange={e=>setYear(e.target.value)}><option value="">{t('全部年份','All years')}</option>{[...new Set(list.filter(i=>i.date).map(i=>i.date.slice(0,4)))].sort().reverse().map(v=><option key={v}>{v}</option>)}</select>}
    {list.some(i=>i.category)&&<select aria-label={t('分类','Category')} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t('全部分类','All categories')}</option>{[...new Set(list.map(i=>i.category).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>}</div>
    {kind==='about'?filtered.map(i=><article key={i.id} className="detail"><p>{text(i).summary}</p>{safeLink(i.cover)&&<img className="detail-cover" src={safeLink(i.cover)} alt=""/>}{content(i)}</article>):kind==='timeline'?<ol className="timeline">{[...filtered].sort((a,b)=>b.date.localeCompare(a.date)).map(i=><li key={i.id}><small>{i.date} {i.category}</small><a href={route(i)}>{text(i).title}</a><p>{text(i).summary}</p></li>)}</ol>:kind==='articles'?<ArticleList all={filtered}/>:<div className="work-grid">{filtered.map(card)}</div>}
   </>}
   <footer>{t('希望我们一起创造更多有意思的未来~','Let’s create a more interesting future together~')}</footer>
   <button className="back-to-top" aria-label={t('返回顶部','Back to top')} onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><svg width="42" height="50" viewBox="0 0 48 58" aria-hidden="true"><path d="M18 39 14 52 24 47 34 52 30 39" fill="#ffb85b"/><path d="M15 23C8 28 6 37 8 43l10-6m15-14c7 5 9 14 7 20l-10-6" fill="#b397ff"/><path d="M24 3C10 13 12 32 17 41h14c5-9 7-28-7-38Z" fill="#f4eeff"/><path d="M24 3c-4 3-7 7-9 12h18c-2-5-5-9-9-12Z" fill="#b397ff"/><circle cx="24" cy="25" r="7" fill="#6552bb"/><circle cx="22" cy="23" r="2" fill="#eee4ff"/><path d="M21 43h6l-3 11Z" fill="#ffdf83"/></svg></button>
  </div></main>
 </div>;
}
