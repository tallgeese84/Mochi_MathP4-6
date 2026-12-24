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
