/* Optional family papers. Each has independent runs, timing and marking. */
(function(root){
'use strict';
const storageKey='mochi.family.nmos2024'; // Reuse the family's existing device access.
const papers={};
let visible;
// Link by technique. These are suggestions; nothing is locked or assigned.
const bridges=[
 {nmos:5,smo:6,skill:'Meeting journeys'},
 {nmos:10,smo:7,skill:'Averages and totals'},
 {nmos:15,smo:13,skill:'Angles in crossing lines'},
 {nmos:6,smo:15,skill:'Digits and divisibility'},
 {nmos:17,smo:25,skill:'Squares and shaded area'}
];
function independent(key,n){
 return S[key]?.runs?.some(s=>{
  if(s.id.startsWith('paper-')&&!s.submittedAt)return false;
  const e=s.entries[n-1];
  return e?.firstCorrect&&!e.firstHelp;
 });
}
function register(stateKey,N,title,heading,edition,pack){
const junior=stateKey==='smo',daily=stateKey==='olympiad',D=root.MochiOlympiad;
let dailyItem,onExit,resumeMaths=false,dailyDate='',dailyId;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,cls='',attrs='')=>`<button type="button" data-nm="${action}" class="${cls}" ${attrs}>${label}</button>`;
const date=stamp=>new Date(stamp).toLocaleString('en-SG',{timeZone:'Asia/Singapore',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const clock=ms=>{const seconds=Math.ceil(Math.max(ms,0)/1000);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');};
const bytes=base64=>Uint8Array.from(atob(base64.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
let dialog,bank,runId='',page='home',index=0,timer,pendingSave,notice='',opening=0;
const $=sel=>dialog.querySelector(sel);
const runs=()=>S[stateKey]?.runs||[];
const find=id=>runs().find(s=>daily?s.n===id:s.id===id);
const current=()=>find(runId);
const tutor=root.MochiNMOSTutor;
const guide=i=>daily?dailyItem.guide:junior?bank[i].guide:root.MochiNMOSGuide[i];
function item(s,i){
 if(daily)return dailyItem;
 const form=N.form(s),q=bank[i];
 if(!form)return q;
 const variant=junior?q.variants[form-1]:root.MochiNMOSPractice[form-1][i];
 return {...variant,topic:q.topic};
}
const formLabel=s=>N.form(s)?'Similar '+('ABC'[N.form(s)-1]):'Original';
const active=()=>!daily&&runs().find(s=>N.timed(s)&&!s.submittedAt);
function persist(){clearTimeout(pendingSave);pendingSave=null;save(S);}
function flush(){if(pendingSave)persist();}
function readLink(){
 const code=new URLSearchParams(location.hash.slice(1)).get(stateKey);
 if(code!==null)try{root.history.replaceState(root.history.state,'',location.pathname+location.search);}catch{}
 return code;
}
let incoming=daily?null:readLink();
// Only a fixed, authenticated package is rendered. Keys stay on this browser,
// outside S; neither the book text nor its solutions are part of a backup.
async function unlock(input){
 const code=input.trim().split(/#(?:nmos|smo)=/).pop().trim();
 if(!/^[A-Za-z0-9_-]{22}$/.test(code))throw Error('Invalid code');
 const data=bytes(pack);
 const key=await crypto.subtle.importKey('raw',bytes(code),'AES-GCM',false,['decrypt']);
 const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
 const questions=JSON.parse(new TextDecoder().decode(decoded));
 if(questions.length!==N.COUNT)throw Error('Incomplete paper');
 bank=questions;
 try{localStorage.setItem(storageKey,code);}catch{notice='This browser cannot remember the paper link. Keep the link to reopen it.';}
}
function lockScreen(error=false){
 return `<h2>${title}</h2><p>Open your family’s private link on this device once, or paste it here to unlock all ${N.COUNT} questions.</p>
 <form id="nmUnlock"><label for="nmCode">Private link or paper code</label><input type="password" autocomplete="off" id="nmCode" spellcheck="false" required>
 <p role="alert">${error?'That link didn’t open the paper. Copy the full family link, including the part after #.':''}</p>
 <button class="nm-primary" type="submit">Unlock paper</button></form>`;
}
async function open(code=null,practiceIndex){
 const epoch=++opening;
 root.MochiPlanUI?.pause('Your daily work is saved.');
 if(visible&&visible!==dialog){visible.close();visible.remove();}
 visible=dialog;
 if(!dialog.open){document.body.append(dialog);dialog.showModal();}
 if(!bank){
  if(!code)try{code=localStorage.getItem(storageKey);}catch{}
  if(!code){frame('Family paper',lockScreen());return;}
  frame('Family paper','<p role="status">Opening your paper…</p>');
  try{await unlock(code);}catch{if(epoch===opening)frame('Family paper',lockScreen(true));return;}
 }
 if(epoch!==opening||!dialog.open)return;
 page='home';runId='';expire();
 if(Number.isInteger(practiceIndex)&&!active())suggest(practiceIndex);
 render();
}
function suggest(i){
 // Follow a guided success with a fresh version, leaving saved work intact.
 const forms=['practice',...N.extraIds];
 const next=forms.findIndex(id=>{
  const e=find(id)?.entries[i];
  return !e||(!e.correct&&!e.revealed);
 });
 const f=next<0?0:next;
 goTo(find(forms[f])||createRun(false,f),i);
}
function expire(){
 if(daily||!bank)return false;
 let changed=false;
 for(const s of runs()){
  if(!N.timed(s)||s.submittedAt||Date.now()<N.deadline(s))continue;
  if(N.submit(s,bank)){
   changed=true;
   if(dialog.open&&(s.id===runId||page==='home')){runId=s.id;page='results';}
  }
 }
 if(changed)persist();
 return changed;
}
function tick(){
 if(daily){dailyClock();return;}
 if(expire()&&dialog.open)render();
 const s=active(),el=$('#nmClock');
 if(s&&el){const left=N.deadline(s)-Date.now();el.textContent=clock(left);el.classList.toggle('nm-low',left<=300000);}
 if(!s){clearInterval(timer);timer=null;}
}
function watch(){if(bank&&active()&&!timer)timer=setInterval(tick,500);}
function frame(label,body){
 tutor.stop();
 const s=bank&&active();
 dialog.innerHTML=`<div class="nm-bar"><strong>${label}</strong>
 ${s?`<span id="nmClock" role="timer" aria-label="Time left">${clock(N.deadline(s)-Date.now())}</span>`:''}
 ${daily&&dailyItem?button('clock','Maths time','','id="odClock"'):''}
 ${button('close',s?'Exit · clock runs':daily?'Save & exit':'Close','nm-close')}</div>
 <div class="nm-body" tabindex="-1">${notice?`<p role="status">${notice}</p>`:''}${body}</div>`;
 dialog.scrollTop=0;$('.nm-body').focus({preventScroll:true});
}
function pathCard(){
 if(!junior)return '';
 const pending=bridges.filter(b=>!independent('smo',b.smo));
 const ready=pending.find(b=>independent('nmos',b.nmos));
 const step=ready||pending[0];
 if(!step)return '';
 const warmup=!ready&&!papers.nmos.active()?button('bridge:'+step.nmos,'Warm up · NMOS Q'+step.nmos):'';
 return `<section class="nm-option nm-bridge">
 <p class="nm-eyebrow">Suggested practice</p><h3>${step.skill}</h3>
 <p>${ready?'You got NMOS Q'+step.nmos+' right on your own. Try the next challenge.':'Start with a shorter NMOS problem or go straight to SMO.'}</p>
 ${warmup}${button('suggest:'+step.smo,'Try SMO Q'+step.smo,'nm-primary')}</section>`;
}
function home(){
 const p=find('practice'),a=active(),past=runs().filter(s=>s.submittedAt),last=past[0];
 const extra=runs().filter(N.form).sort((x,y)=>y.updatedAt-x.updatedAt);
 const stats=extra.map(N.report);
 const prev=last?N.report(last):null;
 return `<section class="nm-intro">
 <p class="nm-eyebrow">${edition}</p>
 <h2>${heading}</h2>
 <div class="nm-stats"><span>${N.COUNT} questions</span><span>${N.total} marks</span><span>${N.minutes} minutes</span></div>
 </section>
 ${a?`<section class="nm-option"><h3>Timed paper in progress</h3><p>${N.report(a).attempted} of ${N.COUNT} answered. The clock keeps running if you leave.</p>${button('resume','Resume paper','nm-primary')}</section>`:`
 <section class="nm-option"><h3>Practise at your own pace</h3>
 <p>${p?N.report(p).checked+' of '+N.COUNT+' checked · '+N.report(p).firstUnaided+' right first try without hints.':'Ask Mochi for a first step, then try a similar problem on your own.'}</p>
 ${button('practice',p?'Continue practice':'Practise questions','nm-primary')}
 ${extra.length?`<p>Similar problems: ${stats.reduce((n,x)=>n+x.checked,0)} checked · ${stats.reduce((n,x)=>n+x.firstUnaided,0)} right first try without hints.</p>
 ${button('continueExtra','Resume Q'+(extra[0].index+1)+' · '+formLabel(extra[0]))}`:''}</section>
 ${pathCard()}
 <section class="nm-option"><h3>Try the full paper</h3><p>One ${N.minutes}-minute sitting. See the answers only after you submit.</p>
 ${button('rules',last?'Take the paper again':'Timed paper')}</section>
 ${prev?`<section class="nm-option"><h3>Latest result · ${prev.marks}/${N.total}</h3><p>${prev.correct} correct · ${prev.wrong.length} incorrect · ${prev.blank.length} blank</p>${button('past:'+last.id,'Review answers')}
 ${past.length>1?`<details><summary>Earlier papers</summary>${past.slice(1).map(s=>button('past:'+s.id,date(s.startedAt)+' · '+N.report(s).marks+'/'+N.total)).join('')}</details>`:''}</section>`:''}`}
 <p class="nm-note">This Olympiad is separate from your NUS High selection practice. Figures may not be drawn to scale.</p>`;
}
function rules(){
 const info=junior?
  '<p>No calculators. For Q1–5, tap an option from A to E. For Q6–25, enter just the final number.</p><p>All 25 questions carry 1 mark each. You can change your answers until you submit or time runs out.</p>':
  '<p>No calculators or mathematical instruments. Enter only the final number.</p><p>Questions 1–10 are worth 1 mark each, 11–20 are worth 2, 21–30 are worth 3 and 31–35 are worth 4. Wrong and blank answers earn zero. There are no deductions.</p>';
 return `<h2>Before you start</h2><p>Have pencil and paper ready. Figures may not be drawn to scale.</p>${info}
 <div class="nm-box"><strong>You have ${N.minutes} minutes.</strong> The clock continues if you leave or close Mochi. Your saved answers are marked when time runs out.</div>
 <div class="nm-actions">${button('home','Back')}${button('start','Start '+N.minutes+' minutes','nm-primary')}</div>`;
}
function grid(s){
 const reviewing=!!s.submittedAt,exam=N.timed(s)&&!reviewing;
 const status=i=>{
  const e=s.entries[i]||{};
  if(e.revealed&&e.correct===undefined)return ['bad','solution seen','?'];
  if(!exam&&e.correct!==undefined)return e.correct?['good','correct','✓']:e.answer?['bad','incorrect','×']:['','blank','–'];
  return e.answer?['filled','answered','•']:['','blank',''];
 };
 return `<div class="nm-grid" aria-label="Question list">${N.indexes.map(i=>{
  const [cls,title,icon]=status(i),flag=s.entries[i]?.flag;
  return button('q:'+i,`${i+1}<small>${flag?'⚑':icon}</small>`,'nm-cell '+(flag&&!reviewing?'flag':cls),
   `aria-label="Question ${i+1}, ${title}${flag?', flagged':''}" ${i===index&&page==='question'?'aria-current="step"':''}`);
 }).join('')}</div>
 <p class="nm-note">${exam?'• Answered · Empty squares still need an answer':'✓ Correct · × Revisit'} · ⚑ Flagged</p>`;
}
function overview(s){
 const r=N.report(s),review=!!s.submittedAt;
 const revisit=[...r.wrong,...r.blank].sort((a,b)=>a-b);
 const first=(review?revisit[0]:(r.flags[0]||r.blank[0]))||1;
 return `<h2>${review?'Your result':'Check before submitting'}</h2>
 ${review?`<section class="nm-intro"><div class="nm-score">${r.marks}<span> / ${N.total} marks</span></div>
 <p>${r.correct} correct · ${r.wrong.length} incorrect · ${r.blank.length} blank</p>
 <p>${s.submittedAt===N.deadline(s)?'Time up · ':'Finished in '}${clock(s.submittedAt-s.startedAt)} · ${date(s.startedAt)}</p></section>
 <p>Choose a question to see your answer and the worked solution.</p>`:`<p>${r.attempted} answered · ${r.blank.length} blank · ${r.flags.length} flagged</p><p>Use any time left to check your answers. You can go back to any number below.</p>`}
 ${grid(s)}
 <div class="nm-actions">${review?
 button('home','Paper menu')+button('q:'+(first-1),revisit.length?'Review from Q'+first:'View solutions','nm-primary'):
 button('q:'+(first-1),r.flags.length?'Check flagged':r.blank.length?'Go to first blank':'Check answers')+button('submit','Submit paper','nm-primary')}
 </div>`;
}
function related(s){
 if(active())return '';
 const bridge=bridges.find(b=>b[stateKey]===index+1);
 const other=junior?'nmos':'smo';
 const link=bridge&&!papers[other].active()&&(junior||independent('nmos',index+1))?
  button('bridge:'+bridge[other],(junior?'Warm up · NMOS Q':'Try SMO Q')+bridge[other]):'';
 const form=N.form(s);
 const options=[1,2,3].filter(f=>f!==form);
 const fresh=options.find(f=>!find(N.extraIds[f-1])?.entries[index]);
 const variantButtons=[0,1,2,3].map(f=>{
  const e=find(N.extraIds[f-1]||'practice')?.entries[index];
  return button('variant:'+f,(f?'Similar '+('ABC'[f-1]):'Original')+(e?.correct?' ✓':''),'',f===form?'disabled':'');
 }).join('');
 return `<div class="nm-related">${fresh?button('variant:'+fresh,'Try a similar question','nm-similar'):''}
 ${form?button('variant:0','Back to original'):''}${link}
 <details><summary>All versions of Q${index+1}</summary>${variantButtons}</details></div>`;
}
function answerText(q,value){
 if(!value)return '—';
 if(q.choices)return 'ABCDE'[value-1]+' · '+esc(q.choices[value-1]);
 return esc(value)+(q.unit?' '+esc(q.unit):'');
}
function answerEntry(q,row,exam){
 const check=exam?'':button('check','Check','nm-primary');
 if(!q.choices)return `<label for="nmAnswer">Your answer</label>
 <div class="nm-entry"><input id="nmAnswer" inputmode="numeric" autocomplete="off" maxlength="10" pattern="[0-9]*" placeholder="Number only" value="${esc(row.answer)}"><span>${esc(q.unit)}</span>
 ${check}</div>`;
 return `<div id="nmAnswer" role="group" aria-label="Your answer" class="nm-options">
 ${q.choices.map((v,i)=>button('choose:'+(i+1),'<b>'+'ABCDE'[i]+'</b> '+esc(v),'','aria-pressed="'+(Number(row.answer)===i+1)+'"')).join('')}
 </div><div class="nm-entry"><small>Tap again to clear.</small>${check}</div>`;
}
function question(s){
 const q=item(s,index),row=s.entries[index]||{},n=index+1,m=N.marks(index),exam=N.timed(s)&&!s.submittedAt;
 const solution=!!s.submittedAt||!!row.correct||!!row.revealed;
 const missed=!solution&&row.correct===false;
 const next=index<N.COUNT-1?button('q:'+n,'Next →',exam||solution?'nm-primary':''):button(exam?'finish':s.submittedAt?'results':'home',exam?'Check paper':s.submittedAt?'Results':'Paper menu','nm-primary');
 const body=` <div class="nm-prompt">${q.prompt}${q.figure}</div>
 ${solution?`<section class="nm-feedback ${row.correct?'good':'bad'}"><h3>${row.correct?'Correct':row.revealed?'Worked solution':row.answer?'Not quite':'Left blank'} · ${esc(q.topic)}</h3>
 <p>Your answer: <strong>${answerText(q,row.answer)}</strong>${row.correct?'':' · Answer: <strong>'+answerText(q,q.answer)+'</strong>'}</p>
 ${row.working?`<details><summary>Your working</summary><p class="nm-work">${esc(row.working)}</p></details>`:''}
 <h4>How to solve it</h4><div>${q.solution}</div></section>
 ${button(s.submittedAt?'practiseOne':'retry',s.submittedAt?'Practise this question':'Try again')}`:
 missed?`<section class="nm-feedback bad"><h3>Not quite yet</h3><p>You tried ${answerText(q,row.answer)}. Check one step before trying again.</p>
 ${button('retry','Try again','nm-primary')}</section>`:`
 ${answerEntry(q,row,exam)}
 <div id="nmError" role="alert"></div>
 <details><summary>My working (optional)</summary><textarea id="nmWorking" aria-label="My working" rows="3" maxlength="1200" placeholder="Write a step or note here…">${esc(row.working)}</textarea></details>`}
 ${exam?'':tutor.panel(s,index,button,esc,N,guide(index))}
 ${!exam&&!solution&&(missed||row.guide&&!daily)?button('reveal','Show solution','nm-reveal'):''}
 ${!N.timed(s)&&row.guide?'<small>Guided practice · Try a new version on your own when you’re ready.</small>':''}
`;
 if(daily)return `<p class="nm-eyebrow">Maths · Olympiad practice · ${D.slot(s.n)} of 10</p>
 <div class="nm-track"><span style="width:${(D.slot(s.n)-1+Number(!!s.checkedAt))*10}%"></span></div>
 ${body}
 <div class="nm-actions">${button('dailyNext',s.checkedAt?'Continue Maths':'Save for later · continue Maths',s.checkedAt?'nm-primary':'')}</div>
 <small>${s.checkedAt?'One question counted. Trying again won’t count twice.':'One question today. You can save this one for another day.'} Every ten: 6 NMOS, 3 AMC 8, 1 SMO Junior.</small>`;
 return `<div class="nm-row"><h2>Question ${n} <span>of ${N.COUNT}</span></h2><span class="nm-pill">${m} mark${m===1?'':'s'}</span></div>
 <div class="nm-track"><span style="width:${n/N.COUNT*100}%"></span></div>
 ${body}
 <div class="nm-actions">${button('q:'+(index-1),'← Back','',''+(index?'':'disabled'))}
 ${s.submittedAt?button('results','Results'):button('flag',row.flag?'⚑ Flagged':'⚐ Flag',row.flag?'flag':'','aria-pressed="'+!!row.flag+'"')}${next}</div>
 ${related(s)}
 <details class="nm-jump"><summary>All ${N.COUNT} questions</summary>${grid(s)}</details>
 <div class="nm-actions">${exam?button('finish','Review & submit'):button('home','Paper menu')}
 <small>${exam?'Clock continues on exit':s.submittedAt?'':'Untimed practice'}</small></div>`;
}
function render(){
 const s=current();watch();
 if(daily){
  if(!s||dailyId!==s.id||s.index!==index||runs().at(-1)!==s){dialog.close();return;}
  frame(D.names[s.source]+' practice',question(s));dailyClock();return;
 }
 if(page==='home'||(!s&&page!=='rules'))frame(title,home());
 else if(page==='rules')frame(title,rules());
 else if(page==='finish'||page==='results')frame(title,overview(s));
 else frame(s.submittedAt?'Review':N.timed(s)?'Timed paper':N.form(s)?formLabel(s):'Practice',question(s));
}
function goTo(s,i){
 if(!s||!Number.isInteger(i)||i<0||i>=N.COUNT)return;
 runId=s.id;index=i;page='question';
 if(!s.submittedAt&&s.index!==i){s.index=i;s.updatedAt=Date.now();persist();}
}
function createRun(timed,form=0){
 const s=N.start(timed,Date.now(),form);S[stateKey]??={runs:[]};S[stateKey].runs.unshift(s);persist();return s;
}
function openPractice(one){
 if(active())return;
 const p=find('practice')||createRun(false);
 if(one&&N.retry(p,index))persist();
 goTo(p,one?index:p.index);
}
function click(event){
 const b=event.target.closest('[data-nm]');if(!b)return;
 const [action,param]=b.dataset.nm.split(':');
 if(action==='close'){dialog.close();return;}
 if(daily){
  const s=current();
  if(root.MochiPlanner.localDay()!==dailyDate||!s){dialog.close();return;}
  if(action==='dailyNext'){D.park(s);persist();resumeMaths=true;dialog.close();return;}
  if(action==='clock'){dailyClock(true);return;}
 }
 if(!bank)return;
 flush();
 if(expire()){render();return;}
 const s=current();
 switch(action){
  case 'bridge':{
   const other=junior?'nmos':'smo';
   if(!active()&&!papers[other].active())papers[other].open(null,Number(param)-1);
   return;
  }
  case 'suggest':if(!active())suggest(Number(param)-1);break;
  case 'home':page='home';runId='';break;
  case 'rules':if(!active())page='rules';break;
  case 'practice':openPractice(false);break;
  case 'practiseOne':openPractice(true);break;
  case 'continueExtra':{
   const p=runs().filter(N.form).sort((x,y)=>y.updatedAt-x.updatedAt)[0];
   if(p&&!active())goTo(p,p.index);break;
  }
  case 'variant':{
   if(active()||!['0','1','2','3'].includes(param))return;
   const f=Number(param),p=find(N.extraIds[f-1]||'practice')||createRun(false,f);
   goTo(p,index);break;
  }
  case 'hint':case 'right':case 'trap':case 'example':case 'reveal':
   if(active()||!N.support(s,index,action))return;
   persist();render();
   (action==='reveal'?$('.nm-feedback'):$('.nm-guide'))?.scrollIntoView({block:'center'});
   return;
  case 'ask':
   if(!active())tutor.ask(dialog,s,index,item(s,index),persist,N,guide(index));
   return;
  case 'start':if(!active())goTo(createRun(true),0);break;
  case 'resume':if(active())goTo(active(),active().index);break;
  case 'past':if(!active()&&find(param)?.submittedAt){runId=param;page='results';}break;
  case 'q':goTo(s,Number(param));break;
  case 'results':case 'finish':page=action;break;
  case 'choose':{
   if(!s||!item(s,index).choices||!/^\d$/.test(param))return;
   const value=s.entries[index]?.answer===param?'':param;
   if(N.edit(s,index,{answer:value})){
    persist();
    for(const opt of dialog.querySelectorAll('.nm-options button'))opt.setAttribute('aria-pressed',String(opt.dataset.nm==='choose:'+value));
    $('#nmError').textContent='';
    if(!daily)$('.nm-jump').innerHTML='<summary>All '+N.COUNT+' questions</summary>'+grid(s);
   }
   return;
  }
  case 'check':
   if(!(daily?D.check(s,dailyItem):N.check(s,index,item(s,index)))){
    const choices=item(s,index).choices;
    $('#nmError').textContent=choices?'Choose an option first.':'Enter a whole number first.';
    $(choices?'#nmAnswer button':'#nmAnswer').focus();return;
   }
   persist();break;
  case 'flag':if(N.edit(s,index,{flag:!s.entries[index]?.flag}))persist();break;
  case 'retry':if(N.retry(s,index))persist();break;
  case 'submit':
   if(!root.confirm('Submit your answers now? You cannot change them afterwards.'))return;
   if(N.submit(s,bank))persist();
   page='results';break;
 }
 render();
}
function input(event){
 const field=event.target,s=current();
 if(!s||page!=='question'||!['nmAnswer','nmWorking'].includes(field.id))return;
 if(expire()){render();return;}
 const isAnswer=field.id==='nmAnswer';
 if(isAnswer){
  const original=field.value;
  field.value=original.replace(/[\s,]/g,'');
  if(!/^\d{0,10}$/.test(field.value)){
   field.value=s.entries[index]?.answer||'';
   $('#nmError').textContent='Use digits only. The unit is already shown.';return;
  }
  $('#nmError').textContent='';
 }
 if(N.edit(s,index,{[isAnswer?'answer':'working']:field.value})){
  clearTimeout(pendingSave);pendingSave=setTimeout(persist,350);
  if(isAnswer&&!daily)$('.nm-jump').innerHTML='<summary>All '+N.COUNT+' questions</summary>'+grid(s);
 }
}
// Share the ordinary Maths clock. A challenge is never a timed paper or a bonus block.
function dailyClock(toggle=false){
 const P=root.MochiPlanner,ui=root.MochiPlanUI,b=$('#odClock');
 if(!dialog.open)return;
 if(P.localDay()!==dailyDate){dialog.close();return;}
 if(!b)return;
 const left=P.minutes(S.planner,'maths')*60000-P.elapsed(S.planner).maths;
 if(toggle&&left>0){if(ui.running()==='maths')ui.pause();else ui.start('maths');}
 b.disabled=left<=0;
 b.textContent=b.disabled?'Maths time complete':(ui.running()==='maths'?'Pause':'Resume')+' · '+clock(left);
}
async function openDaily(n,callback){
 if(visible?.open||n!==D.next(S.olympiad))return;
 const s=D.begin(S),epoch=++opening;
 dailyDate=root.MochiPlanner.localDay();onExit=callback;resumeMaths=false;
 visible=dialog;document.body.append(dialog);dialog.showModal();
 frame(title,'<p role="status">Opening your question…</p>');
 const q=await D.material(s,papers.smo.variant);
 if(!dialog.open||opening!==epoch)return;
 if(root.MochiPlanner.localDay()!==dailyDate||!D.add(S,s)){dialog.close();return;}
 runId=n;index=s.index;dailyId=s.id;
 if(!q){
  frame(title,'<p>Open the private family paper link on this tablet to resume your saved question. Your working is safe.</p>'+button('dailyNext','Continue Maths','nm-primary'));
  return;
 }
 dailyItem=q;bank=true;page='question';persist();render();
 root.MochiPlanUI.start('maths');dailyClock();timer=setInterval(dailyClock,1000);
}
function init(){
 dialog=document.createElement('dialog');dialog.id='nmPaper';
 dialog.setAttribute('aria-label',title);dialog.classList.toggle('nm-junior',junior);
 if(!daily)document.addEventListener('click',e=>{if(e.target.closest?.('[data-open-'+stateKey+']'))open();});
 if(!daily)dialog.addEventListener('submit',e=>{e.preventDefault();open($('#nmCode').value);});
 dialog.addEventListener('input',input);
 dialog.addEventListener('click',click);
 dialog.addEventListener('close',()=>{tutor.stop();flush();opening++;if(!dialog.open){dialog.replaceChildren();dialog.remove();if(visible===dialog)visible=null;}});
 document.addEventListener('mochi:cloud-merged',()=>{
  if(!bank)return;
  if(daily){
   const s=current(),e=s?.entries[index];
   if(dialog.open&&(!s||s.id!==dailyId||s.index!==index||s!==runs().at(-1)||!$('#nmAnswer')||e?.correct!==undefined))render();
   return;
  }
  expire();watch();
  if(!dialog.open)return;
  const s=current();
  if(active()&&runId!==active().id){page='home';runId='';}
  if(s?.submittedAt&&$('#nmAnswer'))page='results';
  if(!s||!$('#nmAnswer')||page!=='question'||s.entries[index]?.correct!==undefined)render();
 });
 root.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)flush();else if(bank)tick();
 });
 if(daily){
  dialog.addEventListener('close',()=>{
   clearInterval(timer);timer=null;root.MochiPlanUI?.pause();
   bank=dailyItem=null;runId='';const done=onExit;onExit=null;
   if(!visible)done?.(resumeMaths);
  });
  return;
 }
 root.addEventListener('hashchange',()=>{const code=readLink();if(code!==null)open(code);});
 if(incoming!==null){open(incoming);incoming=null;}
 else if(active()){
  let code;try{code=localStorage.getItem(storageKey);}catch{}
  if(code)unlock(code).then(()=>{expire();watch();}).catch(()=>{});
 }
}
if(daily)root.MochiOlympiadUI={open:openDaily,visible:()=>!!dialog?.open&&!!dailyItem};
else papers[stateKey]={open,active,async variant(i,form){
 if(!bank)try{
  const code=localStorage.getItem(storageKey);
  if(!code)return null;
  await unlock(code);
 }catch{return null;}
 const q=bank[i];return {...q.variants[form-1],topic:q.topic,guide:q.guide};
}};
if(root.MochiReady)init();else document.addEventListener('mochi:ready',init,{once:true});
}
register('nmos',root.MochiNMOS,'NMOS 2024','National Mathematical Olympiad of Singapore','16 July 2024 · Mathematics',root.MochiNMOSPack);
register('smo',root.MochiSMO,'SMO Junior 2026','Singapore Mathematical Olympiad','3 June 2026 · Junior · Round 1',root.MochiSMOPack);
if(root.MochiOlympiad)register('olympiad',root.MochiNMOS,'Daily Maths');
})(window);
