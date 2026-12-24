// Synthetic items only. The private bank and unlock key never enter test data.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const N=require('../nmos-core.js'),L=require('../learning.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const start=Date.parse('2026-12-24T00:00:00Z');
const bank=Array.from({length:35},(_,i)=>({answer:i+1,topic:'Counting',solution:'private solution'}));

test('timed NMOS uses a fixed 90-minute deadline, different weights and no early feedback',()=>{
 const s=N.start(true,start);
 for(const i of [9,10,19,20,29,30,34])N.edit(s,i,{answer:i+1,flag:true},start+1);
 N.edit(s,31,{answer:'0'},start+2);
 assert.equal(N.check(s,9,bank[9]),false);
 assert.equal(N.report(s).marks,null);
 const reload=N.validate(JSON.parse(JSON.stringify({runs:[s]}))).runs[0],end=start+90*60000;
 assert.equal(N.edit(reload,32,{answer:33},end),false);
 assert.equal(N.submit(reload,bank,end+5000),true);
 assert.equal(reload.submittedAt,end);
 assert.equal(N.report(reload).marks,19);
 assert.equal(N.report(reload).total,80);
 assert.deepEqual(N.report(reload).wrong,[32]);
 assert.equal(N.report(reload).blank.length,27);
 assert.equal(N.edit(reload,31,{answer:32},start+100),false);
 assert.equal(N.submit(reload,bank,end+30000),false);
 assert.equal(N.merge({runs:[s]},{runs:[reload]}).runs[0].submittedAt,end);
});

test('practice keeps first tries, allows correction, and restores independent edits from both tablets',()=>{
 const p=N.start(false,start);
 N.edit(p,0,{answer:'2'},start+1);N.check(p,0,bank[0],start+2);
 N.retry(p,0,start+3);N.edit(p,0,{answer:'01'},start+4);N.check(p,0,bank[0],start+5);
 const q=N.start(false,start+6);
 N.edit(q,3,{answer:4,working:'a note'},start+7);N.check(q,3,bank[3],start+8);
 const merged=N.merge({runs:[p]},{runs:[q]});
 const report=N.report(merged.runs[0]);
 assert.equal(report.correct,2);assert.equal(report.firstCorrect,1);
 assert.equal(merged.runs[0].entries[0].tries,2);
 assert.equal(merged.runs[0].entries[3].working,'a note');
 assert.deepEqual(N.merge(merged,merged),merged);
});

test('older backups merge in either direction and reviews omit the book and unlock material',()=>{
 const ctx={MochiLearning:L,MochiNMOS:N,document:{addEventListener(){}},localStorage:{getItem:()=>null},addEventListener(){}};
 ctx.window=ctx;
 vm.runInNewContext(read('cloud-sync.js').replace(/\}\)\(\);\s*$/,'window.sync={mergeState,normalise,uploadState};})();'),ctx);
 vm.runInNewContext(read('learning-review.js'),ctx);
 const old={learning:L.fresh(),done:7},s=N.start(true,start);
 N.edit(s,0,{answer:1},start+4);N.submit(s,bank,start+10);
 const state={learning:L.fresh(),nmos:{runs:[s]}};
 const sync=ctx.sync;
 assert.equal(sync.mergeState(old,old,true).nmos,undefined);
 for(const [a,b] of [[state,old],[old,state]]){
  const merged=sync.normalise(sync.mergeState(a,b,true));
  assert.equal(merged.done,7);assert.equal(merged.nmos.runs[0].entries[0].answer,'1');
  assert.equal(sync.uploadState(merged).nmos.runs[0].submittedAt,start+10);
  merged.nmos.unlock='private code';merged.nmos.runs[0].bank=bank;
  const review=ctx.MochiReview.build(merged,'test');
  assert.equal(review.nmosReview.runs[0].marks,1);
  assert.doesNotMatch(JSON.stringify(review),/private code|private solution/);
 }
});

const lessons=require('../nmos-guide.js'),forms=require('../nmos-practice.js');
test('all original methods have three distinct practice versions with whole, markable answers',()=>{
 assert.equal(lessons.length,35);
 assert.equal(new Set(forms.flat().map(q=>q.prompt+q.figure)).size,105);
 for(let i=0;i<35;i++){
  const g=lessons[i];assert(g.hint&&g.example&&g.why&&g.right!==g.trap);
  for(const list of forms){
   const q=list[i];
   assert(Number.isSafeInteger(q.answer)&&q.answer>=0&&q.solution.length>50,'Q'+(i+1));
   assert.doesNotMatch(q.prompt+q.figure+q.solution,/NaN|undefined|Infinity|<script/i);
   if([2,8,13,15,17,18,21,23,28,30,31].includes(i+1))assert.match(q.figure,/aria-label=/);
  }
 }
});

test('a first try after a hint or reveal is helped; independent new work survives export and merge',()=>{
 const s=N.start(false,start),extra=N.start(false,start,2),exam=N.start(true,start);
 for(const op of ['hint','right','ask','reveal'])assert(!N.support(exam,0,op));
 assert.deepEqual(exam.entries,{});
 N.edit(s,0,{answer:1});N.support(s,0,'hint');N.support(s,0,'trap');N.support(s,0,'example');
 N.check(s,0,bank[0]);N.support(s,1,'hint');N.support(s,1,'reveal');
 assert(!N.check(s,1,bank[1]));
 N.retry(s,1);N.edit(s,1,{answer:2});N.check(s,1,bank[1]);
 N.edit(extra,0,{answer:forms[1][0].answer});N.check(extra,0,forms[1][0]);N.support(extra,0,'hint');
 const merged=N.merge({runs:[s,exam]},JSON.parse(JSON.stringify({runs:[extra]})));
 const reports=merged.runs.map(N.report);
 const p=reports.find(r=>r.mode==='practice'),x=reports.find(r=>r.mode==='similar');
 assert.equal(p.firstUnaided,0);assert.equal(p.firstCorrect,2);
 assert.deepEqual(p.methodRevisit,[1]);assert.deepEqual(p.helpBeforeFirstCheck,[1,2]);
 assert.equal(x.form,2);assert.equal(x.firstUnaided,1);assert.equal(x.marks,null);
 assert.deepEqual(merged.runs.find(r=>r.id===exam.id).entries,{});
});

test('integer price puzzles have only one possible answer, and factor-pair minima hold',()=>{
 for(const list of forms){
  const [count,dollars,cents,extra]=list[32].prompt.match(/\d+/g).map(Number);
  const candidates=[];
  for(let n=Math.floor(count/2)+1;n<count;n++){
   const cheap=(dollars*100+cents-extra*n)/count;
   if(Number.isInteger(cheap))candidates.push(n*(cheap+extra));
  }
  assert.deepEqual(candidates,[list[32].answer]);
  const [k,,m]=Array.from(list[31].prompt.matchAll(/aria-label="(\d+) over ([xy\d]+)"/g),x=>x.slice(1));
  const target=list[31].answer;
  let best=Infinity;
  for(let x=1;x*x<=target;x++)for(let y=x;x*y<=target;y++){
   if((x+Number(k[0]))*(y+Number(k[0]))*Number(m[1])===x*y*(Number(m[1])+1))best=Math.min(best,x*y);
  }
  assert.equal(best,target);
 }
});

// Synthetic 25-question fixture; the private pack is tested separately.
const J=globalThis.MochiSMO;
const juniorBank=Array.from({length:25},(_,i)=>({answer:i+1,topic:'Skill',solution:'private solution'}));
test('Junior keeps A–E choices distinct from whole numbers and enforces the 150-minute sitting',()=>{
 const s=J.start(true,start);
 const end=start+150*60000;
 assert.equal(J.deadline(s),end);
 J.edit(s,0,{answer:'6'},start+1);
 J.edit(s,4,{answer:'51'},start+2);
 assert.equal(J.report(s).attempted,0);
 J.edit(s,0,{answer:'1'},start+3);
 J.edit(s,4,{answer:'5'},start+4);
 J.edit(s,5,{answer:'006'},start+5);
 assert.equal(J.edit(s,25,{answer:'26'},start+6),false);
 const again=J.validate({runs:[s]}).runs[0];
 assert.equal(J.edit(again,24,{answer:25},end-1),true);
 assert.equal(J.edit(again,24,{answer:24},end),false);
 assert.equal(J.support(again,0,'hint'),false);
 assert.equal(J.check(again,0,juniorBank[0]),false);
 assert.equal(J.submit(again,bank,end),false);
 assert.equal(J.submit(again,juniorBank,end+3000),true);
 assert.equal(again.submittedAt,end);
 const report=J.report(again);
 assert.equal(report.total,25);
 assert.equal(report.marks,4);
 assert.equal(report.blank.length,21);
 assert.equal(J.merge({runs:[again]},{runs:[s]}).runs[0].submittedAt,end);
});
test('Junior and NMOS practice with matching run IDs survive sync and backup independently',()=>{
 const ctx={MochiLearning:L,MochiNMOS:N,MochiSMO:J,document:{addEventListener(){}},localStorage:{getItem:()=>null},addEventListener(){}};
 ctx.window=ctx;
 vm.runInNewContext(read('cloud-sync.js').replace(/\}\)\(\);\s*$/,'window.sync={mergeState,normalise,uploadState};})();'),ctx);
 vm.runInNewContext(read('learning-review.js'),ctx);
 const a=J.start(false,start),b=J.start(false,start+1),n=N.start(false,start);
 N.edit(n,0,{answer:123},start+2);
 J.support(a,0,'hint',start+3);J.edit(a,0,{answer:1},start+4);J.check(a,0,juniorBank[0],start+5);
 J.edit(b,24,{answer:25},start+6);J.check(b,24,juniorBank[24],start+7);
 const old={learning:L.fresh(),nmos:{runs:[n]}};
 const state={learning:L.fresh(),smo:{runs:[a]}};
 const sync=ctx.sync;
 assert.equal(sync.mergeState(old,old,true).smo,undefined);
 for(const order of [true,false]){
  const pair=sync.mergeState(old,state,order);
  const merged=sync.normalise(sync.mergeState(pair,{smo:{runs:[b]}},order));
  assert.equal(sync.uploadState(merged).smo.runs[0].entries[0].answer,'1');
  assert.equal(merged.nmos.runs[0].entries[0].answer,'123');
  merged.smo.unlock='private code';merged.smo.runs[0].bank=juniorBank;
  const review=ctx.MochiReview.build(merged,'test');
  assert.equal(review.nmosReview.runs[0].total,80);
  const r=review.smoReview.runs[0];
  assert.equal(r.total,25);assert.equal(r.firstCorrect,2);assert.equal(r.firstUnaided,1);
  assert.deepEqual(r.helpBeforeFirstCheck,[1]);
  assert.doesNotMatch(JSON.stringify(review),/private code|private solution/);
 }
});
