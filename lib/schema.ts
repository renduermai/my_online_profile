export const sections = {
 home:['首页','Home'], about:['关于我','About'],projects:['项目实验室','Project Lab'],videos:['B站视频','Videos'],articles:['公众号文章','Articles'],honors:['荣誉与成就','Honors'],timeline:['我的经历','Experience'],skills:['我的技能','Skills'],gallery:['个人相册','Gallery'],contact:['联系我','Contact'],custom:['更多作品','More'],tools:['小工具','Tools'],work:['工作成果','Work'],career:['职业规划','Career'],greetings:['欢迎循环','Greeting cycle']
} as const;
export type Kind = keyof typeof sections;
export const toolProjectSlugs=new Set(['gh-boss-ocr','gh-simple-claude','gh-mp3-to-txt']);
export function entryDestination(item:Entry){
 const link=safeLink(item.link);
 if(link)return link;
 const bv=item.zh.details['BV号']?.trim();
 if(item.kind==='videos'&&bv&&/^BV[a-zA-Z0-9]{10}$/.test(bv))return 'https://www.bilibili.com/video/'+bv+'/';
 return '/'+item.kind+'/'+item.slug+'/';
}
export const fields: Record<Kind,string[]> = {
 home:['身份标签','个人头像','代表性成果'],about:['教育经历','工作经历','职业探索方向','兴趣爱好','个人价值观','擅长领域','当前正在做的事','未来探索方向'],
 projects:['项目状态','项目源起','真实问题','问题价值','目标用户','使用场景','解决方案','技术架构','技术栈','项目截图','演示视频','在线体验链接','GitHub 源码','评测方法','评测结果','实际效果','用户反馈','反馈与改进','版本演进','当前问题','未来计划'],
 videos:['BV号','播放量','点赞量','创作背景','创作难点'], articles:['阅读量','点赞量','创作背景'],
 honors:['机构'],timeline:[],skills:['技能图标','掌握程度','相关项目','相关证据','学习状态'],
 gallery:[],contact:['联系方式','微信二维码','PDF 简历'],custom:[],tools:[],work:[],career:[],greetings:[]
};
export type Translation = {title:string; summary:string; body:string; details:Record<string,string>};
export type Entry = {id:string;kind:Kind;slug:string;status:'draft'|'published'|'hidden';featured:boolean;priority?:number|null;position:number;category:string;date:string;cover:string;link:string;keywords?:string[];zh:Translation;en:Translation;updated_at?:string};
export type Module = {id:string;kind:Kind;enabled:boolean;position:number;zh:string;en:string;description:string;description_en:string;href:string};
export type Snapshot = {items:Entry[];modules:Module[];demo:boolean;id?:string;preview?:boolean};
export const blankTranslation = ():Translation => ({title:'',summary:'',body:'',details:{}});
export const blankEntry = (kind:Kind):Entry => ({id:crypto.randomUUID(),kind,slug:kind==='greetings'?'greeting-'+crypto.randomUUID().slice(0,12):'',status:'draft',featured:false,priority:null,position:0,category:'',date:'',cover:'',link:'',zh:blankTranslation(),en:blankTranslation()});
// 填了优先级的按数字升序排前，未填的按原排序位置排后。
export function byPriority<T extends {priority?:number|null;position:number}>(items:T[]):T[] {
 return [...items].sort((a,b)=>{
  const ap=typeof a.priority==='number'&&Number.isFinite(a.priority)?a.priority:null;
  const bp=typeof b.priority==='number'&&Number.isFinite(b.priority)?b.priority:null;
  if(ap!==null&&bp!==null)return ap-bp||a.position-b.position;
  if(ap!==null)return -1;
  if(bp!==null)return 1;
  return a.position-b.position;
 });
}
export function safeLink(value:string) {
 if (value.startsWith('/release/')) return value;
 try { const url = new URL(value); return ['https:','http:','mailto:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
