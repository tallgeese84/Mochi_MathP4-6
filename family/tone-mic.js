/* Single-syllable recording. No SpeechRecognition or remote transcription. */
(function (root){
'use strict';
root.ToneMic=function({asset,update,level,result}){
 let ctx=null,worker=null,ready=false,disposed=false,seq=0,playing=null;
 let capture=null,loading,checking,local=null,preparing=null;
 const Context=root.AudioContext||root.webkitAudioContext;
 function stopAudio(){
  if(!playing)return;
  try{playing.pause?playing.pause():playing.stop();}catch{}
  playing=null;
 }
 function stopStream(stream){stream?.getTracks().forEach(t=>t.stop());}
 function disconnect(c){
  if(!c)return;
  clearTimeout(c.limit);
  if(c.worklet)c.node.port.onmessage=null;
  else if(c.node)c.node.onaudioprocess=null;
  stopStream(c.stream);
  for(const n of [c.source,c.node,c.mute])try{n?.disconnect();}catch{}
 }
 function cancel(){
  seq++;stopAudio();clearTimeout(checking);
  const c=capture;capture=null;disconnect(c);
 }
 function failure(){
  if(disposed)return;
  cancel();clearTimeout(loading);ready=false;worker?.terminate();worker=null;
  update('error','The pitch model could not start. Reconnect or try a recent version of Chrome.');
 }
 function init(){
  if(disposed)return;
  if(!Context||!navigator.mediaDevices?.getUserMedia||!root.Worker){
   update('unsupported','Use a browser with microphone and audio support. You can still listen to the examples.');return;
  }
  clearTimeout(loading);worker?.terminate();ready=false;
  update('loading','Getting the pitch model ready…');
  try{
   const current=worker=new Worker(asset('tone-engine.mjs'),{type:'module'});
   current.onmessage=({data})=>{
    if(disposed||current!==worker)return;
    if(data.ready){ready=true;clearTimeout(loading);update('ready','');return;}
    if(data.id!==undefined&&data.id!==seq)return;
    if(data.error){failure();return;}
    clearTimeout(checking);result(data.result);
   };
   current.onerror=()=>{if(current===worker)failure();};
   loading=setTimeout(failure,35000);current.postMessage({init:true});
  }catch{failure();}
 }
 function context(){
  if(!ctx||ctx.state==='closed')ctx=new Context();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return ctx;
 }
 function example(mp3){
  if(disposed||capture)return;
  stopAudio();
  const a=playing=new Audio('data:audio/mpeg;base64,'+mp3);
  const failed=()=>{if(a===playing)update('playback','Tap Listen again to play the example.');};
  a.onerror=failed;
  try{a.play()?.catch(failed);}catch{failed();}
 }
 function replay(){
  if(disposed||capture||!local)return;
  stopAudio();
  try{
   const a=context(),buf=a.createBuffer(1,local.data.length,local.rate);
   buf.copyToChannel(local.data,0);
   const src=playing=a.createBufferSource();src.buffer=buf;src.connect(a.destination);
   src.start();
  }catch{update('playback','Could not play this attempt. Please record again.');}
 }
 function finish(){
  const c=capture;if(!c||disposed)return;
  capture=null;disconnect(c);
  if(!c.started){seq++;update('ready','Microphone off.');return;}
  if(!c.length){update('ready','No audio received. Check microphone access and try again.');return;}
  const samples=new Float32Array(c.length);let index=0;
  for(const block of c.parts){samples.set(block,index);index+=block.length;}
  local={data:samples.slice(),rate:c.rate};
  update('checking','Checking the pitch…');
  checking=setTimeout(failure,10000);
  try{worker.postMessage({samples,rate:c.rate,id:c.id},[samples.buffer]);}catch{failure();}
 }
 async function record(){
  if(disposed||capture||document.hidden||!ready)return;
  cancel();local=null;
  const c=capture={parts:[],length:0,id:seq};
  const live=()=>!disposed&&capture===c&&seq===c.id&&!document.hidden;
  update('waiting','Allow the microphone when asked. Wait for “Speak now”.');
  try{
   const a=context();
   if(a.audioWorklet&&root.AudioWorkletNode){
    preparing??=a.audioWorklet.addModule(asset('tone-capture.js')).then(()=>true).catch(()=>false);
   }
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,autoGainControl:false,noiseSuppression:false},video:false});
   if(!live()){stopStream(stream);return;}
   c.stream=stream;
   c.limit=setTimeout(()=>{if(capture===c)finish();},7000);
   if(a.state==='suspended')await a.resume();
   const ok=await preparing;
   if(!live()){disconnect(c);return;}
   c.source=a.createMediaStreamSource(stream);c.rate=a.sampleRate;
   function take(block){
    if(!live())return;
    if(!block){finish();return;}
    c.parts.push(block);c.length+=block.length;
    if(c.length-c.last>=c.rate/24){
     let power=0;for(const x of block)power+=x*x;
     level(c.length/c.rate,Math.min(1,8*Math.sqrt(power/block.length)));c.last=c.length;
    }
    if(c.length>=c.rate*2.8)finish();
   }
   if(ok){
    c.worklet=true;
    c.node=new AudioWorkletNode(a,'syllable-input',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});
    c.node.port.onmessage=e=>take(e.data);
    c.node.onprocessorerror=()=>{if(live())finish();};
   }else{
    // WebViews without audio worklets can still capture PCM.
    c.node=a.createScriptProcessor(2048,1,1);
    c.node.onaudioprocess=e=>take(e.inputBuffer.getChannelData(0).slice());
   }
   c.mute=a.createGain();c.mute.gain.value=0;
   c.last=0;c.started=true;
   c.source.connect(c.node);c.node.connect(c.mute);c.mute.connect(a.destination);
   clearTimeout(c.limit);c.limit=setTimeout(()=>{if(capture===c)finish();},3000);
   update('recording','Speak now. Say the character once.');
  }catch(e){
   disconnect(c);if(capture!==c||disposed)return;capture=null;
   update('ready',e.name==='NotAllowedError'?'Microphone blocked. Allow it in site settings, then tap Record.':'Microphone unavailable. Close other recording apps and try again.');
  }
 }
 function clear(){cancel();local=null;}
 function release(){
  disposed=true;clear();clearTimeout(loading);worker?.terminate();worker=null;
  if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
  ctx=null;
 }
 return {init,record,finish,example,replay,cancel,clear,release,get ready(){return ready;},get hasReplay(){return !!local;},get recording(){return !!capture;}};
};
})(globalThis);
