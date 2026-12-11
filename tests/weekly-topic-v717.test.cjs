// v7.17: one new topic a week, number topics first, taking turns with other practice.
// All learner data here is synthetic.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
globalThis.window=globalThis;
const M=require('../entrance-core.js'),S=require('../science-path-core.js');
const DAY=864e5,WED=new Date(2026,11,9,10).getTime(); // a Wednesday morning, local time
function teach(E,d,id,t){for(let i=0;i<3;i++)E.visit(d,id,i,t);E.concept(d,id,E.unit(id).check[2],t);E.complete(d,id,t);}
function solve(E,d,id,t,ok=true){E.finishPractice(d);const v=E.startPractice(d,id,{phase:'apply',now:t});assert.ok(v,'a question is available for '+id);E.touchDraft(d,{answer:ok?E.question(v).answerLabel:'999999',working:'my working 2 × 3 = 6'},t);assert.ok(E.respond(d,t).ok);E.finishPractice(d);return v;}

test('the week’s new topic is a number topic first, never a contest or other-school unit',()=>{
 const d=M.fresh(),w=M.weeklyTopic(d,WED);
 assert.equal(w.strand,'number');assert.equal(w.taught,false);assert.equal(w.begunThisWeek,false);assert.equal(w.weekOf,'2026-12-07','weeks start on Monday');
 const seen=new Set();for(let i=0;i<60;i++){const x=M.weeklyTopic(d,WED);if(!x)break;seen.add(x.unit);teach(M,d,x.unit,WED-30*DAY);
  // two independent solutions take it out of the pool
  solve(M,d,x.unit,WED-20*DAY-i*1000);solve(M,d,x.unit,WED-19*DAY-i*1000);}
 assert.ok(seen.size>20,'it keeps moving through the topics');
 assert.ok(![...seen].some(id=>M.unit(id).contest||id.startsWith('hcis-')));
 const order=[...seen].map(id=>M.unit(id).strand);assert.ok(order.lastIndexOf('number')<order.indexOf('algebra')||order.indexOf('algebra')<0,'number topics come before algebra ones');
});

test('a topic begun this week stays the week’s topic until it has two independent solutions',()=>{
 const d=M.fresh(),first=M.weeklyTopic(d,WED).unit;
 const other=M.D.units.find(u=>u.strand==='algebra'&&!u.contest).id;teach(M,d,other,WED);solve(M,d,other,WED+1000,false);
 assert.equal(M.weeklyTopic(d,WED+2000).unit,other,'what she started on Wednesday is this week’s topic');assert.equal(M.weeklyTopic(d,WED+2000).begunThisWeek,true);
 solve(M,d,other,WED+DAY);assert.equal(M.weeklyTopic(d,WED+DAY+1000).unit,other,'one solution is not enough');
 solve(M,d,other,WED+2*DAY);assert.notEqual(M.weeklyTopic(d,WED+2*DAY+1000).unit,other,'after two, the next topic takes over');
 assert.equal(M.weeklyTopic(d,WED+2*DAY+1000).unit,first);
});

test('an unfinished topic carries into the next week before a brand-new one starts',()=>{
 const d=M.fresh(),other=M.D.units.find(u=>u.strand==='geometry'&&!u.contest&&!u.bridge&&u.prerequisites.length===0)?.id||M.D.units.find(u=>u.strand==='geometry'&&!u.contest).id;
 teach(M,d,other,WED);solve(M,d,other,WED+1000);
 const next=M.weeklyTopic(d,WED+6*DAY);assert.equal(next.weekOf,'2026-12-14');assert.equal(next.begunThisWeek,false);
 if(M.unit(other).prerequisites.every(p=>M.evidence(d,p,WED+6*DAY).apply>=1))assert.equal(next.unit,other);
});

test('each day the new topic goes first, then takes turns with other practice',()=>{
 const d=M.fresh(),t=WED;teach(M,d,'percent',t-40*DAY);solve(M,d,'percent',t-30*DAY);
 const w=M.weeklyTopic(d,t).unit,r1=M.recommend({entrance:d},t);
 assert.equal(r1.weekly,true);assert.equal(r1.unit,w);assert.equal(r1.kind,'learn');assert.match(r1.reason,/This week’s new topic/);
 teach(M,d,w,t+1000);const r2=M.recommend({entrance:d},t+2000);assert.deepEqual([r2.kind,r2.unit,r2.weekly],['practice',w,true]);
 solve(M,d,w,t+3000,false);
 const r3=M.recommend({entrance:d},t+4000);assert.ok(!r3.weekly,'after one new-topic question, other work has its turn');
 solve(M,d,'percent',t+5000);
 const r4=M.recommend({entrance:d},t+6000);assert.equal(r4.weekly,true,'then the new topic again');assert.equal(r4.unit,M.weeklyTopic(d,t+6000).unit);
 assert.equal(M.report(d,t+6000).weeklyTopic.unit,M.weeklyTopic(d,t+6000).unit,'shown in the pathway report');
});

test('the rule is in the shared engine, documented and in the release notes',()=>{
 assert.equal(typeof S.weeklyTopic,'function','the rule lives in the shared engine');
 const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
 assert.match(src('docs/WEEKLY_TOPIC_V717.md'),/one new topic a week/i);assert.match(src('CHANGELOG.md'),/7\.17\.0/);
});
