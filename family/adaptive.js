/* Chinese practice decisions. No I/O, timers, language generation or grading of speech/essays. */
(function(root){
'use strict';
const DAY=86400000, RETRY=10*60000;
const modes={write:'write',dictate:'recall',recognise:'words',word:'words',tone:'tone',order:'sentence',cloze:'sentence',read:'read'};
const priority=skill=>Object.hasOwn(modes,skill)?modes[skill]:null;
const grade=id=>id?.[0]==='H'?3:Number(id?.[0])||1;
const bands={read:[1,2,3,5,6],words:[1,2,3,4,5,6]};
const track=skill=>priority(skill)==='sentence'?'read':priority(skill);
function directive(active){
 if(!active?.adoptedAt||!Number.isInteger(active.revision)||active.revision<1||!/^\d{4}-\d\d-\d\d$/.test(active.sessionDate))return null;
 const {planId,revision,sessionDate}=active;
 const focus=Object.values(modes).find(k=>planId==='nightly-'+sessionDate+'-zh-'+k);
 return focus?{planId,revision,sessionDate,focus}:null;
}
const same=(a,b)=>!!a&&!!b&&a.planId===b.planId&&a.revision===b.revision&&a.sessionDate===b.sessionDate;
function stage(d,dictation){
 if(dictation)return 'memory';
 // Never infer retention from imported totals. Preserve an experienced writer's starting support.
 const clean=d?.clean??(d?.n>=35?3:d?.n>=15?2:0);
 return clean>=3?'memory':clean>=2?'light':'trace';
}
const retained=d=>!!d?.retainedAt&&d.retainedAt<=d.last;
function writing(d,{at,day,hidden,helped,dictation}){
 const independent=hidden&&!helped;
 const delayed=!!(dictation&&d.anchor&&d.anchorDay!==day&&at-d.anchor>=DAY&&at-d.last>=DAY&&d.due<=at);
 const clean=(d.clean??(d.n>=35?3:d.n>=15?2:0));
 d.clean=helped?0:independent?3:Math.min(3,clean+1);
 d.last=at;
 if(independent){
   if(delayed)d.retainedAt=at;
   d.level=delayed?Math.min(5,(d.level||1)+1):1;
   d.anchor=at;d.anchorDay=day;
   d.due=at+[1,3,7,14,28][d.level-1]*DAY;
   d.lapses=0;
 }else{
   d.anchor=0;d.anchorDay='';d.level=0;
   if(helped){d.retainedAt=0;d.lapses=Math.min(10,(d.lapses||0)+1);}
   d.due=at+(helped?RETRY:DAY);
 }
 return {independent,delayed,retained:delayed&&independent};
}
function due(chars,eligible,now){
 return Object.keys(chars).filter(c=>eligible.has(c)&&chars[c].due>0&&chars[c].due<=now)
   .sort((a,b)=>(chars[b].lapses||0)-(chars[a].lapses||0)||chars[a].due-chars[b].due);
}
function nextUnit(units,start,chars){
 let i=Math.max(0,units.findIndex(u=>u.id===start));
 while(i<units.length-1&&[...units[i].w].every(c=>retained(chars[c])))i++;
 return units[i];
}
function focus(u,chars,now){
 const need=[...u.w].filter(c=>!retained(chars[c])&&!(chars[c]?.anchor&&chars[c].due>now));
 // Protect delayed probes from same-day massed rehearsal. Use language work while waiting.
 const pool=need.slice(0,4);
 return pool.sort((a,b)=>(chars[a]?.last||0)-(chars[b]?.last||0))[0]||null;
}
function band(S,key){
 const allowed=bands[key],base=grade(S.unit);
 const current=S.lanes?.[key]?.level;
 return allowed.includes(current)?current:allowed.filter(n=>n<=base).at(-1);
}
function showPinyin(S,skill){
 if(S.showPinyin===false)return false;
 const recent=S.history.filter(x=>priority(x.skill)===priority(skill)&&x.skill!=='dictate').slice(-3);
 // An error restores support; two clean attempts fade it. The learner can always request a hint.
 return recent.length<2||!recent.slice(-2).every(x=>x.first&&!x.revealed&&!x.audio);
}
function observe(S,x){
 const key=track(x.skill);
 if(!bands[key]||!x.daily||x.grade!==band(S,key))return;
 const levels=bands[key],i=levels.indexOf(x.grade);
 S.lanes??={};
 const lane=S.lanes[key]??={level:x.grade,sample:[]};
 const item=x.skill+':'+x.topic;
 const prior=lane.sample.find(t=>t.item===item);
 const check=prior?.independent&&x.day!==prior.day&&x.at-prior.at>=DAY;
 x.delayed=!!check;
 if(check&&x.independent&&(key!=='read'||x.skill==='read'))lane.checkedAt=x.at;
 if(!x.independent)delete lane.checkedAt;
 const sample=lane.sample.filter(t=>t.item!==item);
 sample.push({item,at:x.at,day:x.day,first:x.first,independent:x.independent,changed:!lane.sample.slice(-3).some(t=>t.item===item),skill:x.skill});
 lane.sample=sample.slice(-8);
 const last=lane.sample.slice(-3);
 const struggling=last.filter(t=>!t.first).length>=2;
 // Different prompts, across days, including a genuinely new application.
 // A sentence drill alone cannot advance passage comprehension.
 const ready=last.length===3&&last.every(t=>t.independent)&&last.at(-1).changed&&
   lane.checkedAt&&x.at>lane.checkedAt&&x.at-lane.checkedAt<=7*DAY&&
   (key!=='read'||last.filter(t=>t.skill==='read').length>=2);
 const level=levels[i+(struggling?-1:ready?1:0)];
 if(level&&level!==lane.level){lane.level=level;lane.sample=[];lane.changedAt=x.at;delete lane.checkedAt;}
}
function recentMisses(history,skill){
 const rows=history.filter(x=>priority(x.skill)===priority(skill)).slice(-8);
 let score=0;
 for(const r of rows)score=Math.max(0,score+(!r.first?2:r.independent?-2:0));
 return score;
}
function sequence(history,plan,hasDue,hasWriting,essay){
 const skills=['word','tone','cloze','read'];
 if(hasWriting)skills.unshift('write');
 const weight=s=>(priority(s)===plan?.focus?100:0)+recentMisses(history,s);
 skills.sort((a,b)=>weight(b)-weight(a));
 if(hasDue)skills.unshift('dictate');
 if(essay)skills.push('essay');
 return skills;
}
// Rotate distinct, level-appropriate material. Space a missed item before testing it again.
function select(items,history,skill,now,lane){
 // Probe an earlier success without hints, then rotate to different content.
 const probe=lane?.sample?.find(t=>t.independent&&t.skill===skill&&now-t.at>=DAY&&items.includes(t.item.slice(t.skill.length+1)));
 if(probe&&!lane.checkedAt)return probe.item.slice(skill.length+1);
 const seen=new Map(),misses=new Map();
 for(const h of history){
   if(priority(h.skill)!==priority(skill))continue;
   seen.set(h.topic,h.at);
   if(!h.first)misses.set(h.topic,(misses.get(h.topic)||0)+1);
   else if(h.independent)misses.delete(h.topic);
 }
 const score=id=>{
   if(!seen.has(id))return 0;
   const age=now-seen.get(id);
   if(misses.has(id)&&age>=RETRY)return -10-misses.get(id);
   return 1+seen.get(id)/Math.max(1,now);
 };
 return [...items].sort((a,b)=>score(a)-score(b))[0];
}
function summary(S,plan){
 return {version:1,goal:'P6 Chinese B',targetMonth:'2027-09',reading:band(S,'read'),vocabulary:band(S,'words'),
   retained:Object.values(S.chars).filter(retained).length,
   priority:sequence(S.history,null,false,true,false).map(priority)[0],
   active:plan,linked:plan&&same(S.lastChineseLink,plan)?S.lastChineseLink:null};
}
const api={priority,grade,directive,same,stage,retained,writing,due,nextUnit,focus,band,showPinyin,observe,sequence,select,summary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MochiChineseAdaptive=api;
})(globalThis);
