/* Family paper. Only student work and marking outcomes belong in the synced state.
   The question bank and its unlock code never go into the learning record. */
(function(root){
'use strict';
const COUNT=35, LIMIT=90*60000;
const marks=i=>1+Math.floor(i/10);
const indexes=Array.from({length:COUNT},(_,i)=>i);
const total=indexes.reduce((sum,i)=>sum+marks(i),0);
const time=x=>Number.isSafeInteger(x)&&x>0?x:0;
const digits=x=>/^\d{1,10}$/.test(String(x))?String(x):'';
const str=(x,max)=>typeof x==='string'?x.slice(0,max):'';
const valid=i=>Number.isInteger(i)&&i>=0&&i<COUNT;
function start(timed,now=Date.now()){
 return {id:timed?'paper-'+now:'practice',startedAt:now,updatedAt:now,submittedAt:0,index:0,entries:{}};
}
const timed=s=>s.id!=='practice';
const deadline=s=>timed(s)?s.startedAt+LIMIT:Infinity;
const locked=(s,now=Date.now())=>!!s.submittedAt||now>=deadline(s);
function cleanEntry(e){
 const row={answer:digits(e.answer),working:str(e.working,1200),flag:!!e.flag,at:time(e.at)};
 if(time(e.tries)){
  row.tries=Math.min(10000,e.tries);row.firstCorrect=e.firstCorrect===true;
  row.topic=str(e.topic,90);
  if(typeof e.correct==='boolean')row.correct=e.correct;
 }
 return row;
}
function cleanRun(s){
 if(!s||!time(s.startedAt)||!['practice','paper-'+s.startedAt].includes(s.id))return null;
 const out=start(timed(s),s.startedAt);
 out.updatedAt=Math.max(out.startedAt,time(s.updatedAt));
 out.index=valid(s.index)?s.index:0;
 if(timed(s)&&time(s.submittedAt))out.submittedAt=Math.min(deadline(s),Math.max(s.startedAt,s.submittedAt));
 for(const i of indexes){
  const e=s.entries?.[i];
  if(!e||typeof e!=='object'||time(e.at)>deadline(s))continue;
  out.entries[i]=cleanEntry(e);
 }
 return out;
}
function merge(a,b){
 const byId=new Map();
 for(const d of [a,b]){
  for(const raw of Array.isArray(d?.runs)?d.runs:[]){
   const run=cleanRun(raw);if(!run)continue;
   const prev=byId.get(run.id);
   if(!prev){byId.set(run.id,run);continue;}
   // Never reopen or rescore a submitted paper from a stale tablet draft.
   if(run.submittedAt||prev.submittedAt){
    if(run.submittedAt&&(!prev.submittedAt||run.submittedAt<prev.submittedAt))byId.set(run.id,run);
    continue;
   }
   const [last,other]=run.updatedAt>prev.updatedAt?[run,prev]:[prev,run];
   last.startedAt=Math.min(last.startedAt,other.startedAt);
   for(const [i,e] of Object.entries(other.entries))if(!last.entries[i]||last.entries[i].at<e.at)last.entries[i]=e;
   byId.set(last.id,last);
  }
 }
 const runs=[...byId.values()].sort((a,b)=>b.startedAt-a.startedAt);
 return {runs:runs.filter(s=>!s.submittedAt).concat(runs.filter(s=>s.submittedAt).slice(0,20))};
}
const validate=d=>merge(d,null);
function edit(s,i,patch,now=Date.now()){
 if(!valid(i)||locked(s,now))return false;
 const row=s.entries[i]||{};
 if('flag' in patch)row.flag=!!patch.flag;
 if(row.correct===undefined){
  if('answer' in patch)row.answer=digits(patch.answer);
  if('working' in patch)row.working=str(patch.working,1200);
 }
 row.at=s.updatedAt=now;s.entries[i]=cleanEntry(row);
 return true;
}
function grade(row,q){
 row.correct=!!row.answer&&Number(row.answer)===q.answer;
 row.topic=q.topic;
 if(!row.tries)row.firstCorrect=row.correct;
 row.tries=(row.tries||0)+1;
}
function check(s,i,q,now=Date.now()){
 const row=s.entries[i];
 if(timed(s)||!valid(i)||!row?.answer||row.correct!==undefined)return false;
 grade(row,q);row.at=s.updatedAt=now;return true;
}
function retry(s,i,now=Date.now()){
 const row=s.entries[i];
 if(timed(s)||row?.correct===undefined)return false;
 delete row.correct;row.answer='';row.working='';row.flag=false;row.at=s.updatedAt=now;return true;
}
function submit(s,bank,now=Date.now()){
 if(!timed(s)||s.submittedAt||bank.length!==COUNT)return false;
 s.submittedAt=s.updatedAt=Math.min(deadline(s),now);
 for(const i of indexes){
  const row=s.entries[i]??={answer:'',working:'',flag:false};
  row.at=s.submittedAt;grade(row,bank[i]);
 }
 return true;
}
function report(s){
 const ids=where=>indexes.filter(i=>where(s.entries[i]||{})).map(i=>i+1);
 const correct=ids(e=>e.correct===true),wrong=ids(e=>e.correct===false&&e.answer);
 const blank=ids(e=>!e.answer),flags=ids(e=>e.flag);
 return {id:s.id,mode:timed(s)?'timed':'practice',startedAt:s.startedAt,submittedAt:s.submittedAt,
  attempted:COUNT-blank.length,checked:ids(e=>e.tries).length,correct:correct.length,firstCorrect:ids(e=>e.firstCorrect).length,
  marks:s.submittedAt?correct.reduce((sum,n)=>sum+marks(n-1),0):null,total,wrong,blank,flags};
}
root.MochiNMOS={COUNT,LIMIT,total,indexes,marks,timed,deadline,locked,start,merge,validate,edit,check,retry,submit,report};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MochiNMOS;
})(typeof window!=='undefined'?window:globalThis);
