/* Mochi v4.3.1 — mirror the exact Back up learning JSON to private Google Drive via Apps Script. */
(function(){
'use strict';
const URL_KEY='mochi_drive_mirror_url_v1';
const SECRET_KEY='mochi_drive_mirror_secret_v1';
// v1 recorded opaque attempts, not acknowledgements. Do not promote them.
const LAST_KEY='mochi_drive_ack_v2',DIRTY='mochi_drive_pending_v2',STAMP='mochi_drive_calendar_v2';
const stamp=()=>[APP_VERSION,window.MochiPlanner.TIME_ZONE,window.MochiPlanner.localDay()].join('|');
let failures=0;
let nativeSave=null;
let timer=null;
let busy=false;
let pending=false;
let lastMessage='Drive mirror not configured.';

function get(k){try{return localStorage.getItem(k)||'';}catch(e){return'';}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function relayUrl(){return get(URL_KEY).trim();}
function secret(){return get(SECRET_KEY).trim();}
function configured(){return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(relayUrl())&&secret().length>=24;}
function randomSecret(){
  const bytes=new Uint8Array(24);crypto.getRandomValues(bytes);
  return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
function backupObject(){return window.MochiReview.build(S,APP_VERSION);}
function status(text,kind=''){lastMessage=text;const el=document.getElementById('driveMirrorStatus');if(el){el.textContent=text;el.dataset.kind=kind;}}
async function mirrorNow(reason='auto'){
  if(!configured())return false;
  set(DIRTY,'1');
  if(busy){pending=true;return false;}
  clearTimeout(timer);timer=null;
  if(navigator.onLine===false){status('Offline. Changes remain on this device until the next sync.','bad');return false;}
  busy=true;status('Sending the latest learning backup to Drive…');
  const signature=stamp(),url=relayUrl(),token=secret(),sameSettings=()=>url===relayUrl()&&token===secret();
  try{
    const payload=JSON.stringify({secret:token,reason,backup:backupObject()});
    // Simple POST, just like readNextSession. The existing relay returns JSON
    // after writing both files. Never equate opaque HTTP success with a save.
    const reply=await window.MochiNetwork.request(url,{method:'POST',mode:'cors',credentials:'omit',redirect:'follow',cache:'no-store',keepalive:reason==='pagehide'&&new Blob([payload]).size<60000,headers:{'Content-Type':'text/plain;charset=utf-8'},body:payload},true,60000);
    if(!sameSettings())return false;
    if(reply?.ok!==true||reply.latest!=='euna-mochi-latest.json'||!(reply.bytes>0)){
      status('Drive did not confirm the backup. Check the mirror settings and try Mirror now.','bad');
      failures++;return false;
    }
    const at=new Date().toISOString();set(LAST_KEY,at);set(STAMP,signature);
    failures=0;if(!pending&&signature===stamp())set(DIRTY,'');
    status('Drive confirmed the backup · '+new Date(at).toLocaleString(),'ok');
    return true;
  }catch(_){
    if(sameSettings()){failures++;status('Drive backup unconfirmed. Work is saved locally. Retry with Mirror now.','bad');}
    return false;
  }finally{
    busy=false;
    const changed=pending||!sameSettings()||signature!==stamp();pending=false;
    if(changed)schedule();
    else if(failures>0&&failures<=2&&!document.hidden)schedule(failures===1?30000:120000);
  }
}
function schedule(delay=12000){
  if(!configured())return;
  set(DIRTY,'1');
  if(busy){pending=true;return;}
  // Leading deadline: continuous handwriting and timer saves cannot postpone it.
  if(timer!==null||navigator.onLine===false)return;
  timer=setTimeout(()=>{timer=null;return mirrorNow('autosave');},delay);
}
function wrapSave(){
  if(nativeSave||typeof save!=='function')return;
  nativeSave=save;
  save=async function(obj){const r=await nativeSave(obj);schedule();return r;};
}
function hookBackupButton(){
  const b=document.getElementById('exportLearning');
  if(!b||b.dataset.driveMirrorHook)return;
  b.dataset.driveMirrorHook='1';
  b.addEventListener('click',()=>setTimeout(()=>mirrorNow('manual-backup'),0));
}
function revealSecret(show){
  const input=document.getElementById('driveMirrorSecret'),button=document.getElementById('driveMirrorShow');
  input.type=show?'text':'password';button.textContent=show?'Hide secret':'Show secret';button.setAttribute('aria-pressed',String(show));
}
async function copySecret(){
  const input=document.getElementById('driveMirrorSecret'),value=input.value;
  if(!value){status('Generate or enter a secret first.');return;}
  let timeout;
  try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
    await Promise.race([navigator.clipboard.writeText(value),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Clipboard timeout')),2000);})]);
    status('Secret copied. Paste it into Google Apps Script’s MIRROR_SECRET value and use the same secret on Euna’s tablet.');
  }catch(e){
    revealSecret(true);input.focus();input.select();input.setSelectionRange(0,value.length);
    status('Automatic copy was blocked. The secret is now visible and selected: press Ctrl+C or Command+C, or touch and hold the text and choose Copy.');
  }finally{clearTimeout(timeout);}
}
function mount(){
  if(document.getElementById('driveMirrorDetails'))return;
  const anchor=document.getElementById('cloudSyncDetails')||document.getElementById('backupStatus');if(!anchor)return;
  const d=document.createElement('details');d.id='driveMirrorDetails';d.className='study-details';
  d.innerHTML=`<summary>ChatGPT learning mirror</summary>
    <p class="study-note">Copies the same JSON made by “Back up learning” into your private Google Drive. Firebase remains the live cross-device database.</p>
    <label class="study-field">Apps Script web-app URL<input id="driveMirrorUrl" type="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <label class="study-field">Mirror secret<input id="driveMirrorSecret" type="password" autocomplete="off" minlength="24" spellcheck="false" autocapitalize="none" autocorrect="off" aria-describedby="driveMirrorSecretHelp" placeholder="Private relay secret"></label>
    <div class="study-actions"><button type="button" class="btn quiet" id="driveMirrorShow" aria-controls="driveMirrorSecret" aria-pressed="false">Show secret</button><button type="button" class="btn quiet" id="driveMirrorCopy">Copy secret</button></div>
    <p class="study-note" id="driveMirrorSecretHelp">The dots hide your secret. Copy secret copies the actual characters. Paste them into the Value beside MIRROR_SECRET in Google Apps Script. Use the identical secret on each device.</p>
    <div class="study-actions"><button class="btn quiet" id="driveMirrorGenerate">Generate secret</button><button class="btn quiet" id="driveMirrorSave">Save settings</button><button class="btn quiet" id="driveMirrorNow">Mirror now</button></div>
    <p class="study-note">Drive folder ID for the relay: <code>1A5A9LZ6vTP2UckVtl5DwdVkc8-ktnlX2</code></p>
    <p id="driveMirrorStatus" class="study-status" role="status"></p>`;
  anchor.insertAdjacentElement('afterend',d);
  document.getElementById('driveMirrorShow').onclick=()=>revealSecret(document.getElementById('driveMirrorSecret').type==='password');
  document.getElementById('driveMirrorCopy').onclick=copySecret;
  document.getElementById('driveMirrorGenerate').onclick=()=>{const v=randomSecret();document.getElementById('driveMirrorSecret').value=v;status('Secret generated. Tap Copy secret, then paste it into the Value beside MIRROR_SECRET in Google Apps Script. Save settings here after entering the web-app URL.');};
  document.getElementById('driveMirrorSave').onclick=()=>{const u=document.getElementById('driveMirrorUrl').value.trim(),s=document.getElementById('driveMirrorSecret').value.trim();if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(u)){status('Paste the deployed Apps Script /exec URL.','bad');return;}if(s.length<24){status('Mirror secret must be at least 24 characters.','bad');return;}set(URL_KEY,u);set(SECRET_KEY,s);status('Drive mirror settings saved.','ok');paint();document.dispatchEvent(new Event('mochi:mirror-settings'));};
  document.getElementById('driveMirrorNow').onclick=()=>mirrorNow('manual');
  paint();
}
function paint(){
  const u=document.getElementById('driveMirrorUrl'),s=document.getElementById('driveMirrorSecret'),st=document.getElementById('driveMirrorStatus');
  if(u&&document.activeElement!==u)u.value=relayUrl();
  if(s&&document.activeElement!==s)s.value=secret();
  if(st&&!busy){
    const last=get(LAST_KEY);
    if(configured()&&lastMessage==='Drive mirror not configured.')lastMessage=last?'Last confirmed backup · '+new Date(last).toLocaleString():'Waiting for Drive confirmation.';
    st.textContent=lastMessage;
  }
}
function init(){
  wrapSave();mount();hookBackupButton();
  const resume=()=>{if(configured()&&!document.hidden&&(get(DIRTY)||get(STAMP)!==stamp()))schedule(3000);};
  const flush=()=>{if(get(DIRTY)&&!busy)mirrorNow('pagehide');};
  for(const name of ['mochi:chinese','mochi:cloud-merged','mochi:nightly-receipt','mochi:study-day','mochi:mirror-settings'])document.addEventListener(name,()=>schedule(3000));
  window.addEventListener('online',()=>schedule(3000));
  for(const name of ['focus','pageshow'])window.addEventListener(name,resume);
  document.addEventListener('visibilitychange',()=>document.hidden?flush():resume());
  window.addEventListener('pagehide',flush);
  resume();setTimeout(()=>{mount();hookBackupButton();},1000);
}
if(window.MochiReady)init();else document.addEventListener('mochi:ready',init,{once:true});
})();
