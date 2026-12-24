const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../tools/nightly-publication.cjs'),V=require('../tools/verify-learning-source.cjs');
const C=require('../nightly-plan-core'),planner=require('../planner-core'),G=require('../learning-goals-core');
const engines={maths:require('../entrance-core'),science:require('../science-path-core')};
const subjects={maths:{focus:'Include the rest in average speed.',steps:[{kind:'practice',unit:'motion',phase:'apply',count:1}]},science:{focus:'Trace the current.',steps:[{kind:'practice',unit:'circuits',phase:'apply',count:1}]}};
const now=Date.parse('2026-12-04T19:00:00Z');
function source(zone,reported=zone,version='7.21.0'){
 const body=Buffer.from(JSON.stringify({app:'Mochi learning',version:1,exported:now-3600000,source:{appVersion:version,timeZone:zone},learningPlanReview:{timeZone:reported},learning:{},entrance:{},sciencePath:{}}));
 const meta={id:'test',name:'demo',parents:['family'],mimeType:'text/plain',modifiedTime:new Date(now).toISOString(),size:body.length};
 return V.verify(body,meta,meta,{student:'Euna',fileId:'test',parentId:'family'},now).proof;
}
function prepare(zone,existing){
 const {timeZone,sourceExportedAt}=source(zone);
 return P.prepare({student:'Euna',timeZone,sourceExportedAt,subjects,validate:P.appValidator('Euna',timeZone),existing,now});
}
test('verified device clock controls preparation and guarded write; no date or source regression',()=>{
 const relay=vm.createContext({});
 vm.runInContext(fs.readFileSync(require.resolve('../tools/family-drive-mirror.gs'),'utf8'),relay);
 const d={documentId:'demo',tabId:'t',revisionId:'r',endIndex:1};
 const us=prepare('America/Los_Angeles').plan,eu=prepare('Europe/London',us).plan,sg=prepare('Asia/Singapore',eu).plan;
 assert.deepEqual([us.sessionDate,eu.id,eu.revision,sg.sessionDate,sg.revision],['2026-12-04',us.id,2,'2026-12-05',1]);
 assert.throws(()=>prepare('Europe/London',sg),/later plan/);
 for(const p of [us,eu,sg,prepare('Asia/Kathmandu').plan,prepare('Pacific/Kiritimati').plan,prepare('UTC').plan]){
  assert(prepare(p.timeZone,p).unchanged);
  const req=P.replacement(d,p,P.appValidator('Euna',p.timeZone),now);
  assert.equal(req.write_control.requiredRevisionId,'r');
  relay.validateNightlyPlan_(p);assert.deepEqual(C.validate(p,engines,now),p);
 }
 assert.equal(P.windowFor(Date.parse('2026-12-04T14:14:59Z'),'Euna','Asia/Kathmandu').sessionDate,'2026-12-04');
 assert.equal(P.windowFor(Date.parse('2026-12-04T14:15:00Z'),'Euna','Asia/Kathmandu').sessionDate,'2026-12-05');
 assert.equal(P.windowFor(Date.parse('2026-03-08T07:59:59Z'),'Euna','America/New_York').sessionDate,'2026-03-08');
});
test('untrusted timezone is rejected; only old fixed planner may disagree',()=>{
 for(const zone of [undefined,'','unknown','Fake/City','+04:00','UTC\nBAD',42,{}])assert.throws(()=>source(zone),/timezone/);
 assert.throws(()=>source('Europe/Paris','Asia/Singapore'),/timezone/);
 assert.equal(source('Europe/Paris','Asia/Singapore','7.20.0').timeZone,'Europe/Paris');
 assert.throws(()=>P.windowFor(now,'Euna'),/timezone/);
 assert.throws(()=>P.appValidator('Euna','UTC')(prepare('Europe/Paris').plan,now));
});
test('zone changes without reload: weekday and goals roll over, records do not move',()=>{
 const prior=process.env.TZ;
 try{
  process.env.TZ='Asia/Singapore';
  const s={},goal=G.beginGoal(s,{subject:'maths',category:'maths'},now).goal;
  assert.equal(goal.id,'2026-12-05:maths');assert.equal(planner.weekday(now),5);
  assert(G.recordFinish(s,goal.id,{kind:'parked',nextStep:'Return to this saved problem.'},now+1).ok);
  const initial=structuredClone(s.learningGoals);
  process.env.TZ='America/Los_Angeles';
  assert.equal(planner.TIME_ZONE,'America/Los_Angeles');assert.equal(planner.weekday(now),4);
  assert.equal(planner.minutes(planner.fresh(),'maths',now),25);
  assert.equal(G.status(s,now+2).goals.length,0);assert.deepEqual(G.validate(initial),initial);
  process.env.TZ='Pacific/Kiritimati';
  assert.equal(planner.localDay(now),'2026-12-05');assert.deepEqual(G.validate(initial),initial);
 }finally{if(prior)process.env.TZ=prior;else delete process.env.TZ;}
});
function mock(){
 const doc=new EventTarget(),win=new EventTarget(),timers=new Map(),values=new Map([
  ['mochi_drive_mirror_url_v1','https://script.google.com/macros/s/test/exec'],
  ['mochi_drive_mirror_secret_v1','synthetic-local-only-123456']
 ]);
 let at=now,serial=0;
 const env={Date:class extends Date{static now(){return at;}},document:Object.assign(doc,{hidden:false,visibilityState:'visible',getElementById:()=>null}),
  localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},window:win,Event,TextEncoder,crypto,Blob,navigator:{onLine:true},
  setTimeout(fn,delay){timers.set(++serial,{fn,delay});return serial;},clearTimeout:k=>timers.delete(k),setInterval(){return 1;},clearInterval(){},
  save:async()=>{},APP_VERSION:'7.21.0'};
 Object.assign(win,{MochiPlanner:{TIME_ZONE:'Europe/London',localDay:()=>C.day(at,win.MochiPlanner.TIME_ZONE)},MochiNightlyPlanCore:C,MochiEntrance:engines.maths,MochiSciencePath:engines.science,MochiNetwork:{},MochiReady:true});
 function run(name){vm.runInNewContext(fs.readFileSync(require.resolve('../'+name),'utf8'),env);}
 return {doc,win,values,env,run,timers,setTime:t=>at=t,fire:async delay=>{const timer=[...timers].find(([,v])=>v.delay===delay);assert(timer,'expected timer '+delay);timers.delete(timer[0]);await timer[1].fn();}};
}
test('continuous saves keep one upload deadline, rejection and reconnect retry the complete current backup',async()=>{
 const {doc,win,values,env,run,timers,fire}=mock(),calls=[];
 env.S={version:1};win.MochiReview={build:s=>s};
 win.MochiNetwork.request=async(url,opts,json,timeout)=>{
  assert.equal(opts.mode,'cors');assert.equal(opts.credentials,'omit');assert(json);assert(timeout>=30000);
  calls.push(JSON.parse(opts.body).backup.version);
  return calls.length===1?{ok:false}:{ok:true,latest:'euna-mochi-latest.json',bytes:42};
 };
 run('drive-mirror.js');
 const first=[...timers.keys()][0];
 for(let i=0;i<5;i++)await env.save();
 assert(timers.has(first));await fire(3000);
 assert(!values.has('mochi_drive_ack_v2'));assert.equal(values.get('mochi_drive_pending_v2'),'1');
 env.S.version=2;await fire(30000);assert(values.get('mochi_drive_ack_v2'));
 assert.equal(values.get('mochi_drive_pending_v2'),'');
 env.navigator.onLine=false;env.S.version=3;await env.save();
 env.navigator.onLine=true;win.dispatchEvent(new Event('online'));await fire(3000);
 env.S.version=4;doc.dispatchEvent(new Event('mochi:nightly-receipt'));await fire(3000);
 assert.deepEqual(calls,[1,2,3,4]);
});
test('open tablet switches zones, rejects a stale offer and adopts a cached plan offline at midnight',async()=>{
 const {doc,win,env,run,setTime}=mock();
 const p=prepare('Europe/London').plan;
 let offer=p;
 win.MochiNetwork.request=async()=>({ok:true,service:'mochi-drive-mirror',planApi:1,plan:offer});
 run('nightly-plan.js');
 const app=win.MochiNightlyPlan;
 const settle=async()=>{for(let i=0;i<50&&['NOT_CHECKED','CHECKING'].includes(app.report().diagnostics.reasonCode);i++)await new Promise(r=>setTimeout(r,5));};
 await settle();assert(app.active());assert.equal(app.report().delivery.stage,'adopted-awaiting-task');
 win.MochiPlanner.TIME_ZONE='Asia/Singapore';
 doc.dispatchEvent(new Event('mochi:study-day'));await settle();
 assert(!app.active());assert.equal(app.report().diagnostics.reasonCode,'ZONE_CHANGED');
 assert.equal(app.report().delivery.localDate,'2026-12-05');
 assert.equal(app.report().routing.maths,undefined);
 win.MochiPlanner.TIME_ZONE='Europe/London';
 const evening=Date.parse('2026-12-04T20:05:00Z');setTime(evening);
 offer=P.prepare({student:'Euna',timeZone:'Europe/London',existing:p,sourceExportedAt:p.sourceExportedAt,subjects,validate:P.appValidator('Euna','Europe/London'),now:evening}).plan;
 assert(await app.refresh(true));assert.equal(app.report().received.sessionDate,'2026-12-05');
 assert.equal(app.report().active.sessionDate,'2026-12-04');
 env.navigator.onLine=false;setTime(Date.parse('2026-12-05T00:00:00Z'));
 doc.dispatchEvent(new Event('mochi:study-day'));
 assert.equal(app.report().active.sessionDate,'2026-12-05');
 assert.equal(app.report().active.startedAt,null);
});
