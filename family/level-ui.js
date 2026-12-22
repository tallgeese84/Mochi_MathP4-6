'use strict';
/* Euna's placement screen shares the classroom timer, offline data and storage.
   Raw strokes, any speech and unfinished answers stay out of the family record. */
window.MochiLevelUI=function({check:C,root,state,ink,live,page,save,safe:h,close}) {
const $=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
const bind=(id,fn)=>{const el=$('#'+id);if(el)el.onclick=fn;};
const action=(id,text,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+text+'</button>';
const date=t=>new Date(t).toLocaleDateString('en-SG',{day:'numeric',month:'short',year:'numeric'});
const zh=s=>'<span lang="zh-Hans">'+h(s)+'</span>';
const wrap=body=>'<div class="lc">'+body+'</div>';
const buttonRow=body=>'<div class="lc-actions">'+body+'</div>';
const pickHistory=()=>C.merge(state().levelRuns);
const newest=()=>pickHistory().at(-1);
const intro={write:'Write one missing character from memory.',glyph:'Pick the sound and tone of the marked character.',
  usage:'Choose the best words for each sentence.',read:'Read short passages and use the clues.',listen:'Listen in Mandarin, then choose an answer.'};
const scale=(active=-1,last=6)=>'<div class="lc-scale" aria-label="Primary 1 to Primary '+last+'">'+Array.from({length:last},(_,i)=>'<span class="'+(i+1===active?'current':'')+'">P'+(i+1)+'</span>').join('')+'</div>';
const parts=()=>'<ol class="lc-parts">'+C.core.map(k=>'<li><b>'+zh(C.titles[k])+'</b><div><strong>'+C.labels[k]+'</strong><small>'+intro[k]+'</small></div></li>').join('')+'</ol>';
const method=()=>`<details class="lc-method"><summary>How Mochi estimates a level</summary>
  <p>Each skill starts at P3. Meeting the target leads to P5 and then P4 or P6. Otherwise the check goes to P1, then P2 if the P1 target is met. Only sampled levels appear in the results.</p>
  <p>A set needs 4 correct choices out of up to 6, or 3 correct characters out of up to 4. It ends as soon as the outcome is clear. “I’m not sure” counts as a miss. There is no speed score.</p>
  <p>The literacy estimate is the highest level reached by comprehension and at least two other core skills. Use the individual levels when the skills differ by two or more grades. A missed P1 target is shown as developing. Skipping the P1 sample may leave too little evidence.</p>
  <p>These are Mochi’s home screening rules. They have no official cut scores or national norms. Character reading checks pinyin as well as recognition. Pen checks require the expected stroke order. Confirm close results with fresh work or a teacher.</p>
  <p>The reference is Singapore’s 2015 standard primary Chinese syllabus. Characters come from the grade’s recognition and writing lists. The other questions are original samples of related skills. Listening and adult observations are reported separately.</p>
  <p><a href="https://www.moe.gov.sg/-/media/files/primary/2015characterlistprimarychinese.ashx" target="_blank" rel="noopener">MOE character lists</a> · <a href="https://www.moe.gov.sg/-/media/files/primary/chinese-primary-2015.pdf" target="_blank" rel="noopener">2015 Chinese syllabus</a></p></details>`;
const runsFor=d=>C.replay(d.form,d.answers,d.kind==='listen'?['listen']:C.core);
const nextForm=()=>newest()?.form==='A'?'B':'A';
const card=body=>'<section class="card">'+body+'</section>';
let dispose=null;
function release(){if(dispose)dispose();dispose=null;}
function home(){
  const d=state().levelDraft,prev=newest();
  if(!d&&prev)return report(prev);
  if(d){
    const prog=runsFor(d),q=prog?.next;
    const body=q?`<div class="lc-kicker">Form ${h(d.form)} · ${d.answers.length} answered</div>
       <h1>Pick up where you left off</h1><p>Next up · ${C.labels[q.skill]}. Submitted answers are saved on this device. You can redraw an unfinished character.</p>
       ${buttonRow(action('lvGo','Resume check →',true)+(prev?action('lvLast','Last report'):''))}`:
       '<h1>This attempt could not be opened</h1><p>Your completed reports are safe. You can start a new attempt.</p>';
    page('level',wrap(card(body+'<details><summary>Discard this unfinished check</summary><p>This clears only the answers in this attempt.</p>'+action('lvDiscard','Discard attempt')+'</details>')));
    bind('lvGo',proceed);bind('lvLast',()=>report(prev));bind('lvDiscard',()=>{delete state().levelDraft;save();home();});return;
  }
  startPage();
}
function startPage(){
  const form=nextForm(),p=newest();
  const warning=p&&p.cycle>=2?'<p class="lc-note">You have seen this form before. Familiar questions can make a repeat score higher.</p>':'';
  page('level',wrap(`<div class="lc-intro"><section class="lc-cover">
    <div class="lc-kicker">华文测评 · FORM ${form}</div><h1>Chinese level check</h1>
    <p>Let’s find where to start, Euna. The questions get easier or harder as you go.</p>${scale()}
    <p>Take about 15–25 minutes, or split it up. Work on your own without a dictionary. Choose “I’m not sure” when you don’t know.</p>
    ${warning}${buttonRow(action('lvStart','Start check →',true)+(p?action('lvPrior','Go back'):''))}
    <small>Active time counts towards Chinese today. You can pause at any time. A new level sets your practice starting point. You keep your progress and rewards.</small></section>
    <section class="card"><h2>Four short sections</h2>${parts()}<small>Optional afterwards · Listening, speaking and a writing sample</small></section></div>
    <p class="lc-foot">Singapore standard Chinese · Unofficial home estimate</p>${method()}`));
  bind('lvPrior',home);
  bind('lvStart',()=>{
    if(state().levelDraft)return home();
    state().levelDraft={v:1,kind:'core',form,cycle:(p?.cycle||0)+1,started:Date.now(),answers:''};save();proceed();
  });
}
function proceed(){
  const d=state().levelDraft;if(!d)return home();
  const progress=runsFor(d);if(!progress?.next)return home();
  const q=progress.next,k=q.skill;
  const i=C.core.indexOf(k);
  const part=i<0?'Listening · Optional':'Part '+(i+1)+' of 4';
  const count=progress.rows.filter(t=>t.skill===k).length+1;
  const top=`<div class="lc-top"><div><div class="lc-kicker">${part} · Question ${count}</div><h1>${zh(C.titles[k])} · ${C.labels[k]}</h1></div>
      ${i<0?'':'<div class="lc-steps" aria-hidden="true">'+C.core.map((s,j)=>'<i class="'+(j<i?'done':j===i?'here':'')+'"></i>').join('')+'</div>'}</div>`;
  let busy=false,stamp;
  function answer(a){
    if(busy||!live(stamp)||state().levelDraft!==d)return;busy=true;
    d.answers+=a;const next=runsFor(d);
    if(!next){d.answers=d.answers.slice(0,-1);busy=false;return home();}
    if(!next.next){
      let result;
      if(d.kind==='listen'){
        const prior=pickHistory().find(r=>C.key(r)===d.forRun);
        if(!prior){delete state().levelDraft;save();return home();}
        result={...prior,at:Math.max(prior.at+1,Date.now()),audio:d.answers,reader:d.reader};
      }else result={v:1,form:d.form,cycle:d.cycle,started:d.started,at:Math.max(d.started,Date.now()),answers:d.answers};
      state().levelRuns=C.merge(state().levelRuns,[result]);delete state().levelDraft;save(true);report(result);return;
    }
    save();
    if(next.sectionStart){
      const nextKey=next.next.skill;
      page('level',wrap(card(`<div class="lc-kicker">Part ${i+1} of 4 saved</div><h1>${C.labels[k]} complete</h1>
        <p>Next · ${C.labels[nextKey]}</p><p>${intro[nextKey]}</p>${buttonRow(action('lvContinue','Continue →',true)+action('lvExit','Finish later'))}`)));
      bind('lvContinue',proceed);bind('lvExit',close);
    }else proceed();
  }
  const controls=`<div class="lc-bottom"><button id="lvSkip" aria-pressed="false">I’m not sure</button><button class="primary" id="lvNext" disabled>Submit →</button></div>`;
  let skip=false;
  const toggle=v=>{skip=v;$('#lvSkip').setAttribute('aria-pressed',String(v));$('#lvNext').disabled=false;};
  if(k==='write'){
    stamp=page('test',wrap(top+`<div class="lc-pen"><section class="lc-clue">
      <p>Write the missing character from memory.</p>
      <div class="lc-word" lang="zh-Hans">${h(q.prompt).replace('□','<span class="lc-gap">□<b>'+h(q.py)+'</b></span>')}</div>
      <strong>${h(q.gloss)}</strong>
      <small>Use normal stroke order. You can undo a slip before you submit.</small>
      </section><section class="card lc-pad"><div class="spread"><b>Your answer</b><div>${action('lvUndo','Undo')} ${action('lvClear','Clear')}</div></div>
      <div id="pad"><svg viewBox="0 0 400 400" tabindex="0" aria-label="Blank handwriting grid" role="img"></svg></div>
      <p id="lvError" role="alert" hidden></p>${controls}</section></div>`));
    pen(q,stamp,answer,toggle,()=>skip);
  }else{
    const isListen=k==='listen',lines=k==='read'||isListen;
    const passage=k==='read'?'<p lang="zh-Hans" class="lc-passage">'+h(q.passage)+'</p>':'';
    const question=k==='glyph'?'<p>Which reading fits the marked character?</p><div class="lc-glyph" lang="zh-Hans">'+h(q.prompt).replace(q.target,'<mark>'+h(q.target)+'</mark>')+'</div>':
      k==='usage'?'<p>Choose what fits the gap'+(q.prompt.split('□').length>2?'s in order':'')+'.</p><h2 lang="zh-Hans">'+h(q.prompt)+'</h2>':
      '<h2'+(isListen?'':' lang="zh-Hans"')+'>'+h(q.prompt)+'</h2>';
    const order=C.optionOrder(d.started,q);
    const buttons=order.map((v,i)=>'<button data-lv-option="'+i+'" aria-pressed="false"><b>'+('ABCD'[i])+'</b><span'+(k==='usage'||k==='read'?' lang="zh-Hans"':'')+'>'+h(q.choices[v])+'</span></button>').join('');
    const audio=isListen?'<div class="lc-audio"><button id="lvPlay">▶ Play Mandarin</button><small id="lvSound" role="status">Listen before choosing.</small><button id="lvHelper">Adult reads aloud</button></div>':'';
    stamp=page('test',wrap(top+card(passage+audio+question+'<div class="lc-options '+(lines?'lc-long':'')+'">'+buttons+'</div>'+controls)));
    const options=all('[data-lv-option]');let choice=null;
    function select(b){
      options.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      choice=b?String(order[Number(b.dataset.lvOption)]):'?';toggle(!b);
    }
    options.forEach(b=>b.onclick=()=>select(b));
    bind('lvSkip',()=>select(null));
    bind('lvNext',()=>{if(choice!==null)answer(choice);});
    if(isListen)listening(q,d,stamp);
  }
  $('main h1').tabIndex=-1;$('main h1').focus({preventScroll:true});
}
// Record the pupil's own ink in a fixed coordinate system. Only after submission does
// the bundled Hanzi Writer 3.7.3 matcher see it. A wrong stroke never reveals a model.
async function match(ch,lines){
  const data=ink()[ch];
  if(!data||!data.medians?.length)throw Error('Missing offline stroke data');
  if(lines.length!==data.medians.length)return false;
  const target=document.createElement('div');
  let complete=false,wrong=false;
  const writer=HanziWriter.create(target,ch,{width:400,height:400,padding:30,showCharacter:false,showOutline:false,
    drawingFadeDuration:0,strokeFadeDuration:0,highlightOnComplete:false,charDataLoader:(_,done)=>done(data)});
  try {
    await writer.quiz({acceptBackwardsStrokes:false,showHintAfterMisses:999,highlightOnComplete:false,leniency:1.15,
      onMistake(){wrong=true;},onComplete(){complete=true;}});
    // The pinned version's pointer listeners call these same three methods.
    const quiz=writer._quiz;
    for(const [start,...tail] of lines){
      quiz.startUserStroke(start);for(const point of tail)quiz.continueUserStroke(point);
      quiz.endUserStroke();if(wrong)return false;
    }
    return complete&&!wrong;
  }finally{writer.cancelQuiz();writer.releaseListeners?.();}
}
function pen(q,stamp,answer,toggle,skipped){
  const surface=$('#pad svg'),lines=[];let pointer=null,pending=false;
  const update=()=>{
    toggle(false);$('#lvNext').disabled=pointer!==null||!lines.length;
    $('#lvClear').disabled=$('#lvUndo').disabled=pointer!==null||!lines.length;
    $('#lvSkip').disabled=pointer!==null;
  };
  const position=e=>{const b=surface.getBoundingClientRect(),clamp=v=>Math.max(0,Math.min(400,v));
    return {x:clamp((e.clientX-b.left)*400/b.width),y:clamp((e.clientY-b.top)*400/b.height)};};
  const move=e=>{
    if(pointer!==e.pointerId)return;
    const line=lines.at(-1),p=position(e),last=line.at(-1);
    if(last&&Math.hypot(last.x-p.x,last.y-p.y)<1.3)return;
    line.push(p);
    const path=surface.lastElementChild;
    path.setAttribute('d',(path.getAttribute('d')||'')+(last?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1));
  };
  surface.onpointerdown=e=>{
    if(pending||pointer!==null||e.button!==0||!live(stamp))return;
    e.preventDefault();pointer=e.pointerId;
    try{surface.setPointerCapture(pointer);}catch{}
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');surface.append(path);
    lines.push([]);move(e);update();
  };
  surface.onpointermove=move;
  const lift=e=>{
    if(pointer!==e.pointerId)return;
    if(e.type==='pointerup')move(e);
    if(lines.at(-1).length<2||e.type==='pointercancel'){
      surface.lastElementChild.remove();lines.pop();
    }
    pointer=null;update();
  };
  surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=lift;
  bind('lvUndo',()=>{if(lines.length&&!pending){lines.pop();surface.lastElementChild.remove();update();}});
  bind('lvClear',()=>{if(!pending){lines.length=0;surface.replaceChildren();update();}});
  bind('lvSkip',()=>{if(!pending)toggle(true);});
  bind('lvNext',async()=>{
    if(pending||pointer!==null)return;
    if(skipped())return answer('?');
    if(!lines.length)return;
    pending=true;$('#lvNext').disabled=true;
    let ok;
    try{ok=await match(q.key,lines);}
    catch(err){
      if(live(stamp)){
        pending=false;update();$('#lvError').hidden=false;
        $('#lvError').textContent='Could not check the strokes. Your answer has not been counted. Reopen online and try again.';
      }
      return;
    }
    answer(ok?'Y':'N');
  });
  update();
}
function listening(q,d,stamp){
  const enable=()=>{all('[data-lv-option],#lvSkip').forEach(b=>b.disabled=false);};
  const message=s=>{$('#lvSound').textContent=s;};
  all('[data-lv-option],#lvSkip').forEach(b=>b.disabled=true);
  const synth=window.speechSynthesis;
  let watch,spoken;
  function stop(){clearTimeout(watch);if(spoken){spoken.onerror=spoken.onend=null;spoken=null;}synth?.cancel();}
  dispose=stop;
  function fallback(){
    if(!live(stamp))return;
    stop();$('#lvPlay').disabled=false;
    message('No sound? Ask an adult to read, or save this part for another day.');
  }
  bind('lvPlay',()=>{
    stop();
    if(!synth||!window.SpeechSynthesisUtterance)return fallback();
    const voices=synth.getVoices(),voice=voices.find(v=>/^zh[-_](CN|SG|Hans)|^cmn/i.test(v.lang));
    if(voices.length&&!voice)return fallback();
    const utter=spoken=new SpeechSynthesisUtterance(q.passage);
    utter.lang=voice?.lang||'zh-CN';if(voice)utter.voice=voice;utter.rate=.9;
    $('#lvPlay').disabled=true;message('Listening…');
    utter.onend=()=>{if(live(stamp)&&spoken===utter){clearTimeout(watch);enable();message('Choose an answer or listen again.');$('#lvPlay').disabled=false;}};
    utter.onerror=fallback;watch=setTimeout(fallback,45000);
    try{synth.speak(utter);}catch{fallback();}
  });
  bind('lvHelper',()=>{
    stop();
    const line=$('.lc-audio');
    line.innerHTML='<p>Hand the device to an adult. Read aloud once without translating while Euna looks away.</p>'+action('lvShow','Adult · Show passage')+action('lvReturn','Go back');
    bind('lvReturn',proceed);
    bind('lvShow',()=>{
      line.innerHTML='<p class="lc-passage" lang="zh-Hans">'+h(q.passage)+'</p>'+action('lvHide','Hide before handing back',true);
      bind('lvHide',()=>{
        d.reader='adult';save();line.innerHTML='<small>Read aloud by an adult</small>';enable();
      });
    });
  });
}
function beginAudio(r){
  if(state().levelDraft)return home();
  state().levelDraft={v:1,form:r.form,kind:'listen',started:Date.now(),answers:'',forRun:C.key(r),reader:'device'};
  save();proceed();
}
const goals={
 write:['Practise writing one familiar character at a time.','Use simple family words in short dictation.','Write a missed word, cover it and write it again.','Check the order of the parts in new characters.','Dictate two-character words from memory.','Write unfamiliar compounds and check each part.'],
 glyph:['Pair familiar words with their sounds.','Compare similar sounds and tones.','Read the whole word before choosing the tone.','Practise reading unfamiliar words aloud.','Read words with similar sounds in context.','Watch for similar-looking characters and multiple readings.'],
 usage:['Practise who does what in a short sentence.','Try measure words and words for sequence.','Connect two ideas in a complete sentence.','Practise common word pairs and connectors.','Use context to distinguish near synonyms.','Check whether each phrase fits the logic of the sentence.'],
 read:['Find who and what in a single sentence.','Retell two events in order.','Use clues to explain why something happened.','Point to a detail that supports your answer.','Infer what the writer suggests but does not state.','Distinguish what the evidence proves from what is only likely.'],
 listen:['Listen for names and numbers.','Follow two instructions in order.','Pick out the important details in a notice.','Explain why a speaker changed plans.','Summarise the speaker’s point of view.','Distinguish evidence from the speaker’s inference.']
};
function skillCards(s){
  return '<div class="lc-skills">'+Object.entries(s.skills).map(([k,t])=>{
    const miss=t.sets.filter(a=>!a.pass).sort((a,b)=>a.grade-b.grade)[0];
    const text=miss?'Practise P'+miss.grade+' · '+goals[k][miss.grade-1]:'P6 is the top of this check. Confirm with unfamiliar work.';
    const samples=t.sets.slice().sort((a,b)=>a.grade-b.grade).map(v=>'<span class="'+(v.pass?'met':'try')+'">P'+v.grade+' · '+v.right+'/'+v.total+' '+(v.pass?'✓':'↗')+'</span>').join('');
    return '<article><div class="spread"><b>'+C.labels[k]+'</b><strong>'+t.level+'</strong></div><div class="lc-evidence">'+samples+'</div><small>'+text+'</small></article>';
  }).join('')+'</div>';
}
function review(s){
  return '<details class="lc-review"><summary>Review all '+s.rows.length+' answers</summary><p>✓ met · × missed · ? unsure. The pen checks stroke order and shape. If a familiar character was rejected, check it on paper.</p>'+
    Object.keys(s.skills).map(k=>'<h3>'+C.labels[k]+'</h3>'+s.rows.filter(q=>q.skill===k).map(q=>{
      const v=C.details(q),flag=q.correct?'✓':q.answer==='?'?'?':'×';
      const prompt=q.skill==='write'?q.py+' · '+q.gloss:q.skill==='glyph'?q.prompt+' ('+q.target+')':q.prompt;
      const response=q.skill==='write'?zh(v.word)+' · '+v.outcome:
        (q.answer==='?'?'Unsure':h(v.selected))+(q.correct?'':' → '+h(v.expected));
      return '<div class="lc-item"><b>P'+q.grade+' '+flag+'</b><div>'+(q.passage?'<small lang="zh-Hans">'+h(q.passage)+'</small>':'')+
        '<div>'+h(prompt)+(q.lesson?' <small>· MOE lesson '+q.lesson+'</small>':'')+'</div><strong>'+response+'</strong></div></div>';
    }).join('')).join('')+'</details>';
}
const observation=[
 ['你喜欢吃什么？','你和谁一起吃？','Write one sentence about a food you like.','Name a food, answer a follow-up and write one meaningful sentence.'],
 ['说说你放学后做的两件事。','接下来呢？','Write two linked sentences about your afternoon.','Give two events in order. Use complete sentences and an ending mark.'],
 ['朋友忘了带文具，你会怎样帮他？','为什么这样做？','Write a short note to a friend offering help.','Give a clear reason. Write a note that makes the offer clear.'],
 ['说说一次你改变计划的经历。','结果怎样？','Write a paragraph about the change, its cause and its result.','Tell the events in order and connect the cause to the outcome.'],
 ['同学说小组合作太麻烦，你同意吗？','请举一个例子。','Write a reply to this classmate with reasons and an example.','Take a position, respond to a different view and support the reply with details.'],
 ['学校应不应该让学生自己安排课间活动？','怎样照顾意见不同的同学？','Write a proposal for the principal. Address a concern and suggest a solution.','Consider both sides. Give an organised, specific response suited to the audience.']
];
function adultBlock(r,s){
  const g=s.band||1,[oral,follow,writing,criteria]=observation[g-1];
  const field=(id,label)=>'<label>'+label+'<select id="'+id+'">'+[['','Not observed'],['independent','Independent'],['supported','With help'],['developing','Developing']].map(([v,t])=>'<option value="'+v+'"'+(r[id]===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  return `<details class="lc-adult"><summary>Grown-up check · Speaking &amp; composition</summary>
    <p>Optional P${g} prompt. Speak in Mandarin, then ask Euna to write in Chinese on paper. Let her respond before you offer help.</p>
    <h3>Ask aloud</h3><p lang="zh-Hans">${oral} ${follow}</p><h3>On paper</h3><p>${writing}</p>
    <h3>Look for</h3><p>${criteria}</p><small>Rate each task separately. These observations stay separate from the estimate.</small>
    ${field('oral','Speaking')}${field('writing','Composition')}
    ${action('lvSaveAdult','Save observations')} <small id="lvSaved" role="status"></small></details>`;
}
function report(r){
  const s=C.score(r),history=pickHistory(),draft=state().levelDraft;
  const last=C.key(history.at(-1))===C.key(r);
  const low=C.core.filter(k=>s.skills[k].band===Math.min(...C.core.map(i=>s.skills[i].band)));
  const priority=low.length===4?'Use the practice suggestions below for each skill.':'Start with '+low.map(k=>C.labels[k].toLowerCase()).join(' and ')+'.';
  const title=s.band===null?'More answers needed':s.level;
  const caution=s.band===null?'P1 was left unanswered in a key section. Try a fresh check when ready.':s.spread>=2?
    'The skills are at least two levels apart. Use the individual levels when choosing practice. '+priority:priority;
  const incomplete=s.near.length?'<p class="lc-note">One more correct answer would have met a target in '+s.near.map(k=>C.labels[k].toLowerCase()).join(', ')+'. Recheck those skills with fresh work.</p>':'';
  const listening=s.skills.listen?'<p>Listening was read by '+(r.reader==='adult'?'an adult for some or all items.':'a device voice.')+'</p>':
    '<p>Listening hasn’t been assessed. It uses Mandarin audio with questions in English. An adult can read aloud if sound is unavailable.</p>';
  const past=history.length>1?'<details><summary>Compare previous checks ('+history.length+')</summary>'+
    history.slice().reverse().map(p=>{
      const score=C.score(p);
      return '<button class="lc-history" data-lv-run="'+C.key(p)+'"><b>'+date(p.started)+' · '+p.form+(p.cycle>2?' (repeat)':'')+' · '+score.level+'</b><small>'+Object.entries(score.skills).map(([k,a])=>C.labels[k]+' '+a.level).join(' · ')+'</small></button>';
    }).join('')+'</details>':'';
  const choices=(window.HuawenOral?'<button type="button" data-do="oral">口试 · Oral check</button>':'')+(draft?action('lvBack','Resume check →',true):'')+
    (last&&!draft&&!r.audio?action('lvListen','Add listening',true):'')+
    (last&&!draft?action('lvAgain','Retest · Form '+nextForm()):'')+(!last?action('lvMostRecent','Latest report'):'');
  page('level',wrap(`<div class="lc-result"><div class="lc-kicker">Euna · ${date(r.started)} · Form ${r.form}${r.cycle>2?' · Repeated form':''}</div>
    <h1>${title}</h1><p>Chinese literacy estimate · Singapore standard Chinese</p>
    ${scale(s.band)}<p>${caution}</p>
    <small>This home check samples four skills. Speaking, composition and listening are separate. ${last&&s.band!==null?'Daily practice follows your level. You can switch units in Characters.':''}</small></div>
    <div class="lc-top"><h2>Skill levels</h2><small>Correct / tried · ✓ target met · ↗ practise</small></div>
    ${skillCards(s)}${incomplete}
    <div class="lc-extras">${listening}${choices?buttonRow(choices):''}</div>
    ${past}${review(s)}${adultBlock(r,s)}${method()}`));
  bind('lvMostRecent',()=>report(newest()));bind('lvAgain',startPage);bind('lvBack',proceed);bind('lvListen',()=>beginAudio(r));
  all('[data-lv-run]').forEach(b=>b.onclick=()=>report(history.find(t=>C.key(t)===b.dataset.lvRun)));
  bind('lvSaveAdult',()=>{
    const saved=pickHistory(),item=saved.find(t=>C.key(t)===C.key(r));
    if(!item)return home();
    item.oral=$('#oral').value||'unrated';item.writing=$('#writing').value||'unrated';
    item.at=Math.max(item.at+1,Date.now());state().levelRuns=C.merge(saved);save(true);$('#lvSaved').textContent='Observations saved';
  });
  for(const id of ['oral','writing'])$('#'+id).onchange=()=>$('#lvSaved').textContent='Save to keep your changes';
}
return {home,continue:proceed,release};
};
