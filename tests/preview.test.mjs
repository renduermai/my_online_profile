import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makePreviewSnapshot} from '../scripts/snapshot.mjs';

const id='8f71480c-7798-4a9e-8f1f-0b1c447fe12c';
const asset=id+'.png';
const module={id:'projects',kind:'projects',enabled:true,zh:'项目',en:'Projects'};
const published={id,kind:'projects',slug:'live',status:'published',zh:{title:'已发布',body:'![架构](media:'+asset+')'},cover:'media:'+asset};

test('preview keeps drafts and hidden entries with a visible preview flag',()=>{
 const {snapshot,refs}=makePreviewSnapshot({modules:[module],items:[
  published,
  {...published,id:'b',slug:'private-work',status:'draft',zh:{title:'草稿'}},
  {...published,id:'c',slug:'hidden-work',status:'hidden',zh:{title:'隐藏'}}
 ]},id);
 assert.equal(snapshot.preview,true);
 assert.equal(snapshot.demo,false);
 assert.deepEqual(snapshot.items.map(i=>i.status),['published','draft','hidden']);
 assert.deepEqual(refs,[asset]);
 assert.match(snapshot.items[0].zh.body,/\/release\//);
});

test('preview gives drafts a safe route and drops unsafe links or media',()=>{
 const {snapshot}=makePreviewSnapshot({modules:[{...module,enabled:false}],items:[{
  ...published,slug:'',cover:'media:../bad.png',link:'javascript:alert(1)',
  zh:{title:'',body:'![x](media:../bad.png)'}
 }]},id);
 const item=snapshot.items[0];
 assert.match(item.slug,/^draft-[a-z0-9]+$/);
 assert.equal(item.zh.title,'未命名草稿');
 assert.equal(item.cover,'');
 assert.equal(item.link,'');
 assert.doesNotMatch(item.zh.body,/media:/);
 assert.equal(snapshot.modules[0].enabled,false);
});

test('preview still rejects demo source',()=>{
 assert.throws(()=>makePreviewSnapshot({modules:[module],items:[published],demo:true},id));
});
