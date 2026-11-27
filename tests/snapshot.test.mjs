import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeSnapshot} from '../scripts/snapshot.mjs';
const id='8f71480c-7798-4a9e-8f1f-0b1c447fe12c';
const asset=id+'.png';
const module={id:'projects',kind:'projects',enabled:true};
const item={id,kind:'projects',slug:'test-case',status:'published',zh:{title:'项目',body:'![架构](media:'+asset+')'},cover:'media:'+asset};
test('keeps only published content and copies referenced media paths',()=>{
 const {snapshot,refs}=makeSnapshot({modules:[module],items:[item,{...item,status:'draft',slug:'private-work',zh:{title:'KEEP_PRIVATE'}},{...item,status:'hidden',slug:'hidden'}]},id);
 assert.equal(snapshot.items.length,1);
 assert.deepEqual(refs,[asset]);
 assert.equal(snapshot.items[0].cover,'/release/'+id+'/'+asset);
 assert.match(snapshot.items[0].zh.body,/\/release\//);
 assert.doesNotMatch(JSON.stringify(snapshot),/KEEP_PRIVATE|private-work/);
});
test('hidden modules and external navigation omit their entries',()=>{
 for(const changes of [{enabled:false},{href:'https://example.com'}]){
  const {snapshot}=makeSnapshot({modules:[{...module,...changes}],items:[item]},id);
  assert.deepEqual(snapshot.items,[]);
 }
});
test('rejects dangerous link, unmanaged assets and demo snapshot',()=>{
 for(const changes of [{link:'javascript:alert(1)'},{cover:'https://example.com/private.png'},{cover:'media:../test.png'}]){
  assert.throws(()=>makeSnapshot({modules:[module],items:[{...item,...changes}]},id));
 }
 assert.throws(()=>makeSnapshot({modules:[module],items:[item],demo:true},id));
});
