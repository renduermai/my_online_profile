'use client';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
const facts={zh:['b站100w+次播放','视频登录知识区top10','公众号关注数1.5w+','转行系列视频粉丝转化率10%','技术类文章20+'],en:['1M+ Bilibili views','Knowledge category top 10','15K+ WeChat followers','Career-change series: 10% follow rate','20+ technical articles']};
type Word={index:number;slot:number;size:number};
export function ImpactCloud({lang,visible}:{lang:'zh'|'en';visible:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const [wave,setWave]=useState(0);
 const fullSlogan=lang==='zh'?'持续输出， 用作品传递影响':'Keep creating. Make an impact.';
 const [typed,setTyped]=useState('');
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setTyped(fullSlogan);return;}
  setTyped('');
  if(!visible)return;
  let index=0,direction=1;
  const timer=setInterval(()=>{
   index+=direction;
   if(index>=fullSlogan.length+6)direction=-1;
   if(index<=0)direction=1;
   setTyped(fullSlogan.slice(0,Math.max(0,Math.min(index,fullSlogan.length))));
  },120);
  return()=>clearInterval(timer);
 },[visible,fullSlogan]);
 const [words,setWords]=useState<Word[]>([{index:0,slot:0,size:17},{index:2,slot:2,size:14},{index:4,slot:3,size:18}]);
 useEffect(()=>{
  if(!visible||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let round=0;
  const timer=setInterval(()=>{
   round++;
   const count=round%2===0?3:2;
   const slots=[0,1,2,3];
   for(let i=slots.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];}
   setWords(slots.slice(0,count).sort().map((slot,i)=>({index:(round*2+i)%5,slot,size:13+Math.random()*6})));
   setWave(round);
  },5400);
  return()=>clearInterval(timer);
 },[visible,lang]);
 useLayoutEffect(()=>{
  const el=root.current;if(!el)return;
  const fit=()=>el.querySelectorAll<HTMLElement>('[data-fit]').forEach(text=>{
   const size=Number(text.dataset.size||16);text.style.fontSize=size+'px';
   const available=text.parentElement?.clientWidth||0;
   if(available&&text.scrollWidth>available)text.style.fontSize=(size*available/text.scrollWidth)+'px';
  });
  const observer=new ResizeObserver(fit);observer.observe(el);fit();
  return()=>observer.disconnect();
 },[words,lang]);
 return <div ref={root} className={'impact-cloud'+(visible?' is-visible':'')}>
  <span className="impact-sr">{facts[lang].join('；')}</span>
  <p className="impact-slogan" aria-label={fullSlogan}><span className="impact-type-frame" data-fit data-size="17" aria-hidden="true"><span className="impact-type-measure">{fullSlogan}</span><span className="impact-type-live">{typed}<i className="caret"/></span></span></p>
  {[0,1,2,3].map(slot=>{const word=words.find(w=>w.slot===slot);return <div className={'impact-slot slot-'+slot} key={slot} aria-hidden="true">{word&&<span key={wave+'-'+word.index} className="impact-word" data-fit data-size={word.size} style={{fontSize:word.size}}>{facts[lang][word.index]}</span>}</div>;})}
 </div>;
}
