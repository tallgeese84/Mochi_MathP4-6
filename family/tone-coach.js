/* Mandarin citation tones. All comparisons use the recorded voice, never the
   recognizer's transcript. Only totals, card IDs and dates are persisted. */
(function(root){
'use strict';
const decks=[
 ['Daily mix','家人马月书十米四'],['Four tones of ma','妈麻马骂'],
 ['After school','放学家我吃水书看'],['Numbers','一二三四五六七八九十'],
 ['Family & friends','妈哥妹我你他人好来爱和大'],
 ['Outdoors','天山鱼红鸟小日月风雪明上'],
 ['Sounds alike','师十使是米迷密泥你雪学约月'],['Everyday words','手走美口中喝文衣']
];
const tones=['','Level','Rising','Dipping','Falling'],arrows=['','→','↗','↘↗','↘'];
const tips=['','Start high and keep your voice steady.','Start in the middle and glide up.','Let your voice dip low, then gently lift it.','Start high and drop quickly.'];
const errors={quiet:'Move closer and speak a little louder.',clip:'That was very loud. Move the tablet a little farther away.',
 short:'Say the sound a little longer.',long:'Say just one sound, then stop.',separate:'I heard more than one sound. Try the character once.',
 mixed:'The pitch was between two patterns. Listen and try once more.',unclear:'I couldn’t follow the pitch. Try again in a quiet spot.'};
function otherReading(py,tone){
 const plain=py.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'');
 const m=py.normalize('NFD').match(/[\u0300\u0301\u0304\u030c]/);
 return m?py.normalize('NFD').replace(m[0],['','\u0304','\u0301','\u030c','\u0300'][tone]).normalize('NFC'):plain;
}
function message(v,heard){
 const target=v.tone;
 if(!heard.tone)return ['Let’s try again',errors[heard.reason]||errors.unclear];
 if(heard.tone===target)return ['Tone '+target+' matched '+arrows[target],'You followed the '+tones[target].toLowerCase()+' pattern.'];
 const focus=target===3&&heard.tone===2?'Let your voice go lower before coming up.':
  target===2&&heard.tone===3?'Try a smaller dip and finish higher.':
  target===3&&heard.tone===4?'Slow down. Dip low and bring the end back up.':
  target===4&&heard.tone===3?'Drop straight down. Do not bring the end back up.':tips[target];
 return ['Closer to tone '+heard.tone+' '+arrows[heard.tone]+' · Try '+v.py,'Listen for '+v.py+' instead of '+otherReading(v.py,heard.tone)+'. '+focus];
}
function chart(v,curve){
 const height=Math.max(5,...v.curve.map(Math.abs),...(curve||[]).map(Math.abs));
 const line=(series,kind)=>'<polyline class="'+kind+'" points="'+series.map((n,i)=>(14+i*13.6).toFixed(1)+','+(57-n*44/height).toFixed(1)).join(' ')+'"/>';
 return '<svg viewBox="0 0 300 114" role="img" aria-label="Pitch over time. Green is the example'+(curve?', purple is your voice.':'.')+'">'+
 '<path d="M14 17H286M14 57H286M14 97H286" stroke="#cededb" stroke-dasharray="4 5" fill="none"/>'+
 line(v.curve,'tcAim')+(curve?line(curve,'tcMe'):'')+'</svg>'+
 '<div class="tcKeys"><span>Example</span>'+(curve?'<span>My voice</span>':'')+'</div>';
}
function counts(){return {tries:0,matches:0,first:0,firstMatches:0};}
function updateStats(state,day,c,t,match,first){
 const stats=state.tonePractice??={v:1,days:{},words:{}};
 const all=stats.days[day]??={...counts(),tones:{}};
 for(const row of [all,all.tones[t]??=counts(),stats.words[c]??=counts()]){
  row.tries++;row.matches+=Number(match);
  if(first){row.first++;row.firstMatches+=Number(match);}
 }
 const w=stats.words[c];w.last=day;w.review=!match;
 for(const old of Object.keys(stats.days).sort().slice(0,-35))delete stats.days[old];
}
function daily(state,bank){
 const history=state.tonePractice?.words||{};
 if(!Object.keys(history).length)return Array.from(decks[0][1]);
 const used=new Set(),cards=[],all=[...new Set(decks.flatMap(([,s])=>Array.from(s)))];
 const priority=c=>{const w=history[c];return w?.review?-100+(w.tries-w.matches)*.01:w?w.matches+1:0;};
 for(let i=0;i<8;i++){
  const options=all.filter(c=>!used.has(c)&&bank[c].tone===i%4+1);
  options.sort((a,b)=>priority(a)-priority(b)||(history[a]?.last||'').localeCompare(history[b]?.last||''));
  cards.push(options[0]);used.add(options[0]);
 }
 return cards;
}
function room({root:domRoot,page,state,save,day,asset,loadVoices}){
 let mic,alive=false,bank,epoch=0,group,deck,step,records,mode,lastMessage;
 const q=id=>domRoot.querySelector('#'+id);
 const put=(id,text)=>{const el=q(id);if(el)el.textContent=text;};
 function totals(){
  const stats=state().tonePractice?.days?.[day()];
  const total=stats?.tries||0;
  if(!q('tcTotals'))return;
  if(!total){put('tcTotals','Unclear attempts are skipped. Tap Next to move on.');return;}
  q('tcTotals').innerHTML='<b>Today</b> · '+stats.matches+' of '+total+' clear tries matched · '+stats.firstMatches+' of '+stats.first+' on first try'+
   '<div class="tcCounts">'+tones.slice(1).map((s,i)=>{const a=stats.tones[i+1];return '<span>'+arrows[i+1]+' '+s+' <b>'+(a?a.matches+'/'+a.tries:'–')+'</b></span>';}).join('')+'</div>';
 }
 function status(s,msg){
  if(!alive||!q('tcRecord'))return;
  if(s==='playback'){put('tcStatus',msg);return;}
  mode=s;
  const busy=['waiting','checking','recording'].includes(s);
  const button=q('tcRecord');
  button.disabled=['loading','checking','unsupported'].includes(s);
  button.textContent=({loading:'Loading…',checking:'Checking…',waiting:'Cancel',recording:'Stop',error:'Reload model'})[s]||
    (mic.hasReplay?'Record again':'Record');
  button.classList.toggle('tcStop',s==='recording'||s==='waiting');
  for(const id of ['tcListen','tcNext','tcReplay','tcSet'])q(id).disabled=busy;
  q('tcReplay').hidden=!mic.hasReplay||busy;
  q('tcMeter').hidden=s!=='recording';
  put('tcStatus',msg||'Tap Record and say one sound. The mic stops in 3 seconds.');
 }
 function listen(){mic.example(bank[deck[step]].mp3);}
 function feedback(r){
  if(!alive||!q('tcRecord'))return;
  const ch=deck[step],v=bank[ch],match=r.tone===v.tone;
  status('ready','Microphone off. Play your voice or record again.');
  const [title,tip]=message(v,r);
  const box=q('tcResult');box.className=match?'tcWin':r.tone?'tcTry':'';
  put('tcTitle',title);put('tcTip',tip);
  q('tcChart').innerHTML=chart(v,r.curve);
  if(r.tone){
   const rec=records[step];
   updateStats(state(),day(),ch,v.tone,match,rec.tries===0);
   rec.tries++;rec.matched=match;
   totals();save();
   if(!match&&!document.hidden)listen();
  }
 }
 function go(which,custom){
  mic.clear();group=which;step=0;
  deck=custom||(!which?daily(state(),bank):Array.from(decks[which][1]));
  records=deck.map(()=>({tries:0,matched:false}));draw();
 }
 function draw(){
  if(!alive)return;
  const ch=deck[step],v=bank[ch];
  const host=q('tcHost');host.innerHTML=
  '<div class="tcBar"><h1>声调 · Tone coach</h1><select id="tcSet" aria-label="Tone practice set">'+
    decks.map(([label],i)=>'<option value="'+i+'" '+(i===group?'selected':'')+'>'+label+'</option>').join('')+'</select></div>'+
  '<section class="card tcCard"><div class="tcBar"><small>Sound '+(step+1)+' of '+deck.length+'</small>'+
    '<progress max="'+deck.length+'" value="'+(step+1)+'" aria-label="Round progress"></progress></div>'+
    '<div class="tcPair"><div class="tcPrompt"><div class="tcGlyph" lang="zh-Hans">'+ch+'</div>'+
    '<div><strong lang="zh-Latn">'+v.py+'</strong><p>'+v.en+'</p></div></div>'+
    '<div class="tcPlot" id="tcChart">'+chart(v)+'</div></div>'+
    '<div id="tcResult" role="status"><h2 id="tcTitle">Tone '+v.tone+' · '+tones[v.tone]+' '+arrows[v.tone]+'</h2>'+
    '<p id="tcTip">'+tips[v.tone]+'</p></div>'+
    '<div class="tcActions"><button id="tcListen">▶ Listen</button><button id="tcRecord" class="primary">Record</button>'+
    '<button id="tcReplay" hidden>My voice</button><button id="tcNext">'+(step+1===deck.length?'Finish':'Next')+' →</button></div>'+
    '<div id="tcMeter" hidden><i></i></div><p id="tcStatus" role="status"></p></section>'+
    '<div id="tcTotals"></div><details class="tcInfo"><summary>What does the coach check?</summary>'+
    '<p>Say one syllable. Compare the shape of the two lines, even if your voice is higher or lower. A match is about pitch movement only. Words, vowels, neutral tones and sentences need a separate check.</p>'+
    '<p>Your voice stays on this device. The clip clears when you move on. Only practice counts go in your learning report. This practice does not change your level.</p>'+
    '<small>Pitch by SwiftF0 · Audio-CMN (CC BY-SA 4.0, 2015), Chen Wang, Hugo Pierre Lopez. <a href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noopener">Source</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">Licence</a></small></details>'+
    '<button data-do="oral" class="tcBack">‹ Oral practice</button>';
  q('tcListen').onclick=listen;
  q('tcReplay').onclick=()=>mic.replay();
  q('tcSet').onchange=e=>go(+e.target.value);
  q('tcRecord').onclick=()=>{
   if(mode==='recording'||mode==='waiting')return mic.finish();
   if(mode==='error')return mic.init();
   if(!mic.ready||mode==='checking')return;
   q('tcChart').innerHTML=chart(v);
   q('tcResult').className='';put('tcTitle','Tone '+v.tone+' · '+tones[v.tone]+' '+arrows[v.tone]);put('tcTip',tips[v.tone]);
   q('tcMeter').firstElementChild.style.width='0';mic.record();
  };
  q('tcNext').onclick=()=>{mic.clear();if(++step===deck.length)end();else draw();};
  totals();
  status(mic.ready?'ready':mode||'loading',mic.ready?'':lastMessage||'Getting ready…');
  domRoot.querySelector('main').scrollTop=0;
 }
 function end(){
  const missed=deck.filter((_,i)=>records[i].tries&&!records[i].matched);
  const done=records.filter(r=>r.tries).length;
  q('tcHost').innerHTML='<section class="card"><h1>Round complete</h1><p>'+
   (done?(done-missed.length)+' of '+done+' sounds matched on your latest clear try.':'No clear attempts this round.')+
   (done<deck.length?' '+(deck.length-done)+' unscored.':'')+'</p>'+
   (missed.length?'<p lang="zh-Hans">'+missed.map(c=>c+' '+bank[c].py).join(' · ')+'</p>':'')+
   '<div id="tcTotals"></div><div class="tcActions">'+(missed.length?'<button class="primary" id="tcRetry">Try these again</button>':'')+
   '<button id="tcMore">New round</button><button data-do="oral">Back to Oral</button></div></section>';
  totals();if(q('tcRetry'))q('tcRetry').onclick=()=>go(group,missed);
  q('tcMore').onclick=()=>go(group);
  domRoot.querySelector('main').scrollTop=0;
 }
 function suspend(){
  if(!alive)return;
  mic?.cancel();
  if(['waiting','recording','checking'].includes(mode))status('ready','Microphone off. Tap Record to try again.');
 }
 function visibility(){if(document.hidden)suspend();}
 function release(){
  epoch++;alive=false;mic?.release();mic=null;mode=lastMessage='';
  document.removeEventListener('visibilitychange',visibility);
  window.removeEventListener('pagehide',suspend);
 }
 async function open(start=0){
  page('oral','<div id="tcHost"><div class="card">Opening tone practice…</div></div>','oral');
  const run=++epoch;alive=true;
  document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',suspend);
  try{await loadVoices();}catch{}
  if(run!==epoch||!alive)return;
  bank=root.MandarinVoices;
  if(!bank||!root.ToneMic){q('tcHost').innerHTML='<section class="card">Reconnect to load tone practice.<button data-do="tones">Try again</button></section>';return;}
  mic=root.ToneMic({asset,result:feedback,level:(elapsed,loudness)=>{
    const level=q('tcMeter')?.firstElementChild;
    if(level){level.style.width=Math.round(100*loudness)+'%';level.parentElement.style.setProperty('--remaining',Math.max(0,1-elapsed/2.8));}
   },update:(s,msg)=>{if(s!=='playback'){mode=s;lastMessage=msg;}status(s,msg);}});
  go(decks[start]?start:0);mic.init();
 }
 return {open,suspend,release,get recording(){return !!mic?.recording;}};
}
root.ToneCoach=room;
if(typeof module==='object')module.exports={decks,otherReading,message,updateStats,daily,room};
})(globalThis);
