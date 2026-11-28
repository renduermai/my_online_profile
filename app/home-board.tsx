'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowUpRight,Code2,Database,Briefcase,Wrench,Bot,Mail,Table2,GraduationCap,Send,X,Settings} from 'lucide-react';
import {SiPython,SiLangchain,SiPostgresql,SiLanggraph,SiGithub} from 'react-icons/si';
import {safeLink,type Entry,type Snapshot} from '../lib/schema';
import {backendUrl} from '../lib/supabase';
import {track} from '../lib/analytics';
import {GreetCycle} from './greet-cycle';

type Lang='zh'|'en';
const STR={
 zh:{
  greet:['你好','侬好','爪子嘛','Welcome','Halo','Hello World'],
  backName:'小新 · Shane',backTag:'零基础转行 AI，记录学习、项目与真实思考。',
  skills:'我的技能雷达图',journey:'我的经历',work:'工作成果',workTags:['产品','数据分析','策略','AI应用','评测'],
  github:'Github',community:'社区影响力',communitySlogan:'持续输出 · 用作品说话',communityTags:['视频','技术文章','TV'],
  tools:'小工具',toolsTags:['Claude 评测','RAG','求职Skill'],interests:'兴趣搭子',
  interestsList:[['玄学','mbti','星座'],['爱好','hiphop','声乐','vlog'],['游戏','LOL','金铲铲','QQ农场'],['运动','羽毛球','游泳','网球（想学）','街舞'],['音乐','R&B','方大同','李荣浩','陶喆'],['投资','杠铃策略','宏观','web3','吸引子','控制论','多智能体']],
  ai:'AI 助手',career:'职业规划',careerPath:'可能职业演化路径',careerSteps:['现在至未来1年 · AI应用工程师 / AI产品型工程师','未来1-3年 · AI产品经理 / AI应用策略负责人'],contact:'联系我',contactTags:['微信','邮箱','B站','小红书','抖音','微信公众号'],
  jumpWork:'查看下方 我的项目',jumpGh:'查看下方 GitHub 项目',jumpCommunity:'查看下方 视频 / 文章',jumpTools:'进入下方 小工具',
  jumpAi:'和我聊聊',jumpCareer:'查看成长路径',jumpContact:'查看下方 联系方式',
  aiTitle:'AI 助手',aiHint:'问题点击即可填入输入框，直接发送对话。',
  aiSettings:'API 设置',aiBase:'接口地址',aiKey:'API Key',aiModel:'模型',aiSave:'保存',aiSaved:'已保存',
  aiPh:'输入你的问题…',aiSend:'发送',aiBusy:'思考中…',aiEmpty:'AI 服务未配置，请联系站长。',
  q1:'这个岗位和我匹配吗，为啥？',q2:'看看我们有啥共同点？',
  radarTitle:'技能雷达图',radarClose:'点击空白处关闭'
 },
 en:{
  greet:['Hello','Hi','Howdy','Welcome','Halo','Hello World'],
  backName:'Shane',backTag:'Learning AI from scratch. Building and sharing in public.',
  skills:'Skills & Radar',journey:'My Journey',work:'Work',workTags:['Product','Data Analysis','Strategy','AI Apps','Reviews'],
  github:'Github',community:'Community',communitySlogan:'Keep shipping · Let work speak',communityTags:['Videos','Articles','TV'],
  tools:'Toolkit',toolsTags:['Claude Review','RAG','Job-hunt Skill'],interests:'Interests',
  interestsList:[['Mystic','MBTI','Zodiac'],['Hobbies','hiphop','vocal','vlog'],['Games','LOL','Gold Shovel','Farm'],['Sports','badminton','swimming','tennis (learning)','street dance'],['Music','R&B','Khalil Faye','TAO'],['Investing','Barbell Strategy','Macro','Web3','Attractor','Cybernetics','Multi-Agent']],
  ai:'AI Assistant',career:'Career Plan',careerPath:'Possible career path',careerSteps:['Now–1yr · AI Application Engineer / AI Product Engineer','1–3yrs · AI Product Manager / AI Strategy Lead'],contact:'Contact',contactTags:['WeChat','Email','Bilibili','RED','Douyin','WeChat MP'],
  jumpWork:'See Projects below',jumpGh:'See GitHub projects below',jumpCommunity:'See Videos / Articles below',jumpTools:'Open Toolkit below',
  jumpAi:'Chat with me',jumpCareer:'See growth path',jumpContact:'See contact below',
  aiTitle:'AI Assistant',aiHint:'Click a question to fill it in, then send.',
  aiSettings:'API Settings',aiBase:'Base URL',aiKey:'API Key',aiModel:'Model',aiSave:'Save',aiSaved:'Saved',
  aiPh:'Type your question…',aiSend:'Send',aiBusy:'Thinking…',aiEmpty:'AI service not configured yet.',
  q1:'Does this role fit me? Why?',q2:'What do we have in common?',
  radarTitle:'Skill Radar',radarClose:'Click outside to close'
 }
} as const;

const radarAxes=[
 {zh:'产品',en:'Product',detail:['首页瀑布流','求职Skill','PersonalAI']},
 {zh:'数据分析',en:'Data',detail:['首页','会员','金融策略']},
 {zh:'传媒洞察',en:'Media',detail:['元宇宙','热点','自媒体']},
 {zh:'营销调研',en:'Marketing',detail:['蚂蚁保','瑞幸','Prada']},
 {zh:'AI',en:'AI',detail:['评测','Langchain']}
];
const radarRings=[0.25,0.5,0.75,1];
const radarPoint=(i:number,v:number)=>{const a=-Math.PI/2+i*2*Math.PI/5;const r=46*v;return [60+r*Math.cos(a),60+r*Math.sin(a)] as const;};
const radarPolygon=(vals:number[])=>vals.map((v,i)=>radarPoint(i,v).join(',')).join(' ');
const RADAR_VALUES=[0.82,0.78,0.72,0.68,0.88];

const skillIcons:Record<string,ReactNode>={'SQL':<SiPostgresql/>,'Python':<SiPython/>,'Langchain':<SiLangchain/>,'RAG':<Database/>,'Langgraph/Langsmith':<SiLanggraph/>,'Excel':<Table2/>};

type ChatMsg={role:'user'|'assistant';content:string};

export function HomeBoard({data,lang}:{data:Snapshot;lang:Lang}){
 const S=STR[lang];
 const [greet,setGreet]=useState(0);
 const [flip,setFlip]=useState(false);
 const [intFlip,setIntFlip]=useState(false);
 const [lightbox,setLightbox]=useState<'radar'|null>(null);
 const [seen,setSeen]=useState<Set<number>>(new Set());
 const [slogan,setSlogan]=useState('');
 const [chatOpen,setChatOpen]=useState(false);
 const [cfgOpen,setCfgOpen]=useState(false);
 const [cfg,setCfg]=useState({base:'',key:'',model:''});
 const [input,setInput]=useState('');
 const [msgs,setMsgs]=useState<ChatMsg[]>([]);
 const [busy,setBusy]=useState(false);
 const rootRef=useRef<HTMLDivElement>(null);
 const t=(i:Entry)=>i[lang].title?i[lang]:i.zh;
 const journey=data.items.filter(i=>i.kind==='timeline').sort((a,b)=>a.position-b.position);
 const skills=data.items.filter(i=>i.kind==='skills').sort((a,b)=>a.position-b.position);

 useEffect(()=>{const id=setInterval(()=>setGreet(g=> (g+1)%S.greet.length),2200);return()=>clearInterval(id);},[S.greet.length]);
 useEffect(()=>{setCfg(c=>({...c,base:localStorage.getItem('ai_base')||'',key:localStorage.getItem('ai_key')||'',model:localStorage.getItem('ai_model')||''}));try{setMsgs(JSON.parse(localStorage.getItem('ai_msgs')||'[]'));}catch{/*empty*/}},[]);
 useEffect(()=>{localStorage.setItem('ai_msgs',JSON.stringify(msgs));},[msgs]);
 useEffect(()=>{
  let i=0;const full=S.communitySlogan;let dir=1;const id=setInterval(()=>{
   i+=dir;
   if(i>=full.length+6){dir=-1;}
   if(i<=0){dir=1;}
   setSlogan(full.slice(0,Math.max(0,Math.min(i,full.length))));
  },120);return()=>clearInterval(id);
 },[S.communitySlogan]);
 useEffect(()=>{
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){const idx=Number((e.target as HTMLElement).dataset.idx||0);setSeen(s=>{if(s.has(idx))return s;const n=new Set(s);n.add(idx);return n;});}});},{threshold:0.15});
  rootRef.current?.querySelectorAll('[data-idx]').forEach(el=>io.observe(el));
  return()=>io.disconnect();
 },[]);

 const jump=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});track('board-jump',id);};
 const saveCfg=()=>{localStorage.setItem('ai_base',cfg.base);localStorage.setItem('ai_key',cfg.key);localStorage.setItem('ai_model',cfg.model);setCfgOpen(false);};
 const send=async(text:string)=>{
  const q=text.trim();if(!q||busy)return;
  const next:ChatMsg[]=[...msgs,{role:'user' as const,content:q}];setMsgs(next);setInput('');setBusy(true);
  const fail=(msg:string)=>setMsgs(m=>[...m,{role:'assistant',content:msg}]);
  try{
   if(backendUrl){
    const res=await fetch(backendUrl.replace(/\/$/,'')+'/functions/v1/ai-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next.slice(-10).map(m=>({role:m.role,content:m.content}))})});
    const json=await res.json();
    if(!res.ok){fail(json?.error||(lang==='zh'?'服务暂不可用，请稍后再试。':'Service unavailable.'));}
    else setMsgs(m=>[...m,{role:'assistant',content:json.content||'（无回复）'}]);
   }else{
    const base=cfg.base||localStorage.getItem('ai_base')||'';const key=cfg.key||localStorage.getItem('ai_key')||'';
    if(!key){setCfgOpen(true);setBusy(false);return;}
    const res=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model:cfg.model||localStorage.getItem('ai_model')||'qwen-plus',messages:[{role:'user',content:q}]})});
    const json=await res.json();
    if(!res.ok)fail(json?.error?.message||(lang==='zh'?'调用失败。':'Request failed.'));
    else setMsgs(m=>[...m,{role:'assistant',content:json?.choices?.[0]?.message?.content||'（无回复）'}]);
   }
  }catch(e){fail(lang==='zh'?'网络错误，请稍后再试。':'Network error. Please retry.');}
  setBusy(false);
 };

 const ripple=(e:React.MouseEvent<HTMLElement>)=>{
  const el=e.currentTarget;const rect=el.getBoundingClientRect();const span=document.createElement('span');
  const size=Math.max(rect.width,rect.height)*1.4;
  span.className='ripple';span.style.width=span.style.height=size+'px';
  span.style.left=(e.clientX-rect.left-size/2)+'px';span.style.top=(e.clientY-rect.top-size/2)+'px';
  el.appendChild(span);setTimeout(()=>span.remove(),700);
 };

 const card=(idx:number,cls:string,children:ReactNode,onClick?:(e:React.MouseEvent<HTMLDivElement>)=>void,areaName?:string)=>
  <div data-idx={idx} className={'hb-card '+cls+(seen.has(idx)?' in':'')} style={{transitionDelay:(idx%7)*60+'ms',...(areaName?{gridArea:areaName}:{})}} onClick={onClick}>
   {children}
  </div>;

 const morphIcon=(icon:ReactNode)=><span className="hb-morph">{icon}</span>;

 return <div className="hb" ref={rootRef}>
  <div className="hb-grid">
   {/* 1 欢迎 · 翻转卡片（左上） */}
   {card(0,'hb-greet',<GreetCycle lang={lang} flip={flip} onFlip={()=>setFlip(f=>!f)}/>,undefined,'greet')}

   {/* 2 技能雷达图 · 点击放大（中上） */}
   {card(1,'hb-skills',<>
     <h3>{S.skills}</h3>
     <svg className="hb-radar-mini" viewBox="-12 -12 144 144">
      {radarRings.map(r=><polygon key={r} points={radarPolygon(radarAxes.map(()=>r))} className="radar-ring"/>)}
      {radarAxes.map((_,i)=>{const [x,y]=radarPoint(i,1);return <line key={i} x1="60" y1="60" x2={x} y2={y} className="radar-axis"/>;})}
      <polygon points={radarPolygon(RADAR_VALUES)} className="radar-shape"/>
      {radarAxes.map((a,i)=>{const [x,y]=radarPoint(i,1.28);return <text key={a.zh} x={x} y={y+3} textAnchor="middle" className="radar-label">{lang==='zh'?a.zh:a.en}</text>;})}
     </svg>
     <span className="hb-more">{lang==='zh'?'点击放大':'Click to zoom'} <ArrowUpRight size={14}/></span>
    </>,()=>setLightbox('radar'),'skills')}

   {/* 8 兴趣搭子 · 点击翻转看背面（右上） */}
   {card(6,'hb-interests',<div className={'hb-int-flip'+(intFlip?' flipped':'')} onClick={()=>setIntFlip(f=>!f)}>
     <div className="hb-int-face hb-int-front"><h3>{S.interests}</h3><span className="hb-int-hint">{lang==='zh'?'点击翻转':'Click to flip'}</span></div>
     <div className="hb-int-face hb-int-back">
      <div className="hb-interests-rows">{S.interestsList.map((row,ri)=>{
       const align=['left','center','right','left','center','right'][ri%6];
       return <div className={'hb-interest-row align-'+align} key={ri}>
        <span className="hb-interest-label">{row[0]}</span><span className="hb-interest-colon">：</span>
        <span className="hb-interest-words">{row.slice(1).map((word,wi)=><span className={'hb-word c'+((wi+ri*2)%3)} key={wi}>{word}</span>)}</span>
       </div>;})}</div>
     </div>
    </div>,undefined,'interests')}

   {/* 3 我的经历 · 错落出场（左中，跨行） */}
   {card(2,'hb-journey',<>
     <h3>{S.journey}</h3>
     <ul className="hb-journey-list">{journey.map((i,k)=>{
       const site=/^https?:\/\//.test(i.link)?i.link:'';
       return <li key={i.id} style={{transitionDelay:k*90+'ms'}} className={seen.has(2)?'in':''} title={site?t(i).title:undefined}
        onClick={e=>{e.stopPropagation();if(site){track('outbound',site);window.open(site,'_blank','noreferrer');}}}>
       {safeLink(i.cover)?<img src={safeLink(i.cover)||''} alt={t(i).title}/>:<GraduationCap size={20}/>}
       <span className="hb-jt">{t(i).title}</span>{site&&<ArrowUpRight size={13} className="hb-ext"/>}</li>;})}</ul>
    </>,undefined,'journey')}

   {/* 4 工作成果 · 图标变形（中中） */}
   {card(4,'hb-work',<>
     <h3>{S.work}</h3>
     {morphIcon(<Briefcase size={22}/>)}
     <div className="hb-tags">{S.workTags.map(x=><span key={x}>{x}</span>)}</div>
    </>,()=>jump('work'),'work')}

   {/* 6 社区影响力 · 逐字敲出（中下） */}
   {card(5,'hb-community',<>
     <h3>{S.community}</h3>
     <p className="hb-slogan">{slogan}<i className="caret"/></p>
     <div className="hb-tags">{S.communityTags.map(x=><span key={x}>{x}</span>)}</div>
    </>,()=>jump('videos'),'comm')}

   {/* 7 小工具 · 悬停上浮（右中） */}
   {card(7,'hb-toolkit',<>
     <h3>{S.tools}</h3>
     <Wrench size={22}/>
     <div className="hb-tags">{S.toolsTags.map(x=><span key={x}>{x}</span>)}</div>
    </>,()=>jump('tools'),'toolkit')}

   {/* 9 AI 助手 · 弹窗（右中偏下） */}
   {card(9,'hb-ai',<>
     <h3>{S.ai}</h3>
     {morphIcon(<Bot size={22}/>)}
     <span className="hb-more">{S.jumpAi}</span>
    </>,()=>setChatOpen(true),'ai')}

   {/* 10 职业规划（左下） */}
   {card(3,'hb-career',<>
     <h3>{S.career}</h3>
     <div className="hb-career-path">{S.careerSteps.map((s,i)=>s.split(' · ').map((part,j)=><span className={j===0?'career-when':'career-role'} key={i+'-'+j}>{part}</span>))}</div>
     <span className="hb-more">{S.jumpCareer}</span>
    </>,()=>jump('career'),'career')}

   {/* 5 GitHub · 水波纹（右下） */}
   {card(8,'hb-github',<>
     <h3>{S.github}</h3>
     <SiGithub size={24}/>
     <span className="hb-more">{S.jumpGh}</span>
    </>,(e)=>{ripple(e);setTimeout(()=>jump('projects'),250);},'github')}

   {/* 11 联系我 · 水波纹（右下） */}
   {card(10,'hb-contact',<>
     <h3>{S.contact}</h3>
     <Mail size={22}/>
     <div className="hb-tags">{S.contactTags.map(x=><span key={x}>{x}</span>)}</div>
    </>,(e)=>{ripple(e);setTimeout(()=>jump('contact'),250);},'contact')}
  </div>

  {/* 放大预览 */}
  {lightbox==='radar'&&<div className="hb-lightbox" onClick={()=>setLightbox(null)}>
   <div className="hb-lightbox-inner">
    <h3>{S.radarTitle}</h3>
    <div className="hb-lightbox-body">
     <svg className="hb-radar-big" viewBox="-12 -12 144 144">
      {radarRings.map(r=><polygon key={r} points={radarPolygon(radarAxes.map(()=>r))} className="radar-ring"/>)}
      {radarAxes.map((_,i)=>{const [x,y]=radarPoint(i,1);return <line key={i} x1="60" y1="60" x2={x} y2={y} className="radar-axis"/>;})}
      <polygon points={radarPolygon(RADAR_VALUES)} className="radar-shape"/>
      {radarAxes.map((a,i)=>{const [x,y]=radarPoint(i,1.28);return <text key={a.zh} x={x} y={y+3} textAnchor="middle" className="radar-label">{lang==='zh'?a.zh:a.en}</text>;})}
     </svg>
     <ul className="hb-skill-bars">{skills.map(i=>{const pct=Math.max(0,Math.min(100,parseInt(i.zh.details['掌握程度']||'',10)||0));return <li key={i.id}><span className="skill-name">{skillIcons[i.zh.title]||<Code2 size={15}/>}{i.zh.title}</span><span className="skill-track"><span className="skill-fill" style={{width:pct+'%'}}/></span><span>{pct}%</span></li>;})}</ul>
    </div>
    <p className="hb-lightbox-hint">{S.radarClose}</p>
   </div>
  </div>}

  {/* AI 对话弹窗 */}
  {chatOpen&&<div className="hb-chat" onClick={e=>{if(e.target===e.currentTarget)setChatOpen(false);}}>
   <div className="hb-chat-box">
    <header><strong>{S.aiTitle}</strong><span>
     <button aria-label={S.aiSettings} onClick={()=>setCfgOpen(o=>!o)}><Settings size={16}/></button>
     <button aria-label="close" onClick={()=>setChatOpen(false)}><X size={16}/></button></span></header>
    {cfgOpen&&<div className="hb-chat-cfg">
     <label>{S.aiBase}<input value={cfg.base} onChange={e=>setCfg(c=>({...c,base:e.target.value}))} placeholder="https://api.deepseek.com"/></label>
     <label>{S.aiKey}<input type="password" value={cfg.key} onChange={e=>setCfg(c=>({...c,key:e.target.value}))}/></label>
     <label>{S.aiModel}<input value={cfg.model} onChange={e=>setCfg(c=>({...c,model:e.target.value}))} placeholder="deepseek-chat"/></label>
     <button className="hb-primary" onClick={saveCfg}>{S.aiSave}</button>
    </div>}
    {!cfg.key&&!localStorage.getItem('ai_key')&&<p className="hb-chat-note">{S.aiEmpty}</p>}
    <p className="hb-chat-note">{S.aiHint}</p>
    <div className="hb-chat-msgs">{msgs.map((m,i)=><div key={i} className={'hb-msg '+m.role}>{m.content}</div>)}</div>
    <div className="hb-chat-qs">{[S.q1,S.q2].map(q=><button key={q} onClick={()=>setInput(q)}>{q}</button>)}</div>
    <div className="hb-chat-input">
     <input value={input} placeholder={S.aiPh} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')void send(input);}}/>
     <button className="hb-primary" disabled={busy} onClick={()=>void send(input)}>{busy?S.aiBusy:<><Send size={15}/>{S.aiSend}</>}</button>
    </div>
   </div>
  </div>}
 </div>;
}
