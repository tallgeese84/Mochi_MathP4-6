'use strict';
/* Opt-in browser transcription. No audio or decoded text is put into student
   state, family sync or local storage. Speech recognition is never a grade. */
window.HuawenDecode=function({root}){
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 const drafts=new Map();
 let current=null,active=null,enabled=false,closed=false;
 function abandon(){
   const a=active;if(!a)return;
   active=null;clearTimeout(a.timer);
   try{a.rec.abort();}catch{}
 }
 function update(a,msg){
   if(closed||current?.index!==a.index)return;
   current.status.textContent=msg;
   current.box.value=drafts.get(a.index)||'';
 }
 function mount(slot,index){
   if(!slot||closed)return;
   slot.innerHTML=(Engine?'<label class="voiceOption"><input type="checkbox" id="transcribe"> Transcribe Mandarin for this check</label>':
     '<small>Live transcription is unavailable here. Record your voice, then try your keyboard’s Mandarin microphone below.</small>')+
    '<div role="status" class="decodeStatus"></div>'+
    '<label class="decodeLabel" hidden>What I heard · 自动转写<textarea rows="2" lang="zh-Hans" autocomplete="off" spellcheck="false" placeholder="Use the Mandarin keyboard microphone or type a correction"></textarea></label>'+
    '<small class="decodeHelp" hidden>Check the words against the recording. This text can be wrong and cannot score tones. It clears when you leave.</small>';
   const toggle=slot.querySelector('input'),box=slot.querySelector('textarea'),status=slot.querySelector('.decodeStatus');
   const a=current={index,toggle,box,status,slot};
   function show(){
     slot.querySelector('.decodeLabel').hidden=slot.querySelector('.decodeHelp').hidden=!!Engine&&!enabled;
     box.value=drafts.get(index)||'';
   }
   if(toggle){
     toggle.checked=enabled;
     toggle.onchange=()=>{
       enabled=toggle.checked;show();
       status.textContent=enabled?'Tap Record and speak after the prompt.':'Recording only.';
     };
   }
   box.oninput=()=>{
     if(active?.index===index)abandon();
     drafts.set(index,box.value.slice(0,2500));status.textContent='Edited on this tablet.';
   };
   show();
 }
 function start(index,stream){
   if(closed||current?.index!==index)return;
   abandon();drafts.delete(index);
   const {toggle,box,status}=current;
   if(toggle)toggle.disabled=true;
   box.value='';box.readOnly=true;status.textContent='';
   if(!enabled||!Engine)return;
   try{
     const rec=new Engine();
     const a=active={rec,index,stopping:false,failed:false};
     rec.lang='zh-CN';rec.interimResults=true;rec.continuous=true;rec.maxAlternatives=1;
     const live=()=>!closed&&active===a;
     rec.onstart=()=>{if(live()&&!a.stopping)update(a,'Listening in Mandarin…');};
     rec.onresult=e=>{
       if(!live())return;
       // Rebuild from the current result list. Appending each partial would
       // duplicate words when Android revises a phrase.
       const words=Array.from(e.results,x=>x[0]?.transcript||'').join('').trim().slice(0,2500);
       if(words)drafts.set(index,words);
       update(a,a.stopping?'Checking the words…':'Listening in Mandarin…');
     };
     rec.onerror=e=>{
       if(!live())return;
       a.failed=true;
       update(a,({'network':'Speech service unavailable. Check your connection.',
        'not-allowed':'Speech recognition permission declined.',
        'service-not-allowed':'This browser blocked speech recognition.',
        'language-not-supported':'Mandarin recognition is unavailable here.',
        'no-speech':'No speech was recognised.'})[e.error]||'Could not finish the transcript. You can still play the recording.');
     };
     rec.onend=()=>{
       if(!live())return;active=null;clearTimeout(a.timer);
       if(!a.failed)update(a,!a.stopping?'Transcription ended. Recording continues until you tap Stop.':
        drafts.has(index)?'Check the transcript below.':'No words detected. Replay or try again.');
     };
     status.textContent='Starting Mandarin transcription…';
     const track=stream.getAudioTracks?.()[0];
     if(track){try{rec.start(track);}catch(e){if(e.name!=='TypeError')throw e;rec.start();}}
     else rec.start();
   }catch{abandon();status.textContent='Live transcription could not start. Your recording still works.';}
 }
 function stop(index){
   if(current?.index===index){
     current.box.readOnly=false;if(current.toggle)current.toggle.disabled=false;
   }
   const a=active;if(!a||a.index!==index||a.stopping)return;
   a.stopping=true;
   try{a.rec.stop();}catch{abandon();return;}
   if(active===a)a.timer=setTimeout(()=>{
     if(active!==a)return;
     abandon();update(a,drafts.has(index)?'Check the words below.':'No transcript. Replay the clip or try again.');
   },3500);
 }
 function review(){
   root.querySelectorAll('#oralCheck [data-transcript]').forEach(el=>{
     const t=drafts.get(Number(el.dataset.transcript));
     if(!t)return;
     const p=document.createElement('p');p.lang='zh-Hans';p.textContent=t;el.replaceChildren('Transcript · check against audio',p);
   });
 }
 function release(){closed=true;abandon();drafts.clear();current=null;enabled=false;}
 function discard(index){
   if(active?.index===index)abandon();
   drafts.delete(index);
   if(current?.index===index){current.box.value='';current.status.textContent='';}
 }
 return {mount,start,stop,review,release,discard};
};
