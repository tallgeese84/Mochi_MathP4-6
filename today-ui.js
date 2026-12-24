/* One next action for Euna. Libraries and parent controls remain secondary.
   This is a navigation layer, not another learning or reward engine. */
(function(root){
'use strict';
const T=root.MochiToday,Q=root.MochiQuestRewards,F=root.MochiCatFriends,P=root.MochiPlanner,$=id=>document.getElementById(id),names=T.names;
let home,bar,menu,guided=false,extensionDay='',transition=false,lastHome='',queued=null,lastFocus=null,rewarding=false,rewardNote='',nightlyLaunching=false;
const engines=()=>({maths:root.MochiEntrance,science:root.MochiSciencePath});
const U=subject=>subject==='maths'?root.MochiEntranceUI:root.MochiSciencePathUI;
const stateKey=subject=>subject==='maths'?'entrance':'sciencePath';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const current=()=>root.MochiEntranceUI?.visible()?{subject:'maths',...root.MochiEntranceUI.view()}:root.MochiSciencePathUI?.visible()?{subject:'science',...root.MochiSciencePathUI.view()}:null;
function permitNavigation(){
 const v=current();if(v?.kind!=='paper')return true;
 const p=S[stateKey(v.subject)]?.papers[v.paper];if(!p||p.submittedAt||p.interrupted&&p.assisted)return true;
 return root.confirm('Leave this paper? Your answers stay saved and its original deadline continues, but leaving for other activities records an interrupted, supported attempt.');
}
function closeMenu(){if(!menu?.open)return;if(typeof menu.close==='function')menu.close();else menu.removeAttribute('open');$('todayMore')?.setAttribute('aria-expanded','false');lastFocus?.focus?.({preventScroll:true});}
function openMenu(){
 // A paper must be explicitly left before any library or results can be opened.
 if(!permitNavigation())return;
 if(current()?.kind==='paper'){U(current().subject).leave();open();}
 root.MochiPlanUI?.pause('Paused while the menu is open.');
 lastFocus=document.activeElement;
 if(typeof menu.showModal==='function')menu.showModal();else menu.setAttribute('open','');
 $('todayMore').setAttribute('aria-expanded','true');$('todayMenuClose').focus();
}
function leave(){if(home)home.hidden=true;document.body.classList.remove('today-home');unmountGreeting();}
function open(name='today'){
 if(!home||transition||!permitNavigation())return;
 transition=true;closeMenu();root.MochiPlanUI?.pause('Your work is saved. Continue when you are ready.');
 U('maths')?.leave();U('science')?.leave();
 if(typeof courseLeave==='function')courseLeave();if(typeof scDraft==='function')scDraft();if(typeof scAbort==='function')scAbort();if(typeof focusClose==='function')focusClose(false);
 for(const id of ['viewMaths','viewRoom'])$(id).style.display='none';
 for(const id of ['viewScience','viewMap','viewCourse'])$(id).hidden=true;
 $('focusDock').hidden=true;$('courseReturn').hidden=true;
 document.body.classList.remove('science-active','course-active','entrance-active','science-path-active','entrance-paper','science-path-paper','today-guided');
 document.body.classList.remove('today-bonus-guided');
 document.body.classList.add('today-home');guided=false;extensionDay='';home.hidden=false;bar.hidden=true;
 showPage(name);lastHome='';paint();
 transition=false;document.dispatchEvent(new Event('mochi:activity'));$(titles[page]).focus({preventScroll:true});
 root.scrollTo?.({top:0,behavior:'instant'});
}
function launch(){if(chineseNext(T.model(S)))return root.FamilyChinese.open();extensionDay='';root.MochiNightlyPlan?.adopt();runTask(T.model(S).next);}
function focusInstead(){
 const d=S.entrance,E=root.MochiEntrance,b=T.model(S).blocks.find(x=>x.subject==='maths');
 if(!b||b.done||b.rest||!root.MochiNightlyPlan?.pending?.('maths')||!d?.draft)return;
 if(!E.deferDraft(d))return;
 save(S);extensionDay='';runTask(T.model(S).blocks.find(x=>x.subject==='maths').task);
}
function resumeHeld(){
 const d=S.entrance,E=root.MochiEntrance;if(d?.draft||!d?.deferredDrafts?.length)return;
 if(!E.resumeDeferred(d))return;save(S);
 runTask({subject:'maths',kind:'question',unit:d.draft.unit,title:E.unit(d.draft.unit).title,resume:true});
}
// Subject overview Continue is another entrance to the daily route, not a
// separate adaptive queue. Deliberate library/bonus choices remain free choice.
// v7.10.1: count an answered plan question before choosing the next one. Leaving a question through
// Save and exit or Home skipped this, so the same microcycle step (the worked example) came back and
// the counter stayed at 0/3 while every new question carried the plan's provenance.
function settlePlan(subject){
 const E=engines()[subject],d=S[stateKey(subject)];if(!E||!d)return;
 if(d.draft&&d.attempts.find(a=>a.id===d.draft.id)?.correct){E.finishPractice(d);save(S);}
 root.MochiNightlyPlan?.boundary(S,subject);
}
function launchSubject(subject){
 if(nightlyLaunching||!root.MochiNightlyPlan?.pending?.(subject)||!permitNavigation())return false;
 settlePlan(subject);
 root.MochiNightlyPlan?.adopt();const block=T.model(S).blocks.find(b=>b.subject===subject);
 if(!block||block.rest||block.done){open();return true;}
 extensionDay='';runTask(block.task);return true;
}
function launchMathsExtension(){if(root.MochiLearningGoalsUI?.active('maths')){root.MochiLearningGoalsUI.finish('maths');return;}root.MochiNightlyPlan?.adopt();const t=Q?.mathsExtensionTask(S);if(!t)return;extensionDay=P.localDay();runTask(t);}
function extendCurrent(){extensionDay=P.localDay();guided=true;document.body.classList.add('today-guided');root.MochiPlanUI?.startMathsExtension();paint();}
function routeOlympiad(){
 if(!guided||nightlyLaunching||extensionDay)return false;
 const t=T.model(S).blocks.find(b=>b.subject==='maths')?.task;
 if(t?.kind!=='olympiad')return false;
 runTask(t);return true;
}
function afterOlympiad(resume){
 open();
 if(!resume||root.MochiLearningGoalsUI?.boundary('maths'))return;
 root.MochiNightlyPlan?.adopt();
 const b=T.model(S).blocks.find(b=>b.subject==='maths');
 if(b&&!b.done&&!b.rest&&b.task.kind!=='olympiad')runTask(b.task);
}
function runTask(t){
 if(t?.kind==='olympiad'){
  settlePlan('maths');open();
  const b=T.model(S).blocks.find(b=>b.subject==='maths');
  if(b?.task.kind==='olympiad')root.MochiOlympiadUI.open(b.task.n,afterOlympiad);
  else if(b&&!b.done&&!b.rest)runTask(b.task);
  return;
 }
 if(t?.kind==='finish'){root.MochiLearningGoalsUI?.finish(t.subject);return;}
 if(t&&!extensionDay&&root.MochiLearningGoalsUI?.beforeTask(t,()=>runTask(t)))return;
 if(!t){leave();studioShow('room');return;}
 nightlyLaunching=true;try{
 closeMenu();leave();guided=true;document.body.classList.add('today-guided');
 const ui=U(t.subject),E=engines()[t.subject],d=S[stateKey(t.subject)];
 if(t.kind==='reflect')ui.repeatNotice(t.detail);
 else if(t.kind==='paper')ui.open('paper',t.paper);
 else if(t.kind==='question')ui.open('practice',t.unit);
  else if(t.kind==='deferred'){if(E.resumeDeferred(d,t.deferredId)){save(S);ui.open('practice',t.unit);}else ui.open('home');}
 else if(t.kind==='lesson')ui.open('lesson',t.unit);
 else if(t.kind==='mixed')ui.mixed();
 else if(t.kind==='redo')ui.redo(t.attempt);
 else {
  if(d?.draft&&d.attempts.find(a=>a.id===d.draft.id)?.correct)E.finishPractice(d);
  // A same-type microcycle step (v7.10) starts its exact problem type and support level here.
  if(t.target){if(!d||d.draft||!E.startPractice(d,t.unit,{phase:t.phase,form:t.target.form,structure:t.target.structure||'',targeted:true,scaffold:t.scaffold||'',modelled:!!t.modelled}))return;ui.open('practice',t.unit);}
  else ui.practice(t.unit,t.kind==='recall'?'recall':t.phase);
 }
 root.MochiNightlyPlan?.bind(t,ui.view(),S[stateKey(t.subject)]?.draft);
 root.MochiLearningGoalsUI?.bind(t.subject);
 if(t.nightly&&S[stateKey(t.subject)]?.draft?.nightlyPlan)save(S);
 if(t.kind!=='paper'){if(extensionDay===P.localDay()&&t.subject==='maths')root.MochiPlanUI?.startMathsExtension();else root.MochiPlanUI?.start(t.subject);}
 paint();root.scrollTo?.({top:0,behavior:'instant'});
 }finally{nightlyLaunching=false;}
}
function routeNightly(subject){
 if(!guided||nightlyLaunching||extensionDay&&subject==='maths')return false;
 root.MochiNightlyPlan?.boundary(S,subject);root.MochiNightlyPlan?.adoptAtBoundary(S,subject);
 if(!root.MochiNightlyPlan?.pending?.(subject))return false;
 const block=T.model(S).blocks.find(b=>b.subject===subject);
 if(!block||block.rest||block.done){open();return true;}
 const task=block.task;
 if(root.MochiLearningGoalsUI?.boundary(subject))return true;
 if(!task.nightly&&!task.nightlyPrelude&&!task.resume)return false;
 runTask(task);return true;
}
function launchBonus(subject=''){
 if(!Q)return;const task=Q.bonusTask(S,Date.now(),subject);if(!task)return;const status=Q.status(S);
 closeMenu();leave();guided=false;extensionDay='';document.body.classList.remove('today-guided');document.body.classList.add('today-bonus-guided');
 const ui=U(task.subject),d=S[stateKey(task.subject)];
 if(!status.active){if(!Q.start(S,task.subject))return;save(S);}
 if(d?.draft&&d.draft.unit===task.unit&&!d.attempts.find(a=>a.id===d.draft.id)?.correct)ui.open('practice',task.unit);else ui.practice(task.unit,task.phase||'apply');
 root.MochiPlanUI?.startBonus?.(task.subject);paint();root.scrollTo?.({top:0,behavior:'instant'});
}
function rewardToast(text){
 let toast=$('todayRewardToast');if(!toast){toast=document.createElement('div');toast.id='todayRewardToast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);}
 toast.textContent=text;toast.hidden=false;clearTimeout(toast._timer);toast._timer=setTimeout(()=>toast.hidden=true,3200);
}
function collectBonus(){
 if(!Q||rewarding)return;const result=Q.settle(S);if(!result.settled)return;
 rewarding=true;
 if(result.coins){
  const why=result.phase==='recall'?'remembered later':result.phase==='transfer'?'changed problem solved':'fresh independent answer';
  rewardNote=result.chest?`+${result.coins} coins · Mochi purrs — bonus chest complete!`:`+${result.coins} coin${result.coins===1?'':'s'} · ${why}!`;
  if(typeof root.addCoins==='function')root.addCoins(result.coins);else{S.coins=(Number(S.coins)||0)+result.coins;save(S);}
  rewardToast(rewardNote);
 }else{
  rewardNote='Bonus coins need a fresh first-try answer without help. Try another when you want.';
  save(S);rewardToast(rewardNote);
 }
 lastHome='';setTimeout(()=>{rewarding=false;paint();},0);
}
function atBoundary(subject){
 if(!guided||nightlyLaunching)return false;
 if(root.MochiLearningGoalsUI?.boundary(subject))return true;
 root.MochiNightlyPlan?.boundary(S,subject);
 if(extensionDay&&subject==='maths'){
  if(extensionDay===P.localDay()&&!P.mathsExtension(P.init(S)).done)return false;
  open();return true;
 }
 const b=T.model(S).blocks.find(b=>b.subject===subject);
 if(!b?.done)return false;
 open();return true;
}
function go(subject,kind){
 closeMenu();leave();guided=false;extensionDay='';document.body.classList.remove('today-guided','today-bonus-guided');
 if(subject==='room'){root.MochiPlanUI?.pause();studioShow('room');}
 else if(subject==='labs'){U('maths')?.leave();U('science')?.leave();scShow('science');}
 else U(subject).open(kind);
 paint();root.scrollTo?.({top:0,behavior:'instant'});
}
function paintCompanion(m,cat){
 const t=m.next,says=$('todayMochiSays');
 const careWish=(m.finished||m.restDay)&&!t&&root.MochiHome&&S?.home?root.MochiHome.wish(root.MochiHome.advance(root.MochiHome.validate(S.home))):null;
 if(says)says.textContent=careWish?({tummy:'I’m a little peckish. Snack time?',energy:'Yawn… nap together?',clean:'Brush my fur?',fun:'Play with me?',love:'Cuddle time?'})[careWish.need]:m.restDay&&!t?'Rest day. I’m napping too.':m.finished&&!t?'You did it! Come and play?':m.completed>0?'Nice work. One more quest?':t?.resume?'Let’s pick up where we left off.':'Ready when you are.';
 if($('todayCoins'))$('todayCoins').textContent=String(Math.max(0,Math.floor(Number(S?.coins)||0)));
 if($('todayCatPoints'))$('todayCatPoints').textContent=String(cat?.points||0);
 const box=$('todayNextCat');if(!box)return;
 const next=cat?.nextCat,portrait=root.MochiCatFriendsUI?.portrait||root.MochiCatPortraits?.svg,key=next?next.id+':'+next.remaining:cat?'all':'';
 if(box.dataset.key===key)return;box.dataset.key=key;
 if(!next){box.innerHTML=cat?'<p class="today-next-done">Every cat friend has joined Mochi!</p>':'';return;}
 const have=Math.max(0,next.points-next.remaining),pct=next.points?Math.round(100*Math.min(1,have/next.points)):0;
 let art='';try{art=portrait?portrait(next):'';}catch(e){art='';}
 box.innerHTML=`<div class="today-next-art" aria-hidden="true">${art}</div><div class="today-next-info"><small>Next friend</small><strong>${esc(next.name)}</strong><span>${next.remaining===0?'Ready to join!':`${next.remaining} more Cat Point${next.remaining===1?'':'s'}`}</span><progress max="100" value="${pct}" aria-label="Progress to ${esc(next.name)}"></progress></div>`;
}
/* "Did you know?" each day, a camp-style investigation at weekends, and a nudge when a mock paper is ready.
   Answers are kept with the maths record so they sync; nothing here affects coins or mastery. */
let lastWide='',greet=null,greeting=false;
/* A 3D Mochi says hello on capable devices. Lighter tablets and reduced motion keep the picture. */
function mountGreeting(){
 const box=$('todayMochiGreet');if(!box||greet||greeting)return;
 let calm=false;try{calm=root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}catch(_){}
 if(calm||/Android/i.test(navigator.userAgent)||!root.WebGLRenderingContext)return;
 greeting=true;const v=document.querySelector('script[src*="today-ui.js"]')?.src.split('v=')[1]||'1';
 const growth=root.MochiPlanner?.pet?.(root.MochiPlanner.init(S))?.level||0;
 Promise.all([import('./mochi-greet.js?v='+v),import('./vendor/three-r180/three.module.js'),import('./mochi-home-cat.js?v='+v)]).then(([m,three,catModule])=>m.mountGreeting(box,{growth,three,catModule})).then(api=>{greet=api;greeting=false;if(home.hidden||page!=='today'){greet.dispose();greet=null;}}).catch(()=>{greeting=false;greet=null;});
}
function unmountGreeting(){greet?.dispose();greet=null;}
function paintWide(){
 const box=$('todayWide'),W=root.MochiWideReading,M=root.MochiEntrance;if(!box||!W||!M)return;
 const d=M.init(S),today=P?P.localDay():M.dayKey(Date.now()),answered=Object.entries(d.wide?.facts||{}),todays=answered.find(([,f])=>P.localDay(f.at)===today);
 const fact=todays?W.facts.find(f=>f.id===todays[0]):W.factForDay(today,answered.map(([id])=>id)),result=todays?.[1];
 const weekend=P.weekday()>=5,inv=weekend?W.investigationForWeek(today,Object.keys(d.wide?.investigations||{})):null,invDone=inv&&d.wide?.investigations?.[inv.id];
 const mock=[['maths',M],['science',root.MochiSciencePath]].map(([subject,X])=>X&&S[subject==='maths'?'entrance':'sciencePath']?{subject,m:X.dueMock(X.init(S))}:null).find(x=>x?.m)||(M?.dueHCIS(d)?{subject:'maths',m:{...M.dueHCIS(d),title:'HCIS-style independent Maths check',minutes:45}}:null);
 const contest=!mock&&root.MochiContestUI?root.MochiContestUI.todayCard(S):'';
 const sig=JSON.stringify([fact?.id,result,inv?.id,!!invDone,mock?.m?.id,contest]);if(sig===lastWide)return;lastWide=sig;
 box.innerHTML=(mock?`<article class="today-wide-card today-mock"><p class="today-eyebrow">Mock paper</p><h3>${esc(mock.m.title)}</h3><p>${mock.m.id.startsWith('hcis-')?'45 minutes, scientific calculator permitted. Original mixed-topic questions.':' '+mock.m.minutes+' minutes, no calculator, no hints.'} Practise independently; this is not an admissions prediction.</p><button type="button" id="todayMockOpen">See the paper</button></article>`:contest)
 +(fact?`<article id="todayQuiz" tabindex="-1" class="today-wide-card"><p class="today-eyebrow">Did you know? · ${fact.subject==='maths'?'Maths':'Science'}</p><h3>${esc(fact.question)}</h3><div class="today-wide-choices">${fact.choices.map((c,i)=>`<button type="button" data-wide-choice="${i}" ${result?'disabled':''} data-state="${result?(i===fact.answer?'right':i===result.choice?'picked':''):''}">${esc(c)}</button>`).join('')}</div>${result?`<p class="today-wide-explain">${result.correct?'Yes! ':'Good guess. '}${esc(fact.explain)}</p>`:'<p class="today-wide-hint">Choose an answer to find out.</p>'}</article>`:'')
 +(inv?`<article class="today-wide-card"><p class="today-eyebrow">Weekend investigation · ${inv.subject==='maths'?'Maths':'Science'}</p><h3>${esc(inv.title)}</h3><p>${esc(inv.question)}</p><details><summary>${invDone?'Done ✓ · see it again':'Open the investigation'}</summary><p><strong>You need:</strong> ${esc(inv.materials.join(', '))}</p><p><strong>Predict first:</strong> ${esc(inv.predict)}</p><ol>${inv.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p><strong>Record:</strong> ${esc(inv.record)}</p><p><strong>Explain it to a grown-up:</strong></p><ul>${inv.explain.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${inv.safety?`<p class="today-wide-safety">${esc(inv.safety)}</p>`:''}<details class="today-wide-grownup"><summary>For the grown-up</summary><p>${esc(inv.grownUp)}</p></details><label for="todayInvNote">What did you find out?</label><textarea id="todayInvNote" rows="2" maxlength="2000">${esc(invDone?.note||'')}</textarea><button type="button" id="todayInvDone">${invDone?'Save my notes':'We did it!'}</button></details></article>`:'');
 for(const b of box.querySelectorAll('[data-wide-choice]'))b.onclick=()=>{const choice=+b.dataset.wideChoice,r=W.check(fact.id,choice);M.answerFact(d,fact.id,choice,!!r?.correct);save(S);lastWide='';paintWide();};
 if($('todayInvDone'))$('todayInvDone').onclick=()=>{M.finishInvestigation(d,inv.id,$('todayInvNote').value);save(S);lastWide='';paintWide();};
 if($('todayMockOpen'))$('todayMockOpen').onclick=()=>{leave();U(mock.subject).open('papers');};
 if($('todayContestOpen'))$('todayContestOpen').onclick=()=>{leave();U('maths').open('contest');};
}
// Safe-boundary housekeeping on Home (v7.10). A question left from an earlier day, or one whose worked
// solution was opened, is set aside losslessly so it never blocks today's plan; the day's study-time
// balance is fixed once. Nothing runs while a question or lesson is open.
function housekeep(){
 const now=Date.now();let changed=false;
 for(const subject of ['maths','science']){const E=engines()[subject],d=S[stateKey(subject)];if(d&&E?.parkStale?.(d,now))changed=true;
  // A question set aside here may hold the plan's answered step: count it now (v7.10.1).
  if(d&&!nightlyLaunching)root.MochiNightlyPlan?.boundary(S,subject);}
 if(T.settleBalance?.(S,now))changed=true;
 if(changed)save(S);
}
function chineseNext(m){return !m.next&&!m.restDay&&m.finished&&root.FamilyChinese&&!root.FamilyChinese.completed();}
document.addEventListener('huawen:return',()=>{lastHome='';paint();});
document.addEventListener('mochi:chinese',()=>{if(root.FamilyChinese){S.huawen=JSON.parse(JSON.stringify(FamilyChinese.cloud()));save(S);}});
document.addEventListener('huawen:ready',()=>{if(S?.huawen)root.FamilyChinese.accept(S.huawen);});
document.addEventListener('mochi:ready',()=>{if(S?.huawen)root.FamilyChinese?.accept(S.huawen);});
root.addEventListener('huawen:coin',()=>{S.coins=Math.max(0,Number(S.coins)||0)+1;save(S);root.paintCoins?.();});
// Today, Library and Progress share the same read-only plan. Keep live DOM
// nodes in place so clock updates do not steal focus or erase quiz notes.
let page='today';
const titles={today:'todayTitle',library:'libraryTitle',progress:'progressTitle'};
function showPage(name){
 page=Object.hasOwn(titles,name)?name:'today';
 for(const screen of home.querySelectorAll('[data-page]'))screen.hidden=screen.dataset.page!==page;
 if(page!=='today')unmountGreeting();
 const skip=document.querySelector('.skip-link');
 if(skip){skip.href='#'+titles[page];skip.textContent='Skip to '+(page==='today'?'today’s plan':page);}
}
function browse(name,anchor){
 open(name);
 if(page!==name||home.hidden||!anchor)return;
 const el=$(anchor);
 if(el&&!el.hidden){el.focus({preventScroll:true});el.scrollIntoView({block:'center'});}
}
function openDaily(subject){
 if(home.hidden||!permitNavigation())return;
 const m=T.model(S);
 if(subject==='chinese')return root.FamilyChinese?.open();
 if(m.next?.subject===subject)return launch();
 const b=m.blocks.find(x=>x.subject===subject);
 if(!b)return;
 if(b.done||b.rest)return go(subject,'lessons');
 // Honour the current day's routing, including parked work and targeted practice.
 if(launchSubject(subject))return;
 root.MochiNightlyPlan?.adopt();
 const fresh=T.model(S).blocks.find(x=>x.subject===subject);
 if(fresh&&!fresh.done&&!fresh.rest){extensionDay='';runTask(fresh.task);}
}
function renderPlan(m,hw){
 const cn=!!hw&&!m.restDay,total=m.planned+Number(cn),count=m.completed+Number(cn&&hw.completed());
 const next=chineseNext(m)?'chinese':m.next?.subject;
 const done=total>0&&count===total&&!next;
 $('todayTitle').textContent=next?'Hi, Euna!':done?'Today’s plan complete':'Rest day';
 $('planTitle').textContent=m.restDay?'Optional practice':'Today’s plan';
 $('planCount').textContent=total?count+' of '+total+(m.blocks.some(b=>b.goal?.finish?.kind==='parked')?' closed':' done'):'';
 $('todayProgress').textContent=total?count+'/'+total+' study blocks closed':'Rest day';
 $('todayProgressBar').max=total||1;$('todayProgressBar').value=count;
 $('todayProgressBar').hidden=!total;
 const cnLeft=hw?.remaining?.()??0;
 const cnTime=hw&&page==='progress'?hw.report().days[m.date]?.ms||0:0;
 const blocks=m.blocks.concat(hw?[{subject:'chinese',name:'Chinese',done:hw.completed(),minutes:hw.target/60000,remaining:cnLeft,spent:page==='progress'?cnTime:hw.target-cnLeft}]:[]);
 for(const b of blocks){
  const button=home.querySelector('[data-daily="'+b.subject+'"]');
  const saved=b.goal?.finish?.kind==='parked',status=b.rest?'rest':b.done?'done':b.subject===next?'now':'next';
  const minutes=Math.max(1,Math.ceil(b.remaining/60000));
  const label=b.rest?'Optional':b.done?(saved?'Saved for later':'Finished'):b.timeDone?'Finish & check':minutes+' min left';
  button.dataset.status=status;
  button.querySelector('small').textContent=label;
  button.querySelector('i').style.width=(b.done?100:b.minutes?Math.min(100,100*b.spent/(b.minutes*60000)):0)+'%';
  const action=(b.rest||b.done)&&b.subject!=='chinese'?'Browse lessons':'Open '+b.name;
  button.setAttribute('aria-label',b.name+', '+label+'. '+action);
 }
 $('hwLaunch').hidden=!hw;
 $('hwTones').hidden=!hw?.openTones;
 $('dayQuiz').hidden=!$('todayQuiz');
 if(page!=='progress')return;
 const time=blocks.map(b=>'<div class="'+b.subject+'"><span>'+b.name+'</span><strong>'+Math.floor(b.spent/60000)+' min</strong></div>').join('');
 if($('dayTime').innerHTML!==time)$('dayTime').innerHTML=time;
 const od=$('olympiadProgress'),D=root.MochiOlympiad;
 if(od&&D){
  const m=D.summary(S.olympiad),c=m.bySource;
  od.hidden=false;
  od.textContent='Olympiad practice · '+m.checked+' checked (NMOS: '+c.nmos+', AMC 8: '+c.amc+', SMO Junior: '+c.smo+'). Next: '+D.names[m.next]+' · '+m.position+' of 10.';
 }
}
function renderNext(m,hw){
 const t=m.next,paper=t?.kind==='paper',cn=chineseNext(m);
 let label=t?.resume?'Continue':'Up next',subject=t?names[t.subject]:'',title=t?.title,detail=t?.detail;
 let start=t?.kind==='finish'?'Finish '+subject+' goal':(t?.resume?'Continue ':'Start ')+subject+(paper?' paper':'');
 if(paper)label='Saved paper';
 else if(t?.kind==='olympiad')label='Olympiad practice';
 else if(t?.nightly&&t.microcycle){
  label=t.scaffold==='example'?'Worked example':t.scaffold==='steps'?'Finish the steps':t.modelled?'On your own':t.phase==='guided'?'Learn the idea':t.phase==='transfer'?'Challenge':'Practice';
 }else if(t?.kind==='lesson')detail=t.resume?'Continue from your last step.':'Learn the idea, then try it yourself.';
 else if(t?.kind==='practice'&&t.hcis)detail='Try a question and show your working.';
 else if(cn){
  subject='Chinese';title='Chinese practice';label='Up next';
  detail='Practise writing, reading and speaking.';start='Continue Chinese';
 }else if(!t){
  label=m.restDay?'Free time':'All done';start='Visit Mochi';
  title=m.restDay?'Take a break with Mochi':'Nice work, Euna!';
  detail=m.restDay?'You can explore the library any time.':'Your work is saved. Time to play!';
 }
 $('todayNowLabel').textContent=label;
 $('todayTaskSubject').textContent=subject;
 $('todayTaskTitle').textContent=title;
 $('todayTaskDetail').textContent=detail||'';
 $('todayStart').textContent=start;
 $('todayStart').dataset.subject=cn?'chinese':t?.subject||'';
 renderPlan(m,hw);
}
function setupHome(){
 home.append($('todayLayout').content.cloneNode(true));
 const icons={
  mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-3 0h6"/>',
  bulb:'<path d="M9 17v-1c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7v1zM10 21h4M10 9a2 2 0 0 1 2-2"/>',
  week:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2"/>',
  star:'<path d="m12 3 3 6 6 1-4.5 4.5L18 21l-6-3.5L6 21l1.5-6.5L3 10l6-1Z"/>'
 };
 for(const node of home.querySelectorAll('[data-icon]'))node.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+icons[node.dataset.icon]+'</svg>';
 for(const button of home.querySelectorAll('[data-daily]')){
  const subject=button.dataset.daily;
  home.querySelector('.shelf.'+subject+' h2').prepend(button.querySelector('.subject-symbol').cloneNode(true));
  button.onclick=()=>openDaily(subject);
 }
 for(const b of home.querySelectorAll('[data-today-subject]'))b.onclick=()=>go(b.dataset.todaySubject,b.dataset.todayView);
 $('viewEntrance').before(home);
 $('dayQuiz').onclick=()=>browse('library','todayQuiz');
 $('dayExtras').onclick=()=>browse('library','todayBonus');
 $('libraryOral').onclick=()=>root.FamilyChinese.openOral();
 $('libraryTones').onclick=()=>root.FamilyChinese.openTones();
 $('myWeek').onclick=()=>$('todayWeekly').click();
}

function paint(){
 root.MochiNightlyPlan?.paint();
 root.MochiLearningGoalsUI?.paint();
 if(!home)return;
 if(!home.hidden&&!current())housekeep();
 const m=T.model(S),v=current(),bonus=Q?.status(S),bonusOptions=Q?.bonusOptions?.(S)||[],bonusTask=bonusOptions[0]||Q?.bonusTask(S),cat=F?.report?.(S),study=P?P.elapsed(P.init(S)):null,extension=P.mathsExtension(P.init(S));
 // Existing modules can navigate by their own controls. Never leave two main views visible.
 if(v||!$('viewScience').hidden||!$('viewCourse').hidden||$('viewMaths').style.display!=='none'||$('viewRoom').style.display!=='none'||!$('viewMap').hidden)leave();
 if(!home.hidden){
  const hw=root.FamilyChinese;
  const signature=JSON.stringify([m,hw?.completed(),Math.ceil((hw?.remaining?.()||0)/60000),bonus,bonusOptions,rewardNote,cat?.points,cat?.timeBonusAwards,study,extension]);if(signature!==lastHome){lastHome=signature;
   const isPaper=m.next?.kind==='paper';
   $('todayDate').textContent=new Date(m.date+'T12:00:00Z').toLocaleDateString('en-SG',{timeZone:'UTC',weekday:'long',month:'short',day:'numeric'});
   try{paintWide();}catch(e){}
   hw?.repaint();renderNext(m,hw);
    const md=S.entrance||{},held=!!md.draft&&!md.attempts?.find(a=>a.id===md.draft.id)?.correct,mblock=m.blocks.find(x=>x.subject==='maths');
    $('todayFocusInstead').hidden=!(held&&mblock&&!mblock.done&&!mblock.rest&&root.MochiNightlyPlan?.pending?.('maths'));
    $('todayResumeDeferred').hidden=!!md.draft||!md.deferredDrafts?.length;
   $('todayMathsExtension').hidden=!Q?.mathsExtensionTask(S)||m.next?.kind==='paper';
   $('todayMathsExtensionStart').textContent=root.MochiLearningGoalsUI?.active('maths')?'Finish this Maths problem · optional 5 minutes':extension.startedAt?'Resume optional Maths':'Optional · 5 more minutes of Maths';
   $('todayMathsExtensionNote').textContent=extension.startedAt?`${Math.ceil(extension.remaining/60000)} optional min left. Your daily Maths quest is already complete.`:'Your daily Maths quest is complete. Try a fresh question with help closed first. You can stop whenever you want.';
   const bonusBox=$('todayBonus');bonusBox.hidden=!bonus?.unlocked||m.restDay;
   $('dayExtras').hidden=bonusBox.hidden||bonus.complete;
   if(!bonusBox.hidden){
    $('todayBonusCoins').textContent=`${bonus?.earned||0} bonus coin${bonus?.earned===1?'':'s'} today`;
    $('todayBonusText').textContent=bonus?.complete?'Three strong extra answers finished today’s chest.':`${bonus?.success.length||0}/3 complete · transfer or week-later recall earns 2 coins; fresh application earns 1`;
    if($('todayCatBonus')&&P&&cat){const p=P.init(S),bits=P.subjects.filter(x=>P.minutes(p,x)>0).map(x=>{const target=P.minutes(p,x),spent=Math.floor((study?.[x]||0)/60000);return `${x==='maths'?'M':'S'} ${Math.min(spent,target*2)}/${target*2}m`;});$('todayCatBonus').textContent=`Cat Points ${cat.points} · 2× time ${bits.join(' · ')} · +${F.DOUBLE_POINTS} each, capped at 2×`;}
    const choices=$('todayBonusChoices');choices.innerHTML=bonus?.complete?'':bonusOptions.map(x=>`<button type="button" data-bonus-subject="${x.subject}">${bonus?.active?'Continue':names[x.subject]} · +${x.coins} coin${x.coins===1?'':'s'}<small>${x.phase==='recall'?'Remember later':x.phase==='transfer'?'Transfer challenge':'Fresh application'}</small></button>`).join('');
    for(const b of choices.querySelectorAll('[data-bonus-subject]'))b.onclick=()=>launchBonus(b.dataset.bonusSubject);
   }
   $('todayNote').textContent=isPaper?'Paper time is separate from the daily clock.':rewardNote||(m.finished?'Bonus questions are optional. Coins never change mastery.':'Reading and thinking count. No speed bonus.');
  }
  const image=$('todayMochiImage'),pet=$('plannerPetImage')?.getAttribute('src')||root.MOCHI_AVATAR||'',src=!pet||/mochi-flat(-avatar)?\.svg/.test(pet)?(typeof MOCHI_AVATAR==='string'?MOCHI_AVATAR:'mochi-flat-avatar.svg').replace('mochi-flat-avatar.svg','mochi-flat.svg'):pet;if(image.getAttribute('src')!==src)image.src=src;paintCompanion(m,cat);if(page==='today')try{mountGreeting();}catch(e){}
 }
 bar.hidden=!v||!['lesson','practice'].includes(v.kind)||!guided;
 document.body.classList.toggle('lesson-focus',!bar.hidden);
 if(!bar.hidden){
  const b=m.blocks.find(b=>b.subject===v.subject),running=root.MochiPlanUI?.running()===v.subject,optional=!!extensionDay&&v.subject==='maths',finished=optional?(extension.done||extensionDay!==P.localDay()):b.timeDone||b.done;
  $('todayFocusSubject').textContent=names[v.subject];
  const recall=root.MochiLearningGoalsUI?.active('recall');
  bar.classList.toggle('time-notice',!running||finished||b.remaining<=120000||optional||recall?.subject===v.subject);
  $('todayFocusTime').textContent=optional?(finished?'Optional five minutes finished':Math.max(1,Math.ceil(extension.remaining/60000))+' optional min left'):b.rest?'Optional study':b.timeDone?'Time to finish & check':b.done?'Learning goal finished':Math.max(1,Math.ceil(b.remaining/60000))+' min left';
  $('todayTimer').hidden=b.rest||finished;$('todayTimer').textContent=running?'Pause':'Resume';$('todayTimer').setAttribute('aria-pressed',String(running));
  $('todayFocusNote').textContent=finished?'Finish this problem, check your thinking, or save a clear next step. You can stop safely.':optional?(running?'Optional practice. Try with help closed first, then explain and check.':root.MochiPlanUI?.status?.()||'Optional time is paused. Your work is saved.'):running?(b.remaining<=2*60000?'Last two minutes: finish, explain and check. Save a next step if you need a break.':'Reading, thinking and paper work count.'):(root.MochiPlanUI?.status?.()||'Time is paused. Your work is saved.');
  if(recall?.subject===v.subject&&running&&!finished&&b.remaining>120000)$('todayFocusNote').textContent='Try this one with hints closed, then check or correct it.';
  $('todayFinish').hidden=!finished&&!optional&&!b.goal;$('todayFinish').textContent=optional?'Stop optional practice':b.goal?'Finish & check':'Back to today’s plan';
 }
}
function init(){
 if(!T||!root.MochiPlanUI||!U('maths')||!U('science')||$('todayHome'))return;
 home=document.createElement('main');home.id='todayHome';home.hidden=true;
 setupHome();
 bar=document.createElement('section');bar.id='todayFocusBar';bar.hidden=true;bar.setAttribute('aria-label','Current study time');bar.innerHTML='<button id="todayBack" type="button">‹ Today</button><div><strong id="todayFocusSubject"></strong><span id="todayFocusTime"></span><small id="todayFocusNote"></small></div><button id="todayTimer" type="button" aria-pressed="false">Pause time</button><button id="todayFinish" type="button" hidden>Back to today’s plan</button>';
 home.before(bar);
 const more=document.createElement('button');more.id='todayMore';more.type='button';more.setAttribute('aria-controls','todayMenu');more.setAttribute('aria-expanded','false');more.setAttribute('aria-haspopup','dialog');more.setAttribute('aria-label','More');more.innerHTML='<img alt="" width="36" height="36" src="euna-avatar.webp"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';document.querySelector('#studioSurface .topbar').append(more);
 menu=document.createElement('dialog');menu.id='todayMenu';menu.setAttribute('aria-labelledby','todayMenuTitle');
 menu.innerHTML=`<div class="today-menu-heading"><h2 id="todayMenuTitle">More</h2><button id="todayMenuClose" type="button" aria-label="Close menu">×</button></div>
 <div class="today-adult"><button id="todayWeekly" type="button">Weekly time plan</button><button id="todayParent" type="button">Grown-up settings &amp; progress</button></div>`;
 document.body.append(menu);
 menu.append($('appVersion'));
 $('todayStart').onclick=launch;$('todayFocusInstead').onclick=focusInstead;$('todayResumeDeferred').onclick=resumeHeld;$('todayMathsExtensionStart').onclick=launchMathsExtension;$('todayMochi').onclick=()=>go('room');$('todayBack').onclick=()=>open();$('todayFinish').onclick=()=>{const goal=$('learningGoalFocus');if(goal&&!goal.hidden&&!extensionDay){goal.querySelector('button').click();return;}const v=current();if(v&&root.MochiLearningGoalsUI?.active(v.subject))root.MochiLearningGoalsUI.finish(v.subject);else open();};more.onclick=openMenu;$('todayMenuClose').onclick=closeMenu;
 menu.addEventListener('close',()=>{more.setAttribute('aria-expanded','false');lastFocus?.focus?.({preventScroll:true});});
 menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeMenu();}});
 $('todayTimer').onclick=()=>{const v=current();if(!v)return;if(root.MochiPlanUI.running()===v.subject)root.MochiPlanUI.pause();else if(extensionDay===P.localDay()&&v.subject==='maths')root.MochiPlanUI.startMathsExtension();else root.MochiPlanUI.start(v.subject);paint();};
 $('todayParent').onclick=()=>{closeMenu();$('adultBtn').click();};
 $('todayWeekly').onclick=()=>{closeMenu();focusOpen('sessionPanel',$('todayMore'));$('mochiFocusHome').open=true;$('mochiFocusHome').scrollIntoView({block:'nearest'});};
 const bind=()=>{$('studioHome').onclick=e=>{e.preventDefault();open();};};bind();
 root.MochiTodayUI={open,leave,launch,launchSubject,extendCurrent,atBoundary,routeNightly,routeOlympiad,paint,section:()=>page,visible:()=>!home.hidden,refresh:()=>{bind();lastHome='';open();}};
 document.body.classList.add('today-enabled');
 document.addEventListener('mochi:activity',paint);
 document.addEventListener('mochi:nightly-plan',()=>{lastHome='';paint();});
 document.addEventListener('mochi:state-saved',()=>{collectBonus();clearTimeout(queued);queued=setTimeout(paint,100);});
 document.addEventListener('mochi:cat-time-bonus',e=>{const s=e.detail?.subject,p=e.detail?.points||F?.DOUBLE_POINTS||2;rewardToast(`+${p} Cat Points · ${names[s]||'Study'} reached 2×!`);lastHome='';paint();});
 document.addEventListener('mochi:cloud-merged',()=>{bind();lastHome='';paint();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')paint();});
 const reset=$('resetBtn').onclick;$('resetBtn').onclick=()=>{const before=S.learning;reset();if(before!==S.learning){if(Q)S.questRewards=Q.fresh();open();}};
 setInterval(paint,1000);open();
 const chineseView=new URLSearchParams(location.search).get('chinese');
 if(['level','oral','tones'].includes(chineseView)&&root.FamilyChinese?.openCheck&&!home.hidden){
   const url=new URL(location.href);url.searchParams.delete('chinese');
   try{history.replaceState(history.state,'',url);}catch{}
   if(chineseView==='tones'&&root.FamilyChinese.openTones)root.FamilyChinese.openTones();
   else if(chineseView==='oral'&&root.FamilyChinese.openOral)root.FamilyChinese.openOral();
   else root.FamilyChinese.openCheck();
 }
}
if(root.MochiReady)init();else document.addEventListener('mochi:ready',init,{once:true});
})(window);
