/* Learning plan and observations. No timers, network or UI side effects here. */
(function(root){
'use strict';
const C=root.MochiCourse||(typeof require==='function'?require('./course-core.js'):null);
const Teaching=root.MochiTeaching||(typeof require==='function'?require('./teaching-core.js'):null);
const DAY=86400000,MATHS_EXTENSION_MS=5*60000,IDLE_PAUSE_MS=10*60*1000,MAX_TICK_GAP_MS=30000,CLOCK_SKEW_MS=2000,subjects=['maths','science'],days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const previousDefaults=[[25,20],[20,25],[25,20],[20,25],[15,15],[30,30],[10,10]];
const defaults=previousDefaults.map(([maths,science])=>[maths+10,science+10]);
// Upgrade only the unedited original timetable. A saved custom week always wins.
function upgradeWeek(p){
 const s=p.schedule;
 if(s?.updatedAt===0&&s.week?.length===7&&s.week.every((d,i)=>d?.maths===previousDefaults[i][0]&&d.science===previousDefaults[i][1])){
  p.schedule=fresh().schedule;
 }
 return p;
}
const fresh=()=>({version:1,schedule:{updatedAt:0,week:defaults.map(([maths,science])=>({maths,science}))},sessions:[],days:{},milestones:{},mathsExtensions:{},balance:{enabled:true,updatedAt:0},shifts:{}});
// v7.10 study-time balance: on a day when Science practice is going very well and Maths is not, a few
// minutes move from Science to Maths. The day's total never changes, and a grown-up can turn it off.
const SHIFT_MINUTES=5,SCIENCE_FLOOR=10;
const init=s=>upgradeWeek(s.planner||(s.planner=fresh()));
const stamp=n=>Number.isFinite(n)&&n>0&&n<8640000000000000?n:0;
const answered=a=>stamp(a.answeredAt)||stamp(a.responses?.[0]?.at)||stamp(a.at);
const text=(x,n=120)=>typeof x==='string'?x.slice(0,n):'';
// The tablet can travel while this page is open. Never retain a formatter tied
// to the zone at boot. Date getters also avoid allocating Intl per history row.
const tabletZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;
function localDay(at=Date.now()){
 const d=new Date(at),pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
function weekday(at=Date.now()){return (new Date(localDay(at)+'T12:00:00Z').getUTCDay()+6)%7;}
function validDay(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T12:00:00').getDate()===Number(s.slice(-2));}
function validate(raw){
 const p=fresh();if(!raw)return p;if(raw.version!==1)throw Error('Unsupported learning plan version.');
 if(raw.schedule?.week){if(!Array.isArray(raw.schedule.week)||raw.schedule.week.length!==7||raw.schedule.week.some(d=>subjects.some(s=>!Number.isInteger(d?.[s])||d[s]<0||d[s]>90)))throw Error('Plan minutes must be whole numbers from 0 to 90.');p.schedule={updatedAt:stamp(raw.schedule.updatedAt),week:raw.schedule.week.map(d=>({maths:d.maths,science:d.science}))};}
 upgradeWeek(p);
 const sessions=new Map();
 for(const v of (Array.isArray(raw.sessions)?raw.sessions:[]).slice(-3000)){
  if(!text(v?.id)||!subjects.includes(v.subject)||!validDay(v.day)||!stamp(v.start)||!stamp(v.end)||v.end<v.start||v.end-v.start>6*3600000)continue;
  const x={id:text(v.id),subject:v.subject,day:v.day,start:v.start,end:v.end,...(v.subject==='maths'&&v.kind==='maths-extension'?{kind:'maths-extension'}:{})},old=sessions.get(x.id);if(!old||x.end>old.end)sessions.set(x.id,x);
 }p.sessions=[...sessions.values()].sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));
 for(const [date,d] of Object.entries(raw.days||{}).filter(([k])=>validDay(k)).sort().slice(-400)){
  const clean={};for(const s of subjects){const x=d?.[s];if(!x)continue;clean[s]={updatedAt:stamp(x.updatedAt),unit:C.unit(x.unit)?.subject===s?x.unit:'',learnedAt:stamp(x.learnedAt),reflection:text(x.reflection,1500),exitIds:[...new Set((Array.isArray(x.exitIds)?x.exitIds:[]).filter(v=>typeof v==='string').map(v=>text(v)))].slice(-8)};}p.days[date]=clean;
 }
 for(const [key,v] of Object.entries(raw.milestones||{}).slice(0,500)){
  if(!v||!subjects.includes(v.subject)||!['idea','variety','retained'].includes(v.kind)||!text(v.skill,50)||key!==`${v.subject}:${v.skill}:${v.kind}`||!stamp(v.earnedAt))continue;
  p.milestones[key]={subject:v.subject,skill:text(v.skill,50),kind:v.kind,earnedAt:v.earnedAt,evidence:(Array.isArray(v.evidence)?v.evidence:[]).map(x=>text(x)).filter(Boolean).slice(-4)};
 }
 for(const [date,at] of Object.entries(raw.mathsExtensions||{}).filter(([date,at])=>validDay(date)&&stamp(at)).sort().slice(-400))p.mathsExtensions[date]=at;
 // Tagged intervals also preserve the daily claim when restoring a partial backup.
 for(const x of p.sessions)if(x.kind==='maths-extension')p.mathsExtensions[x.day]=Math.min(p.mathsExtensions[x.day]||x.start,x.start);
 p.balance={enabled:raw.balance?.enabled!==false,updatedAt:stamp(raw.balance?.updatedAt)};
 for(const [date,v] of Object.entries(raw.shifts||{}).filter(([date,v])=>validDay(date)&&Number.isInteger(v?.minutes)&&v.minutes>=0&&v.minutes<=SHIFT_MINUTES&&stamp(v.at)).sort().slice(-120))p.shifts[date]={minutes:v.minutes,at:v.at,reason:text(v.reason,160)};
 return p;
}
function merge(a,b){
 a=validate(a);b=validate(b);const p=validate({...a,sessions:[...a.sessions,...b.sessions]});
 const choose=(x,y)=>!x?y:!y?x:y.updatedAt>x.updatedAt?y:y.updatedAt<x.updatedAt?x:JSON.stringify(y)>JSON.stringify(x)?y:x;
 p.schedule=choose(a.schedule,b.schedule);
 for(const date of new Set([...Object.keys(a.days),...Object.keys(b.days)])){
  p.days[date]={};for(const s of subjects){const x=a.days[date]?.[s],y=b.days[date]?.[s],v=choose(x,y);if(v)p.days[date][s]={...v,exitIds:[...new Set([...(x?.exitIds||[]),...(y?.exitIds||[])])].sort().slice(-8)};}
 }
 p.milestones={...a.milestones};for(const [k,v] of Object.entries(b.milestones))if(!p.milestones[k]||v.earnedAt<p.milestones[k].earnedAt)p.milestones[k]=v;
 for(const [date,at] of Object.entries(b.mathsExtensions))p.mathsExtensions[date]=Math.min(p.mathsExtensions[date]||at,at);
 p.balance=choose(a.balance,b.balance);
 // The first decision for a day stands on every device, so a target never flips mid-day.
 for(const [date,v] of Object.entries(b.shifts))if(!p.shifts[date]||v.at<p.shifts[date].at)p.shifts[date]=v;
 return validate(p);
}
function day(p,subject,now=Date.now()){const key=localDay(now);p.days[key]??={};for(const old of Object.keys(p.days).sort().slice(0,-400))delete p.days[old];return p.days[key][subject]??={updatedAt:now,unit:'',learnedAt:0,reflection:'',exitIds:[]};}
function scheduled(p,subject,now=Date.now()){return p.schedule.week[weekday(now)][subject];}
function shiftFor(p,now=Date.now()){
 const v=p.balance?.enabled!==false&&p.shifts?.[localDay(now)],m=scheduled(p,'maths',now),sc=scheduled(p,'science',now);
 return v&&v.minutes>0&&m>0&&sc-v.minutes>=SCIENCE_FLOOR?v.minutes:0;
}
function minutes(p,subject,now=Date.now()){const base=scheduled(p,subject,now),k=shiftFor(p,now);return subject==='maths'?base+k:subject==='science'?base-k:base;}
function setShift(p,minutes,reason='',now=Date.now()){const date=localDay(now);if(p.shifts?.[date])return false;p.shifts??={};p.shifts[date]={minutes:Math.max(0,Math.min(SHIFT_MINUTES,Math.trunc(minutes)||0)),at:now,reason:text(reason,160)};return true;}
function setBalance(p,enabled,now=Date.now()){p.balance={enabled:!!enabled,updatedAt:now};}
// Union intervals across devices AND subjects. Overlap goes to the earlier session.
function elapsed(p,date=localDay(),kind=''){
 const out={maths:0,science:0};let covered=0;
 for(const x of p.sessions.filter(x=>x.day===date).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id))){if(!kind||x.kind===kind)out[x.subject]+=Math.max(0,x.end-Math.max(x.start,covered));covered=Math.max(covered,x.end);}return out;
}
function mathsExtension(p,now=Date.now()){
 const date=localDay(now),target=minutes(p,'maths',now),startedAt=p.mathsExtensions?.[date]||0,spent=Math.min(MATHS_EXTENSION_MS,elapsed(p,date,'maths-extension').maths),done=spent>=MATHS_EXTENSION_MS;
 return {date,startedAt,spent,remaining:Math.max(0,MATHS_EXTENSION_MS-spent),done,available:target>0&&elapsed(p,date).maths>=target*60000&&!done};
}
function clock(){
 let run=null,lastMono=0,lastWall=0,touched=0,limitMultiplier=1;
 return {get subject(){return run?.subject||null;},touch(mono){touched=mono;},
  start(subject,p,id,wall,mono,multiplier=1){if(!subjects.includes(subject))throw Error('Unknown subject');const extension=multiplier==='maths-extension';if(extension){if(subject!=='maths'||!mathsExtension(p,wall).available)return false;p.mathsExtensions??={};p.mathsExtensions[localDay(wall)]??=wall;}limitMultiplier=multiplier===2?2:1;run={id,subject,day:localDay(wall),start:wall,end:wall,...(extension?{kind:'maths-extension'}:{})};p.sessions.push(run);p.sessions=p.sessions.slice(-3000);lastMono=touched=mono;lastWall=wall;return true;},
  stop(){run=null;limitMultiplier=1;},
  tick(p,wall,mono,visible=true,activeSubject=run?.subject){
   if(!run)return {running:false};const delta=mono-lastMono,wallDelta=wall-lastWall;
   let reason=!visible?'Paused while the app is hidden.':activeSubject!==run.subject?'Paused when you changed activity.':localDay(wall)!==run.day?'A new day has started. Start today’s clock when ready.':mono-touched>=IDLE_PAUSE_MS?'Paused after 10 minutes without interaction. Quiet reading and paper work count; tap Resume when ready.':delta<0||delta>MAX_TICK_GAP_MS||wallDelta<0||Math.abs(wallDelta-delta)>CLOCK_SKEW_MS?'Paused because the browser was interrupted for too long. Resume when ready.':'';
   if(reason){run=null;return {running:false,reason};}
   // A cloud merge can replace the state object. Preserve this session's identity.
   const extension=run.kind==='maths-extension',credit=extension?Math.min(delta,mathsExtension(p,wall).remaining):delta;
   let saved=p.sessions.find(x=>x.id===run.id);if(!saved){saved={...run};p.sessions.push(saved);}saved.end=run.end+credit;run=saved;lastMono=mono;lastWall=wall;
   if(extension){if(mathsExtension(p,wall).done){run=null;limitMultiplier=1;return {running:false,reason:'Optional five minutes finished. Finish this thought, then return to today’s plan.'};}return {running:true};}
   const target=minutes(p,run.subject,wall),cap=target*limitMultiplier*60000;if(target&&elapsed(p,run.day)[run.subject]>=cap){const bonus=limitMultiplier===2;run=null;limitMultiplier=1;return {running:false,reason:bonus?'Double-study bonus reached. The clock stops at 2× today’s target; there is no extra time reward beyond this.':'Time goal reached. Finish or save this question with a next step, then take a break.'};}
   return {running:true};
  }
 };
}
const scienceSkills={circuits:'electricity',shadows:'light',ecosystems:'ecology'};
function records(s){
 const out=[];
 for(const a of s.learning?.attempts||[])if(!a.skipped&&a.kind!=='custom'&&stamp(a.at)&&a.tries>0)out.push({id:'math:'+a.id,subject:'maths',skill:a.skill,at:answered(a),form:a.generator,correct:!!a.correct,first:!!a.firstCorrect,independent:!!(a.correct&&a.firstCorrect&&!a.hints&&!a.model&&!a.revealed&&a.confidence!=='guess'),confident:a.confidence==='sure',checked:!!a.trace?.verify?.trim(),obstacle:a.obstacle||'',raw:a});
 for(const a of s.science?.attempts||[])if(stamp(a.at))out.push({id:'science:'+(a.id||a.item+':'+a.at),subject:'science',skill:scienceSkills[a.skill]||a.skill,at:answered(a),form:a.item,correct:!!a.correct,first:!!a.firstCorrect,independent:!!(a.correct&&a.firstCorrect&&!a.helped&&!a.guess&&(a.concept?.correct&&a.concept.firstCorrect)&&!a.explanationFlag&&!(root.MochiScience?.explanationSignal(a))),conceptMiss:!a.concept||!a.concept.firstCorrect||!!a.explanationFlag||!!root.MochiScience?.explanationSignal(a),raw:a});
 for(const a of s.course?.attempts||[]){if(a.source==='practice-link')continue;const q=C.question(a.question),u=q&&C.unit(q.unit);if(!u||!stamp(a.at)||!a.responses?.length)continue;const first=a.responses[0]===q.answer,correct=a.responses.at(-1)===q.answer;
  out.push({id:'course:'+a.id,subject:u.subject,skill:u.skill,unit:u.id,at:answered(a),form:q.id,correct,first,independent:!!(correct&&first&&!a.helped&&!a.guess),raw:a});}
 if(root.MochiEntrance&&s.entrance)for(const a of s.entrance.attempts||[]){
  if(a.skipped||!stamp(a.at))continue;
  const checked=root.MochiEntrance.record({attempts:[]},a);if(!checked)continue;
  const p=s.entrance.papers?.[a.paperId],supported=(a.mode==='paper'||a.mode==='baseline')&&(!p?.submittedAt||p.assisted||p.interrupted||p.conflicted);
  out.push({id:'entrance:'+a.id,subject:'maths',skill:'entrance-'+a.unit,at:checked.answeredAt,form:a.unit+':'+a.form,correct:checked.correct,first:checked.firstCorrect,independent:checked.independent&&!supported&&!checked.seenBefore,checked:!!s.entrance.reviews?.[a.id]?.verdict&&s.entrance.reviews[a.id].verdict==='valid',raw:a});
 }
 if(root.MochiSciencePath&&s.sciencePath)for(const a of s.sciencePath.attempts||[]){
  if(a.skipped||!stamp(a.at))continue;
  const checked=root.MochiSciencePath.record({attempts:[]},a);if(!checked)continue;
  const p=s.sciencePath.papers?.[a.paperId],supported=(a.mode==='paper'||a.mode==='baseline')&&(!p?.submittedAt||p.assisted||p.interrupted||p.conflicted);
  out.push({id:'science-path:'+a.id,subject:'science',skill:'science-path-'+a.unit,at:checked.answeredAt,form:a.unit+':'+a.form,correct:checked.correct,first:checked.firstCorrect,independent:checked.independent&&!supported&&!checked.seenBefore,conceptMiss:!checked.components?.reason,checked:!!s.sciencePath.reviews?.[a.id]?.verdict&&s.sciencePath.reviews[a.id].verdict==='valid',raw:a});
 }
 // Repeated items within a day are not fresh independent evidence for promotion or growth.
 out.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));const seen=new Map(),ids=new Set();
 return out.filter(a=>{if(ids.has(a.id))return false;ids.add(a.id);return true;}).map(a=>{const k=`${a.subject}:${a.skill}:${a.form}`,prev=seen.get(k);seen.set(k,a.at);return {...a,familiar:prev!==undefined,spaced:prev===undefined||a.at-prev>=DAY};});
}
function observations(s,subject,now=Date.now()){
 const all=records(s).filter(a=>a.subject===subject&&a.at<=now),recent=all.slice(-12),signals=[];
 const add=(kind,title,items,action)=>{if(items.length>=2)signals.push({kind,title,count:items.length,sample:recent.length,evidence:items.slice(-3).map(a=>a.id),action});};
 add('confidence','Check confidence against evidence',recent.filter(a=>a.confident&&!a.first),'Before submitting, estimate a reasonable answer and try to disprove your method.');
 add('concept','Test the explanation behind the answer',recent.filter(a=>a.conceptMiss),'Predict what changes, keep the other conditions fixed, then explain what the result supports.');
 add('checking','Make checking visible',recent.filter(a=>a.id.startsWith('math:')&&!a.first&&!a.checked),'Try a second method, substitution or an estimate. Missing written checking does not prove she did not check mentally.');
 add('support','Fade the help gradually',recent.filter(a=>a.correct&&!a.independent),'Use one worked example, explain each step, then try a different problem with the help closed.');
 const obstacles={meaning:'Restate the unknown and the information in your own words.',representation:'Represent the relationship with a labelled model, table or equation.',calculation:'Keep your model; check one operation at a time.',checking:'Use an estimate or a different method to check.'};
 for(const [k,action] of Object.entries(obstacles))add('reported-'+k,'Follow up on a difficulty Euna reported',recent.filter(a=>a.obstacle===k),action);
 return {sample:recent.length,independent:recent.filter(a=>a.independent&&a.spaced).length,signals:signals.slice(0,3),limits:'Small practice sample. These are prompts for discussion, not diagnoses. Free explanations and drawings require review.'};
}
function recommend(s,subject,now=Date.now()){
 const c=s.course||C.fresh(),all=records(s).filter(a=>a.subject===subject&&a.at<=now),list=C.data.units.filter(u=>u.subject===subject);
 // A known question-level difficulty routes to its own explanation, not a generic prerequisite.
 const special=subject==='maths'?Teaching.blocked(s.learning).find(a=>['gst','cubeEdge'].includes(a.generator)):null;
 if(special)return {unit:special.generator==='gst'?'m-percent':'m-volume',kind:'repair',lessonKey:special.generator==='gst'?'gstDirection':'cubeEdge',reason:'Check this specific relationship before doing another numerical variant.',evidence:all.filter(a=>a.form===special.generator).slice(-2).map(a=>a.id)};
 const circuit=subject==='science'?all.filter(a=>a.skill==='electricity').slice(-2):[];
 if(circuit.length&&((circuit.length===2&&circuit.every(a=>!a.first||a.conceptMiss))||circuit.at(-1).raw.explanationFlag))return {unit:'s-electricity',kind:'repair',lessonKey:'circuits',reason:'Trace the complete conducting paths and compare series with parallel branches.',evidence:circuit.map(a=>a.id)};
 // Two recent first-answer misses in the same skill outweigh moving on to a new topic.
 const misses=[...new Set(all.slice(-12).map(a=>a.skill))].map(skill=>({skill,a:all.filter(a=>a.skill===skill).slice(-2)})).filter(x=>x.a.length===2&&x.a.every(a=>!a.first||a.conceptMiss)).sort((a,b)=>b.a.at(-1).at-a.a.at(-1).at);
 if(misses.length){const m=misses[0],last=m.a.at(-1),u=list.find(u=>u.id===last.unit)||list.find(u=>u.skill===m.skill);if(u){const prerequisite=u.prerequisites.map(C.unit).find(v=>v&&!c.lessons[v.id]?.completedAt);return {unit:(prerequisite||u).id,kind:'repair',reason:prerequisite?'Two recent checks suggest revisiting this building block before returning to '+u.title+'.':'Two recent first answers need a closer look. Revisit the explanation, then try a different check.',evidence:m.a.map(a=>a.id)};}}
 const due=list.filter(u=>C.evidence(c,u.id,now).overdue).sort((a,b)=>C.evidence(c,a.id,now).due-C.evidence(c,b.id,now).due);
 if(due.length)return {unit:due[0].id,kind:'review',reason:'A delayed check is due. Recall the idea before reopening its explanation.',evidence:all.filter(a=>a.unit===due[0].id).slice(-2).map(a=>a.id)};
 const last=all.at(-1),u=last&&(list.find(u=>u.id===last.unit)||list.find(u=>u.skill===last.skill));
 if(u&&c.lessons[u.id]?.completedAt){const r=all.filter(a=>a.skill===u.skill).slice(-2);if(r.length===2&&r.every(a=>a.independent&&a.spaced)&&new Set(r.map(a=>a.form)).size===2){const next=C.choose(c,u.id,now);if(next.kind==='question')return {unit:u.id,kind:'stretch',reason:'Two different unassisted answers support trying the next available check. Explain why it works.',evidence:r.map(a=>a.id)};}}
 const next=C.recommend(c,subject,now);return {unit:next.unit.id,kind:'learn',reason:next.reason,evidence:[]};
}
function goals(s,subject,now=Date.now()){
 const p=init(s),d=p.days[localDay(now)]?.[subject],all=records(s).filter(a=>a.subject===subject&&localDay(a.at)===localDay(now)),exit=all.filter(a=>d?.exitIds.includes(a.id));
 const practice=all.filter(a=>!d?.exitIds.includes(a.id)),target=minutes(p,subject,now)===0?0:weekday(now)===6?1:weekday(now)===5?5:3;
 return {minutes:minutes(p,subject,now),activeMs:elapsed(p,localDay(now))[subject],learned:!!d?.learnedAt,practice:practice.length,target,exit:exit.length,exitIndependent:exit.filter(a=>a.independent&&a.spaced).length,reflected:!!d?.reflection.trim(),unit:d?.unit||recommend(s,subject,now).unit,complete:!!d?.learnedAt&&practice.length>=target&&exit.length>0&&!!d?.reflection.trim()};
}
function grow(s){
 const p=init(s),all=records(s),groups=new Map();let changed=false;
 for(const a of all.filter(a=>a.independent&&a.spaced)){const k=a.subject+':'+a.skill;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a);}
 for(const [key,a] of groups){const forms=new Set(a.map(x=>x.form)),retained=a.at(-1).at-a[0].at>=3*DAY&&new Set(a.map(x=>localDay(x.at))).size>=2;
  for(const kind of ['idea',...(forms.size>=2?['variety']:[]),...(retained?['retained']:[])]){const k=key+':'+kind;if(p.milestones[k])continue;p.milestones[k]={subject:a[0].subject,skill:a[0].skill,kind,earnedAt:a.at(-1).at,evidence:[a[0].id,...a.slice(-3).map(x=>x.id)].filter((x,i,v)=>v.indexOf(x)===i)};changed=true;}}
 return changed;
}
const growthStages=[
 {name:'Little companion',appearance:'A small kitten with round green eyes.',unlock:'Your companion from the start.',next:'Explore two different question forms in each subject.'},
 {name:'Curious companion',appearance:'A little taller, with slightly bigger eyes.',unlock:'Answer two different question forms independently in a topic in each subject.',next:'Build independent evidence in three topics in each subject.'},
 {name:'Explorer',appearance:'A growing kitten with larger, bright eyes.',unlock:'Build on the first milestone with independent answers in three topics in each subject.',next:'Build five topics in each subject and revisit four ideas successfully after three days.'},
 {name:'Thoughtful explorer',appearance:'A taller young cat, keeping his soft kitten face.',unlock:'Reach five topics in each subject, and successfully revisit four ideas after at least three days.',next:'Build eight topics in each subject and retain ten ideas over time.'},
 {name:'Learning companion',appearance:'Fully grown for this adventure, with his biggest, roundest eyes.',unlock:'Reach eight topics in each subject, and successfully revisit ten ideas after at least three days.',next:'Keep exploring new ideas together. This is a learning milestone, not an exam grade.'}
];
function pet(p){
 const badges=Object.values(p.milestones),ideas=s=>badges.filter(x=>x.subject===s&&x.kind==='idea').length,maths=ideas('maths'),science=ideas('science'),variety=badges.filter(x=>x.kind==='variety').length,retained=badges.filter(x=>x.kind==='retained').length;
 let level=0;if(maths>=1&&science>=1&&subjects.every(s=>badges.some(x=>x.subject===s&&x.kind==='variety')))level=1;if(level&&maths>=3&&science>=3)level=2;if(level===2&&maths>=5&&science>=5&&retained>=4)level=3;if(level===3&&maths>=8&&science>=8&&retained>=10)level=4;
 return {...growthStages[level],level,maths,science,variety,retained,badges:badges.length};
}
function report(s,now=Date.now()){
 const p=validate(init(s));return {generatedAt:new Date(now).toISOString(),timeZone:tabletZone(),schedule:p.schedule,days:Object.keys(p.days).sort().slice(-14).map(date=>({date,activeMs:elapsed(p,date),optionalMathsMs:elapsed(p,date,'maths-extension').maths,goals:p.days[date]})),today:Object.fromEntries(subjects.map(subject=>[subject,goals(s,subject,now)])),next:Object.fromEntries(subjects.map(subject=>[subject,recommend(s,subject,now)])),thinking:Object.fromEntries(subjects.map(subject=>[subject,observations(s,subject,now)])),mochi:pet(p),mathsExtension:mathsExtension(p,now),limits:['Minutes are editable starting goals, not a prescribed educational dose.','Foreground time is an estimate; reading, reasoning and learning quality cannot be inferred from a clock.','Optional Maths time is separate from the required target and never establishes mastery.','Studied-idea ticks and reflections are self-reported. An exit answer is evidence, not a pass/fail gate.','Mochi milestones are retained celebrations, not grades, percentiles or admissions predictions.','Original checks are finite and uncalibrated. Familiar questions do not establish novel transfer.']};
}
root.MochiPlanner={get TIME_ZONE(){return tabletZone();},fresh,init,validate,merge,day,days,defaults,subjects,localDay,weekday,minutes,scheduled,shiftFor,setShift,setBalance,SHIFT_MINUTES,SCIENCE_FLOOR,elapsed,mathsExtension,MATHS_EXTENSION_MS,clock,records,observations,recommend,goals,grow,pet,growthStages,report};
if(typeof module!=='undefined')module.exports=root.MochiPlanner;
})(typeof window!=='undefined'?window:globalThis);
