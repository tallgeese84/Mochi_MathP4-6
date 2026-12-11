// v7.18: reserve challenge questions for topics whose ordinary challenge questions were all used.
// All learner data here is synthetic.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
globalThis.window=globalThis;
const S=require('../science-path-core.js'),M=require('../entrance-core.js');
const DAY=864e5,src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const SCI=['circuits','water','sx-cells','sx-waves','sx-chem'];
function teach(E,d,id,t){for(let i=0;i<3;i++)E.visit(d,id,i,t);E.concept(d,id,E.unit(id).check[2],t);E.complete(d,id,t);}
const right=(E,q)=>q.kind==='numeric'?String(q.value):typeof q.answer==='string'?q.answer:E.B===M.B?String(q.answer):q.answer;
// Mark every ordinary question of a form as seen, as if she had met them all.
function useUp(E,d,id,form,t){for(let s=0;s<1500;s++){const q=E.B.make(id,form,(s*2654435761)>>>0);d.seen[q.fingerprint]=t;}for(let s=0;s<800;s++){const q=E.B.make(id,form,(parseInt(E.B.hash(id+':x:'+s),36))>>>0);d.seen[q.fingerprint]=t;}}

test('the default revisions and every past question are unchanged',()=>{
 assert.equal(S.B.REV,3);assert.equal(S.B.RESERVE,4);assert.equal(M.B.REV,4);assert.equal(M.B.RESERVE,5);
 for(const id of SCI)for(let s=0;s<60;s++){const seed=(s*2654435761)>>>0;assert.equal(S.B.make(id,2,seed).fingerprint,S.B.make(id,2,seed,3).fingerprint);assert.notEqual(S.B.make(id,2,seed,4).fingerprint,S.B.make(id,2,seed,3).fingerprint);}
 for(let s=0;s<60;s++){const seed=(s*2654435761)>>>0;assert.equal(M.B.make('decomposition',2,seed).fingerprint,M.B.make('decomposition',2,seed,4).fingerprint);assert.equal(M.B.make('ratios',2,seed,5).fingerprint,M.B.make('ratios',2,seed,4).fingerprint,'other topics have no reserve');}
 assert.equal(S.B.hasReserve('water',2),true);assert.equal(S.B.hasReserve('water',1),false);assert.equal(S.B.hasReserve('heat',2),false);assert.equal(M.B.hasReserve('decomposition',2),true);assert.equal(M.B.hasReserve('ratios',2),false);
});

test('every reserve Science question is well formed, automatically marked and has enough variety',()=>{
 for(const id of SCI){const seen=new Map();
  for(let s=0;s<600;s++){const q=S.B.make(id,2,(s*2654435761)>>>0,4);seen.set(q.fingerprint,q);
   assert.notEqual(q.kind,'written','no reserve question waits for a grown-up to mark it');assert.ok(q.text.length>40&&q.steps.length>=2,id);
   assert.equal(S.B.mark(q,right(S,q)),true,id+': the reference answer is accepted');
   if(q.options){assert.equal(new Set(q.options).size,4);assert.equal(new Set(q.reasons).size,3);assert.ok(q.options.includes(q.answerLabel));
    const others=q.options.filter(o=>o!==q.answerLabel);assert.ok(q.answerLabel.length<=Math.max(...others.map(o=>o.length))+10,id+': the right option is not conspicuously the longest: '+q.answerLabel);
    const wrong='c'+((+q.answer.slice(1,2)+1)%4)+':'+q.answer.split(':')[1];assert.equal(S.B.mark(q,wrong),false);}
   if(q.statements){assert.equal(q.statements.length,3);assert.match(q.answer,/^s[01]{3}:r\d$/);}
   if(q.kind==='numeric'){assert.ok(Number.isFinite(q.value)&&q.value>0);assert.equal(S.B.mark(q,String(q.value*2)),false);}}
  assert.ok(seen.size>=15,`${id} has ${seen.size} distinct reserve challenge questions`);}
});

test('reserve Science numbers follow from the givens',()=>{
 for(let s=0;s<400;s++){const seed=(s*2654435761)>>>0;
  let q=S.B.make('sx-waves',2,seed,4),m;
  if((m=q.text.match(/echo ([\d.]+) s later/)))assert.ok(Math.abs(q.value-340*m[1]/2)<1e-6);
  if((m=q.text.match(/Thunder is heard (\d+) s after/)))assert.equal(q.value,340*m[1]);
  if((m=q.text.match(/times (\d+) complete swings of a pendulum and gets ([\d.]+) s/)))assert.ok(Math.abs(q.value-m[2]/m[1])<1e-6);
  if((m=q.text.match(/makes (\d+) complete vibrations in (\d+) s/)))assert.equal(q.value,m[1]/m[2]);
  q=S.B.make('water',2,seed,4);if((m=q.text.match(/holds (\d+) g of water\. After (\d+) hours in \w+ air it holds (\d+) g/)))assert.equal(q.value,(m[1]-m[3])/m[2]);
  q=S.B.make('sx-cells',2,seed,4);
  if((m=q.text.match(/magnified ×(\d+), a cell measures ([\d.]+) mm/)))assert.ok(Math.abs(q.value-m[2]/m[1])<1e-9);
  if((m=q.text.match(/total magnification of ×(\d+) when its ×(\d+) eyepiece/)))assert.equal(q.value,m[1]/m[2]);
  q=S.B.make('circuits',2,seed,4);
  if(q.statements){const rows=Object.fromEntries(q.figure.rows),on=k=>rows['Shared wire']==='closed'&&rows['Branch '+k]==='closed',want=q.statements.map(t=>on(t.match(/Bulb (\w)/)[1])?'1':'0').join('');assert.equal(q.answer.split(':')[0],'s'+want);assert.ok(Object.values(rows).includes('open'),'at least one switch is open');}
 }
});

test('reserve Decomposition answers are recalculated from the question text',()=>{
 const kinds=new Set();
 for(let s=0;s<500;s++){const q=M.B.make('decomposition',2,(s*2654435761)>>>0,5),n=(q.text.match(/\d+/g)||[]).map(Number);kinds.add(q.structure);let want;
  if(q.structure.endsWith('crossing-paths'))want=n[0]*n[1]-n[2]*n[0]-n[2]*n[1]+n[2]*n[2];
  if(q.structure.endsWith('corners-cut'))want=n[0]*n[0]-4*(n[1]*n[1]/2);
  if(q.structure.endsWith('path-inverse')){const [p,area]=n;want=(area-4*p*p)/(4*p);assert.equal((want+2*p)**2-want**2,area);}
  if(q.structure.endsWith('plus-shape'))want=2*n[0]*n[1]-n[2]*n[2];
  if(q.structure.endsWith('slanted-strip')){const [w,h,e]=n;want=w*h-2*(e*h/2);}
  assert.equal(q.answer,want,q.text);assert.ok(Number.isInteger(q.answer)&&q.answer>0);assert.equal(M.B.mark(q,String(q.answer)),true);assert.ok(q.steps.length>=3);}
 assert.equal(kinds.size,5);
});

test('a used-up topic draws on the reserve, the new answer counts as fresh evidence, and it can now be mastered',()=>{
 for(const [E,id] of [[S,'water'],[S,'circuits'],[M,'decomposition']]){
  const now=Date.now(),d=E.fresh();teach(E,d,id,now-40*DAY);useUp(E,d,id,2,now-30*DAY);
  E.B.reserveOff=true;assert.equal(E.practiceChoice(d,id,{phase:'transfer',now}),null,id+': without the reserve nothing fresh is left');E.B.reserveOff=false;
  const pick=E.practiceChoice(d,id,{phase:'transfer',now});assert.ok(pick,id);assert.equal(pick.rev,E.B.RESERVE);assert.equal(pick.seenBefore,false);assert.equal(pick.exhausted,false);
  assert.equal(E.practiceChoice(d,id,{phase:'apply',now}).rev,E.B.REV,'ordinary practice questions are still used first');
  const v=E.startPractice(d,id,{phase:'transfer',now});assert.equal(v.rev,E.B.RESERVE);const q=E.question(v);assert.equal(q.fingerprint,pick.q.fingerprint);
  E.touchDraft(d,{answer:right(E,q),working:'I split the shape into parts I know. 2 × 3 = 6'},now);const r=E.respond(d,now);assert.ok(r.ok,r.reason);
  assert.equal(r.attempt.correct,true);assert.equal(r.attempt.independent,true);assert.equal(r.attempt.rev,E.B.RESERVE);
  const saved=E.validate(JSON.parse(JSON.stringify(d)));assert.equal(saved.attempts.at(-1).rev,E.B.RESERVE,'the revision survives save and load');assert.equal(saved.attempts.at(-1).question,q.text,'and the same question is regenerated');
  E.finishPractice(d);const again=E.practiceChoice(d,id,{phase:'transfer',now:now+1000});assert.ok(again&&again.q.fingerprint!==q.fingerprint,'a different reserve question next time');
 }
});

test('the app loads the reserve file before the Science bank and documents the change',()=>{
 const html=src('index.html');assert.ok(html.indexOf('science-path-rev4.js')>0&&html.indexOf('science-path-rev4.js')<html.indexOf('science-path-bank.js'));
 assert.ok(src('sw.js').includes('science-path-rev4.js'));assert.match(src('docs/RESERVE_BANK_V718.md'),/reserve/i);assert.match(src('CHANGELOG.md'),/7\.18\.0/);
});
