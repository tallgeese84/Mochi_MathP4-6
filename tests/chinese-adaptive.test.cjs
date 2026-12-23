'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const A=require('../family/adaptive.js'), P=require('../tools/nightly-publication.cjs'),C=require('../nightly-plan-core.js');
const DAY=86400000, now=Date.parse('2026-10-17T02:00:00Z');
const day=t=>new Date(t).toISOString().slice(0,10);
const attempt=(d,at,opts={})=>A.writing(d,{at,day:day(at),hidden:true,helped:false,dictation:true,...opts});
test('a milestone is not retention; no day jump, prompted retry or fresh trace can manufacture a delayed success',()=>{
 const d={n:50},units=[{id:'1.1',w:'人'},{id:'1.2',w:'大'}],unit=()=>A.nextUnit(units,'1.1',{人:d}).id;
 assert.equal(unit(),'1.1');
 assert.equal(attempt(d,now).delayed,false);
 assert.equal(A.focus(units[0],{人:d},now+1),null);
 assert.equal(attempt(d,now+DAY-1).retained,false);
 assert.equal(attempt(d,now+2*DAY,{helped:true}).independent,false);
 assert.equal(A.stage(d,false),'trace');
 assert.equal(attempt(d,now+3*DAY).retained,false);
 assert.equal(attempt(d,now+4*DAY).retained,true);
 assert.equal(unit(),'1.2');
 assert.equal(d.due,now+7*DAY);
 assert.equal(attempt(d,d.due,{helped:true}).retained,false);
 assert.equal(unit(),'1.1');assert.equal(d.n,50);
});
test('adjust guides with performance, return after misses and preserve an explicit preference for no Pinyin',()=>{
 const d={n:0};
 for(const [i,s] of ['trace','trace','light','memory'].entries()){
   assert.equal(A.stage(d,false),s);
   attempt(d,now+i,{hidden:s==='memory',dictation:false});
 }
 assert.equal(A.stage(d,true),'memory');
 const S={history:[{skill:'word',first:true},{skill:'word',first:true}]};
 assert.equal(A.showPinyin(S,'word'),false);
 S.history.push({skill:'word',first:false});assert.equal(A.showPinyin(S,'word'),true);
 S.showPinyin=false;assert.equal(A.showPinyin(S,'word'),false);
});
test('due comes first; repeated difficulty gets a turn, and the nightly focus does not add work',()=>{
 const h=[{skill:'word',first:false,at:now-4000000,topic:'好'},{skill:'word',first:false,at:now-2000000,topic:'好'}];
 assert.equal(A.select(['大','好'],h,'word',now),'好');
 assert.equal(A.sequence(h,null,false,true,false)[0],'word');
 assert.deepEqual(A.sequence(h,{focus:'read'},true,true,false),['dictate','read','word','write','tone','cloze']);
 assert.deepEqual(A.due({人:{due:now},大:{due:now+1},字:{due:1}},new Set(['人','大']),now),['人']);
});
test('reading and vocabulary use separate bands; delayed unaided choice then transfer, not taps or one-day streaks',()=>{
 const S={unit:'2.1',history:[]};
 function give(topic,at,independent=true,first=true,skill='read'){
   const x={topic,at,day:day(at),skill,daily:true,first,independent,grade:2};
   A.observe(S,x);return x;
 }
 give('2.1',now);give('2.2',now+1);give('2.3',now+2);
 assert.equal(A.band(S,'read'),2);
 assert.equal(A.select(['2.4','2.1'],[], 'read',now+DAY,S.lanes.read),'2.1');
 assert.equal(give('2.1',now+DAY).delayed,true);
 assert.equal(A.band(S,'read'),2);
 give('2.4',now+DAY+1);
 assert.equal(A.band(S,'read'),3);assert.equal(A.band(S,'words'),2);
 give('年',now,false,false,'recognise');give('月',now+1,false,false,'recognise');
 assert.equal(A.band(S,'words'),1);assert.equal(A.band(S,'read'),3);
 assert.equal(A.band({unit:'4.1'},'read'),3);assert.equal(A.band({unit:'6.1'},'words'),6);
});

const subjects={maths:{focus:'Count each pair once.',steps:[{kind:'practice',unit:'counting',phase:'guided',count:1}]},science:{focus:'Trace the circuit.',steps:[{kind:'practice',unit:'circuits',phase:'apply',count:1}]}};
const input={student:'Euna',timeZone:'Asia/Singapore',sourceExportedAt:day(now-DAY)+'T23:00:00Z',subjects,validate:P.appValidator('Euna','Asia/Singapore'),now};
const sourceData={source:{appVersion:'7.27.0'},chinese:{student:'Euna',adaptive:{version:1}}};
test('all six priorities survive the unmodified relay, worker and app validators; no student records in the plan',()=>{
 const relay=vm.createContext({});
 vm.runInContext(fs.readFileSync(require.resolve('../tools/mochi-drive-mirror.gs'),'utf8'),relay);
 const engines={maths:require('../entrance-core.js'),science:require('../science-path-core.js')};
 for(const chinesePriority of ['words','read','sentence','tone','write','recall']){
   const {plan}=P.prepare({...input,chinesePriority,sourceData});
   assert.deepEqual(plan.subjects,subjects);
   relay.validateNightlyPlan_(plan);
   assert.deepEqual(C.validate(plan,engines,now),plan);
   const receipt={planId:plan.id,sessionDate:plan.sessionDate,revision:1,adoptedAt:now};
   assert.equal(A.directive(receipt).focus,chinesePriority);
   assert.equal(A.directive({...receipt,adoptedAt:null}),null);
   assert.equal(A.directive({...receipt,sessionDate:day(now+DAY)}),null);
   assert.equal(A.same(receipt,{...receipt,revision:2}),false);
   const next=P.prepare({...input,existing:plan,sourceData,chinesePriority:'tone'});
   assert(next.unchanged);assert.deepEqual(next.plan,plan);
   const changed=P.prepare({...input,existing:plan,sourceData,chinesePriority:'tone',sourceExportedAt:new Date(now-1).toISOString()});
   assert.equal(changed.plan.id,plan.id);assert.equal(changed.plan.revision,2);
 }
});
test('legacy tablet, missing capability, unknown values and arbitrary text never affect the two-subject plan',()=>{
 const normal=P.prepare(input);
 for(const [data,p] of [[null,'read'],[{...sourceData,source:{appVersion:'7.9.9'}},'read'],[{source:sourceData.source},'words'],[sourceData,'read/words'],[sourceData,{}],[sourceData,'private note']]){
   assert.deepEqual(P.prepare({...input,sourceData:data,chinesePriority:p}),normal);
 }
});

