const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const N=require('../nmos-core.js'),L=require('../learning.js'),E=require('../entrance-core.js');
require('../nmos-guide.js');require('../nmos-practice.js');require('../contest-core.js');
const P=require('../planner-core.js'),D=require('../olympiad-daily.js'),T=require('../today-core.js');
const start=new Date(2026,11,24,10).getTime(),day=86400000;
function prepared(){
 const d=E.fresh(),s={entrance:d,planner:P.fresh()};
 E.startPractice(d,'relationships',{phase:'guided',now:start-10000,seed:31});
 E.touchDraft(d,{answer:E.question(d.draft).answerLabel},start-9000);
 assert.ok(E.respond(d,start-8000).attempt.correct);
 E.finishPractice(d);return s;
}
const task=(s,now=start)=>T.model(s,now).blocks.find(x=>x.subject==='maths').task;
function mark(s,q,now,value=q.answer){
 assert.ok(N.edit(s,s.index,{answer:String(value)},now));
 assert.ok(D.check(s,q,now));
}
test('every ten checked daily questions keep 6/3/1 across pauses, dates, retries and reloads',async()=>{
 const state=prepared(),log=[],initial=structuredClone(state.entrance);
 for(let i=0;i<180;i++){
  const at=start+(i*2)*day;
  const s=D.begin(state,at),q=await D.material(s);
  assert.ok(q.prompt&&q.solution&&q.guide?.hint&&q.guide?.example&&q.topic);
  if(s.source==='amc'){assert.equal(new Set(q.choices).size,5);assert.ok(q.answer>=1&&q.answer<=5);}
  if(s.source==='nmos')assert.ok(N.form(s)>0);
  assert.ok(D.add(state,s));
  assert.equal(D.check(s,q,at),false);
  if(i===0){
   assert.equal(s.index,4);
   assert.ok(N.support(s,s.index,'hint',at));
   mark(s,q,at+1,0);
   assert.equal(s.entries[s.index].correct,false);
   assert.equal(D.check(s,q,at+2),false);
   assert.equal(task(state,at+2).kind==='olympiad',false);
   assert.ok(N.retry(s,s.index,at+3));
   assert.equal(D.next(D.validate(state.olympiad)),1);
  }
  mark(s,q,at+4);
  assert.ok(s.entries[s.index].correct);
  log.push(s.source);state.olympiad=D.validate(state.olympiad);
  assert.equal(D.next(state.olympiad),i+1);
  if(i===0)assert.deepEqual(D.summary(state.olympiad).recent.map(x=>[x.firstUnaided,x.helpBeforeCheck,x.tries]),[[false,true,2]]);
  if(i>=9)assert.deepEqual(['nmos','amc','smo'].map(k=>log.slice(-10).filter(x=>x===k).length),[6,3,1]);
 }
 assert.deepEqual(D.summary(state.olympiad).bySource,{nmos:108,amc:54,smo:18});
 assert.deepEqual(state.entrance,initial);assert.ok(!state.nmos&&!state.smo&&!state.contest);
});
test('core work, a real unfinished set, nightly focus, timed papers, rest and final minutes come first',()=>{
 const s=prepared(),d=s.entrance;
 assert.notEqual(task({planner:P.fresh()}).kind,'olympiad');
 assert.equal(task(s).kind,'olympiad');
 assert.notEqual(task(s,start+day).kind,'olympiad');
 const b={remaining:300000,task:{kind:'practice',unit:'motion'}};
 for(const f of [{timeDone:true},{remaining:299999},{done:true},{rest:true},{task:{...b.task,priority:true}},{task:{...b.task,nightly:true}},{task:{kind:'recall'}},{task:{kind:'redo'}},{goal:{draftId:''}}])assert.equal(D.task(s,{...b,...f},start),null);
 const pending=global.MochiNightlyPlan;
 try{global.MochiNightlyPlan={pending:()=>true};assert.equal(D.task(s,b,start),null);}
 finally{global.MochiNightlyPlan=pending;}
 for(const k of ['nmos','smo']){
  s[k]={runs:[N.start(true,start)]};assert.notEqual(task(s).kind,'olympiad');delete s[k];
 }
 s.contest={sprints:{test:{deadline:start+60000}}};assert.notEqual(task(s).kind,'olympiad');delete s.contest;
 E.startPractice(d,'relationships',{now:start-5000,seed:32});
 assert.equal(task(s).kind,'question');
 E.deferDraft(d,start-4*day,true);
 d.mixed={id:'old',at:start-4*day,completedAt:0,items:[{unit:'motion',form:1,seed:42}]};
 assert.notEqual(task(s).kind,'olympiad');
 d.attempts.push({...d.attempts[0],...d.mixed.items[0],mixedId:d.mixed.id});
 assert.equal(task(s).kind,'olympiad');assert.equal(d.deferredDrafts.length,1);
 d.deferredDrafts[0].auto=false;assert.equal(task(s).kind,'deferred');
});
test('a parked draft returns unchanged, private variants never overwrite a saved question',async()=>{
 const state=prepared(),s=D.begin(state,start);
 D.add(state,s);N.edit(s,s.index,{answer:'23',working:'A diagram'},start+1);D.park(s,start+2);
 assert.notEqual(task(state,start+3).kind,'olympiad');
 state.olympiad=D.validate(state.olympiad);
 state.entrance.attempts[0].answeredAt=start+day;
 assert.equal(task(state,start+day).resume,true);
 const draft=D.begin(state,start+day);assert.equal(draft.entries[draft.index].working,'A diagram');
 for(let i=0;i<6;i++){
  const r=D.begin(state,start+day*(i+1));D.add(state,r);mark(r,await D.material(r),start+day*(i+1)+10);
 }
 const r=D.begin(state,start+7*day);assert.equal(r.source,'smo');
 const privateItem={prompt:'family question',answer:3,solution:'private solution',topic:'Journeys'};
 assert.equal(await D.material(r,async()=>privateItem),privateItem);D.add(state,r);
 N.edit(r,r.index,{working:'My first step'},start+7*day+1);
 assert.equal(await D.material(r,async()=>null),null);
 assert.ok(N.form(r));assert.equal(r.entries[r.index].working,'My first step');
});
test('sync keeps one ordinal across devices and preserves older backups without leaking paper content',async()=>{
 const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
 const ctx={MochiLearning:L,MochiNMOS:N,MochiOlympiad:D,document:{addEventListener(){}},localStorage:{getItem:()=>null},addEventListener(){}};
 ctx.window=ctx;
 vm.runInNewContext(read('cloud-sync.js').replace(/\}\)\(\);\s*$/,'window.sync={mergeState,normalise,uploadState};})();'),ctx);
 vm.runInNewContext(read('learning-review.js'),ctx);
 const old={learning:L.fresh(),done:7},state={learning:L.fresh()},s=D.begin(state,start),q=await D.material(s);
 D.add(state,s);
 const stale=structuredClone(state);N.edit(stale.olympiad.runs[0],s.index,{answer:'1'},start+2000);
 mark(s,q,start+1);const sync=ctx.sync;
 assert.equal(sync.mergeState(old,old,true).olympiad,undefined);
 for(const [a,b] of [[old,state],[state,old],[state,stale],[stale,state]]){
  const out=sync.normalise(sync.mergeState(a,b,true));
  const data=sync.uploadState(out).olympiad;
  assert.equal(data.runs.length,1);assert.equal(D.next(data),1);
  out.olympiad.runs[0].question='family question';out.olympiad.key='private key';
  out.olympiad.runs[0].entries[s.index].solution='private solution';
  const review=ctx.MochiReview.build(out,'test');
  assert.equal(review.olympiadReview.next,'amc');assert.equal(review.olympiadReview.recent[0].firstUnaided,true);
  assert.doesNotMatch(JSON.stringify(review),/family question|private solution|private key/);
 }
});
