'use client';
import {useCallback,useEffect,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
type Visit={id:string;created_at:string;event:'visit'|'ai-question';ip:string|null;path:string;question:string|null};
export function VisitEvents({client}:{client:SupabaseClient}){
 const [rows,setRows]=useState<Visit[]>([]),[page,setPage]=useState(0),[kind,setKind]=useState('all'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{
  setBusy(true);setError('');
  try{
   let query=client.from('profile_visit_events').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range(page*50,page*50+49);
   if(kind!=='all')query=query.eq('event',kind);
   const result=await query;
   if(result.error)throw result.error;
   setRows(result.data||[]);
  }catch(e){setError('读取访问档案失败。请确认已执行 202611300002_visit_events.sql，且当前账号是管理员。'+(e instanceof Error?e.message:''));setRows([]);}
  finally{setBusy(false);}
 },[client,page,kind]);
 useEffect(()=>{void load();},[load]);
 return <section className="admin-box"><h2>访问与 AI 提问档案</h2><p>按访问时间倒序，每页 50 条。IP 来自服务端网关；未提供时显示“未知”。时间按当前浏览器时区显示，数据库永久保存 UTC 时间。</p><label>记录类型 <select value={kind} onChange={e=>{setKind(e.target.value);setPage(0);}}><option value="all">全部</option><option value="visit">网页访问</option><option value="ai-question">AI 提问</option></select></label> <button disabled={busy} onClick={()=>void load()}>刷新档案</button>{error&&<p role="alert">{error}</p>}<div className="admin-scroll"><table><thead><tr><th>访问时间</th><th>IP 地址</th><th>类型</th><th>页面</th><th>AI 问题</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{new Date(row.created_at).toLocaleString('zh-CN')}</td><td>{row.ip||'未知'}</td><td>{row.event==='visit'?'网页访问':'AI 提问'}</td><td>{row.path}</td><td style={{whiteSpace:'pre-wrap',minWidth:220,maxWidth:600,overflowWrap:'anywhere'}}>{row.question||'—'}</td></tr>)}</tbody></table></div>{!busy&&!error&&!rows.length&&<p>暂无记录。</p>}<button disabled={!page||busy} onClick={()=>setPage(p=>p-1)}>上一页</button><span> 第 {page+1} 页 </span><button disabled={rows.length<50||busy} onClick={()=>setPage(p=>p+1)}>下一页</button></section>;
}
