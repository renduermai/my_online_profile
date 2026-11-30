'use client';
import {useEffect,useRef,useState} from 'react';

import type {GreetingItem as Item} from '../lib/greetings';
type Particle={x:number;y:number;color:string;size:number;delay:number;vx:number;vy:number;jitter:number};


function shuffled<T>(list:T[]):T[]{
 const arr=[...list];
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
 return arr;
}

export function GreetCycle({items,onFlip}:{items:Item[];flip:boolean;onFlip:()=>void}){
 const [count,setCount]=useState(3);
 useEffect(()=>{const timer=setInterval(()=>setCount(n=>n===3?2:3),12000);return()=>clearInterval(timer);},[]);
 return <div className={'greet-multi count-'+count}>{Array.from({length:Math.min(3,items.length)},(_,seed)=><div className={'greet-slot slot-'+seed} key={seed}><GreetingSlot items={items} onFlip={onFlip} seed={seed}/></div>)}</div>;
}
function GreetingSlot({items,onFlip,seed}:{items:Item[];onFlip:()=>void;seed:number}){
 const [current,setCurrent]=useState<Item>(()=>items[(items.length>8?seed*4:seed)%items.length]);
 const [wipe,setWipe]=useState(false);
 const [phase,setPhase]=useState<'hold'|'scatter'>('hold');
 const queueRef=useRef<Item[]>(shuffled(items));
 const stageRef=useRef<HTMLDivElement>(null);
 const wordRef=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const fit=()=>{const word=wordRef.current,stage=stageRef.current;if(!word||!stage)return;word.style.fontSize='';const size=parseFloat(getComputedStyle(word).fontSize);if(word.scrollWidth>stage.clientWidth-4)word.style.fontSize=Math.max(8,size*(stage.clientWidth-4)/word.scrollWidth)+'px';};
  const observer=new ResizeObserver(fit);if(stageRef.current)observer.observe(stageRef.current);fit();return()=>observer.disconnect();
 },[current]);
 const imgRef=useRef<HTMLImageElement>(null);
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const timerRef=useRef<number|undefined>(undefined);
 const rafRef=useRef<number|undefined>(undefined);

 const advance=()=>{
  if(rafRef.current)cancelAnimationFrame(rafRef.current);
  setWipe(false);setPhase('hold');
  if(queueRef.current.length===0)queueRef.current=shuffled(items);
  const item=queueRef.current.shift()||items[0];
  setCurrent({...item});
 };

 const scatter=()=>{
  const img=imgRef.current;const stage=stageRef.current;const canvas=canvasRef.current;
  if(!img||!stage||!canvas){advance();return;}
  const stageBox=stage.getBoundingClientRect();const imgBox=img.getBoundingClientRect();
  const dpr=window.devicePixelRatio||1;
  canvas.width=Math.round(stageBox.width*dpr);canvas.height=Math.round(stageBox.height*dpr);
  const ctx=canvas.getContext('2d');if(!ctx){advance();return;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const off=document.createElement('canvas');off.width=32;off.height=32;
  const octx=off.getContext('2d');if(!octx){advance();return;}
  try{octx.drawImage(img,0,0,32,32);}catch{advance();return;}
  const data=octx.getImageData(0,0,32,32).data;
  const list:Particle[]=[];
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const p=(y*32+x)*4;
   if(data[p+3]<60)continue;
   if(Math.random()>0.62)continue; // ~1000 particles from 1024 samples
   list.push({
    x:imgBox.left-stageBox.left+(x/32)*imgBox.width,
    y:imgBox.top-stageBox.top+(y/32)*imgBox.height,
    color:`rgb(${data[p]},${data[p+1]},${data[p+2]})`,
    size:Math.max(1.4,imgBox.width/32*0.8),
    delay:x/32*800, // left → right sweep, ~0.8s
    vx:24+Math.random()*52,
    vy:-(18+Math.random()*68),
    jitter:Math.random()*Math.PI*2
   });
  }
  setWipe(true);setPhase('scatter');
  const start=performance.now();
  const draw=(now:number)=>{
   const elapsed=now-start;
   ctx.clearRect(0,0,stageBox.width,stageBox.height);
   list.forEach(p=>{
    const t=(elapsed-p.delay)/1000;
    if(t<0||t>1)return;
    const wobble=Math.sin(t*9+p.jitter)*4*t;
    ctx.globalAlpha=1-t;
    ctx.fillStyle=p.color;
    const s=p.size*(1-t*0.85);
    ctx.beginPath();ctx.arc(p.x+p.vx*t+wobble,p.y+p.vy*t+Math.sin(t*7+p.jitter)*3,s,0,Math.PI*2);ctx.fill();
   });
   ctx.globalAlpha=1;
   if(elapsed<1850)rafRef.current=requestAnimationFrame(draw);
   else advance();
  };
  rafRef.current=requestAnimationFrame(draw);
 };

 useEffect(()=>{
  timerRef.current=window.setTimeout(()=>{
   if(current.kind==='image')scatter();else{setWipe(true);timerRef.current=window.setTimeout(advance,600);}
  },4000);
  return()=>{if(timerRef.current)clearTimeout(timerRef.current);};
 },[current]);

 useEffect(()=>{if(rafRef.current)cancelAnimationFrame(rafRef.current);queueRef.current=shuffled(items);setWipe(false);setPhase('hold');setCurrent({...items[(items.length>8?seed*4:seed)%items.length]});},[items,seed]);
 useEffect(()=>()=>{if(rafRef.current)cancelAnimationFrame(rafRef.current);},[]);

 return <div className="hb-greet-wrap" onClick={onFlip}>
  <div className="hb-greet-stage" ref={stageRef}>
   {current.kind==='text'
    ?<span ref={wordRef} className={'hb-greet-word'+(wipe?' wiping':'')}>{current.value}</span>
    :<img ref={imgRef} className={'hb-greet-img'+(wipe?' wiping':'')} src={current.src} alt=""/>}
   <canvas ref={canvasRef} className={'hb-greet-sand'+(phase==='scatter'?'':' off')}/>
  </div>
 </div>;
}
