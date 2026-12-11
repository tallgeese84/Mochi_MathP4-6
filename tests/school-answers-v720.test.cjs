// v7.20 answers the way school marks them: real working, a units method beside algebra,
// three-part written Science answers, school wording.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../entrance-core.js'),S=require('../science-path-core.js'),W=require('../school-methods.js');
const now=Date.UTC(2026,11,11,2),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function teach(X,d,id,t){for(let p=0;p<3;p++)X.visit(d,id,p,t+p);X.concept(d,id,X.unit(id).check[2],t+3);X.complete(d,id,t+4);}
function challenge(working,earlier=[],strokes=[]){
 const d=E.fresh();let t=now;teach(E,d,'ratios',t);
 for(const [i,w] of earlier.entries()){E.finishPractice(d);E.startPractice(d,'ratios',{phase:'apply',seed:50+i,now:t});const q=E.question(d.draft);E.touchDraft(d,{answer:q.answerLabel,working:w},t);E.respond(d,t+1);t+=1000;}
 E.finishPractice(d);const before=d.attempts.length,v=E.startPractice(d,'ratios',{phase:'transfer',seed:9,now:t}),q=E.question(v);
 E.touchDraft(d,{answer:q.answerLabel,working,strokes},t+1);const r=E.respond(d,t+2);return {r,recorded:d.attempts.length-before};
}

test('a challenge question asks for the first line of working, and a stock phrase does not pass',()=>{
 for(const w of ['Use what i know','Use whay i know','Use whatnimknow','Next step: Use what i know Next step: Use what i know','i just know','calculate','Work backwards from the end.']){
  const {r,recorded}=challenge(w);assert.equal(r.ok,false,w);assert.equal(r.method,true);assert.equal(r.stock,true,w);assert.equal(recorded,0,'no attempt and no mistake is recorded');
  assert.match(r.reason,/That line would fit any question/);assert.match(r.reason,/first line of your working for this question/);assert.match(r.reason,/not counted as a mistake/);
 }
 for(const w of ['','idk','26']){const {r,recorded}=challenge(w);assert.equal(r.ok,false,w);assert.equal(r.method,true);assert.equal(!!r.stock,false);assert.equal(recorded,0);assert.match(r.reason,/“3 units = 48”/);}
});

test('real working passes: number sentences, units, a worded reason, or handwriting',()=>{
 for(const w of ['6 units = 48','48/6','2:3 becomes 6:9','1 unit = 11','The red tiles stay the same so I match their units'])assert.equal(challenge(w).r.ok,true,w);
 assert.equal(challenge('',[],[[[0.1,0.1],[0.2,0.2],[0.3,0.25]]]).r.ok,true,'a drawn model counts as working');
});

test('a worded line typed on two earlier questions is treated as a stock phrase; a number sentence never is',()=>{
 const line='Use the given relationship';
 assert.equal(challenge(line).r.ok,true,'the first time it is her working');
 assert.equal(challenge(line,[line]).r.ok,true);
 const third=challenge(line,[line,line]);assert.equal(third.r.ok,false);assert.equal(third.r.stock,true);
 assert.equal(challenge('1 unit = 11',['1 unit = 11','1 unit = 11']).r.ok,true);
});

test('Science nightly reasoning also turns away a stock phrase, with its own wording',()=>{
 const d=S.fresh();teach(S,d,'circuits',now);const l=S.lesson(d,'circuits');
 const v=S.startPractice(d,'circuits',{phase:'apply',seed:4,now});v.nightlyPlan={planId:'p',subject:'science',index:0,step:0};const q=S.question(v);
 assert.notEqual(q.kind,'written');S.touchDraft(d,{answer:q.answer,working:'Use what i know'},now+1);
 const r=S.respond(d,now+2);assert.equal(r.ok,false);assert.equal(r.stock,true);assert.match(r.reason,/one line of your thinking for this question/);assert.doesNotMatch(r.reason,/units = 48/);
 S.touchDraft(d,{working:'The switch on branch A is open so only B has a closed circuit'},now+3);assert.equal(S.respond(d,now+4).ok,true);
});

test('a school method is offered beside every algebra solution in the everyday word-problem topics, and always reaches the same answer',()=>{
 const kinds=new Map();
 for(const id of ['relationships','percent','simultaneous'])for(let f=0;f<4;f++)for(const rev of [E.REV,E.RESERVE||E.REV])for(let i=0;i<150;i++){
  const q=E.B.make(id,f,(i*2654435761+f)>>>0,rev),algebra=/\bLet\b/.test(q.steps.join(' ')),m=W.alt(q),key=id+':'+f+':'+(q.structure||'');
  if(m){assert.ok(algebra,'only beside algebra: '+key);assert.ok(m.steps.length>=3);assert.ok(!/\bLet\b|\b[a-z] ?=/.test(m.steps.join(' ')),'no letters: '+m.steps.join(' '));assert.match(m.steps.at(-1),new RegExp('\\b'+String(q.answerLabel).replace(/[.$]/g,'\\$&')+'\\b'),key);kinds.set(key,(kinds.get(key)||0)+1);}
  else if(algebra)assert.match(key,/order-of-changes/,'algebra solution without a school method: '+key);
 }
 assert.equal(kinds.size,7,[...kinds.keys()].join(', '));
 const ages=E.B.make('simultaneous',2,5,1),m=W.alt(ages);assert.match(ages.text,/years ago, an adult was 5 times/);assert.match(m.name,/age difference never changes/);assert.match(m.steps.at(-1),new RegExp('= '+ages.answer+' years old'));
 const q=E.B.make('simultaneous',1,7,E.REV),html=W.html(q);assert.match(html,/Another way: make one item the same, then compare/);assert.match(html,/Both ways are correct/);
 assert.equal(W.alt({...q,answer:q.answer+1}),null,'never shown if it would disagree with the answer');assert.equal(W.html(E.B.make('angles',0,3,E.REV)),'');
});

test('the school method never changes a question',()=>{
 const src=read('entrance-bank.js');assert.doesNotMatch(src,/MochiSchoolWay|school-methods/);
 const q=E.B.make('percent',3,5,E.REV),copy=JSON.stringify(q);W.alt(q);W.html(q);assert.equal(JSON.stringify(q),copy);
});

test('written Science answers: the newer check finds an idea across neighbouring sentences and inside run-together words',()=>{
 let q=null;for(let seed=1;seed<300&&!q;seed++){const x=S.B.make('changes',2,seed,S.REV);if(x.kind==='written'&&/sugar/.test(x.text))q=x;}
 const hers='Unfortunately that is incorrect the crystals arestill existent just in a different form and is currently mixed into the water particles. Evaporating it should retrieve the crystals back';
 const v2=S.B.parts(q,hers,2),v3=S.B.parts(q,hers,3);
 assert.equal(v2.ideas.filter(Boolean).length,0);assert.deepEqual(q.ideas.filter((_,i)=>v3.ideas[i]).map(x=>x.label),['The solute remains present','Recover the solute by evaporating water']);
 assert.equal(v3.gradingVersion,3);assert.equal(v3.reviewRequired,true,'a grown-up still reviews written answers');
 assert.deepEqual(S.B.ideaReport(q,hers).missing,['Name dissolving as forming a solution','Account for the total mass'],'real gaps are still reported');
 // A misconception is still read one sentence at a time and still blocks the mark.
 const wrong='The sugar melts in the water.\nIt is still there as particles.';assert.ok(S.B.parts(q,wrong,3).contradictions.length>=1);assert.equal(S.B.mark(q,wrong,3),false);
 assert.equal(S.B.mark(q,q.answerLabel,3),true);assert.equal(S.B.mark(q,q.answerLabel,2),true);
});

test('older written answers keep the mark they were given; new ones are stored as version 3 in three lines',()=>{
 const d=S.fresh();teach(S,d,'changes',now);let q=null,v=null;
 for(let seed=1;seed<300&&q?.kind!=='written';seed++){S.finishPractice(d);v=S.startPractice(d,'changes',{phase:'transfer',seed,now});q=S.question(v);}
 const answer='The crystals arestill there.\n\nEvaporating the water leaves them behind.';S.touchDraft(d,{answer},now+1);const r=S.respond(d,now+2);
 assert.equal(r.ok,true);assert.equal(r.attempt.responses[0].gradingVersion,3);assert.equal(r.attempt.responses[0].answer,answer);assert.equal(r.attempt.independent,false,'not independent until reviewed');
 const back=S.validate(JSON.parse(JSON.stringify(d)));assert.equal(back.attempts.at(-1).responses[0].gradingVersion,3);assert.equal(back.attempts.at(-1).responses[0].answer,answer);
 const old=S.record(S.fresh(),{...v,id:'old-one',mode:'practice',at:now-10,responses:[{at:now-1,answer:'the crystals arestill there in the water particles',gradingVersion:2}]});
 assert.equal(old.responses[0].gradingVersion,2);assert.equal(old.components.ideas.filter(Boolean).length,S.B.parts(q,old.responses[0].answer,2).ideas.filter(Boolean).length);
});

test('both pathway tutors are told the school wording, methods and answer structure, and still never the answer',()=>{
 const m=read('entrance-ui.js'),s=read('science-path-ui.js');
 assert.match(m,/const system=\[\.\.\.\(root\.MochiLearning\?\.tutorLanguage\?\[root\.MochiLearning\.tutorLanguage\]:\[\]\),'SCHOOL METHODS: /);assert.match(m,/a bar model, units and parts/);assert.match(m,/never require it/);
 assert.match(s,/const system=\[\.\.\.\(root\.MochiScience\?\.tutorLanguage\?\[root\.MochiScience\.tutorLanguage\]:\[\]\),'SCHOOL ANSWERS: /);assert.match(s,/her answer, the evidence she can see in the question, diagram or data, and the science reason/);
 for(const x of [m,s])assert.match(x,/Do NOT (state the final answer|name the correct conclusion)/);
 assert.match(require('../learning.js').tutorLanguage,/Singapore primary Mathematics terminology and British English/);
});

test('lessons use the school words: set-up, heat, closed circuit, Maths',()=>{
 const lessons=fs.readdirSync(path.join(__dirname,'../course/lessons')).filter(f=>/^s-.*\.md$/.test(f)).map(f=>read('course/lessons/'+f)).join('\n')+JSON.stringify(S.D.units.map(u=>[u.ideas,u.why,u.check]));
 assert.doesNotMatch(lessons,/\bsetup\b/i);assert.doesNotMatch(lessons,/thermal energy/i);assert.match(lessons,/closed circuit/);
 assert.doesNotMatch(read('quest-visuals.js'),/'Math Check/);assert.doesNotMatch(read('course-data.js'),/\bsetup\b|thermal energy/);
});

test('on the real page: the working prompt, the second method and the three-part written answer all work',()=>{
 const {spawnSync}=require('node:child_process');
 const r=spawnSync(process.execPath,[path.join(__dirname,'fixtures/school-page.cjs')],{encoding:'utf8',timeout:25000});
 assert.equal(r.error,undefined,'page check exceeded its deadline');assert.equal(r.status,0,r.stdout+r.stderr);
});
