const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../entrance-core'),S=require('../science-path-core'),F=require('../focus-skills'),C=require('../nightly-plan-core'),P=require('../tools/nightly-publication.cjs');
const engines={maths:M,science:S},now=Date.parse('2026-11-29T17:00:00Z'),DAY=86400000;
function plan(t,single=false){const steps=unit=>single?[{kind:'practice',unit,phase:'apply',count:1}]:[{kind:'practice',unit,phase:'guided',count:1},{kind:'practice',unit,phase:'apply',count:2}];
 const subject=t.subject==='maths'?'science':'maths',other=F.targets.find(x=>x.subject===subject);
 const subjects=Object.fromEntries([t,other].map(x=>[x.subject,{focus:x.focus,steps:steps(x.unit)}]));
 return P.prepare({student:'Euna',timeZone:'Asia/Singapore',subjects,validate:P.appValidator('Euna','Asia/Singapore'),sourceExportedAt:'2026-11-29T14:00:00Z',now}).plan;
}
const teach=(E,d,id)=>{for(let i=0;i<3;i++)E.visit(d,id,i,now-10*DAY);E.concept(d,id,E.unit(id).check[2],now-10*DAY);E.complete(d,id,now-10*DAY);};
for(const t of F.targets)test('publisher → deployed relay contract → fresh questions: '+t.key,()=>{
 const p=plan(t),ctx=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../tools/family-drive-mirror.gs'),'utf8'),ctx);ctx.validateNightlyPlan_(p);
 const r=C.fresh(C.validate(p,engines,now),now),E=engines[t.subject],d=E.fresh(),state={[t.subject==='maths'?'entrance':'sciencePath']:d};teach(E,d,t.unit);
 const fps=new Set();
 for(let i=0;i<3;i++){const task=C.next(r,state,t.subject,engines,now);assert.ok(task?.target);const v=E.startPractice(d,t.unit,{...task.target,targeted:true,phase:task.phase,scaffold:task.scaffold,modelled:task.modelled,now});
  const q=E.question(v);assert.equal(F.skill(q),t.key);assert(!fps.has(q.fingerprint));fps.add(q.fingerprint);assert.equal(v.helped,i<2);
  if(i===0){const x=E.B.make(v.unit,v.form,v.exampleSeed,v.rev);assert.equal(F.skill(x),t.key);assert(!fps.has(x.fingerprint));fps.add(x.fingerprint);}
  if(i===2){assert.equal(task.phase,'apply');assert.equal(v.modelled,true);assert.equal(F.learnerPanel(v,q,null,E.B),'');}
  C.bind(r,task,{kind:'practice',unit:t.unit},v);E.touchDraft(d,{answer:q.answerLabel,working:'Compare the given quantities. 2 × 3 = 6'},now+1);assert(E.respond(d,now+2).attempt.correct);E.finishPractice(d);C.settle(r,state,t.subject);
 }
 assert.equal(C.pending(r,t.subject,now),false);const cold=C.next(C.fresh(plan(t,true),now),state,t.subject,engines,now);assert.equal(cold.target.structure,F.code(t.key));assert(!cold.scaffold&&!cold.modelled);
});
test('circle feedback identifies exact π coefficients, and adds the curved and straight edges',()=>{
 const q=M.B.make('circles',1,7,4);assert.equal(F.skill(q),'arc');assert.match(F.circleHint(q,String(q.answer.b),M.B),/factor/);assert.doesNotMatch(F.circleHint(q,'1234',M.B),/right number/);
 const p=M.B.make('circles',1,8,4);assert.equal(F.skill(p),'perimeter');assert(M.B.mark(p,(2*p.params.radius)+'+'+p.params.radius+'pi'));assert(!M.B.mark(p,(2*p.params.radius)+'*'+p.params.radius+'pi'));assert.match(F.learnerPanel({},p,{responses:[{answer:'123'}]},M.B),/Trace the straight edge/);assert(!F.learnerPanel({},p,null,M.B));
 const old=M.B.make('circles',1,8,3);assert.equal(F.skill(old),'arc');assert(!old.text.includes('garden'));
});
test('weekly evidence keeps correction, fresh success, and a different week-later question separate',()=>{
 const d=S.fresh(),t=F.targets.find(x=>x.key==='mass');
 function solve(at,{wrong=false,help=false,wrongOnly=false,modelled=false}={}){const v=S.startPractice(d,t.unit,{phase:'apply',form:t.form,targeted:true,structure:F.code(t.key),modelled,now:at});const q=S.question(v);
  if(wrong||wrongOnly){S.touchDraft(d,{answer:'999'},at+1);S.respond(d,at+2);}
  if(help)S.help(d,false,at+3);
  if(!wrongOnly){S.touchDraft(d,{answer:q.answerLabel},at+4);S.respond(d,at+5);}S.finishPractice(d);
 }
 const row=at=>F.week(S,d,'science',at)[0];solve(now-15*DAY);assert.equal(row(now-8*DAY).delayed,'Due · not attempted');
 solve(now-7*DAY,{wrongOnly:true});assert.equal(row(now-7*DAY+10).delayed,'Missed on first try');
 solve(now,{wrong:true,help:true});let r=row(now+10);assert.equal(r.withHelp,1);assert.equal(r.alone,0);assert.equal(r.firstAnswer.first,'999');assert.notEqual(r.firstAnswer.final,'999');assert.equal(r.delayed,'Missed on first try');
 solve(now+7*DAY);r=row(now+7*DAY+10);assert.equal(r.alone,1);assert.equal(r.delayed,'Solved alone');
 const a=d.attempts.at(-1);d.attempts.push({...a,id:'duplicate',seenBefore:true});assert.equal(row(now+7*DAY+10).alone,1);
 solve(now+14*DAY,{modelled:true});assert.notEqual(row(now+14*DAY+10).delayed,'Solved alone');
 const real=S.report(d,now+14*DAY+10).targetSkillWeek;assert.deepEqual(real,F.week(S,d,'science',now+14*DAY+10));
});
