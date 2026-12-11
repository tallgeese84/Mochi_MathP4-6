// v7.19 circle foundations: radius → circumference → area → parts of circles, before "Curved boundaries".
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../entrance-core.js'),C=require('../circle-bridge.js'),Q=require('../quick-checks.js'),X=require('../ux-kit.js');
const now=Date.UTC(2026,11,9,1),DAY=86400000,IDS=['circ-measure','circ-area','circ-parts'];
function teach(d,id,t){for(let p=0;p<3;p++)E.visit(d,id,p,t+p);E.concept(d,id,E.unit(id).check[2],t+3);E.complete(d,id,t+4);}
function answer(d,id,phase,seed,t,wrong=false){E.finishPractice(d);const v=E.startPractice(d,id,{phase,seed,now:t}),q=E.question(v);
 E.touchDraft(d,{answer:wrong?'99999':q.answerLabel,working:'Radius first, then π. 2 × 3 = 6'},t+1);const r=E.respond(d,t+2);
 if(wrong){E.touchDraft(d,{answer:q.answerLabel},t+3);E.respond(d,t+4);}E.finishPractice(d);return r.attempt;}
function pass(d,id,t){teach(d,id,t);answer(d,id,'apply',3,t+10);answer(d,id,'apply',2654435761,t+20);answer(d,id,'transfer',120,t+30);}
function struggle(d,t){teach(d,'circles',t);answer(d,'circles','apply',11,t+10,true);answer(d,'circles','apply',12,t+20,true);}

test('three circle foundations are added at the end, so every earlier unit keeps its place, and stay out of mock papers',()=>{
 const ids=E.D.units.map(u=>u.id);assert.deepEqual(ids.slice(-3),IDS);
 assert.equal(ids.indexOf('circles'),10);assert.equal(new Set(ids).size,ids.length);
 for(const id of IDS){const u=E.unit(id);assert.equal(u.bridge,true);assert.equal(u.microBridge,true);assert.equal(u.before,'circles');assert.equal(u.strand,'geometry');
  assert.equal(u.ideas.length,4);assert.equal(u.check.length,E.unit('circles').check.length);assert.ok(u.why.length>20);}
 for(const p of E.paperDefinitions)for(const q of E.paperQuestions(p.id))assert.ok(!q.unit.startsWith('circ-'),p.id+' uses '+q.unit);
});

test('the skill map shows the foundations just before Circles',()=>{
 const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}};
 try{const html=X.trail('ep',E,E.fresh(),'geometry','circ-measure',now),order=[...html.matchAll(/data-unit="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(order.slice(order.indexOf('circ-measure'),order.indexOf('circ-measure')+4),[...IDS,'circles']);
 }finally{delete globalThis.localStorage;}
});

test('every circle question type is made, marked and drawn correctly',()=>{
 const kinds=new Set();
 for(const id of IDS)for(let form=0;form<4;form++)for(let i=0;i<60;i++){
  const q=E.B.make(id,form,(i*2654435761+form)>>>0,E.REV);kinds.add(q.structure);
  assert.match(q.structure,/^pb3:circ-(measure|area|parts):[a-z0-9-]+$/);assert.ok(E.B.mark(q,q.answerLabel),q.text);
  if(typeof q.answer==='object'){assert.ok(/π/.test(q.answerLabel));assert.equal(E.B.mark(q,String(q.answer.a+q.answer.b*3.14)),false,'a decimal is not the exact answer');}
  assert.ok(!/NaN|undefined/.test(q.text+q.answerLabel));
  if(q.figure){const svg=E.F?E.F.diagram(q.figure,q.id):C.diagram(q.figure,q.id);assert.match(svg,/role="img"/);assert.match(svg,/<title[ >]/);assert.ok(!/NaN/.test(svg));}
 }
 assert.equal(kinds.size,29,'9 radius-and-circumference, 8 area and 12 semicircle-and-quarter types');
});

test('a learner who is managing circles goes straight to it; once circles goes wrong, the foundations come first, in order',()=>{
 const d=E.fresh();teach(d,'circles',now-5*DAY);
 assert.equal(C.weak(E,d,now),false);assert.equal(E.prerequisite(d,'circles',now),null);assert.equal(E.prerequisite(d,'ch-circles',now),null);
 assert.equal(C.focus({entrance:d},E,now),null);
 struggle(d,now-4*DAY);assert.equal(C.weak(E,d,now),true);
 assert.equal(E.prerequisite(d,'circles',now),'circ-measure');assert.equal(E.prerequisite(d,'ch-circles',now),'circ-measure');
 assert.deepEqual(C.focus({entrance:d},E,now),{kind:'learn',unit:'circ-measure',circleBridge:true,reason:'Build up circles step by step: radius, π, circumference and area.'});
 pass(d,'circ-measure',now-3*DAY);assert.equal(E.prerequisite(d,'circles',now),'circ-area');assert.equal(E.prerequisite(d,'circ-parts',now),'circ-area');
 pass(d,'circ-area',now-2*DAY);assert.equal(C.focus({entrance:d},E,now).unit,'circ-parts');
 pass(d,'circ-parts',now-DAY);assert.equal(E.prerequisite(d,'circles',now),null);assert.equal(C.focus({entrance:d},E,now),null);
 // Opening a later foundation directly still starts from the first one.
 const f=E.fresh();assert.equal(E.prerequisite(f,'circ-parts',now),'circ-measure');assert.equal(E.prerequisite(f,'circ-measure',now),null);
});

test('the recommender uses repair turns for the foundations and leaves the week’s new-topic turn alone',()=>{
 const d=E.fresh(),s={entrance:d};struggle(d,now-4*DAY);
 const r=E.recommend(s,now);
 if(r.weekly)assert.ok(!r.circleBridge);
 else assert.equal(r.unit,'circ-measure');
 let seen=false;for(let i=0;i<6&&!seen;i++){const x=E.recommend(s,now+i*DAY);seen=x.circleBridge&&x.unit==='circ-measure';}
 assert.ok(seen,'a foundation lesson is offered within a week');
});

test('answer-format notes are rules about the form of the answer, shown only when they apply',()=>{
 const P=E.B.parse,exact={text:'A semicircle has diameter 8 cm. Find its perimeter. Give your answer in terms of π.',answer:{a:8,b:4},answerLabel:'8 + 4π'};
 assert.match(C.formatNote(exact,'20.56',P),/decimal size/);
 assert.match(C.formatNote(exact,'12',P),/needs π in it/);
 assert.match(C.formatNote({...exact,answer:{a:18,b:9},answerLabel:'18 + 9π'},'18*9pi',P),/plus sign/);
 assert.equal(C.formatNote(exact,'8 + 5π',P),'','a wrong exact answer gets no format note');
 assert.equal(C.formatNote(exact,'8+4pi',P),'');
 const given={text:'A circle has radius 7 cm. Take π = 22/7. Find its circumference.',answer:44,answerLabel:'44'};
 assert.match(C.formatNote(given,'14π',P),/take π = 22\/7/);assert.equal(C.formatNote(given,'43',P),'');
 assert.equal(C.formatNote({text:'Find 3 + 4.',answer:7},'8',P),'');
});

test('Quick checks cover each foundation with four questions',()=>{
 for(const id of IDS)for(let form=0;form<4;form++){const c=Q.check('maths',id,form);assert.ok(c,id+' '+form);assert.ok(c.choices.length>=3);assert.ok(c.explain.length>20);}
});

test('the circle explorer is offered on the circle lessons and records help only when opened in practice',()=>{
 for(const id of [...IDS,'circles'])assert.match(C.panel(id),/id="circleLab"[^>]* open/);
 assert.doesNotMatch(C.panel('circles',true),/ open>/);assert.equal(C.panel('area'),'');
 const {JSDOM}=require('jsdom'),dom=new JSDOM(`<div id="host">${C.panel('circ-area',true)}</div>`),host=dom.window.document.getElementById('host');
 let helped=0;const lab=C.mount(host,'circ-area',{practice:true,onHelp:()=>helped++});
 assert.ok(host.querySelector('svg.circle-lab-svg'));
 for(const mode of ['edge','slices','parts']){host.querySelector(`[data-cl-mode="${mode}"]`).click();const svg=host.querySelector('svg.circle-lab-svg');assert.match(svg.getAttribute('aria-label'),/\w/);assert.ok(!/NaN/.test(svg.outerHTML));}
 assert.equal(helped,1,'help is recorded once');lab.dispose();
});

test('on the real page, the explorer works and a decimal answer to a π question gets the format note',()=>{
 const path=require('node:path'),{spawnSync}=require('node:child_process');
 const r=spawnSync(process.execPath,[path.join(__dirname,'fixtures/circle-page.cjs')],{encoding:'utf8',timeout:20000});
 assert.equal(r.error,undefined,'page check exceeded its deadline');assert.equal(r.status,0,r.stdout+r.stderr);
});
