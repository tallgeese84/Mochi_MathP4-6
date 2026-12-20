/* Home literacy placement. Each run replays a bounded response string against its own versioned form.
   School-year tags refer to lesson content. These thresholds are local screening rules. */
(function(root) {
'use strict';
const items=typeof module!=='undefined' && module.exports ? require('./level-items.js') : root.MochiChineseItems;
const core=['write','glyph','usage','read'];
const labels={write:'Handwriting',glyph:'Character reading',usage:'Words & sentences',read:'Comprehension',listen:'Listening'};
const titles={write:'默写',glyph:'识字',usage:'词句',read:'阅读',listen:'听力'};
const level=n=>n?'P'+n:'P1 developing';
const threshold=skill=>skill==='write'?3:4;
function item(skill,grade,form,index) {
  const n=skill==='write'?4:6;
  const row=items[skill][grade-1][(form==='B'?n:0)+index];
  const base={skill,grade,index,id:[form,skill,grade,index+1].join('-')};
  if(skill==='write'){
    const [key,lesson,py,prompt,gloss]=row;
    return {...base,lesson,py,prompt,gloss,key};
  }
  if(skill==='glyph'){
    const [key,lesson,prompt,...choices]=row;
    return {...base,lesson,prompt,target:key,choices};
  }
  if(skill==='usage')return {...base,prompt:row[0],choices:row[1]};
  return {...base,passage:row[0],prompt:row[1],choices:row[2]};
}
// Start in the middle. A second probe selects either the lower or the upper boundary.
// A set ends as soon as success or failure is mathematically certain.
function nextGrade(g,pass){
  if(g===3)return pass?5:1;
  if(g===1)return pass?2:0;
  if(g===5)return pass?6:4;
  return 0;
}
function replay(form,answers,skills=core) {
  if(!['A','B'].includes(form)||typeof answers!=='string'||answers.length>72)return null;
  const sections={},rows=[];
  let index=0;
  for(const skill of skills){
    const sets=[],pen=skill==='write',need=threshold(skill),max=pen?4:6,start=index;
    let g=3,band=0;
    while(g){
      let right=0,miss=0,unsure=0;
      while(right<need&&miss<=max-need){
        const q=item(skill,g,form,right+miss);
        if(index===answers.length)return {sections,rows,next:q,sectionStart:index===start,setStart:right+miss===0};
        const a=answers[index++];
        if(!(pen?'YN?':'0123?').includes(a))return null;
        const correct=pen?a==='Y':a==='0';
        if(correct)right++;else miss++;
        if(a==='?')unsure++;
        rows.push({...q,answer:a,correct});
      }
      const pass=right===need;
      sets.push({grade:g,right,total:right+miss,unsure,pass});
      if(pass)band=Math.max(band,g);
      g=nextGrade(g,pass);
    }
    const bottom=sets.find(t=>t.grade===1);
    const noEvidence=band===0&&bottom?.unsure===bottom?.total;
    sections[skill]={band,level:noEvidence?'P1 not demonstrated':level(band),sets,noEvidence};
  }
  return index===answers.length?{sections,rows,next:null}:null;
}
// Vary the option positions across runs. In the first four questions of a set
// each position is used once. No single fixed button can clear a choice set.
function optionOrder(started,q) {
  let seed=started>>>0;
  const shuffle=a=>{
    for(let j=a.length-1;j>0;j--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const i=Math.floor((seed/4294967296)*(j+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };
  for(const c of q.skill+q.grade+Math.floor(q.index/4)){
    seed=Math.imul(seed^c.charCodeAt(0),2654435761)>>>0;
  }
  const correct=shuffle([0,1,2,3])[q.index%4];
  seed^=Math.imul(q.index+1,2246822519);
  const order=shuffle([1,2,3]);order.splice(correct,0,0);
  return order;
}
function score(run) {
  const main=replay(run.form,run.answers);
  if(!main||main.next)return null;
  const listening=run.audio?replay(run.form,run.audio,['listen']):null;
  const skills={...main.sections,...(listening&&!listening.next?listening.sections:{})};
  const bands=core.map(k=>skills[k].band).sort((a,b)=>a-b);
  // Highest band supported by at least three domains, one of which must be comprehension.
  const band=Math.min(skills.read.band,bands[1]),spread=bands[3]-bands[0];
  const noEvidence=core.filter(k=>!skills[k].noEvidence).length<3||skills.read.noEvidence;
  const near=core.filter(k=>skills[k].sets.some(t=>!t.pass&&t.right===threshold(k)-1));
  return {band:noEvidence?null:band,level:noEvidence?'More answers needed':level(band),skills,spread,near,
    rows:[...main.rows,...(listening&&!listening.next?listening.rows:[])]};
}
function clean(r) {
  if(r?.v!==1||!Number.isSafeInteger(r.started)||!Number.isSafeInteger(r.at)||r.started<=0||r.at<r.started||r.at>8640000000000000||
     !['A','B'].includes(r.form)||typeof r.answers!=='string')return null;
  const main=replay(r.form,r.answers);if(!main||main.next)return null;
  const copy={v:1,started:r.started,at:r.at,form:r.form,answers:r.answers,cycle:Math.max(1,Math.min(999,Number.isSafeInteger(r.cycle)?r.cycle:1))};
  copy.completed=Number.isSafeInteger(r.completed)&&r.completed>=r.started&&r.completed<=r.at?r.completed:r.at;
  if(typeof r.audio==='string'&&r.audio&&replay(r.form,r.audio,['listen'])?.next===null){
    copy.audio=r.audio;copy.reader=r.reader==='adult'?'adult':'device';
  }
  for(const k of ['oral','writing'])if(['independent','supported','developing','unrated'].includes(r[k]))copy[k]=r[k];
  return copy;
}
const key=r=>r.started+'-'+r.form;
function merge(...sources) {
  const runs=new Map();
  for(const src of sources){
    if(!Array.isArray(src))continue;
    for(const raw of src.slice(-10)){
      const r=clean(raw);if(!r)continue;
      const prev=runs.get(key(r));
      if(!prev){runs.set(key(r),r);continue;}
      const recent=prev.at>r.at?prev:r;
      const other=recent===prev?r:prev;
      runs.set(key(r),other.answers===recent.answers?{...other,...recent}:recent);
    }
  }
  return [...runs.values()].sort((a,b)=>a.started-b.started).slice(-8);
}
function details(q){
  const {id,skill,grade,correct,prompt,answer}=q;
  const base={id,skill,grade,correct,prompt,unsure:answer==='?'};
  if(q.lesson)Object.assign(base,{moeLesson:q.lesson,target:q.target||q.key});
  if(q.passage)base.passage=q.passage;
  if(q.key)return {...base,py:q.py,word:q.prompt.replace('□',q.key),outcome:answer==='?'?'unsure':correct?'accepted':'stroke mismatch'};
  return {...base,selected:answer==='?'?null:q.choices[Number(answer)],expected:q.choices[0]};
}
function report(saved,partial) {
  const history=merge(saved).map(r=>{
    const s=score(r);
    return {started:r.started,completed:r.completed,updated:r.at,form:r.form,cycle:r.cycle,estimate:s.level,band:s.band,skills:s.skills,
      uneven:s.spread>=2,oneShort:s.near,reader:r.reader||'not assessed',oral:r.oral||'unrated',composition:r.writing||'unrated'};
  });
  const latest=merge(saved).at(-1);
  return {v:1,course:'Singapore standard Chinese, 2015 syllabus',scope:'Home literacy estimate. No official grade or oral/composition score.',
    rule:'P3 then P1 or P5, followed by P2, P4 or P6 where needed. 4 of 6 choices, 3 of 4 writes, stop each set when decided. Comprehension and two other core skills determine placement. Listening is separate.',
    history,latest:history.at(-1)||null,evidence:latest?score(latest).rows.map(details):[],
    inProgress:partial?{form:partial.form,section:partial.kind,answered:partial.answers.length}:null};
}
const api={core,labels,titles,level,threshold,item,optionOrder,replay,score,merge,report,key,details};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MochiChineseLevel=api;
})(globalThis);
