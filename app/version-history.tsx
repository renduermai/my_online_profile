'use client';
import './version-history.css';
import {useRef} from 'react';
import {Hourglass,X} from 'lucide-react';
import {versions} from '../content/versions';
export function VersionButton({lang}:{lang:'zh'|'en'}){
 const dialog=useRef<HTMLDialogElement>(null);
 return <><button aria-label={lang==='zh'?'版本迭代记录':'Version history'} onClick={()=>dialog.current?.showModal()}><Hourglass size={17}/></button><dialog className="version-glass" ref={dialog} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}><header><h2>{lang==='zh'?'一起迭代，一起向前':'Building forward, together'}</h2><button autoFocus aria-label={lang==='zh'?'关闭':'Close'} onClick={()=>dialog.current?.close()}><X size={19}/></button></header><div className="version-list">{versions.map(v=><section key={v.title}><time>{v.date}</time><h3>{v.title}</h3><ul>{v.items.map(item=><li key={item}>{item}</li>)}</ul></section>)}</div></dialog></>;
}
