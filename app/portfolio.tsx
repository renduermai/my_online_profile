'use client';
import {useEffect,useState} from 'react';
import {ArrowUpRight,BookOpen,Boxes,Camera,Code2,Home,Menu,Moon,Sun,UserRound,Video,Mail,Award,History,Layers3} from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {safeLink,sections,type Entry,type Kind,type Module,type Snapshot} from '../lib/schema';
import {track} from '../lib/analytics';

const icons={home:Home,about:UserRound,projects:Boxes,videos:Video,articles:BookOpen,honors:Award,timeline:History,skills:Code2,gallery:Camera,contact:Mail,custom:Layers3};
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
 useEffect(()=>{setLang(localStorage.getItem('lang')==='en'?'en':'zh');setLight(localStorage.getItem('theme')==='light');track('page',location.pathname);},[]);
 useEffect(()=>{document.documentElement.lang=lang==='en'?'en':'zh-CN';},[lang]);
 const t=(zh:string,en:string)=>lang==='en'?en:zh;
 const text=(i:Entry)=>i[lang].title?i[lang]:i.zh;
 const module=nav.find(m=>m.kind===kind);
 const fallback=(k:Kind)=>sections[k][lang==='en'?1:0];
 const label=(k:Kind)=>nav.find(m=>m.kind===k)?.[lang]||fallback(k);
 const profile=data.items.find(i=>i.kind==='home');
 const name=profile?text(profile).title:'renduermai';
 const profileImage=profile&&safeLink(profile.cover);
 const identity=<>{profileImage?<img className="avatar" src={profileImage} alt={name}/>:<span className="avatar monogram">{name.slice(0,1).toUpperCase()}</span>}<span><strong>{name}</strong><small>{t('个人作品集','Portfolio')}</small></span></>;
 const list=data.items.filter(i=>i.kind===kind).sort((a,b)=>a.position-b.position);
 const filtered=list.filter(i=>(!year||i.date.startsWith(year))&&(!category||i.category===category));
 const bv=entry?.zh.details['BV号']?.trim()||'';
 const validVideo=kind==='videos'&&/^BV[a-zA-Z0-9]{10}$/.test(bv);
 const original=entry&&(safeLink(entry.link)||(validVideo?'https://www.bilibili.com/video/'+bv+'/':''));
 const card=(i:Entry)=>{
  const Icon=icons[i.kind];
  const cover=safeLink(i.cover);
  const articleLink=i.kind==='articles'&&/^https?:\/\//.test(i.link)?safeLink(i.link):'';
  const path=route(i);
  return <a className={articleLink?'work-card article-cover-card':'work-card'} href={articleLink||path} key={i.id}
   target={articleLink?'_blank':undefined} rel={articleLink?'noreferrer':undefined}
   aria-label={articleLink?t('打开公众号原文','Open WeChat article')+' · '+text(i).title:undefined}
   onClick={()=>{track('work',path);if(articleLink)track('outbound',path);}}>
   {cover?<img className="cover" src={cover} alt="" loading="lazy"/>:<div className={'cover cover-'+i.kind}>{articleLink?<ArrowUpRight size={28} strokeWidth={1.5}/>:<Icon size={28} strokeWidth={1.5}/>}</div>}
   {!articleLink&&<div className="card-copy"><strong>{text(i).title}<ArrowUpRight size={16}/></strong>{text(i).summary&&<p>{text(i).summary}</p>}{(i.category||i.date)&&<small>{[i.category,i.date].filter(Boolean).join(' · ')}</small>}</div>}
  </a>;
 };
 const content=(i:Entry)=><><Rich value={text(i).body}/>{Object.entries(text(i).details).filter(([,value])=>value.trim()).map(([key,value])=><section className="detail-part" key={key}><h2>{key}</h2>{key==='PDF 简历'&&safeLink(value)?<p><a href={safeLink(value)} target="_blank" rel="noreferrer" onClick={()=>track('resume-view',route(i))}>{t('在线预览','View PDF')}</a> · <a href={safeLink(value)} download onClick={()=>track('resume-download',route(i))}>{t('下载简历','Download PDF')}</a></p>:key==='微信二维码'&&safeLink(value)?<img width="160" src={safeLink(value)} alt={key}/>:<Rich value={value}/>}</section>)}</>;
 return <div className={'site '+(light?'light':'dark')}>
  <div className="mobile"><a className="brand" href="/">{identity}</a><button aria-label={t('展开导航','Menu')} aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu size={20}/></button></div>
  <aside className={menu?'sidebar expanded':'sidebar'}><a className="brand desktop" href="/">{identity}</a>
   <nav aria-label={t('主导航','Main navigation')}>{nav.map(m=>{const Icon=icons[m.kind];return <a key={m.id} className={kind===m.kind?'current':''} aria-current={kind===m.kind?'page':undefined} href={safeLink(m.href)||(m.kind==='home'?'/':'/'+m.kind+'/')}><Icon size={17}/>{m[lang]||fallback(m.kind)}</a>;})}</nav>
   <div className="prefs"><button aria-label={t('切换主题','Toggle theme')} onClick={()=>{setLight(!light);localStorage.setItem('theme',light?'dark':'light');}}>{light?<Moon size={17}/>:<Sun size={17}/>}</button><button onClick={()=>{const next=lang==='zh'?'en':'zh';setLang(next);localStorage.setItem('lang',next);}}>{lang==='zh'?'EN':'中文'}</button></div>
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
   </article>:kind==='home'?<>
    <header className="hero"><h1>{t('你好，我是','Hi, I am')} <span>{name}</span></h1>
     {profile&&<><p className="lede">{text(profile).summary}</p>{content(profile)}</>}
     <div className="hero-actions">{(['projects','about','contact'] as Kind[]).filter(k=>nav.some(m=>m.kind===k)).map(k=><a key={k} className={k==='projects'?'action primary':'action'} href={'/'+k+'/'}>{label(k)} <ArrowUpRight size={15}/></a>)}</div>
    </header>
    {(['projects','videos','articles'] as Kind[]).filter(k=>nav.some(m=>m.kind===k)).map(k=>{const items=data.items.filter(i=>i.kind===k&&i.featured).sort((a,b)=>a.position-b.position);return items.length>0&&<section className="featured" key={k}><header><h2>{k==='projects'?t('精选项目','Selected projects'):label(k)}</h2><a href={'/'+k+'/'}>{t('查看全部','View all')} <ArrowUpRight size={15}/></a></header><div className="work-grid">{items.map(card)}</div></section>;})}
    {nav.some(m=>m.kind==='contact')&&<section className="featured"><h2>{label('contact')}</h2><div className="hero-actions">{data.items.filter(i=>i.kind==='contact').map(i=><a key={i.id} className="action" href={safeLink(i.link)||route(i)} onClick={()=>track('outbound',route(i))}>{text(i).title}</a>)}</div></section>}
   </>:<>
    <header className="section-title"><h1>{label(kind)}</h1><p className="lede">{module&&(lang==='en'?module.description_en:module.description)}</p></header>
    <div className="filters">{kind==='timeline'&&<select aria-label={t('年份','Year')} value={year} onChange={e=>setYear(e.target.value)}><option value="">{t('全部年份','All years')}</option>{[...new Set(list.filter(i=>i.date).map(i=>i.date.slice(0,4)))].sort().reverse().map(v=><option key={v}>{v}</option>)}</select>}
    {list.some(i=>i.category)&&<select aria-label={t('分类','Category')} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t('全部分类','All categories')}</option>{[...new Set(list.map(i=>i.category).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>}</div>
    {kind==='about'?filtered.map(i=><article key={i.id} className="detail"><p>{text(i).summary}</p>{safeLink(i.cover)&&<img className="detail-cover" src={safeLink(i.cover)} alt=""/>}{content(i)}</article>):kind==='timeline'?<ol className="timeline">{[...filtered].sort((a,b)=>b.date.localeCompare(a.date)).map(i=><li key={i.id}><small>{i.date} {i.category}</small><a href={route(i)}>{text(i).title}</a><p>{text(i).summary}</p></li>)}</ol>:<div className="work-grid">{filtered.map(card)}</div>}
   </>}
   <footer>{name} · {t('个人作品集','Portfolio')}</footer>
  </div></main>
 </div>;
}
