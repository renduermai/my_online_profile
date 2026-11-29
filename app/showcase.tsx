'use client';
import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Code2,Video} from 'lucide-react';
import {safeLink,entryDestination,type Entry} from '../lib/schema';

export function Showcase({items,title,subtitle,lang}:{items:Entry[];title:string;subtitle:string;lang:'zh'|'en'}){
 const [active,setActive]=useState(0);
 const root=useRef<HTMLElement>(null);
 const [seen,setSeen]=useState(false);
 useEffect(()=>{const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setSeen(true);observer.disconnect();}},{threshold:.12});if(root.current)observer.observe(root.current);return()=>observer.disconnect();},[]);
 const move=(delta:number)=>setActive(n=>(n+delta+items.length)%items.length);
 if(!items.length)return null;
 return <section ref={root} className={'showcase'+(seen?' entered':'')} aria-label={title}>
  <header><h2>{title}</h2><p>{subtitle}</p></header>
  <div className="showcase-stage" onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);}} tabIndex={0} aria-label={lang==='zh'?'使用左右方向键切换':'Use arrow keys to browse'}>
   {items.map((item,index)=>{
    const delta=(index-active+items.length)%items.length;
    const side=index===active?'center':delta===1?'right':delta===items.length-1?'left':'away';
    const copy=item[lang].title?item[lang]:item.zh;
    const Icon=item.kind==='videos'?Video:Code2;
    return <article key={item.id} className={'showcase-card '+side} aria-hidden={side==='away'} inert={side==='away'?true:undefined}>
     <div className="showcase-eyebrow"><Icon size={18}/><span>{item.kind==='videos'?'BILIBILI':'GITHUB'}</span></div>
     <h3>{copy.title}</h3><p className="showcase-summary">{copy.summary||(lang==='zh'?'记录学习过程，分享实践与思考。':'Learning, making, and sharing along the way.')}</p>
     <div className="showcase-bottom"><span className="showcase-avatar">{safeLink(item.cover)?<img src={safeLink(item.cover)} alt=""/>:<Icon size={24}/>}</span><span><strong>{copy.title}</strong><small>{item.category||(lang==='zh'?'项目作品':'Project')}</small></span></div>
     {side==='center'?<a className="showcase-open" href={entryDestination(item)} target="_blank" rel="noopener noreferrer">{lang==='zh'?'查看作品':'View work'}</a>:<button className="showcase-select" aria-label={(lang==='zh'?'切换到：':'Select: ')+copy.title} onClick={()=>setActive(index)}/>}
    </article>;
   })}
  </div>
  <nav className="showcase-controls" aria-label={lang==='zh'?'轮播控制':'Carousel controls'}><button onClick={()=>move(-1)} disabled={items.length<2} aria-label={lang==='zh'?'上一项':'Previous'}><ChevronLeft/></button><span aria-live="polite">{active+1} / {items.length}</span><button onClick={()=>move(1)} disabled={items.length<2} aria-label={lang==='zh'?'下一项':'Next'}><ChevronRight/></button></nav>
 </section>;
}
