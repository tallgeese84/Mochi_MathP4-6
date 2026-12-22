/* Short home Mandarin checks. Only observations and listening results go into
   state. Audio lives in memory until the pupil leaves the check. */
'use strict';
window.HuawenOral=function({root,page,speak,safe:h,save,state,day,annotated}){
 const forms={
  A:{
   read:'今天下雨了。小文没有带伞。我和他一起走到车站。妈妈看见了，笑着说：“你们快上车吧！”',
   scene:'下课了。小美在食堂买了一碗面。她端着面找座位。小明把书包从椅子上拿开，请她坐下。',
   ask:['小明看到小美在找座位，他做了什么？','你觉得小明为什么要把书包拿开？','说一说你帮助别人的一次经历。你做了什么？后来怎样了？'],
   items:[
    ['妈妈说：“我们先去买面包，再去公园玩。”','Where will they go after buying bread?',['The park','The library','The swimming pool'],0],
    ['老师说：“明天不用带图画纸。请记得带彩色笔。”','What should the class bring?',['Drawing paper','Coloured pens','Storybooks'],1],
    ['小文想去踢球，可是球场上都是水。他只好留在家里看书。','Why did he stay home?',['He lost the ball','He needed to study','The field was wet'],2]]
  },
  B:{
   read:'我和妹妹在公园里玩。我们看见一只小鸟。它在树下跳了几下，就飞到树上去了。',
   scene:'放学了。小华走到校门口，看见一个小弟弟在哭。小弟弟说他找不到姐姐。小华陪他去找老师。',
   ask:['小华在校门口看到了什么？','你觉得小华为什么要去找老师？','你遇到困难时，谁帮助过你？说说当时发生了什么事。'],
   items:[
    ['妹妹想喝牛奶，哥哥想喝水。爸爸给妹妹倒了一杯牛奶。','What did Dad give the younger sister?',['Water','Juice','Milk'],2],
    ['小红本来要在星期六去游泳。因为泳池不开门，她改在星期天去。','When will she go swimming?',['Sunday','Saturday','Friday'],0],
    ['奶奶在睡觉。小安把电视机的声音调小了。','Why did he turn down the sound?',['The show had ended','He wanted Grandma to rest','The television broke'],1]]
  },
  C:{
   read:'早上，爸爸给我做了两个面包。我吃了一个，把另一个放进书包里，带到学校去。',
   scene:'星期天，一家人到海边玩。弟弟喝完水，把空瓶子留在沙滩上。姐姐看见了，捡起瓶子，放进回收箱。',
   ask:['姐姐看见空瓶子后，做了什么？','为什么我们不应该把瓶子留在沙滩上？','说一说你做过的一件让家里或学校更干净的事。结果怎么样？'],
   items:[
    ['小美把书放在桌子上，把水壶放在椅子旁边。','Where is the water bottle?',['On the table','Beside the chair','Under the bed'],1],
    ['老师说：“今天的音乐课改在礼堂上。请大家不要去音乐室。”','Where is music class today?',['In the music room','In the classroom','In the hall'],2],
    ['阿姨拿着两个很重的袋子，双手都没空。小乐跑过去，帮她把门打开。','Why did he open the door for her?',['Her hands were full','It was too hot','She lost her key'],0]]
  }
 };
 const chats=[['你喜欢吃什么？','为什么？'],['你放学回家以后，通常先做什么？','为什么？'],['你最喜欢跟谁一起玩？','你们一起玩什么？']];
 let warm;
 const labels=['Read aloud','What happened?','Give a reason','Tell your own story'];
 const criteria=[
  ['A few words are clear','Mostly accurate, with pauses or tone slips','Clear words and tones, natural phrasing'],
  ['Names one relevant person or action','Describes the main event in a sentence','Gives the event and a relevant detail clearly'],
  ['Gives a relevant idea in a few words','States a sensible reason in a sentence','Explains the reason with a detail or result'],
  ['Names a related experience','Describes an experience in a sentence','Connects actions and outcome in an understandable account']
 ];
 const $=sel=>root.querySelector('#oralCheck '+sel);
 const bind=(id,fn)=>{const b=$('#'+id);if(b)b.onclick=fn;};
 const btn=(id,label,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+label+'</button>';
 const zh=t=>'<p class="passage" lang="zh-Hans">'+h(t)+'</p>';
 const actions=t=>'<div class="actions">'+t+'</div>';
 const ready=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
 const recent=()=>Array.isArray(state().oralHistory)?state().oralHistory.slice(-12):[];
 let decode,form,bank,ratings,spoken,listen,views,clips=[],step,started,alive=false,request=0,session=null,saved=false;
 const stopVoice=()=>{window.speechSynthesis?.cancel();root.querySelectorAll('#oralCheck audio').forEach(a=>a.pause());};
 const stopTracks=s=>s?.getTracks().forEach(t=>t.stop());
 function stopDecode(c){
  if(c.decoded)return;
  c.decoded=true;
  try{decode?.stop?.(c.i);}catch{}
 }
 function stop(){
  request++;
  const c=session;
  if(c){
   stopDecode(c);
   clearInterval(c.timer);
   if(c.rec.state!=='inactive'){try{c.rec.stop();}catch{}}
   stopTracks(c.stream);
  }
 }
 function visibility(e){
  if(e.type!=='pagehide'&&!document.hidden)return;
  stopVoice();stop();
  if(!session&&$('#rec')?.disabled)unlock('Microphone off. Tap Record when ready.');
 }
 function release(){
  if(!alive)return;
  alive=false;
  document.removeEventListener('visibilitychange',visibility);
  window.removeEventListener('pagehide',visibility);
  stopVoice();stop();session=null;
  try{decode?.release?.();}catch{} decode=null;
  clips.forEach(c=>{if(c)URL.revokeObjectURL(c.url);});
  clips=[];
 }
 function render(title,body,sub=''){
  stopVoice();
  root.querySelector('#oralCheck').innerHTML='<section class="card" style="max-width:760px;margin:auto;overflow-wrap:anywhere">'+
  (sub?'<small>'+h(sub)+'</small>':'')+'<h1 tabindex="-1">'+title+'</h1>'+body+'</section>';
  root.querySelector('main').scrollTop=0;
  $('h1').focus({preventScroll:true});
 }
 const idx=()=>step<0?6+step:step;
 const score=a=>a.length?a.filter(Boolean).length+'/'+a.length:'Unscored';
 function summary(r){
  return '<p><b>'+h(r.day)+' · '+h(r.form)+'</b><br>Listening '+score((r.listening||[]).filter(x=>x!==null))+
   ' · Spoken tasks '+(r.spoken||[]).slice(0,4).filter(Boolean).length+'/4</p><small>'+
    labels.map((s,i)=>s+' '+(r.ratings?.[i]==null?'—':Number(r.ratings[i])+'/3')).join(' · ')+'</small>';
 }
 function open(){
  page('oral','<div id="oralCheck"></div>','oral');
  try{decode=window.HuawenDecode?.({root});}catch{decode=null;}
  alive=true;document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',visibility);
  const history=recent(),keys=Object.keys(forms),next=keys[(keys.indexOf(history.at(-1)?.form)+1)%keys.length];
  render('口试 · Mandarin check',
    (window.ToneCoach?'<button class="tcLaunch" data-do="tones"><b>声调 · Tone coach</b><span>Listen, record one sound and see your pitch.</span><strong>›</strong></button>':'')+
    '<p>Start with two warm-up questions, read a short passage, answer three questions in Mandarin and try three listening tasks. Allow about 8 minutes.</p>'+
    '<p>Speak to an adult or, with their permission, record each response. Clips stay here unless you download them. Optional speech recognition may use your browser’s online service.</p>'+
    '<label>Warm-up <select id="topic"><option value="0">Food</option><option value="1" selected>After school</option><option value="2">Friends</option></select></label>'+
    '<label>Question set <select id="form">'+keys.map(k=>'<option value="'+k+'" '+(k===next?'selected':'')+'>'+k+(history.some(a=>a.form===k)?' · seen before':'')+'</option>').join('')+'</select></label>'+
    actions(btn('startOral','Start →',true)+'<button data-do="level">Back to Level</button>')+
    (history.length?'<details><summary>Previous checks</summary>'+history.reverse().map(summary).join('')+'</details>':'')+
    '<small>Choose a fresh set for a first attempt. A repeated set is practice. An adult rates these longer spoken answers. This check gives no school grade.</small>');
  bind('startOral',()=>{
   warm=chats[Number($('#topic').value)]||chats[0];form=$('#form').value;bank=forms[form];started=Date.now();step=-2;saved=false;
   ratings=Array(4).fill(null);spoken=Array(6).fill(false);listen=Array(3).fill(null);
   views=Array.from({length:9},()=>({plays:0,adult:false}));show();
  });
 }
 function player(i){
  const c=clips[i];if(!c)return '';
  return '<div><audio style="display:block;width:100%;margin-bottom:8px" controls preload="metadata" src="'+c.url+'"></audio>'+
   '<a style="display:inline-block;padding:10px;color:var(--accent);font-weight:bold" download="Mandarin-'+day()+'-'+form+'-'+((i+2)%6+1)+'-'+(i>3?'warmup':i?'answer':'read')+'.'+c.ext+'" href="'+c.url+'">Download clip '+((i+2)%6+1)+'</a></div>';
 }
 function unlock(status){
  const t=$('#recStatus');if(!t)return;
  t.textContent=status;
  root.querySelectorAll('#oralCheck button:not(#decode *)').forEach(b=>b.disabled=false);
  $('#endRec').hidden=true;$('#rec').hidden=false;
  $('#rec').textContent=clips[idx()]?'Record again':'Record';
  $('#playback').innerHTML=player(idx());
  $('#skipOral').textContent=clips[idx()]?'Discard clip & skip':'Skip this item';
  $('#nextSpoken').textContent=clips[idx()]?'Keep clip & continue →':'I answered aloud →';
 }
 async function record(){
  if(session||!alive||document.hidden||root.querySelector('main').hidden)return;
  const key=++request,i=idx();stopVoice();
  root.querySelectorAll('#oralCheck button:not(#decode *)').forEach(b=>b.disabled=true);
  $('#recStatus').textContent='Waiting for microphone permission…';
  $('#endRec').hidden=false;$('#endRec').disabled=false;$('#endRec').textContent='Cancel';
  $('#endRec').onclick=()=>{stop();if(!session)unlock('Microphone off.');};
  let stream;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
   if(!alive||key!==request||document.hidden||root.querySelector('main').hidden){stopTracks(stream);return;}
   const rec=new MediaRecorder(stream),chunks=[],t0=Date.now(),c={rec,stream,i};session=c;
   rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
   rec.onerror=()=>{c.failed=true;if(session===c)stop();};
   rec.onstop=()=>{
    stopDecode(c);clearInterval(c.timer);stopTracks(stream);
    if(session!==c||!alive)return;
    session=null;
    if(!chunks.length||c.failed){decode?.discard?.(i);unlock('No new clip. Try again or speak to an adult.');return;}
    const type=rec.mimeType||chunks[0].type||'audio/webm';
    const blob=new Blob(chunks,{type});
    if(clips[i])URL.revokeObjectURL(clips[i].url);
    clips[i]={url:URL.createObjectURL(blob),ext:type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm'};
    unlock('Microphone off. Play back your answer or download it.');
   };
   rec.start();
   try{decode?.start?.(i,stream);}catch{}
   $('#rec').hidden=true;$('#endRec').textContent='Stop recording';
   $('#playback').replaceChildren();
   const clock=()=>{
    const elapsed=Math.floor((Date.now()-t0)/1000);
    if(elapsed>=90){stop();return;}
    $('#recStatus').textContent='● Recording · '+elapsed+'s / 90s';
   };
   c.timer=setInterval(clock,500);clock();
  }catch{
   stopTracks(stream);
   if(alive&&key===request){session=null;unlock('Microphone unavailable. Speak to an adult instead.');}
  }
 }
 function audioControls(){
  return '<div>'+actions(btn('hear','▶ Listen in Mandarin',true)+btn('helper','Adult reads aloud'))+
   '<small id="audio" role="status" hidden></small><div id="reader"></div></div>';
 }
 function wireAudio(text,enable){
  bind('hear',()=>{stopVoice();$('#reader').replaceChildren();
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
    $('#audio').hidden=false;$('#audio').textContent='Ask an adult to read this item aloud, or skip it.';return;
   }
   $('#audio').hidden=true;views[step+2].plays++;speak(text);
   if($('#audio').hidden)enable();else $('#audio').textContent='Ask an adult to read this item aloud, or skip it.';});
  bind('helper',()=>{
   stopVoice();
   $('#reader').innerHTML='<p>Pass the tablet to an adult. Please look away.</p>'+btn('reveal','Adult · Show script')+' '+btn('dismiss','Cancel');
   bind('dismiss',()=>$('#reader').replaceChildren());
   bind('reveal',()=>{
    $('#reader').innerHTML=zh(text)+btn('hideText','Hide & hand back',true);
    $('#response').hidden=true;
    bind('hideText',()=>{views[step+2].adult=true;$('#reader').replaceChildren();enable();});
   });
  });
 }
 function advance(){stopVoice();step++;show();}
 function show(){
  if(step>=7)return review();
  const sub='Set '+form+' · '+(step<0?'Warm-up '+(step+3)+' of 2':(step+1)+' of 7');
  if(step>=4){
   const i=step-4,[audio,q,choices,correct]=bank.items[i];
   render('Listen and choose',audioControls()+'<div id="response" hidden><h2>'+h(q)+'</h2><div class="choices long">'+
     choices.map((x,k)=>btn('choice'+k,h(x))).join('')+'</div></div>'+btn('skipOral','Skip this item'),sub);
   wireAudio(audio,()=>$('#response').hidden=false);
   choices.forEach((_,k)=>bind('choice'+k,()=>{listen[i]=k===correct;advance();}));
   bind('skipOral',advance);return;
  }
  const i=idx(),ask=step<0?warm[i-4]:i?bank.ask[i-1]:'';
  render(step<0?'Let’s chat':labels[i],(i?'<p>'+(step<0?'Answer in Mandarin. This warm-up is unscored.':'Listen and answer in Mandarin after the voice stops.')+'</p>'+audioControls():
    '<p>Read this aloud in Mandarin on your own. If you get stuck, move on to the next word.</p>'+zh(bank.read))+
    '<div id="response" '+(i?'hidden':'')+'>'+
    (step<0?'<details class="warmHelp"><summary>Show question with Pinyin</summary>'+annotated(ask)+'</details>':'')+
    (ready()?'<small>Recording is temporary. If you turn on transcription, your browser may send speech to its online service.</small><div id="decode"></div>'+actions(btn('rec','Record')+'<button id="endRec" hidden>Stop recording</button>')+
    '<p id="recStatus" role="status" style="color:var(--pop);margin:10px 0">Recording is optional. It stops after 90 seconds.</p><div id="playback"></div>':
    '<p>Recording is unavailable here. Answer aloud with an adult.</p>')+
    actions(btn('nextSpoken','I answered aloud →',true))+'</div>'+btn('skipOral','Skip this item'),sub);
  if(ready())try{decode?.mount?.($('#decode'),i);}catch{}
  if(i)wireAudio((i<3?bank.scene:'')+ask,()=>$('#response').hidden=false);
  bind('rec',record);
  bind('nextSpoken',()=>{spoken[i]=true;advance();});
  bind('skipOral',()=>{
   decode?.discard?.(i);if(clips[i]){URL.revokeObjectURL(clips[i].url);clips[i]=null;}
   advance();
  });
 }
 function review(){
  const rated=spoken.slice(0,4).some(Boolean),counts=listen.filter(x=>x!==null);
  render('Ready for review',
   '<p>Listening · '+(counts.length?score(counts)+' correct on attempted items':'Unscored')+'. Skipped '+(3-counts.length)+'.</p>'+
   (rated?'<p>Hand the tablet to an adult. Listen to the clips or rate what you heard live. Leave unheard responses unrated. Check clarity, tones and meaning, allowing for accent.</p>':'')+
   (clips.some(Boolean)?'<p><b>Keep a copy?</b> Download each clip below before leaving. To ask for feedback, an adult can share the clips with the prompt sheet.</p>'+btn('prompts','Download prompt sheet'):'')+
   warm.map((question,k)=>spoken[k+4]?'<details open><summary>Warm-up '+(k+1)+' · unscored</summary>'+zh(question)+player(k+4)+'<div data-transcript="'+(k+4)+'"></div></details>':'').join('')+
   (spoken.slice(1,4).some(Boolean)?'<details><summary>Adult · Conversation situation</summary>'+zh(bank.scene)+'</details>':'')+
   spoken.slice(0,4).map((done,i)=>!done?'':('<details open><summary>'+labels[i]+'</summary>'+zh(i?bank.ask[i-1]:bank.read)+player(i)+
   '<div data-transcript="'+i+'"></div><label>Adult rating<select style="display:block;width:100%;margin-top:8px" id="mark'+i+'"><option value="">Unrated</option>'+
    [0,1,2,3].map(n=>'<option value="'+n+'">'+n+' / 3</option>').join('')+'</select></label>'+
   '<small>0 · Attempted, no understandable relevant response.<br>'+criteria[i].map((s,k)=>(k+1)+' · '+s).join('<br>')+'</small></details>')).join('')+
   '<details><summary>Listening review</summary>'+bank.items.map(([line,q,opts,k],i)=>'<p>'+h(q)+' · '+(listen[i]===null?'Skipped':listen[i]?'Correct':'Missed')+'</p>'+zh(line)+'<b>'+h(opts[k])+'</b>').join('')+'</details>'+
   actions((spoken.some(Boolean)||counts.length?btn('finishOral','Save results',true):'')+'<button data-do="level">Leave without saving</button>')+'<small>Home practice only. Scores do not affect your literacy level.</small>');
  try{decode?.review?.();}catch{}
  bind('prompts',()=>{
   const content=['Mandarin check · Set '+form+' · '+day(),'Clip 1 · Warm-up · '+warm[0],'Clip 2 · Warm-up · '+warm[1],'Clip 3 · '+bank.read,'Situation · '+bank.scene,...bank.ask.map((s,i)=>'Clip '+(i+4)+' · '+s),'Please comment on clarity, tones, phrasing and whether each answer addresses the question.'].join('\n\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download='Mandarin-'+day()+'-'+form+'-prompts.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  });
  bind('finishOral',()=>{
   if(saved)return;saved=true;
   ratings=spoken.slice(0,4).map((ok,i)=>ok&&$('#mark'+i).value!==''?Number($('#mark'+i).value):null);
   const r={v:1,day:day(),form,topic:chats.indexOf(warm),started,completed:Date.now(),spoken:spoken.slice(0,4),warmup:spoken.slice(4),ratings,listening:listen,views};
   state().oralHistory=recent().concat(r).slice(-12);save(true);
   decode?.release?.();decode=null;
   render('Mandarin check complete',summary(r)+'<p>Only your results are saved. A dash means the task was skipped or unrated.</p>'+
    (clips.some(Boolean)?'<p>Download any clips you’d like to keep before leaving.</p>'+clips.map((c,i)=>c?player(i):'').join(''):'')+
    actions('<button class="primary" data-do="level">Back to Level</button>'+(window.ToneCoach?'<button data-do="tones" data-deck="'+(r.topic===1?2:0)+'">Go to tone practice</button>':'')));
  });
 }
 return {open,release,suspend:()=>visibility({type:'pagehide'}),get recording(){return !!session;}};
};
