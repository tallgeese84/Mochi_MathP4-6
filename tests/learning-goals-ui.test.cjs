/* Synthetic full-app controls. No pupil records, remote backup or payment service. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
process.env.TZ='Asia/Singapore'; // Reproduce the Singapore tablet rollover.
const {JSDOM,VirtualConsole,requestInterceptor}=require('jsdom');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
async function page(){
 const seed=require('./harness.cjs')(true,true),saved=seed.run('S.coins=42;JSON.stringify(S)'),errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{url:'https://mochi.test/app/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,resources:{interceptors:[requestInterceptor(async req=>{const u=new URL(req.url);if(u.origin!=='https://mochi.test')return new Response('',{headers:{'Content-Type':'text/css'}});const f=path.join(root,u.pathname.replace('/app/',''));return new Response(fs.readFileSync(f),{headers:{'Content-Type':f.endsWith('.js')?'application/javascript':'text/css'}});})]},beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.confirm=()=>true;w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.storage={get:()=>new Promise(()=>{}),set:()=>new Promise(()=>{})};w.localStorage.setItem('mochi-tutor-v1',saved);w.fetch=()=>new Promise(()=>{});}});
 const w=dom.window;for(let i=0;i<100&&!w.MochiReady;i++)await delay(40);assert(w.MochiReady,'app ready');assert.deepEqual(errors,[]);return {dom,w,errors};
}
test('agreed goals preserve saved work, collect explanations, require parent verification, and settle cash once',{timeout:25000},async()=>{
 const {dom,w,errors}=await page();try{
  const s=w.eval('S'),M=w.MochiEntrance,E=w.MochiSciencePath,L=w.MochiLearningGoals,P=w.MochiPlanner,U=w.MochiLearningGoalsUI,$=id=>w.document.getElementById(id),click=id=>{assert($(id),'missing '+id);$(id).click();},input=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));},now=Date.now(),today=L.dayKey(now);
  w.MochiPlanUI.pause();s.entrance=M.fresh();s.sciencePath=E.fresh();s.planner=P.fresh();s.learningGoals=L.fresh();s.coins=42;
  assert.equal(s.learningGoals.trial,null,'loading home does not start trial');
  // A correct draft carried from yesterday must not trap the next Agree & start.
  const old=M.startPractice(s.entrance,'relationships',{phase:'apply',seed:901,now:now-86400000});M.touchDraft(s.entrance,{answer:M.question(old).answerLabel,working:'Add the two parts. 2 × 3 = 6'},now-86400000);M.respond(s.entrance,now-86400000+1);
  w.MochiTodayUI.open();click('todayStart');assert($('learningGoalDialog').open);assert.equal(s.learningGoals.trial,null);click('lgAgree');assert.equal(w.MochiEntranceUI.view().kind,'lesson');assert(s.learningGoals.trial);
  const unit=w.MochiEntranceUI.view().unit;for(let p=0;p<3;p++)M.visit(s.entrance,unit,p);M.concept(s.entrance,unit,M.unit(unit).check[2]);w.MochiEntranceUI.open('lesson',unit);click('epCompleteLesson');
  assert(s.entrance.draft);assert.notEqual(s.entrance.draft.id,old.id);const goalId=today+':maths',draftId=s.entrance.draft.id;assert.equal(s.learningGoals.goals[goalId].draftId,draftId);
  const q=M.question(s.entrance.draft);input('epAnswer',q.answerLabel);input('epWorking','I used the relationship between the two quantities.');click('epCheckAnswer');assert(s.entrance.attempts.find(a=>a.id===draftId).correct);
  U.finish('maths');input('lgExplanation','I used the difference and the total to work out each quantity.');input('lgCheck','I added both quantities to check that they matched the total.');
  assert.equal(s.learningGoals.goals[goalId].finish,null,'typing an explanation is not completion');
  const backup=w.MochiReview.build(s,w.eval('APP_VERSION'));assert.match(backup.learningGoals.goals[goalId].finishDraft.explanation,/difference/,'draft finish is backed up');click('lgClose');U.finish('maths');assert.match($('lgExplanation').value,/difference/,'unfinished explanation survives close');click('lgSaveFinish');
  assert.equal(L.status(s).points,0,'child cannot award cash');assert.equal(L.status(s).pending.length,1);assert.equal(w.MochiTodayUI.visible(),true);assert(s.entrance.attempts.some(a=>a.id===draftId),'actual evidence remains');
  let gateAllowed=false,gateCalls=0;w.grownupGate.ask=async()=>{gateCalls++;return gateAllowed;};await U.review();assert(!$('learningPointsParent')?.open,'review requires gate');gateAllowed=true;await U.review();assert($('learningPointsParent').open);assert.equal(w.MochiPlanUI.running(),null);
  const approve=()=>w.document.querySelector('[data-lg-approve]');approve().click();await delay(5);assert.equal(L.status(s).points,0,'both parent checks required');
  w.document.querySelector('[data-lg-explain]').checked=true;w.document.querySelector('[data-lg-check]').checked=true;gateAllowed=false;approve().click();await delay(5);assert.equal(L.status(s).points,0,'expired authorization checked again');gateAllowed=true;approve().click();await delay(5);assert.equal(L.status(s).points,2);assert.equal(L.status(s).cents,40);assert.equal(s.coins,42,'cash never becomes Mochi coins');assert(gateCalls>=5);
  w.document.querySelector('[data-lg-pay]').click();await delay(5);assert.equal(L.summary(s).totals.paidCents,40);assert.equal(L.summary(s).totals.dueCents,0);assert.equal(w.document.querySelector('[data-lg-pay]'),null,'paid award cannot be paid again');click('lgParentClose');
  // At the time boundary, a still-open wrong answer cannot be discarded by Try similar.
  E.startPractice(s.sciencePath,'fairtest',{phase:'apply',seed:902});w.MochiTodayUI.open();click('todayStart');click('lgAgree');const scienceId=s.sciencePath.draft.id;input('spWorking','Compare the variables that changed.');E.help(s.sciencePath,true);w.MochiSciencePathUI.open('practice','fairtest');
  const minutes=P.minutes(s.planner,'science'),end=Date.now()-1000;s.planner.sessions.push({id:'synthetic-science-time',subject:'science',day:P.localDay(),start:end-minutes*60000,end});w.MochiTodayUI.paint();
  click('spFreshGuided');assert($('learningGoalDialog').open);assert.equal(s.sciencePath.draft.id,scienceId,'boundary happens before clearing draft');assert.equal(s.sciencePath.attempts.length,0,'timer never submits work');input('lgNextStep','List what changed and what was measured, then compare the evidence.');click('lgSaveFinish');
  assert([s.sciencePath.draft,...s.sciencePath.deferredDrafts].some(d=>d?.id===scienceId),'unfinished work is retained in the current or held draft');assert.equal(L.status(s).points,2);assert.equal(s.learningGoals.goals[today+':science'].finish.kind,'parked');assert.equal(w.MochiToday.model(s).finished,true);
  // A later existing recall has its own reachable finish, even after the subject goal was closed.
  E.deferDraft(s.sciencePath);const previous=now-8*86400000;for(let p=0;p<3;p++)E.visit(s.sciencePath,'measurement',p,previous);E.concept(s.sciencePath,'measurement',E.unit('measurement').check[2],previous);E.complete(s.sciencePath,'measurement',previous);
  let v=E.startPractice(s.sciencePath,'measurement',{phase:'apply',seed:903,now:previous}),qq=E.question(v);E.touchDraft(s.sciencePath,{answer:qq.answer,working:'Compare equal units. 2 × 3 = 6'},previous);E.respond(s.sciencePath,previous+1);E.finishPractice(s.sciencePath);
  v=E.startPractice(s.sciencePath,'measurement',{phase:'recall',seed:904});w.MochiSciencePathUI.open('practice','measurement');assert(s.learningGoals.goals[today+':recall'],'existing recall is bound before answering');qq=E.question(v);input('spAnswer',qq.answer);input('spWorking','Use the same unit for both measurements.');click('spCheckAnswer');assert.equal(s.learningGoals.goals[today+':recall'].firstAttempt.unaided,true);
  U.finish('recall');input('lgExplanation','I converted the measurements so that both use the same unit.');input('lgCheck','I checked the conversion and compared the original quantities.');click('lgSaveFinish');assert(L.status(s).pending.some(g=>g.category==='recall'),'separate recall is reviewable');await U.review();w.document.querySelector('[data-lg-explain]').checked=true;w.document.querySelector('[data-lg-check]').checked=true;approve().click();await delay(5);assert.equal(L.status(s).points,3,'one recall point only');assert.equal(L.summary(s).totals.dueCents,20,'later reward is not accidentally marked paid');
  assert.deepEqual(errors,[]);
 }finally{dom.window.close();}
});

test('a selected prerequisite is bound before answering and the parent sees its actual evidence',{timeout:20000},async()=>{
 const {dom,w,errors}=await page();try{
  const s=w.eval('S'),M=w.MochiEntrance,L=w.MochiLearningGoals,U=w.MochiLearningGoalsUI,$=id=>w.document.getElementById(id),click=id=>{assert($(id),'missing '+id);$(id).click();},input=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));};
  w.MochiPlanUI.pause();s.entrance=M.fresh();s.sciencePath=w.MochiSciencePath.fresh();s.planner=w.MochiPlanner.fresh();s.learningGoals=L.fresh();
  const original=M.startPractice(s.entrance,'volume',{phase:'apply',seed:1211});w.MochiTodayUI.open();click('todayStart');click('lgAgree');U.finish('maths');input('lgNextStep','Return to the original container and label length, width and height.');$('lgChoosePrerequisite').value='relationships';click('lgTryPrerequisite');
  const id=L.dayKey()+':maths';assert.equal(s.learningGoals.goals[id].prerequisite.unit,'relationships');assert.equal(s.learningGoals.goals[id].prerequisite.draftId,'');assert(s.entrance.deferredDrafts.some(d=>d.id===original.id),'original saved before prerequisite lesson');
  for(let p=0;p<3;p++)M.visit(s.entrance,'relationships',p);M.concept(s.entrance,'relationships',M.unit('relationships').check[2]);w.MochiEntranceUI.open('lesson','relationships');click('epCompleteLesson');
  const draft=s.entrance.draft,q=M.question(draft);assert.equal(s.learningGoals.goals[id].prerequisite.draftId,draft.id,'actual prerequisite bound before response');assert.equal(s.entrance.attempts.length,0);input('epAnswer',q.answerLabel);input('epWorking','Use equal parts to relate the two quantities.');click('epCheckAnswer');U.finish('maths');$('lgFinishKind').value='prerequisite';$('lgFinishKind').dispatchEvent(new w.Event('change'));input('lgExplanation','I related the equal parts and used the given total to find each amount.');input('lgCheck','I added the amounts and compared them with the total.');click('lgSaveFinish');
  assert.equal(s.learningGoals.goals[id].finish.kind,'prerequisite');assert.equal(s.learningGoals.goals[id].finish.evidence.id,draft.id);assert(s.entrance.deferredDrafts.some(d=>d.id===original.id));w.grownupGate.ask=async()=>true;await U.review();const detail=w.document.querySelector('.lg-review details');assert(detail.textContent.includes(q.text),'parent sees prerequisite question, not an empty or original reference');assert(w.document.querySelector('[data-lg-check]').parentElement.textContent.includes('prerequisite is appropriate'));assert.deepEqual(errors,[]);
 }finally{dom.window.close();}
});

test('Today keeps a single plan, links to the library and starts the selected subject only on agreement',async()=>{
 const {dom,w,errors}=await page();try{
  const d=w.document,$=id=>d.getElementById(id),t=w.MochiTodayUI,nav=w.MochiShell;
  const visiblePages=()=>Array.from($('todayHome').querySelectorAll('[data-page]:not([hidden])'),el=>el.dataset.page);
  nav.init();t.open();
  assert.deepEqual(visiblePages(),['today']);
  assert.equal($('learningGoalCard').closest('[data-page]').dataset.page,'progress');
  assert.equal($('hwTones').closest('[data-page]').dataset.page,'today');
  assert.equal($('hwLevel').closest('[data-page]').dataset.page,'library');
  assert.equal($('todayQuestStrip').querySelectorAll('[data-daily]').length,3);
  $('dayQuiz').click();assert.deepEqual(visiblePages(),['library']);assert.equal(d.activeElement.id,'todayQuiz');
  nav.go('progress');assert.deepEqual(visiblePages(),['progress']);
  assert.equal($('dayTime').children.length,3);assert.equal(w.MochiPlanUI.running(),null);
  nav.go('today');d.querySelector('[data-daily="science"]').click();
  assert($('learningGoalDialog').open);assert.equal(w.MochiPlanUI.running(),null);
  $('lgAgree').click();nav.paint(true);
  assert.equal(w.MochiPlanUI.running(),'science');assert(d.body.classList.contains('lesson-focus'));
  assert(d.querySelector('.ux-nav').hidden);assert.equal($('todayFocusSubject').textContent,'Science');
  $('todayBack').click();nav.paint(true);
  assert.equal(w.MochiPlanUI.running(),null);assert(!d.body.classList.contains('lesson-focus'));
  assert(!d.querySelector('.ux-nav').hidden);assert(t.visible());assert.deepEqual(visiblePages(),['today']);
  assert.deepEqual(errors,[]);
 }finally{dom.window.close();}
});

test('an open or waking tablet replaces Sunday’s closed quests with Singapore Monday’s timers',async()=>{
 const {dom,w,errors}=await page();try{
  const s=w.eval('S'),G=w.MochiLearningGoals,T=w.MochiTodayUI,$=id=>w.document.getElementById(id);
  const sunday=Date.parse('2026-12-06T21:00:00+08:00'),midnight=Date.parse('2026-12-07T00:00:00+08:00');
  let at=sunday;w.Date.now=()=>at;s.planner=w.MochiPlanner.fresh();s.learningGoals=G.fresh();
  for(const subject of ['maths','science']){
   const {goal}=G.beginGoal(s,{category:subject,subject},at);
   assert(G.recordFinish(s,goal.id,{kind:'parked',nextStep:'Draw the diagram on paper.'},at+1000).ok);
   delete s.learningGoals.goals[goal.id].timeZone; // the previously installed release
  }
  delete s.learningGoals.trial.timeZone;
  at=midnight-1;T.open();
  const chinese=w.FamilyChinese;
  assert.equal($('todayProgress').textContent,'2/3 study blocks closed');
  assert.equal($('planCount').textContent,'2 of 3 closed');
  assert.equal($('todayStart').dataset.subject,'chinese');
  chinese.accept({v:1,kid:'euna',at,days:{'2026-12-06':{ms:chinese.target}}});
  T.paint();assert.match($('todayTitle').textContent,/complete/);
  assert.equal($('todayProgress').textContent,'3/3 study blocks closed');
  const original=JSON.stringify(s.learningGoals);
  for(const now of [midnight,Date.parse('2026-12-07T07:21:00+08:00')]){
   at=now;w.document.dispatchEvent(new w.Event('visibilitychange'));T.paint();
   assert.match($('todayDate').textContent,/Monday/);assert.equal($('todayProgress').textContent,'0/3 study blocks closed');
   assert.equal(chinese.remaining(),chinese.target);
   const tiles=Array.from($('todayQuestStrip').querySelectorAll('.day-info'),el=>el.textContent.trim());
   assert.deepEqual(tiles,['Maths25 min left','Science20 min left','Chinese25 min left']);
   assert.doesNotMatch($('todayStart').textContent,/Visit Mochi/);
  }
  assert.equal(JSON.stringify(s.learningGoals),original);$('todayStart').click();$('lgAgree').click();
  assert.equal(w.MochiPlanUI.running(),'maths');assert.equal($('todayTimer').hidden,false);
  assert(s.learningGoals.goals['2026-12-07:maths']);assert.deepEqual(errors,[]);
 }finally{dom.window.close();}
});
