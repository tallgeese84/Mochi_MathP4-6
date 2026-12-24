/* A rolling sequence of single practice problems. Never open, grade, or advance
   a reserved paper. The ordinal, not the date or number of taps, determines the source. */
(function(root){
'use strict';
const N=root.MochiNMOS,C=root.MochiContest,P=root.MochiPlanner;
const rotation=['nmos','amc','nmos','nmos','amc','nmos','smo','nmos','amc','nmos'];
const names={nmos:'NMOS',amc:'AMC 8',smo:'SMO Junior'};
const source=n=>rotation[n%rotation.length];
const slot=n=>1+n%10;
const count=(n,k)=>Math.floor(n/10)*rotation.filter(x=>x===k).length+rotation.slice(0,n%10).filter(x=>x===k).length;
const time=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000?t:0;
const day=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)?d:'';
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<100000;
const last=data=>data?.runs?.at(-1);
const next=data=>{const r=last(data);return !r?0:r.n+Number(!!r.checkedAt);};
const attempts=s=>s?.entries?.[s.index];
const fresh=()=>({version:1,runs:[]});
// Daily NMOS problems use the matching practice forms. Start with meeting journeys,
// then ratios and averages; revisit the same method much later with fresh numbers.
const nmosOrder=[5,7,10,15,6,17,18,14,16,13,1,2,3,8,9,11,12,4,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35];
const nmosTopics=['Fractions','Counting rectangles','Total cost','Prime numbers','Meeting journeys','Digit puzzles','Ratio sharing','Tiling','Work rates','Averages','Group rates','Reversing digits','Triangle areas','Relative speed','Angles','Ratio differences','Shaded areas','Journeys with rests','Calendar patterns','Overlapping groups','Similar shapes','Number patterns','Surface area','Remainders','Tables and ratios','Changing ratios','Upper bounds','Area comparisons','Counting regions','Graphs','Prime areas','Factor pairs','Price puzzles','Grouping','Logical bounds'];
const juniorOrder=[6,7,13,15,25,8,9,23,18,1,2,4,12,16,20,3,5,10,11,14,17,19,21,22,24];
// Try a warm-up she solved herself before introducing the corresponding stretch.
const bridges=[[5,6],[10,7],[15,13],[6,15],[17,25]];
const solo=e=>!!e?.firstCorrect&&!e.firstHelp;
function pick(state,n){
 const key=source(n),number=count(n,key),past=state.olympiad?.runs||[];
 if(key==='amc')return {index:amcOrder[number%amcOrder.length],form:0};
 const order=key==='nmos'?nmosOrder:juniorOrder;
 const eligible=key==='smo'?bridges.filter(([warm])=>
   past.some(s=>s.source==='nmos'&&s.index===warm-1&&solo(attempts(s)))||
   state.nmos?.runs?.some(s=>solo(s.entries?.[warm-1]))).map(([,v])=>v):[];
 const seen=i=>past.filter(s=>s.source===key&&s.index===i&&s.checkedAt);
 const start=number%order.length;
 const options=order.slice(start).concat(order.slice(0,start)).map(x=>x-1);
 options.sort((a,b)=>seen(a).length-seen(b).length||Number(eligible.includes(b+1))-Number(eligible.includes(a+1)));
 for(const index of options){
  const used=seen(index);
  for(let j=0;j<3;j++){
   const form=1+(used.length+j)%3,id=N.extraIds[form-1];
   if(!used.some(s=>N.form(s)===form)&&!state[key]?.runs?.some(s=>s.id===id&&s.entries?.[index]))return {index,form};
  }
 }
 // All three practice variants have been used. Revisit the least recently seen.
 const index=options.sort((a,b)=>(seen(a).at(-1)?.checkedAt||0)-(seen(b).at(-1)?.checkedAt||0))[0];
 return {index,form:1+seen(index).length%3,repeated:true};
}
function eligible(state,block,now=Date.now()){
 if(block.rest||block.done||block.timeDone||block.remaining<5*60000)return false;
 const today=P.localDay(now),s=last(state.olympiad),d=state.entrance;
 if(s?.checkedDay===today||s?.parkedDay===today||!d)return false;
 if(root.MochiNightlyPlan?.pending?.('maths',now))return false;
 if(['nmos','smo'].some(key=>state[key]?.runs?.some(r=>N.timed(r)&&!r.submittedAt&&now<r.startedAt+(key==='nmos'?90:150)*60000))||
    Object.values(state.contest?.sprints||{}).some(s=>!s.submittedAt&&s.deadline>now))return false;
 // Finish today's core work first. Don't break up a lesson, recall, repair or set.
 const t=block.task;
 // Old auto-parked drafts are still available after the challenge. Never
 // pre-empt a draft she chose to set aside, or a partially finished set.
 const queued=t.kind==='deferred'&&d.deferredDrafts?.some(x=>x.id===t.deferredId&&x.auto);
 if(t.nightly||t.nightlyPrelude||!queued&&(t.resume||!['lesson','practice'].includes(t.kind)))return false;
 if(d.mixed&&!d.mixed.completedAt&&root.MochiEntrance.mixedNext(d))return false;
 if(d.draft&&!d.attempts.some(a=>a.id===d.draft.id&&a.correct))return false;
 if(block.goal&&!block.goal.draftId)return false;
 return d.attempts.some(a=>(!t.priority||a.unit===t.unit)&&a.mode==='practice'&&!a.skipped&&a.correct&&a.answeredAt<=now&&P.localDay(a.answeredAt)===today);
}
function task(state,block,now){
 if(!eligible(state,block,now))return null;
 const n=next(state.olympiad),s=last(state.olympiad),key=source(n),resume=s?.n===n;
 return {kind:'olympiad',subject:'maths',title:names[key]+' practice',source:key,n,resume,touched:resume?s.updatedAt:0,
  detail:(resume?'Continue your saved question.':'One challenge, then back to Maths.')+' Question '+slot(n)+' of 10.'};
}

// The same single ordinal may be opened offline on both tablets. A checked
// copy wins over any draft; the earlier first check fixes the initial result.
const MAX=240;
function clean(r){
 if(!valid(r?.n)||r.source!==source(r.n)||!time(r.startedAt)||!Number.isInteger(r.index)||r.index<0||
   r.index>=(r.source==='nmos'?35:25)||typeof r.id!=='string'||N.timed(r))return null;
 const form=N.form(r),i=r.index;
 if(r.source==='amc'&&(form||i!==amcOrder[count(r.n,'amc')%amcOrder.length]))return null;
 if(r.source==='nmos'&&!form)return null;
 if(r.source==='smo'&&!form&&i!==backupIndex(r.n))return null;
 const s=N.validate({runs:[{...r,entries:{[i]:r.entries?.[i]}}]}).runs[0];
 if(!s)return null;
 const e=attempts(s),checkedAt=time(r.checkedAt);
 if(!!e?.tries!==!!checkedAt||checkedAt&&(!day(r.checkedDay)||checkedAt<s.startedAt))return null;
 return {...s,n:r.n,source:r.source,checkedAt,checkedDay:checkedAt?day(r.checkedDay):'',parkedDay:checkedAt?'':day(r.parkedDay),repeated:r.repeated===true};
}
function merge(a,b){
 const bySlot=new Map();
 for(const data of [a,b])for(const raw of Array.isArray(data?.runs)?data.runs.slice(-MAX):[]){
  const s=clean(raw);if(!s)continue;
  const old=bySlot.get(s.n);
  if(old){
   if(old.checkedAt!==s.checkedAt){
    if(old.checkedAt&&(!s.checkedAt||old.checkedAt<s.checkedAt))continue;
   }else if(old.updatedAt>s.updatedAt||old.updatedAt===s.updatedAt&&JSON.stringify(old)>=JSON.stringify(s))continue;
  }
  bySlot.set(s.n,s);
 }
 const runs=[...bySlot.values()].sort((x,y)=>x.n-y.n).slice(-MAX);
 return {version:1,runs};
}
const validate=data=>merge(data,null);
function check(s,q,now=Date.now()){
 const e=attempts(s);
 if(q.choices&&!/^[1-5]$/.test(e?.answer))return false;
 if(!N.check(s,s.index,q,now))return false;
 if(!s.checkedAt){s.checkedAt=now;s.checkedDay=P.localDay(now);s.parkedDay='';}
 return true;
}
function park(s,now=Date.now()){
 if(!s.checkedAt){s.parkedDay=P.localDay(now);s.updatedAt=now;}
}
function summary(data){
 const n=next(data),bySource={};
 for(const k of Object.keys(names))bySource[k]=count(n,k);
 return {checked:n,bySource,completedSets:Math.floor(n/10),next:source(n),position:slot(n),
  recent:(data?.runs||[]).slice(-20).map(s=>{
   const e=attempts(s);
   return {number:s.n+1,source:s.source,day:s.checkedDay||null,topic:e?.topic||null,checked:!!s.checkedAt,
    firstUnaided:!!s.checkedAt&&solo(e)&&!s.repeated,helpBeforeCheck:!!e?.firstHelp,correct:e?.correct??null,tries:e?.tries||0,repeated:!!s.repeated};
  })};
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const guide=(hint,right,trap,why,example)=>({hint,right,trap,why,example});
// Different seeds from official-length sprints. Stay on the three AMC extension
// skills, each at multiple levels. Use the contest renderer's five-choice grader.
const amcOrder=[8,14,4,19,7,11,8,21,20,19,14,11];
const amcGuides={
 'amc-coords':guide('Plot the points. Label horizontal and vertical changes separately.','Keep x and y in separate columns','Add the horizontal and vertical changes straight away','The first number measures movement across; the second measures movement up or down. Mark zero before counting across it.','From (−3, 2) to (4, 6) is 7 across and 4 up. The horizontal distance is 4 − (−3) = 7.'),
 'amc-right':guide('Mark the right angle. Which two lengths meet there?','Label the longest side before using squares','Add two side lengths to get the length of a diagonal','The side opposite the right angle is the longest. Its square is the sum of the squares of the two legs.','A path goes 6 m east and 8 m north. The direct distance squared is 36 + 64 = 100, so the distance is 10 m.'),
 'amc-chance':guide('Which outcomes are equally likely? A short table or tree can help.','Count all outcomes and the ones that work','Assume different totals are equally likely','Divide the number of winning outcomes by the number of equally likely outcomes. For “at least one”, try counting the ways to get none.','Two coin flips give HH, HT, TH and TT. Three have at least one head, so the chance is 3/4.')
};
function amc(s){
 const i=s.index,unit=C.BLUEPRINT[i].pool[0][0],forms=C.BLUEPRINT[i].pool[0][1];
 const number=count(s.n,'amc'),form=forms[Math.floor(number/amcOrder.length)%forms.length];
 const item={unit,form,rev:4,seed:(0x651ac836+Math.imul(number,0x9e3779b1))>>>0};
 const {q,labels,correct}=C.sheet(item);
 return {prompt:esc(q.text)+(q.suffix?'<small>Answer in '+esc(q.suffix)+'.</small>':''),choices:labels,unit:'',answer:correct+1,
  solution:q.steps.map(step=>'<p>'+esc(step)+'</p>').join(''),figure:q.figure?root.MochiEntranceFigures?.diagram(q.figure,q.id)||'':'',
  topic:C.BLUEPRINT[i].topic,guide:amcGuides[unit]};
}

// New on-device variants for tablets that have not opened the private SMO link.
// No private question, solution, unlock material or full paper goes into a run.
const backupIndex=n=>[5,6,14,22][count(n,'smo')%4];
function juniorPractice(s){
 const j=Math.floor(count(s.n,'smo')/4);
 let prompt,answer,topic,solution,g,unit='';
 if(s.index===5){
  const t=4+j%4,h=2+j%2,k=17+j,gap=(t-h)*k;
  prompt=`Two trains start together from opposite ends of a route at steady speeds. They pass after ${t} hours. The faster train reaches its destination ${h} hours later, when the other still has ${gap} km to travel. How long is the route?`;
  answer=t*k;unit='km';topic='Meeting journeys';
  solution=`The fast train takes ${h} hours for the stretch the other covered in ${t} hours. Their speed ratio is ${t} : ${h}. By the finish they have travelled for equal times, so ${t-h} parts represent the missing ${gap} km. Each part is ${k} km and the whole route is ${t} × ${k} = ${answer} km.`;
  g=guide('Draw the meeting point and trace one stretch twice.','Compare both times on the same stretch','Assume the trains meet at the midpoint','The faster train spends less time on the same stretch. In equal times it covers more distance.','Covering a hill in 2 h instead of 3 h means the speeds are in the ratio 3 : 2.');
 }else if(s.index===6){
  const a=18+2*j,values=[a,a+4,a+8,a+12];
  prompt=`Four players each add the average of the other three scores to their own original score. They get ${values.join(', ')}. What was the average of their original scores?`;
  answer=(a+6)/2;topic='Averages and totals';
  solution=`Each score appears once in full and three times as a third. The new total ${4*(a+6)} is twice the old total. Divide by 2 and then by 4 to get ${answer}.`;
  g=guide('Follow just one score through all four calculations.','Add one full copy and three thirds','Count the full copy only','Every original appears in the other three averages.','A score of 12 contributes 12 + 4 + 4 + 4 = 24 to the new total.');
 }else if(s.index===14){
  const prefix=241+j,base=prefix*1000,answers=[];
  for(let v=100;v<=999;v++)if((base+v)%210===0)answers.push(v);
  prompt=`A six-digit pass number starts with ${prefix} and ends with a three-digit number from 100 to 999. It is a multiple of 6, 10 and 7. Add up all possible three-digit endings.`;
  answer=answers.reduce((x,y)=>x+y,0);topic='Divisibility';
  solution=`The least common multiple is 2 × 3 × 5 × 7 = 210. Start at ${base+answers[0]}, the first multiple in the interval, and add 210 each time. The endings are ${answers.join(', ')}. Their sum is ${answer}.`;
  g=guide('Write the smallest and largest allowed full numbers.','Test the full number for a shared multiple','Test only the final three digits','A prefix can change the remainder. Find multiples in the interval, then remove the prefix.','Among 41 to 49 the multiples of 3 are 42, 45 and 48; their last digits alone need not be multiples of 3.');
 }else{
  const n=5+(j%6),k=6+3*(Math.floor(j/6)%2);
  prompt=`How many strings of ${n} digits can be made with digits 1 through ${k}, allowing repeats, if every three neighbouring digits have a sum divisible by 3?`;
  answer=k*k*(k/3)**(n-2);topic='Overlapping groups';
  solution=`The first two places each have ${k} choices. The last two digits determine which remainder the next digit needs. Each remainder appears ${k/3} times. Multiply ${k} × ${k} by ${k/3} a further ${n-2} times to get ${answer}.`;
  g=guide('Group digits by remainder on division by 3.','Fix two digits and work out the group for the next one','Treat all triples as separate choices','Adjacent triples share two digits. Only the new digit is free to choose.','After 1 and 4, the sum is 5. Adding 1 or 4 makes it divisible by 3.');
 }
 return {prompt,answer,topic,solution,unit,guide:g,figure:''};
}
function begin(state,now=Date.now()){
 const n=next(state.olympiad),existing=last(state.olympiad);
 if(existing?.n===n)return existing;
 const {index,form,repeated}=pick(state,n);
 return {...N.start(false,now,form),n,source:source(n),index,checkedDay:'',checkedAt:0,parkedDay:'',repeated:!!repeated};
}
async function material(s,privateVariant){
 if(s.source==='amc')return amc(s);
 const form=N.form(s),i=s.index;
 if(s.source==='nmos')return {...root.MochiNMOSPractice[form-1][i],topic:nmosTopics[i],guide:root.MochiNMOSGuide[i]};
 if(form){
  const q=await privateVariant?.(i,form);
  if(q)return q;
  if(attempts(s))return null; // Never replace a saved answer with another problem.
  s.id='practice';s.index=backupIndex(s.n);
 }
 return juniorPractice(s);
}
function add(state,s){
 const data=state.olympiad??=fresh();
 if(s.n!==next(data))return false;
 if(last(data)?.n===s.n)return last(data)===s;
 data.runs.push(s);data.runs=data.runs.slice(-MAX);return true;
}
const api={rotation,names,source,slot,next,summary,validate,merge,task,begin,material,add,check,park};
root.MochiOlympiad=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
