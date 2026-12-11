// Synthetic full-page check of the v7.20 school-answer screens. No mirror, credentials or pupil records.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,requestInterceptor,VirtualConsole}=require('jsdom');
const dir=path.resolve(__dirname,'../..'),seed=require('../harness.cjs')(true,true),saved=seed.run('S.coins=42;JSON.stringify(S)'),errors=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
const dom=new JSDOM(fs.readFileSync(path.join(dir,'index.html'),'utf8'),{url:'https://mochi.test/app/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,resources:{interceptors:[requestInterceptor(async request=>{const u=new URL(request.url);if(u.origin!=='https://mochi.test')return new Response('',{headers:{'Content-Type':'text/css'}});const f=path.join(dir,u.pathname.replace('/app/',''));return new Response(fs.readFileSync(f),{headers:{'Content-Type':f.endsWith('.js')?'application/javascript':'text/css'}});})]},beforeParse(w){
 w.HTMLCanvasElement.prototype.getContext=()=>null;w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.confirm=()=>true;
 w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.storage={get:()=>new Promise(()=>{}),set:()=>new Promise(()=>{})};w.localStorage.setItem('mochi-tutor-v1',saved);w.fetch=()=>new Promise(()=>{});
}});
const w=dom.window,delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(let i=0;i<80&&!w.MochiReady;i++)await delay(50);assert(w.MochiReady,'page ready');assert.deepEqual(errors,[]);
 w.MochiEntranceUI.leave();w.MochiSciencePathUI.leave();w.MochiPlanUI.pause();
 const state=w.eval('S'),M=w.MochiEntrance,P=w.MochiSciencePath,now=Date.now(),doc=w.document,text=id=>doc.getElementById(id)?.textContent||'';
 // ---- Maths: a challenge question asks for a first line of working, not a stock phrase ----
 state.entrance=M.fresh();const d=state.entrance;for(let j=0;j<3;j++)M.visit(d,'simultaneous',j,now-10000);M.concept(d,'simultaneous',M.unit('simultaneous').check[2],now-9999);M.complete(d,'simultaneous',now-9998);
 M.startPractice(d,'simultaneous',{phase:'transfer',form:1,seed:7,now:now-5000});const q=M.question(d.draft);w.MochiEntranceUI.open('practice','simultaneous');
 assert.match(doc.getElementById('epWorking').placeholder,/First line of your working/);assert(doc.querySelector('.ep-layout'),'the working layout example is offered');assert.match(doc.querySelector('.ep-layout pre').textContent,/1 unit = 48 ÷ 3 = 16 beads/);
 doc.getElementById('epAnswer').value=q.answerLabel;doc.getElementById('epWorking').value='Use what i know';doc.getElementById('epCheckAnswer').click();
 assert.equal(d.attempts.length,0,'a stock phrase is not recorded as an attempt');assert.match(text('viewEntrance'),/That line would fit any question/);assert.match(text('viewEntrance'),/not counted as a mistake/);
 doc.getElementById('epAnswer').value=q.answerLabel;doc.getElementById('epWorking').value='4 notebooks + 6 pens = 2 × '+q.params.one;doc.getElementById('epCheckAnswer').click();
 assert.equal(d.attempts.at(-1)?.correct,true,'real working lets the answer be checked');
 // The worked solution offers the school method beside the algebra one.
 M.finishPractice(d);M.startPractice(d,'simultaneous',{phase:'apply',form:1,seed:8,now:now-3000});M.help(d,true);w.MochiEntranceUI.open('practice','simultaneous');
 const way=doc.querySelector('.ep-school-way');assert(way,'second method shown with the solution');assert.match(way.textContent,/Another way: make one item the same, then compare/);assert.match(way.textContent,/Both have 4 notebooks/);
 w.MochiEntranceUI.leave();
 // ---- Science: a written answer is entered as answer, evidence and reason ----
 state.sciencePath=P.fresh();const s=state.sciencePath;for(let j=0;j<3;j++)P.visit(s,'changes',j,now-10000);const L=P.lesson(s,'changes');L.discoveryPrediction=0;L.discoveryEvidence=w.MochiScienceDiscovery?.get?.('changes')?.evidence.correct??0;P.concept(s,'changes',P.unit('changes').check[2],now-9999);P.complete(s,'changes',now-9998);
 let sq=null;for(let seed=1;seed<400&&sq?.kind!=='written';seed++){P.finishPractice(s);P.startPractice(s,'changes',{phase:'transfer',seed,now:now-5000});sq=P.question(s.draft);}assert.equal(sq.kind,'written');w.MochiSciencePathUI.open('practice','changes');
 const boxes=[0,1,2].map(k=>doc.getElementById('spCer'+k));assert(boxes.every(Boolean),'three labelled boxes');assert.match(doc.querySelector('label[for="spCer0"]').textContent,/1\. My answer/);assert.match(doc.querySelector('label[for="spCer1"]').textContent,/2\. The evidence/);assert.match(doc.querySelector('label[for="spCer2"]').textContent,/3\. The science reason/);
 const type=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('input',{bubbles:true}));};
 type(boxes[0],'The crystals arestill there. They did not melt.');
 assert.equal(doc.getElementById('spAnswer').value,'The crystals arestill there. They did not melt.');
 type(boxes[2],'The solid dissolves in the water to form a solution');
 assert.equal(doc.getElementById('spAnswer').value,'The crystals arestill there. They did not melt.\n\nThe solid dissolves in the water to form a solution','parts keep their places');
 doc.getElementById('spCheckAnswer').click();const a=s.attempts.at(-1);assert(a,'written answer saved');assert.equal(a.responses[0].gradingVersion,3);assert.match(a.responses[0].answer,/\n\n/);
 assert.match(text('viewSciencePath')||doc.body.textContent,/Still to write: the evidence/);
 // Reopening shows each part back in its own box.
 w.MochiSciencePathUI.open('practice','changes');assert.equal(doc.getElementById('spCer2').value,'The solid dissolves in the water to form a solution');assert.equal(doc.getElementById('spCer1').value,'');
 assert.deepEqual(errors,[]);console.log('School answers: working prompt, second method and three-part written answers work on the real page.');w.close();
})().catch(e=>{console.error(e);process.exit(1);});
