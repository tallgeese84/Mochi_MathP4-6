// v7.16: pace, sureness and an AI guess that the app checks by arithmetic before showing it.
// All learner data here is synthetic.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
globalThis.window=globalThis;
require('../tutor-guard.js');const M=require('../entrance-core.js'),S=require('../science-path-core.js'),P=require('../tutor-pilot-core.js');
const T=require('../thinking-core.js'),U=require('../thinking-ui.js');
const DAY=864e5,src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function teach(E,d,id,t){for(let i=0;i<3;i++)E.visit(d,id,i,t);E.concept(d,id,E.unit(id).check[2],t);E.complete(d,id,t);}
// One practice question with a chosen first answer; returns the draft and attempt.
function answer(E,d,unit,form,seed,ans,{working='avg of the two speeds',now=Date.now()}={}){
 E.finishPractice(d);const v=E.startPractice(d,unit,{phase:'apply',form,seed,now});E.touchDraft(d,{answer:typeof ans==='function'?ans(E.question(v)):ans,working},now);
 const r=E.respond(d,now);assert.ok(r.ok,r.reason);return {v,a:r.attempt,q:E.question(v)};
}
const roundTrip=()=>{for(let seed=1;seed<400;seed++){const q=M.B.make('motion',1,seed);if(!q.structure&&q.params?.leg&&(q.params.a+q.params.b)/2!==q.answer)return q;}throw Error('no round trip');};

test('a guess is kept only when its sum, built from the question’s numbers, gives exactly her answer',()=>{
 const q=roundTrip(),{a,b,leg}=q.params,hers=String((a+b)/2);
 assert.equal(T.verify(M.B,q,hers,`(${a}+${b})/2`),true,'averaging the two speeds reproduces her answer');
 assert.equal(T.verify(M.B,q,hers,`(${a} + ${b}) ÷ 2`),true,'÷ and spaces are fine');
 assert.equal(T.verify(M.B,q,hers,`${a}-${b}`),false,'a sum that gives a different number');
 assert.equal(T.verify(M.B,q,hers,`${(a+b)/2}*1`)&&!q.text.includes(String((a+b)/2)),false,'her answer restated is not a method');
 assert.equal(T.verify(M.B,q,hers,`(${a+1}+${b-1})/2`),false,'numbers that are not in the question');
 assert.equal(T.verify(M.B,q,hers,hers),false,'no operation at all');
 assert.equal(T.verify(M.B,q,q.answerLabel,`2*${a}*${b}/(${a}+${b})`),false,'never the correct method');
 assert.equal(T.verify(M.B,q,hers,`(${a}+${b})/2; alert(1)`),false,'only arithmetic is read');
 // Answers in terms of π: the curved part alone, with the straight edge left out.
 const semi=M.B.make('circles',0,7),r=semi.params.radius;
 assert.equal(T.verify(M.B,semi,`${r}π`,`${r}*pi`),true);assert.equal(T.verify(M.B,semi,`${r}π`,`2*${r}+${r}*pi`),false,'that is the right answer');
 assert.equal(T.pretty(`(${a}+${b})/2`),`(${a} + ${b}) ÷ 2`);
});

test('the AI reply is parsed strictly: wrong shape, an unverified sum or a leaked answer all drop the guess',()=>{
 const q=roundTrip(),{a,b}=q.params,hers=String((a+b)/2),E=M;
 const ok={kind:'averaged',method:'added the two speeds and halved them.',sum:`(${a}+${b})/2`,ifYes:'The two legs take different times. Which leg takes longer?'};
 const g=T.guessParse('```json\n'+JSON.stringify(ok)+'\n```',E,q,hers);
 assert.deepEqual(g,{kind:'averaged',method:'added the two speeds and halved them',sum:`(${a} + ${b}) ÷ 2`,ifYes:ok.ifYes});
 assert.equal(T.guessParse(JSON.stringify({...ok,sum:`${a}+${b}`}),E,q,hers),null,'sum does not give her answer');
 assert.equal(T.guessParse(JSON.stringify({...ok,kind:'lazy'}),E,q,hers),null,'unknown kind');
 assert.equal(T.guessParse(JSON.stringify({kind:'other',method:'',sum:'',ifYes:''}),E,q,hers),null,'the model may decline');
 assert.equal(T.guessParse(JSON.stringify({...ok,ifYes:`The answer is ${q.answerLabel} km/h.`}),E,q,hers),null,'next step leaks the answer');
 assert.equal(T.guessParse('I think she averaged.',E,q,hers),null);assert.equal(T.guessParse(null,E,q,hers),null);
});

test('the guess runs once per question on a first wrong numeric Maths answer, with a ceiling and the grown-up switch',()=>{
 const now=Date.now(),d=M.fresh();teach(M,d,'motion',now-20*DAY);const q=roundTrip(),{a,b}=q.params;
 M.startPractice(d,'motion',{phase:'apply',form:1,seed:q.seed,now});assert.equal(T.guessGate('maths',M,d,now),'NOT_FIRST_INCORRECT','nothing before an answer');
 const {v}=answer(M,d,'motion',1,q.seed,String((a+b)/2),{now});
 assert.equal(T.guessGate('maths',M,d,now),'READY');assert.equal(T.guessGate('science',M,d,now),'NOT_MATHS');
 const p=T.guessPrompt(M,d,v,q,d.attempts.at(-1),now);assert.match(p.system,/avg of the two speeds/);assert.ok(!p.system.includes(q.steps.at(-1)),'the closing steps and the answer are not sent');
 T.note(d,v.id,{at:now,guess:{at:now,state:'asked'}},now);assert.equal(T.guessGate('maths',M,d,now),'ALREADY_ASKED');
 P.setAuto(d,false,now);assert.equal(T.guessGate('maths',M,d,now),'PAUSED_BY_PARENT');P.setAuto(d,true,now+1);
 const d2=M.fresh();teach(M,d2,'motion',now-20*DAY);answer(M,d2,'motion',1,q.seed,String((a+b)/2),{now});
 for(let i=0;i<T.DX_DAILY;i++)T.note(d2,'ep-fake-'+i,{at:now,guess:{at:now,state:'none'}},now);
 assert.equal(T.guessGate('maths',M,d2,now),'DAILY_LIMIT');assert.equal(T.guessGate('maths',M,d2,now+DAY),'READY','a new day');
 const d3=M.fresh();teach(M,d3,'motion',now-20*DAY);answer(M,d3,'motion',1,q.seed,q.answerLabel,{now});assert.equal(T.guessGate('maths',M,d3,now),'NOT_FIRST_INCORRECT','a right answer is left alone');
});

test('the screen flow: time and sureness are noted, Mochi asks, and her Yes or No is saved',async()=>{
 const now=Date.now(),d=M.fresh();teach(M,d,'motion',now-20*DAY);const q=roundTrip(),{a,b}=q.params;
 M.finishPractice(d);const v=M.startPractice(d,'motion',{phase:'apply',form:1,seed:q.seed,now});
 assert.match(U.sureChips('maths',d),/How sure are you\?[\s\S]*data-th-sure="sure"[\s\S]*data-th-sure="unsure"/);
 U.card('maths',M,d,{data:()=>d,persist(){},refresh(){}});U._sure.set(v.id,'sure');
 M.touchDraft(d,{answer:String((a+b)/2),working:'(a+b)/2'},now);const snap=U.before('maths',M,d);snap.ms=4200;
 const result=M.respond(d,now);U.after('maths',M,d,snap,result);
 assert.deepEqual({ms:T.notes(d)[v.id].ms,sure:T.notes(d)[v.id].sure},{ms:4200,sure:'sure'});
 assert.equal(U.sureChips('maths',d),'','only before the first check');
 assert.match(U.card('maths',M,d),/quick answer/,'a very quick wrong answer gets a read-again line');
 let calls=0,saved=0;globalThis.netReady=()=>true;
 globalThis.callModel=async o=>{calls++;assert.match(o.system,/exactly these keys: kind, method, sum, ifYes/);return JSON.stringify({kind:'averaged',method:'added the two speeds and halved them',sum:`(${a}+${b})/2`,ifYes:'Each leg takes a different time. Which one is longer?'});};
 assert.equal(await U.diagnose('maths',M,d,()=>saved++,()=>{}),true);assert.equal(calls,1);assert.ok(saved>=2);
 const html=U.card('maths',M,d);assert.match(html,/Mochi’s guess:<\/strong> you added the two speeds and halved them\. Is that what you did\?/);assert.match(html,/data-th-guess="yes"[\s\S]*data-th-guess="no"/);assert.ok(!html.includes('Each leg takes'),'the next step waits for her Yes');
 assert.equal(await U.diagnose('maths',M,d,()=>{},()=>{}),false,'once per question');assert.equal(calls,1);
 const g=T.notes(d)[v.id].guess;T.note(d,v.id,{guess:{...g,confirmed:'yes',confirmedAt:now+5}},now+5);
 assert.match(U.card('maths',M,d),/Each leg takes a different time/);
 assert.equal(d.attempts.at(-1).independent,false);assert.equal(d.attempts.at(-1).firstCorrect,false,'marks are untouched');
 // A reply that fails the check shows nothing at all.
 const d2=M.fresh();teach(M,d2,'motion',now-20*DAY);answer(M,d2,'motion',1,q.seed,String((a+b)/2),{now});
 globalThis.callModel=async()=>JSON.stringify({kind:'averaged',method:'did something',sum:'1+1',ifYes:'Try again?'});
 assert.equal(await U.diagnose('maths',M,d2,()=>{},()=>{}),false);assert.ok(!/th-guess/.test(U.card('maths',M,d2)));
 globalThis.netReady=()=>false;const d3=M.fresh();teach(M,d3,'motion',now-20*DAY);answer(M,d3,'motion',1,q.seed,String((a+b)/2),{now});
 assert.equal(await U.diagnose('maths',M,d3,()=>{},()=>{}),false,'offline: no call, no note');assert.equal(T.notes(d3)[d3.draft.id]?.guess,undefined);
});

test('pace compares with her own usual time, and the summary counts what she confirmed',()=>{
 const now=Date.now(),d=M.fresh();teach(M,d,'motion',now-30*DAY);teach(M,d,'rates',now-30*DAY);const q=roundTrip(),{a,b}=q.params;
 // Five right first answers at about a minute each set her usual pace.
 for(let i=0;i<5;i++){const r=answer(M,d,'rates',1,500+i,q=>q.answerLabel,{now:now-(10-i)*DAY});T.note(d,r.a.id,{at:r.a.at,ms:60000+i*1000});}
 assert.equal(T.usual(d,1,now),62000);
 const mk=(seed,ms,sure,confirmed,t)=>{const r=answer(M,d,'motion',1,seed,q=>String((q.params.a+q.params.b)/2),{now:t});T.note(d,r.a.id,{at:t,ms,...(sure?{sure}:{}),guess:{at:t,state:'shown',kind:'averaged',method:'added the two speeds and halved them',sum:'x',ifYes:'y',confirmed}},t);return r.a;};
 const seeds=[];for(let s=1;seeds.length<3;s++){const x=M.B.make('motion',1,s);if(!x.structure&&(x.params.a+x.params.b)/2!==x.answer)seeds.push(s);}
 const fast=mk(seeds[0],9000,'sure','yes',now-3*DAY),slow=mk(seeds[1],400000,'','yes',now-2*DAY),mid=mk(seeds[2],70000,'sure','no',now-DAY);
 assert.equal(T.pace(d,fast,now),'fast');assert.equal(T.pace(d,slow,now),'slow');assert.equal(T.pace(d,mid,now),'steady');
 assert.match(T.cue(d,mid,now),/felt sure/);assert.match(T.cue(d,slow,now),/real thought/);
 const u=T.report(M,d,now).units.find(x=>x.unit==='motion');
 assert.deepEqual({w:u.firstWrong,f:u.fastWrong,s:u.slowWrong,sure:u.sureWrong},{w:3,f:1,s:1,sure:2});
 assert.deepEqual(u.patterns.map(p=>[p.kind,p.matched,p.confirmed,p.denied]),[['averaged',3,2,1]]);assert.deepEqual(u.recurring,['averaged']);
 const ai=T.forAI(M,d,'motion',now);assert.equal(ai.mistakesSheConfirmed[0].timesSheConfirmed,2);assert.equal(ai.feltSureButWrong,2);assert.match(ai.limits,/not a fixed label/);
 assert.equal(T.forAI(M,d,'rates',now),null,'nothing to say about a topic with no wrong first answers');
 assert.equal(M.report(d,now).thinking.units[0].unit,'motion','included in the pathway report and export');
 assert.match(U.parent('maths',M,d),/How she is thinking[\s\S]*<strong>averaged numbers[\s\S]*2 said yes, 1 said no/);
 assert.match(U.parent('science',S,S.fresh()),/No notes yet/);
});

test('notes are validated, merged across tablets and never added to old records',()=>{
 const now=Date.now(),d=M.fresh();assert.equal('thinking' in M.validate(d),false,'records without notes stay as they were');
 teach(M,d,'motion',now-20*DAY);const q=roundTrip(),{a,b}=q.params,{v}=answer(M,d,'motion',1,q.seed,String((a+b)/2),{now});
 T.note(d,v.id,{at:now,ms:99999999,sure:'maybe',guess:{at:now,state:'shown',kind:'nonsense',method:'x'}},now);
 assert.deepEqual(T.notes(d)[v.id],{at:now,updatedAt:now,ms:3600000,guess:{at:now,state:'none'}},'bad values are clamped or dropped');
 assert.deepEqual(T.validate({notes:{__proto__:{at:1},ok:{at:5,ms:2000}}}).notes,{ok:{at:5,updatedAt:5,ms:2000}});
 const shown={at:now,state:'shown',kind:'averaged',method:'added and halved',sum:'(60 + 40) ÷ 2',ifYes:'Which leg is longer?',confirmed:'yes',confirmedAt:now+9};
 const A=JSON.parse(JSON.stringify(d)),B=JSON.parse(JSON.stringify(d));
 T.note(A,v.id,{guess:shown,sure:'sure'},now+10);T.note(B,v.id,{guess:{at:now,state:'asked'},ms:5000},now+20);
 const merged=M.merge(A,B).thinking.notes[v.id];
 assert.equal(merged.guess.confirmed,'yes','her Yes survives a later edit on another tablet');assert.equal(merged.sure,'sure');assert.equal(merged.ms,5000);
 assert.deepEqual(M.validate(M.merge(A,B)).thinking,M.merge(A,B).thinking,'stable through save and load');
});

test('the app loads the new files in order, raises the automatic hint cap to ten and documents the change',()=>{
 const html=src('index.html'),at=n=>html.indexOf(n);
 assert.ok(at('thinking-core.js')>0&&at('thinking-core.js')<at('path-core.js')&&at('thinking-ui.js')>at('thinking-core.js')&&at('thinking-ui.js')<at('entrance-ui.js'));
 assert.ok(src('sw.js').includes('thinking-core.js')&&src('sw.js').includes('thinking-ui.js'),'cached for offline use');
 assert.equal(P.AUTO_DAILY_LIMIT,10);assert.equal(require('../tutor-nudge.js').LIMIT,10);assert.equal(T.DX_DAILY,20);
 for(const f of ['entrance-ui.js','science-path-ui.js'])assert.match(src(f),/MochiThinkingUI\?\.before[\s\S]*MochiThinkingUI\?\.after/);
 assert.match(src('entrance-ui.js'),/MochiThinkingUI\?\.diagnose\('maths'/);assert.ok(!/MochiThinkingUI\?\.diagnose/.test(src('science-path-ui.js')),'Science answers cannot be checked by arithmetic yet');
 assert.match(src('docs/THINKING_V716.md'),/checked by arithmetic/i);
});
