/* v7.16 Screen side of "how she is thinking": the active-time clock, the optional Sure / Not sure tap,
   Mochi's checked guess with its Yes / No, and the grown-up summary. The rules are in thinking-core.js. */
(function(root){
'use strict';
const T=root.MochiThinking,PREFIX={maths:'ep',science:'sp'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ctx={},sure=new Map(),clock=new Map();
// Active time: counts only while the page is visible, and stops at the first check.
const visible=()=>typeof document==='undefined'||document.visibilityState!=='hidden';
function tick(id){const c=clock.get(id);if(c?.since){c.ms+=Date.now()-c.since;c.since=0;}}
function start(id){if(!clock.has(id)){if(clock.size>40)clock.delete(clock.keys().next().value);clock.set(id,{ms:0,since:0});}const c=clock.get(id);if(!c.since&&visible())c.since=Date.now();}
function read(id){const c=clock.get(id);if(!c)return 0;return c.ms+(c.since?Date.now()-c.since:0);}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{for(const [id,c] of clock){if(visible()){if(!c.since&&c.live)c.since=Date.now();}else{c.live=!!c.since;tick(id);}}});

/* Under the answer box, before the first check only. Optional: leaving it blank is fine. */
function sureChips(subject,d){
 const v=d?.draft;if(!T||!v||d.attempts?.some(a=>a.id===v.id)||['mixed','redo'].includes(v.phase))return '';
 const s=sure.get(v.id)||'';
 return `<div class="th-sure" data-id="${esc(v.id)}" role="group" aria-label="How sure are you? You can leave this blank."><span>How sure are you?</span><button type="button" data-th-sure="sure" aria-pressed="${s==='sure'}">Sure</button><button type="button" data-th-sure="unsure" aria-pressed="${s==='unsure'}">Not sure</button></div>`;
}
/* Call just before the engine checks an answer. */
function before(subject,E,d){
 const v=d?.draft;if(!T||!v)return null;const first=!d.attempts?.some(a=>a.id===v.id);
 return {id:v.id,first,ms:first?read(v.id):0,sure:first?sure.get(v.id)||'':''};
}
/* Call after a successful check, before saving. Records pace and sureness for a first answer. */
function after(subject,E,d,snap,result){
 if(!T||!snap?.first||!result?.ok||!result.attempt||result.attempt.id!==snap.id)return;
 tick(snap.id);clock.delete(snap.id);sure.delete(snap.id);
 if(snap.ms>=1500||snap.sure)T.note(d,snap.id,{at:result.attempt.responses[0].at,...(snap.ms>=1500?{ms:snap.ms}:{}),...(snap.sure?{sure:snap.sure}:{})});
}
function guessCard(subject,d,a){
 const g=T.notes(d)[a.id]?.guess,p=PREFIX[subject];if(!g||g.state==='none')return '';
 if(g.state==='asked')return `<aside class="th-guess" id="${p}Guess" aria-live="polite"><p class="th-quiet">Mochi is working out how you got your answer…</p></aside>`;
 const asked=`<p><strong>Mochi’s guess:</strong> you ${esc(g.method)}. Is that what you did?</p>${g.sum?`<p class="th-sum" aria-label="The sum Mochi thinks you did">${esc(g.sum)}</p>`:''}`;
 if(!g.confirmed)return `<aside class="th-guess" id="${p}Guess">${asked}<div class="th-guess-buttons"><button type="button" data-th-guess="yes">Yes, I did that</button><button type="button" data-th-guess="no">No, something else</button></div><p class="th-quiet">Mochi only checked the numbers. You know what you really did.</p></aside>`;
 return g.confirmed==='yes'
  ?`<aside class="th-guess" id="${p}Guess" data-confirmed="yes">${asked}<p class="th-next">${esc(g.ifYes)}</p></aside>`
  :`<aside class="th-guess" id="${p}Guess" data-confirmed="no"><p>Thanks for telling Mochi. Look at the first step you wrote, or tap “Ask Mochi” and say what you did.</p></aside>`;
}
/* Shown under the feedback line after a first wrong answer. Also starts the clock for an unanswered question. */
function card(subject,E,d,hooks){
 if(!T)return '';if(hooks)ctx[subject]={E,d:()=>hooks.data(),persist:hooks.persist,refresh:hooks.refresh};
 const v=d?.draft;if(!v)return '';const a=d.attempts?.find(x=>x.id===v.id);
 if(!a){start(v.id);return '';}
 if(a.correct||v.revealed)return '';
 const line=T.cue(d,a);
 return `${line?`<p class="th-cue">${esc(line)}</p>`:''}${subject==='maths'?guessCard(subject,d,a):''}`;
}
/* One short AI call after the screen has re-drawn. Keeps only a guess whose sum the app verified. */
async function diagnose(subject,E,d,persist,refresh){
 if(!T||T.guessGate(subject,E,d)!=='READY')return false;
 if(typeof root.netReady!=='function'||!root.netReady()||typeof root.callModel!=='function')return false;
 const v=d.draft,q=E.question(v),a=d.attempts.find(x=>x.id===v.id),now=Date.now();
 T.note(d,v.id,{at:a.responses[0].at,guess:{at:now,state:'asked'}},now);persist?.();refresh?.();
 let found=null;const ctrl=typeof AbortController==='function'?new AbortController():null,timer=setTimeout(()=>ctrl?.abort(),20000);
 try{found=T.guessParse(await root.callModel(T.guessPrompt(E,d,v,q,a,now),ctrl?.signal),E,q,a.responses[0].answer);}catch(_){found=null;}finally{clearTimeout(timer);}
 T.note(d,v.id,{guess:found?{at:now,state:'shown',...found}:{at:now,state:'none'}});persist?.();
 if(d.draft?.id===v.id&&!d.draft.revealed&&!d.attempts.find(x=>x.id===v.id)?.correct)refresh?.();
 return !!found;
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const s=e.target.closest?.('[data-th-sure]');
 if(s){const group=s.closest('.th-sure'),key=group?.dataset.id,on=s.getAttribute('aria-pressed')==='true';if(!key)return;
  for(const b of group.querySelectorAll('[data-th-sure]'))b.setAttribute('aria-pressed',String(b===s&&!on));
  if(on)sure.delete(key);else sure.set(key,s.dataset.thSure);return;}
 const g=e.target.closest?.('[data-th-guess]');
 if(g){const c=ctx.maths,d=c?.d?.(),id=d?.draft?.id,n=id&&T.notes(d)[id];if(!n?.guess||n.guess.state!=='shown'||n.guess.confirmed)return;
  const now=Date.now();T.note(d,id,{guess:{...n.guess,confirmed:g.dataset.thGuess,confirmedAt:now}},now);if(g.dataset.thGuess==='yes')c.E.help(d);c.persist?.();c.refresh?.();}
});
function parent(subject,E,d){
 if(!T)return '';const r=T.report(E,d),rows=r.units.slice(0,8);
 const when=t=>t?new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'}):'';
 const body=rows.length?`<table class="th-table"><thead><tr><th>Topic</th><th>First answers wrong</th><th>Quick</th><th>Long</th><th>Felt sure</th>${subject==='maths'?'<th>What she did (checked guesses)</th>':''}</tr></thead><tbody>${rows.map(u=>`<tr><td>${esc(u.title)}</td><td>${u.firstWrong}</td><td>${u.fastWrong}</td><td>${u.slowWrong}</td><td>${u.sureWrong}</td>${subject==='maths'?`<td>${u.patterns.length?u.patterns.map(p=>`${u.recurring.includes(p.kind)?'<strong>':''}${esc(p.label)}${u.recurring.includes(p.kind)?'</strong>':''}: ${p.confirmed} said yes, ${p.denied} said no, ${p.matched-p.confirmed-p.denied} unanswered${p.example?` (“${esc(p.example)}”, ${when(p.lastAt)})`:''}`).join('<br>'):'None yet'}</td>`:''}</tr>`).join('')}</tbody></table>`:'<p>No notes yet. They appear after first answers are checked with v7.16 or later.</p>';
 return `<section class="th-parent"><h3>How she is thinking · last ${r.days} days</h3><p>Counts of first wrong answers in ordinary practice. <strong>Quick</strong> and <strong>Long</strong> compare her active time with her own usual pace. <strong>Felt sure</strong> counts her own “Sure” tap before a wrong answer.${subject==='maths'?' A <strong>checked guess</strong> is the AI’s idea of what she did, kept only when the sum it implies gives exactly her answer; bold means she has confirmed it more than once.':''} These are observations, not marks, and they do not change mastery.</p>${body}</section>`;
}
const api={sureChips,before,after,card,diagnose,parent,_clock:{start,read,tick},_sure:sure};
root.MochiThinkingUI=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
