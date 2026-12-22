/* Entirely offline tests. No microphone access, child data or network. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {fileURLToPath}=require('node:url');
const coach=require('../family/tone-coach.js'),core=require('../family/tone-core.js');
require('../family/tone-voices.js');
const bank=globalThis.MandarinVoices;
const read=f=>fs.readFileSync(require.resolve('../'+f),'utf8');
function signal(tone,hz,rate){
 const x=new Float32Array(Math.round(rate*1.4));let phase=0;
 for(let i=0;i<rate*.55;i++){
  const t=i/(rate*.55),st=[0,0,-3+6*t,3-6*Math.sin(Math.PI*t),5-10*t][tone];
  phase+=2*Math.PI*hz*2**(st/12)/rate;
  x[i+Math.floor(rate*.4)]=.17*Math.sin(Math.PI*t)**.35*(Math.sin(phase)+.8*Math.sin(2*phase)+.35*Math.sin(3*phase));
 }
 return x;
}
test('the shipped neural model distinguishes four pitch shapes without the requested tone or a transcript',async()=>{
 const engine=await import('../family/tone-engine.mjs');
 await engine.load(url=>new Uint8Array(fs.readFileSync(fileURLToPath(url))));
 for(const [rate,hz] of [[16000,125],[44100,260],[48000,340]]){
  for(const tone of [1,2,3,4]){
   const answer=await engine.analyse(signal(tone,hz,rate),rate);
   assert.equal(answer.tone,tone);
   assert.equal(answer.curve.length,21);
  }
 }
 const two=new Float32Array(44800);two.set(signal(2,190,16000));two.set(signal(1,190,16000),22400);
 for(const [samples,reason] of [[two,'separate'],[new Float32Array(20000),'quiet'],[new Float32Array(20000).fill(1),'clip'],[new Float32Array(150),'short']]){
  const r=await engine.analyse(samples,16000);assert.equal(r.tone,undefined);assert.equal(r.reason,reason);
 }
});
test('all decks have playable references and independently matching measured contours',()=>{
 const used=new Set(coach.decks.flatMap(d=>Array.from(d[1])));
 assert.equal(used.size,60);
 for(const c of used){
  const sample=bank[c];assert(sample);
  assert.equal(sample.tone,+sample.id.at(-1));
  assert.equal(core.judge({curve:sample.curve}).tone,sample.tone,c);
  assert(Buffer.from(sample.mp3,'base64').length>4000);
 }
 assert.match(coach.message(bank['马'],{tone:2})[1],/mǎ.*má.*lower/);
 assert.match(coach.message(bank['人'],{tone:3})[1],/rén.*rěn.*higher/);
 assert.match(coach.message(bank['月'],{tone:4})[0],/matched/);
 assert.doesNotMatch(coach.message(bank['马'],{reason:'short'})[0],/matched/);
});
test('first tries remain separate from retries and daily mixes revisit unresolved characters',()=>{
 const s={};const d='2026-01-01';
 coach.updateStats(s,d,'水',3,false,true);
 assert(coach.daily(s,bank).includes('水'));
 coach.updateStats(s,d,'水',3,true,false);
 const sum=s.tonePractice.days[d];
 assert.equal(sum.tries,2);assert.equal(sum.matches,1);assert.equal(sum.first,1);assert.equal(sum.firstMatches,0);assert.equal(sum.tones[3].first,1);
 assert.equal(s.tonePractice.words['水'].review,false);
 assert.doesNotMatch(JSON.stringify(s),/pitch|curve|audio|samples|transcript/);
 for(let i=0;i<40;i++)coach.updateStats(s,new Date(Date.UTC(2026,0,i+2)).toISOString().slice(0,10),'月',4,true,true);
 assert.equal(Object.keys(s.tonePractice.days).length,35);
 assert.deepEqual(coach.daily(s,bank).map(k=>bank[k].tone),[1,2,3,4,1,2,3,4]);
});
test('microphone is opt-in and late permission, cancellation and release cannot leave recordings running',async()=>{
 let work,track,grant,called=0,terminated=false;
 class Worker{constructor(){work=this}postMessage(m){if(m.init)this.onmessage({data:{ready:true}})}terminate(){terminated=true}}
 class AudioContext{state='running';close(){return Promise.resolve()}}
 const box={AudioContext,Worker,document:{hidden:false},navigator:{mediaDevices:{getUserMedia:()=>{called++;return new Promise(ok=>grant=ok);}}},setTimeout,clearTimeout};
 vm.runInNewContext(read('family/tone-mic.js'),box);
 const mic=box.ToneMic({asset:x=>x,update(){},result(){assert.fail('stale result');}});
 mic.init();assert(mic.ready);assert.equal(called,0);
 const acquired=()=>{track={stop(){this.stopped=true;}};grant({getTracks:()=>[track]});};
 const p=mic.record();assert.equal(called,1);mic.cancel();acquired();await p;assert(track.stopped);assert(!mic.recording);
 const q=mic.record();mic.release();acquired();await q;assert(track.stopped);assert(terminated);work.onmessage({data:{id:0,result:{tone:2}}});
});
test('tone entry points, cached worker and same-origin runtime are present',()=>{
 const sw=read('sw.js'),html=read('index.html'),today=read('today-ui.js');
 assert.match(today,/hwTones/);assert.match(today,/openTones/);
 const rev=html.match(/family\/chinese\.js\?v=(\d+)/)[1];
 for(const name of ['tone-mic.js','tone-coach.js','tone-capture.js','tone-voices.js','tone-engine.mjs']){
  assert(sw.includes('family/'+name+'?v='+rev));
 }
 assert.match(sw,/vendor\/swift-f0/);assert.match(sw,/tone-core\.js\?v=1/);
 assert(!read('family/tone-mic.js').includes('new SpeechRecognition'));
});
