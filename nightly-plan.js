/* Private plan receiver. Credentials remain in existing device settings, never URLs/exports.
   The Google relay must be upgraded once. A failed/opaque read is NOT a delivered plan. */
(function(root){
'use strict';
const C=root.MochiNightlyPlanCore,CACHE='mochi_nightly_plan_v1',DISABLED='mochi_nightly_disabled_v1';
const $=id=>document.getElementById(id),engines=()=>({maths:root.MochiEntrance,science:root.MochiSciencePath});
let record=null,pending=null,scope='',epoch=0,busy=false,lastAttempt=0,lastChecked=0,status='Nightly connection not checked yet.',retryTimer=null,pendingReceivedAt=0;
let health={reasonCode:'NOT_CHECKED',lastAttemptAt:null,lastSuccessAt:null,consecutiveFailures:0,lastOffered:null};
const fail=(code,message)=>Object.assign(new Error(message),{planCode:code});
const reason=code=>{health.reasonCode=code;};
function resetHealth(){pendingReceivedAt=0;lastChecked=0;health={reasonCode:'NOT_CHECKED',lastAttemptAt:null,lastSuccessAt:null,consecutiveFailures:0,lastOffered:null};}
function cancelRetry(){if(retryTimer!==null){clearTimeout(retryTimer);retryTimer=null;}}
function retry(){cancelRetry();if(health.consecutiveFailures>2||document.hidden||navigator.onLine===false||!enabled())return;retryTimer=setTimeout(()=>{retryTimer=null;if(!document.hidden&&navigator.onLine!==false&&enabled())refresh(true);},health.consecutiveFailures===1?30000:120000);}
const receipt=(p,receivedAt,adoptedAt=null,startedAt=null)=>p?{planId:p.id,revision:p.revision,sessionDate:p.sessionDate,sourceExportedAt:p.sourceExportedAt,receivedAt:receivedAt?new Date(receivedAt).toISOString():null,adoptedAt:adoptedAt?new Date(adoptedAt).toISOString():null,startedAt:startedAt?new Date(startedAt).toISOString():null}:null;
function get(k){try{return localStorage.getItem(k)||'';}catch(_){return '';}}
function put(k,v){try{localStorage.setItem(k,v);return true;}catch(_){return false;}}
const enabled=()=>get(DISABLED)!=='1';
function config(){return {url:get('mochi_drive_mirror_url_v1').trim(),secret:get('mochi_drive_mirror_secret_v1').trim()};}
function configured(c){return /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(c.url)&&c.secret.length>=24;}
async function scopeOf(c){const bytes=new TextEncoder().encode(c.url+'\n'+c.secret);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');}
function persist(){if(scope)put(CACHE,JSON.stringify({scope,record,pending,pendingReceivedAt,health}));}
function signal(){paint();document.dispatchEvent(new Event('mochi:nightly-plan'));}
function busyScreen(){return [root.MochiEntranceUI,root.MochiSciencePathUI].some(u=>u?.visible()&&['lesson','practice','paper'].includes(u.view().kind));}
const deliveryZone=()=>root.MochiPlanner?.TIME_ZONE||Intl.DateTimeFormat().resolvedOptions().timeZone;
const localPlan=p=>!!p&&p.timeZone===deliveryZone();
const usableHere=(p,now=Date.now())=>localPlan(p)&&C.usable(p,now);
const receiptChanged=()=>document.dispatchEvent(new Event('mochi:nightly-receipt'));
function adopt(safe=false){if(!enabled()||!pending||!usableHere(pending)||!safe&&busyScreen())return false;record=C.fresh(pending);record.receivedAt=pendingReceivedAt||record.receivedAt;pending=null;pendingReceivedAt=0;persist();signal();receiptChanged();return true;}
function adoptAtBoundary(state,subject){const d=state[subject==='maths'?'entrance':'sciencePath'];if(!d?.draft&&!Object.values(d?.papers||{}).some(p=>!p.submittedAt))adopt(true);}
function currentPlan(now){return enabled()&&usableHere(record?.plan,now)?record.plan:null;}
function receive(plan){
 const old=pending||record?.plan;
 if(old){
  if(plan.sessionDate<old.sessionDate||plan.sessionDate===old.sessionDate&&(plan.revision<old.revision||Date.parse(plan.sourceExportedAt)<Date.parse(old.sourceExportedAt)))throw fail('OLDER_PLAN','Older plan ignored.');
  if(plan.sessionDate===old.sessionDate&&plan.revision===old.revision){if(C.signature(plan)!==C.signature(old))throw fail('REVISION_CONFLICT','Conflicting plan revision ignored.');return false;}
 }
 pending=plan;pendingReceivedAt=Date.now();persist();if(!adopt())receiptChanged();return true;
}
async function refresh(force=false){
 adopt(); // A cached plan can become current at midnight even when offline.
 if(busy||!force&&C.day(Date.now(),deliveryZone())===C.day(lastAttempt,deliveryZone())&&Date.now()-lastAttempt<300000)return false;
 const c=config();if(!enabled()){cancelRetry();reason('DISABLED');status='Nightly priorities are switched off. Built-in learning continues.';signal();return false;}
 if(!configured(c)){cancelRetry();resetHealth();reason('NOT_CONNECTED');record=null;pending=null;status='One-time connection needed: configure the existing Drive mirror, then upgrade its relay.';signal();return false;}
 if(navigator.onLine===false){cancelRetry();reason('OFFLINE');status='Offline. Using a saved plan for this date, or the built-in adaptive plan.';signal();return false;}
 const requestEpoch=epoch;cancelRetry();busy=true;lastAttempt=Date.now();health.lastAttemptAt=new Date(lastAttempt).toISOString();reason('CHECKING');status='Checking the private nightly plan…';signal();
 try{
  const nextScope=await scopeOf(c);if(epoch!==requestEpoch)return false;
  if(nextScope!==scope){record=null;pending=null;resetHealth();health.lastAttemptAt=new Date(lastAttempt).toISOString();reason('CHECKING');scope=nextScope;try{const saved=JSON.parse(get(CACHE)||'null');if(saved?.scope===scope){record=C.restore(saved.record,engines());pending=saved.pending?C.validate(saved.pending,engines()):null;pendingReceivedAt=Number.isFinite(saved.pendingReceivedAt)?saved.pendingReceivedAt:0;}}catch(_){} }
  // A simple POST follows Google's content-service redirect; no JSONP or URL secrets.
  const payload=await root.MochiNetwork.request(c.url,{method:'POST',mode:'cors',credentials:'omit',redirect:'follow',cache:'no-store',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'readNextSession',secret:c.secret})},true);
  if(epoch!==requestEpoch)return false;
  if(!payload||JSON.stringify(payload).length>24000)throw fail('OVERSIZED_RESPONSE','Invalid plan response.');
  if(payload.service!=='mochi-drive-mirror'||payload.planApi!==1){throw fail('UNSUPPORTED_RELAY','One-time relay upgrade needed.');}
  if(!payload.ok)throw fail('RELAY_REJECTED','Private plan unavailable. Check the relay setup in Grown-ups.');
  lastChecked=Date.now();
  if(payload.plan===null){reason('NO_PLAN');health.lastSuccessAt=new Date(lastChecked).toISOString();health.consecutiveFailures=0;persist();status='No nightly plan published yet. Built-in learning continues.';signal();return true;}
  let plan;try{plan=C.validate(payload.plan,engines());}catch(_){throw fail('INVALID_PLAN','Plan validation failed.');}
  if(!localPlan(plan))throw fail('ZONE_CHANGED','Waiting for the tablet time zone.');
  receive(plan);adopt();
  health.lastSuccessAt=new Date(lastChecked).toISOString();health.consecutiveFailures=0;health.lastOffered=receipt(plan,pendingReceivedAt||record?.receivedAt);reason(C.usable(plan)?'READY':plan.sessionDate<C.day(Date.now(),plan.timeZone)?'EXPIRED_PLAN':'FUTURE_PLAN');persist();
  status=plan.sessionDate===C.day(Date.now(),plan.timeZone)?(pending?'New priorities received; they will start after the current activity.':'Nightly priorities received and available to Daily Quests.'):'No plan for this date. Built-in learning continues.';signal();return true;
 }catch(error){if(epoch===requestEpoch){const allowed=['TIMEOUT','HTTP_ERROR','OPAQUE_RESPONSE','INVALID_JSON','OVERSIZED_RESPONSE','UNSUPPORTED_RELAY','RELAY_REJECTED','INVALID_PLAN','OLDER_PLAN','REVISION_CONFLICT','ZONE_CHANGED'];reason(allowed.includes(error?.planCode)?error.planCode:'FETCH_FAILED');health.consecutiveFailures=Math.min(999,health.consecutiveFailures+1);status=health.reasonCode==='ZONE_CHANGED'?'Waiting for a plan in '+deliveryZone()+'. Saved learning continues.':'Nightly update unavailable. Built-in learning or a valid saved plan continues.';persist();signal();if(health.reasonCode!=='ZONE_CHANGED')retry();}return false;}
 finally{if(epoch===requestEpoch){busy=false;paint();}}
}
function next(state,subject,now){return currentPlan(now)?C.next(record,state,subject,engines(),now):null;}
function prelude(state,subject,now){return currentPlan(now)?C.prelude(record,state,subject,engines(),now):null;}
function hasPending(subject,now=Date.now()){return !!currentPlan(now)&&C.pending(record,subject,now);}
function routeReport(){return typeof S==='undefined'?{}:Object.fromEntries(['maths','science'].map(subject=>[subject,enabled()?C.routing(localPlan(record?.plan)?record:null,S,subject,engines()):{reasonCode:'DISABLED'}]));}
function challenge(subject){
 const c=currentPlan()?C.cycle(record,subject):null;if(!c)return null;
 const names=record?.progress?.[subject]?.target?['Study the example','Finish the steps','On your own']:['Learn the move','Beat the example','Final challenge'];
 return {...c,name:c.complete?'Challenge cleared':names[Math.max(0,c.current-1)]};
}
function motivate(subject,attempt){
 if(!attempt?.nightlyPlan)return '';const c=challenge(subject);if(!c)return '';
 const n=c.current,tries=attempt.responses?.length||1,solo=!!(attempt.correct&&attempt.independent&&tries===1);
 // v7.10 same-type cycle: the example, then the opening steps, then the same type on her own.
 if(attempt.scaffold==='example')return attempt.correct?'1/3 cleared. You used the example well — next, finish one with the first steps shown.':'Look at the worked example again. Which of its steps matches this question? Then try again.';
 if(attempt.scaffold==='steps')return attempt.correct?'2/3 cleared. You finished the steps — now solve one of the same type on your own.':'Read the steps you were given. What does the next step need? Then try again.';
 if(attempt.modelled)return attempt.correct?(solo?'3/3! You solved this type on your own. That is a strong finish!':'3/3 cleared. We will bring this type back later so you can solve it solo.'):'Same type as the example. Write the first step the example used, then try again.';
 if(attempt.correct){
  if(n===1)return '1/3 cleared. Nice start, Euna — now beat the example on a changed problem.';
  if(n===2)return solo?'2/3 cleared — clean solve! One final challenge left.':'Good comeback. 2/3 cleared — use what you fixed on the final challenge.';
  return solo?'3/3! Challenge cleared on your own. That is a strong finish!':'3/3 cleared. Strong comeback — we will bring this idea back later so you can own it solo.';
 }
 if(n===1)return 'Challenge 1/3 is still yours. Use the model, change one thing, and take another shot.';
 if(n===2)return 'You are still in it. Show one clear line of thinking, then take another shot at 2/3.';
 return 'Final challenge is doing its job. Keep the model, change your reasoning, and try again.';
}
function bind(task,view,draft){if(!currentPlan())return;C.bind(record,task,view,draft);persist();signal();}
function boundary(state,subject){if(!enabled())return;if(C.settle(record,state,subject))persist();}
function lessonDone(subject,id){if(!enabled())return;if(C.lessonDone(record,subject,id))persist();}
function label(){const p=currentPlan();if(p)return `Nightly priorities · ${p.sessionDate} · based on ${p.reviewedDate}`;return enabled()?'Built-in plan · no nightly priorities loaded for this date':'Built-in adaptive plan';}
function report(){const p=currentPlan();return {schema:1,enabled:enabled(),lastCheckedAt:lastChecked?new Date(lastChecked).toISOString():null,status:p?'available':'built-in',diagnostics:{...health},routing:routeReport(),received:receipt(pending||record?.plan,pending?pendingReceivedAt:record?.receivedAt,pending?null:record?.adoptedAt),active:p?receipt(p,record.receivedAt,record.adoptedAt,record.startedAt):null,delivery:{localDate:C.day(Date.now(),deliveryZone()),timeZone:deliveryZone(),stage:p?(record.startedAt?'work-started':'adopted-awaiting-task'):usableHere(pending)?'received-awaiting-boundary':localPlan(pending)&&pending.sessionDate>C.day(Date.now(),deliveryZone())?'future-plan-cached':'built-in'},...(p?{planId:p.id,revision:p.revision,sessionDate:p.sessionDate,reviewedDate:p.reviewedDate,sourceExportedAt:p.sourceExportedAt,receivedAt:new Date(record.receivedAt).toISOString(),adoptedAt:new Date(record.adoptedAt).toISOString(),microcycles:Object.fromEntries(['maths','science'].map(s=>[s,challenge(s)])),steps:Object.fromEntries(['maths','science'].map(s=>[s,{index:record.progress[s].index,total:p.subjects[s].steps.length,questionsInStep:record.progress[s].count,activeQuestion:record.progress[s].active?.kind==='practice'?record.progress[s].active.id:null}]))}:{})};}
function paint(){
 // Euna sees a friendly line only when a plan is in use; plan dates and status stay in Grown-ups.
 const small=$('todayNightlyStatus');if(small){const on=!!currentPlan(),cycles=on?['maths','science'].map(s=>challenge(s)).filter(Boolean):[],route=on?routeReport():{},waiting=['maths','science'].filter(s=>route[s]?.reasonCode==='NO_FRESH_QUESTION');small.textContent=!on?'':waiting.length?'Mochi needs a new checked '+(waiting.length===2?'Maths and Science example':waiting[0]==='maths'?'Maths example':'Science example')+' for this priority. Continue saved learning; no extra study time is owed.':cycles.length?'Your challenge: learn → changed example → independent check. '+cycles.map(c=>c.done+'/3').join(' · ')+' completed.':'Today’s quests were picked just for you.';small.hidden=!on;}
 const out=$('nightlyPlanStatus');if(out)out.textContent=deliveryZone()+' · '+status+' ['+health.reasonCode+'] '+(currentPlan()?`Plan ${record.plan.sessionDate}, revision ${record.plan.revision}.`:'');
 const b=$('nightlyPlanRefresh');if(b)b.disabled=busy;const e=$('nightlyPlanEnable');if(e)e.checked=enabled();
}
function mount(){
 if($('nightlyPlanSettings'))return;
 const anchor=$('driveMirrorDetails');if(!anchor)return;
 const d=document.createElement('details');d.className='study-details';d.id='nightlyPlanSettings';d.innerHTML='<summary>Nightly learning priorities</summary><p class="study-note">Receives a private, dated lesson plan. Daily priorities do not change the app version, time targets, scores or earned cats. Saved work and scheduled recall come first.</p><label><input id="nightlyPlanEnable" type="checkbox"> Use nightly priorities in Daily Quests</label><div class="study-actions"><button id="nightlyPlanRefresh" class="btn quiet" type="button">Check plan connection</button></div><p id="nightlyPlanStatus" class="study-status" role="status"></p><p class="study-note">One-time setup: replace the existing relay code with the updated <a href="tools/mochi-drive-mirror.gs" download>Drive mirror script</a>, run <code>setupNightlyPlan</code> once, then update its existing web-app deployment to a new version. Keep the same URL and secret. <a href="tools/NIGHTLY_PLAN_SETUP.md" target="_blank" rel="noopener">Setup and privacy details</a></p>';
 anchor.after(d);$('nightlyPlanRefresh').onclick=()=>refresh(true);$('nightlyPlanEnable').onchange=()=>{cancelRetry();epoch++;busy=false;put(DISABLED,$('nightlyPlanEnable').checked?'0':'1');if(enabled()){adopt();refresh(true);}else{status='Nightly priorities are switched off. Existing learning records are unchanged.';signal();}};paint();
}
function init(){
 mount();document.addEventListener('mochi:mirror-settings',()=>{cancelRetry();epoch++;busy=false;scope='';record=null;pending=null;resetHealth();lastAttempt=0;refresh(true);});
 document.addEventListener('mochi:activity',()=>{if(root.MochiTodayUI?.visible()){adopt();refresh();}paint();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){adopt();refresh();paint();}});
 document.addEventListener('mochi:study-day',()=>{lastAttempt=0;adopt();signal();refresh(true);});
 root.addEventListener('online',()=>refresh(true));root.addEventListener('storage',e=>{if(['mochi_drive_mirror_url_v1','mochi_drive_mirror_secret_v1',DISABLED].includes(e.key)){cancelRetry();epoch++;busy=false;record=null;pending=null;scope='';resetHealth();lastAttempt=0;refresh(true);}});
 // Load the credential-bound cache even offline; do not require a network request to use it.
 const c=config();if(enabled()&&configured(c))scopeOf(c).then(s=>{if(scope||config().url!==c.url||config().secret!==c.secret)return;scope=s;try{const saved=JSON.parse(get(CACHE)||'null');if(saved?.scope===scope){record=C.restore(saved.record,engines());pending=saved.pending?C.validate(saved.pending,engines()):null;pendingReceivedAt=Number.isFinite(saved.pendingReceivedAt)?saved.pendingReceivedAt:0;}}catch(_){}adopt();signal();refresh(true);}).catch(()=>{status='Private plan storage is unavailable in this browser. Built-in learning continues.';signal();});else refresh(true);
 setTimeout(()=>{mount();paint();},1200);
 let foregroundTimer=null;
 const stop=()=>{if(foregroundTimer!==null){clearInterval(foregroundTimer);foregroundTimer=null;}};
 const start=()=>{stop();foregroundTimer=setInterval(()=>{if(!document.hidden)refresh();},300000);};
 root.addEventListener('pagehide',()=>{stop();cancelRetry();});root.addEventListener('pageshow',()=>{start();refresh();});start();
}
// A read-only, adopted identity; no queued/future plan or Maths/Science progress changes.
function activeReceipt(){
 const p=currentPlan();
 return p?receipt(p,record.receivedAt,record.adoptedAt,record.startedAt):null;
}
root.MochiNightlyPlan={activeReceipt,next,prelude,pending:hasPending,challenge,motivate,bind,boundary,lessonDone,refresh,adopt,adoptAtBoundary,label,report,paint,active:()=>!!currentPlan()};
if(root.MochiReady)init();else document.addEventListener('mochi:ready',init,{once:true});
})(window);
