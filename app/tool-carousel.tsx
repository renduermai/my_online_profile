'use client';
import {useEffect,useRef} from 'react';
import {ChevronLeft,ChevronRight,Wrench} from 'lucide-react';
import {entryDestination,type Entry} from '../lib/schema';

// Native DOM events and style calculations, without a carousel library.
export function ToolCarousel({items,lang}:{items:Entry[];lang:'zh'|'en'}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=root.current;if(!el||!items.length)return;
  const cards=Array.from(el.querySelectorAll<HTMLElement>('.tool-card'));
  let active=0;
  const render=()=>{
   cards.forEach((card,index)=>{
    let distance=(index-active+cards.length)%cards.length;
    if(distance>cards.length/2)distance-=cards.length;
    const level=Math.abs(distance);
    card.style.transform=`translateX(calc(-50% + ${distance*120}px)) scale(${Math.max(.45,1-level*.18)})`;
    card.style.filter=`blur(${level*2}px)`;
    card.style.opacity=String(Math.max(.08,1-level*.36));
    card.style.zIndex=String(cards.length-level);
    card.inert=level!==0;
    card.setAttribute('aria-hidden',String(level!==0));
   });
   const count=el.querySelector('[data-counter]');if(count)count.textContent=`${active+1} / ${cards.length}`;
  };
  const change=(delta:number)=>{active=(active+delta+cards.length)%cards.length;render();};
  const prev=()=>change(-1),next=()=>change(1);
  const keyboard=(event:KeyboardEvent)=>{if(event.key==='ArrowLeft'){event.preventDefault();prev();}if(event.key==='ArrowRight'){event.preventDefault();next();}};
  const left=el.querySelector('[data-prev]'),right=el.querySelector('[data-next]');
  left?.addEventListener('click',prev);right?.addEventListener('click',next);el.addEventListener('keydown',keyboard);render();
  return()=>{left?.removeEventListener('click',prev);right?.removeEventListener('click',next);el.removeEventListener('keydown',keyboard);};
 },[items,lang]);
 return <div ref={root} className="tool-carousel" role="region" aria-label={lang==='zh'?'小工具轮播':'Tools carousel'}>
  <div className="cardlist">{items.map(item=>{const copy=item[lang].title?item[lang]:item.zh;return <article className="tool-card" key={item.id}><div className="tool-symbol"><Wrench size={36}/></div><h3>{copy.title}</h3><p>{copy.summary}</p><a href={entryDestination(item)} target="_blank" rel="noopener noreferrer">{lang==='zh'?'打开工具':'Open tool'}</a></article>;})}</div>
  <div className="tool-controls"><button data-prev disabled={items.length<2} aria-label={lang==='zh'?'上一个工具':'Previous tool'}><ChevronLeft/></button><span data-counter aria-live="polite">1 / {items.length}</span><button data-next disabled={items.length<2} aria-label={lang==='zh'?'下一个工具':'Next tool'}><ChevronRight/></button></div>
 </div>;
}
