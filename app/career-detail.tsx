const DATA={
 zh:{
  pathTitle:'可能职业演化路径',
  path:[
   {when:'现在至未来1年',role:'AI应用工程师 / AI产品型工程师',desc:'先站稳实现层，积累真实业务、评测与工程可靠性。',verify:'验证一步：在未来1年内把一个个真实需求做成可用原型并迭代。'},
   {when:'未来1-3年',role:'AI产品经理 / AI应用策略负责人',desc:'从实现需求转向发现需求、定义指标与验证结果。',verify:'验证一步：参与一个产品从需求发现到结果验证的完整环节。'}
  ],
  dirTitle:'值得长期验证的方向',
  dirs:[
   {name:'以真诚为核心的深度关系与情感表达',desc:'原文强调真诚和善良的长期价值，与既有情感叙事方向相呼应',verify:'验证一步：在内容或社群记录真实相处案例，观察他人的反馈'},
   {name:'AI认知与决策产品',desc:'信息管理、商业分析与现有Agent积累最充分。',verify:'验证一步：选一个决策场景做真实用户试用并收集反馈。'},
   {name:'AI与人文体验产品',desc:'人生操作系统与continue.txt已表现出早期探索。',verify:'验证一步：把一个情绪或成长工具打磨到可持续使用。'}
  ]
 },
 en:{
  pathTitle:'Possible career path',
  path:[
   {when:'Now – 1 year',role:'AI Application Engineer / AI Product Engineer',desc:'Build a solid implementation base: real business context, evaluation and engineering reliability.',verify:'Next step: turn real needs into working prototypes and iterate within one year.'},
   {when:'1 – 3 years',role:'AI Product Manager / AI Strategy Lead',desc:'Move from implementing requirements to discovering them, defining metrics and validating outcomes.',verify:'Next step: join a full loop from discovery to validated results.'}
  ],
  dirTitle:'Directions worth validating long-term',
  dirs:[
   {name:'Sincere relationships and emotional expression',desc:'Long-term value of sincerity and kindness echoes my existing narrative work.',verify:'Next step: document real interaction cases in content or community and observe feedback.'},
   {name:'AI cognition and decision products',desc:'Information management, business analysis and current Agent work are my strongest assets.',verify:'Next step: run a real-user trial on one decision scenario and collect feedback.'},
   {name:'AI and humanistic experience products',desc:'The life-OS idea and continue.txt already show early exploration.',verify:'Next step: polish one mood or growth tool into something sustainably usable.'}
  ]
 }
} as const;

export function CareerDetail({lang}:{lang:'zh'|'en'}){
 const d=DATA[lang];
 return <div className="career-detail">
  <section><h3>{d.pathTitle}</h3>
   {d.path.map(p=><div className="career-item" key={p.when}>
    <small>{p.when}</small><strong>{p.role}</strong><p>{p.desc}</p><p className="career-verify">{p.verify}</p>
   </div>)}
  </section>
  <section><h3>{d.dirTitle}</h3>
   {d.dirs.map(x=><div className="career-item" key={x.name}>
    <strong>{x.name}</strong><p>{x.desc}</p><p className="career-verify">{x.verify}</p>
   </div>)}
  </section>
 </div>;
}
