// Synthetic full-page check of the v7.19 circle screens. No mirror, credentials or pupil records.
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
 const state=w.eval('S'),M=w.MochiEntrance,now=Date.now();state.entrance=M.fresh();const d=state.entrance;
 for(let j=0;j<3;j++)M.visit(d,'circ-parts',j,now-10000);M.concept(d,'circ-parts',M.unit('circ-parts').check[2],now-9999);M.complete(d,'circ-parts',now-9998);
 // The lesson shows the explorer open, with its three pictures.
 w.MochiEntranceUI.open('lesson','circ-area');const lab=w.document.getElementById('circleLab');assert(lab&&lab.open,'explorer open in the lesson');
 for(const m of ['edge','slices','parts']){lab.querySelector(`[data-cl-mode="${m}"]`).click();assert.equal(lab.querySelector(`[data-cl-mode="${m}"]`).getAttribute('aria-pressed'),'true');assert(lab.querySelector('svg.circle-lab-svg'));}
 // Practice: an answer "in terms of π" given as a decimal gets the format note in front of the usual message.
 let seed=1;for(;seed<200;seed++){const q=M.B.make('circ-parts',0,seed,M.REV);if(typeof q.answer==='object'&&q.answer.b)break;}
 M.startPractice(d,'circ-parts',{phase:'apply',form:0,seed,now:now-5000});const q=M.question(d.draft);w.MochiEntranceUI.open('practice','circ-parts');
 const input=w.document.getElementById('epAnswer');input.value=String(+(q.answer.a+q.answer.b*3.14).toFixed(2));const working=w.document.getElementById('epWorking');if(working)working.value='Half or a quarter of the circle.';
 w.document.getElementById('epCheckAnswer').click();const text=w.document.getElementById('viewEntrance')?.textContent||w.document.body.textContent;
 assert.equal(d.attempts.at(-1).correct,false);assert.match(text,/That is the decimal size of the answer/);
 // A second try with π in it is marked correct.
 w.document.getElementById('epAnswer').value=q.answerLabel;w.document.getElementById('epCheckAnswer').click();assert.equal(d.attempts.at(-1).correct,true);
 // In practice the explorer starts closed; opening it records help.
 M.finishPractice(d);M.startPractice(d,'circ-parts',{phase:'apply',form:1,seed:seed+1,now:now-3000});w.MochiEntranceUI.open('practice','circ-parts');
 const box=w.document.getElementById('circleLab');assert(box&&!box.open);assert.equal(d.draft.helped,false);box.open=true;box.dispatchEvent(new w.Event('toggle'));await delay(20);assert.equal(d.draft.helped,true,'opening the explorer in practice records help');
 assert.deepEqual(errors,[]);console.log('Circle screens: explorer, π-format note and help flag work on the real page.');w.close();
})().catch(e=>{console.error(e);process.exit(1);});
