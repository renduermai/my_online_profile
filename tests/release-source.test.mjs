import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeReleaseSource} from '../scripts/release-source.mjs';
test('editor deletions stay deleted while structural cards survive',()=>{
 const baseline={items:[{kind:'home',slug:'intro'},{kind:'skills',slug:'ts'},{kind:'projects',slug:'removed'}]};
 const frozen={modules:[],items:[{kind:'projects',slug:'new'},{kind:'home',slug:'intro',zh:{title:'edited'}}]};
 const merged=mergeReleaseSource(baseline,frozen);
 assert.deepEqual(merged.items.map(x=>x.slug),['ts','new','intro']);
 assert.equal(merged.items.find(x=>x.slug==='intro').zh.title,'edited');
 assert.equal(frozen.items.length,2);
});
test('duplicate or demo frozen releases are rejected',()=>{
 assert.throws(()=>mergeReleaseSource({items:[]},{demo:true,items:[],modules:[]}));
 assert.throws(()=>mergeReleaseSource({items:[]},{modules:[],items:[{kind:'projects',slug:'a'},{kind:'projects',slug:'a'}]}));
});
test('deleting every work or career entry never resurrects baseline copies',()=>{
 const base={modules:[],items:[{kind:'work',slug:'old-work'},{kind:'career',slug:'old-plan'},{kind:'greetings',slug:'old-greeting'},{kind:'home',slug:'intro'}]};
 const frozen={modules:[{kind:'work',enabled:true},{kind:'career',enabled:true},{kind:'greetings',enabled:true}],items:[]};
 assert.deepEqual(mergeReleaseSource(base,frozen).items.map(i=>i.slug),['intro']);
});
test('legacy editor modules retain the toolkit route without overriding a configured module',()=>{
 const tools={kind:'tools',enabled:true};
 const base={items:[],modules:[tools]};
 assert.deepEqual(mergeReleaseSource(base,{items:[],modules:[]}).modules,[tools]);
 assert.deepEqual(mergeReleaseSource(base,{items:[],modules:[{kind:'tools',enabled:false}]}).modules,[{kind:'tools',enabled:false}]);
});
