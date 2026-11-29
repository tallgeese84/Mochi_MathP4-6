// Exact learning targets. The relay transports the human-readable focus unchanged.
(function(root){
'use strict';
const DAY=86400000;
const localDay=at=>{const d=new Date(at);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY;};
const targets=[
 {key:'arc',subject:'maths',unit:'circles',form:1,focus:'Find the length of just the curved edges.',label:'Curved edges and exact π'},
 {key:'perimeter',subject:'maths',unit:'circles',form:1,focus:'Find the whole boundary of a semicircle.',label:'Whole semicircle perimeter'},
 {key:'rest',subject:'maths',unit:'motion',form:2,focus:'Include the rest in average speed.',label:'Average speed with a stop'},
 {key:'mass',subject:'science',unit:'sx-machines',form:1,focus:'Find the missing mass on a balanced lever.',label:'Missing mass on a lever'}
];
function skill(q){
 if(q?.unit==='circles'){
  if(q.form===1&&Array.isArray(q.params?.ds))return 'arc';
  if((q.form===0||q.form===1)&&Number.isFinite(q.params?.radius))return 'perimeter';
 }
 if(q?.structure==='pb3:motion:average-with-stop-inverse')return 'rest';
 if(q?.unit==='sx-machines'&&q.form===1&&q.kind==='numeric'&&q.figure?.type==='lever'&&q.figure.right?.[0]?.[0]==='?'&&q.unitLabel==='kg')return 'mass';
 return '';
}
const code=k=>'focus:'+k;
function matches(q,structure){return structure.startsWith('focus:')?code(skill(q))===structure:q.structure===structure;}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function circleHint(q,answer,B){
 const k=skill(q),pair=B.parse(answer,q.suffix);
 if(k==='arc'&&pair&&pair[1]===0&&Math.abs(pair[0]-q.answer.b)<1e-9)return 'You found the right number of arc units. What factor does an exact circle length still need?';
 if(k==='arc')return 'Trace just the curves. How much of a full circle does each diameter give you?';
 if(k==='perimeter')return 'Trace the whole trip around the shape. How do you combine the lengths of the two edges?';
 return '';
}
function trace(q){
 const radius=q.params.radius;
 return '<div class="focus-trace"><svg viewBox="0 0 220 130" role="img" aria-label="Semicircle with a curved edge and a straight edge"><path data-edge="arc" d="M20 102 A90 90 0 0 1 200 102"/><path data-edge="line" d="M200 102 H20"/></svg><div><button type="button" data-trace="arc" aria-pressed="false">Trace the curve</button> <button type="button" data-trace="line" aria-pressed="false">Trace the straight edge</button></div><p aria-live="polite" data-trace-note></p><span hidden data-radius="'+Number(radius)+'"></span></div>';
}
function wireTrace(host){
 const panel=host.querySelector('.focus-trace');if(!panel)return;
 const radius=Number(panel.querySelector('[data-radius]').dataset.radius),pressed=new Set();
 for(const b of panel.querySelectorAll('[data-trace]'))b.onclick=()=>{
  const key=b.dataset.trace;pressed.add(key);b.setAttribute('aria-pressed','true');panel.querySelector('[data-edge="'+key+'"]').classList.add('traced');
  panel.querySelector('[data-trace-note]').textContent=pressed.size===2?'You traced both edges. Write their lengths as a sum.':key==='arc'?'The curve is half a circumference. Its radius is '+radius+' cm.':'The straight edge is a diameter: two radii end to end.';
 };
}
function learnerPanel(v,q,a,B){
 if(v.revealed||a?.correct)return '';
 const k=skill(q),hasMiss=!!a?.responses?.length;
 if((k==='arc'||k==='perimeter')&&hasMiss)return '<aside class="ep-scaffold"><strong>Look at the boundary</strong><p>'+esc(circleHint(q,a.responses.at(-1).answer,B))+'</p>'+(k==='perimeter'?trace(q):'')+'</aside>';
 if(k==='mass'&&(hasMiss||v.helped&&(v.scaffold||v.phase==='guided'))){
  const [m,l]=q.figure.left[0],[,r]=q.figure.right[0];
  return '<aside class="ep-scaffold"><strong>Balance the two sides</strong><p>The same gravity acts on both sides, so compare mass × distance from the pivot.</p><p>'+esc(parseFloat(m))+' × '+esc(l)+' = □ × '+esc(r)+'</p><p>Which mass belongs in the box? Enter it below.</p></aside>';
 }
 return '';
}
function timeline(q){if(skill(q)!=='rest')return '';return '<p class="ep-scaffold-next">Outward ride → rest ('+esc(q.params.stop)+' min) → return ride. During which parts does time pass? During which parts does distance change?</p>';}
function week(E,d,subject,now=Date.now()){
 const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-6);
 const relevant=targets.filter(t=>t.subject===subject),rows=[];
 for(const t of relevant){
  const events=[],byId=new Map();
  for(const a of d?.attempts||[]){if(a.unit!==t.unit||a.skipped||!a.responses?.length)continue;
   const prior=byId.get(a.id);if(!prior||(a.updatedAt||a.answeredAt)>(prior.updatedAt||prior.answeredAt))byId.set(a.id,a);}
  for(const a of byId.values()){const at=a.responses[0].at;if(!(at>0&&at<=now)||skill(E.question(a))!==t.key)continue;events.push({a,at});}
  events.sort((x,y)=>x.at-y.at);let withHelp=0,alone=0,lastExposure=0,lastSolo=0,delayed=null,last=null,correction=null;const seen=new Set();
  for(const {a,at} of events){
   const fp=a.fingerprint,first=a.responses[0],end=a.responses.at(-1),fresh=!!fp&&!seen.has(fp)&&!a.seenBefore&&!a.exhausted&&!a.conflicted;
   const helped=a.helped||a.revealed||a.phase==='guided'||!!a.scaffold,solo=fresh&&a.independent&&a.firstCorrect&&!helped&&!a.guess,eligible=lastSolo&&lastExposure&&localDay(at)-localDay(lastExposure)>=7&&fresh&&!a.modelled&&!a.scaffold&&a.phase!=='guided';
   if(at>=+start){
    if(helped&&a.correct)withHelp++;
    if(solo)alone++;
    if(eligible)delayed={status:solo?'Solved alone':!a.firstCorrect?'Missed on first try':'Attempted with help or a guess',at};
    const lineage={first:first.answer,final:end.answer,at,count:a.responses.length};last=lineage;if(first.answer!==end.answer)correction=lineage;
   }
   if(solo)lastSolo=at;
   lastExposure=Math.max(lastExposure,Math.min(now,end.at||at));seen.add(fp);
  }
  rows.push({key:t.key,label:t.label,withHelp,alone,delayed:delayed?.status||(lastSolo?(localDay(now)-localDay(lastExposure)>=7?'Due · not attempted':'Not yet due'):'No independent starting point'),firstAnswer:correction||last});
 }
 return rows;
}
function parent(rows){
 return '<section class="focus-week"><h3>Target skills · last 7 days</h3><p>Fresh means a different question, right on the first try without help. A later check requires a fresh question at least seven days after the last recorded attempt at that skill.</p>'+rows.map(r=>'<article><strong>'+esc(r.label)+'</strong><p>Correct with help: '+r.withHelp+' · Fresh, solved alone: '+r.alone+' · Later check: '+esc(r.delayed)+'</p>'+(r.firstAnswer?'<p>Recorded response ('+esc(new Date(r.firstAnswer.at).toLocaleDateString())+'): '+esc(r.firstAnswer.first)+(r.firstAnswer.count>1?' → '+esc(r.firstAnswer.final):'')+'</p>':'')+'</article>').join('')+'</section>';
}
const api={targets,skill,code,matches,circleHint,trace,wireTrace,learnerPanel,timeline,week,parent};root.MochiFocusSkills=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
