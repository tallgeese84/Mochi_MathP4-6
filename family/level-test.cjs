/* Run with node family/level-test.cjs. Synthetic pupils only. */
'use strict';
const assert=require('node:assert/strict');
const C=require('./level-core.js'),data=require('./level-items.js');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const sandbox={window:{HuawenBooks:[]}};
for(const name of ['base','bridge','p3','p5','p6']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,name+'.js'),'utf8'),sandbox);
}
const ink=Object.assign({},...sandbox.window.HuawenBooks.map(b=>b.ink));
let count=0;
for(const [skill,grades] of Object.entries(data)){
  assert.equal(grades.length,6);
  const pen=skill==='write',size=pen?4:6;
  for(let grade=1;grade<=6;grade++){
    const seen=new Set();
    assert.equal(grades[grade-1].length,2*size);
    for(const form of ['A','B']){
      const positions=[];
      for(let n=0;n<size;n++){
        count++;
        const q=C.item(skill,grade,form,n);
        if(q.lesson)assert(Number.isInteger(q.lesson)&&q.lesson>=1&&q.lesson<= [19,19,17,16,15,10][grade-1]);
        if(pen){
          assert(ink[q.key]?.medians.length>0&&ink[q.key].strokes.length===ink[q.key].medians.length,q.id);
          assert(q.py&&q.gloss&&q.prompt.includes('□')&&!q.prompt.includes(q.key),q.id);
        }else{
          assert(q.prompt&&q.choices.length===4&&new Set(q.choices).size===4&&q.choices.every(Boolean),q.id);
          if(skill==='usage')assert(q.prompt.includes('□'));
          if(skill==='glyph')assert(q.prompt.includes(q.target));
          if(['read','listen'].includes(skill)){
            assert(q.passage);
            if(n%2)assert.equal(q.passage,C.item(skill,grade,form,n-1).passage);
          }
          const order=C.optionOrder(1260000000000,q);
          assert.deepEqual(order,C.optionOrder(1260000000000,q));
          assert.deepEqual([...order].sort(),[0,1,2,3]);
          positions.push(order.indexOf(0));
        }
        const key=q.key||q.target||q.prompt;
        assert(!seen.has(key),'duplicate question '+q.id+' '+key);seen.add(key);
      }
      if(!pen)assert.equal(new Set(positions.slice(0,4)).size,4);
    }
  }
}
assert.equal(count,336);
function attempt(form,bands,extra=false,skills=C.core){
  let answers='',progress;
  while((progress=C.replay(form,answers,skills)).next){
    const {skill,index,grade}=progress.next;
    const pen=skill==='write',hit=grade<=bands[skill];
    // Exercise both early exits and the longest possible routes.
    const yes=extra?index<(pen?2:3)||index===(pen?3:5)&&hit:hit;
    answers+=pen?(yes?'Y':'N'):(yes?'0':'2');
  }
  for(const k of skills)assert.equal(progress.sections[k].band,bands[k],k);
  return answers;
}
let profiles=0;
for(const form of ['A','B']){
  for(let w=0;w<=6;w++)for(let g=0;g<=6;g++)for(let u=0;u<=6;u++)for(let r=0;r<=6;r++){
    const bands={write:w,glyph:g,usage:u,read:r};
    const answers=attempt(form,bands,(w+g+u+r)%2===0);
    const score=C.score({form,answers});
    const supporting=[w,g,u].sort((a,b)=>b-a)[1];
    assert.equal(score.band,Math.min(r,supporting));
    assert.equal(score.rows.length,answers.length);
    assert.equal(C.score({form,answers:answers.slice(0,-1)}),null);
    assert.equal(C.replay(form,answers+'?'),null);
    profiles++;
  }
  for(let l=0;l<=6;l++)attempt(form,{listen:l},true,['listen']);
}
const full={write:6,glyph:6,usage:6,read:6};
const answers=attempt('A',full);
const run={v:1,form:'A',cycle:1,started:111,at:222,answers};
const audio=attempt('A',{listen:2},false,['listen']);
const extra={...run,at:333,audio,oral:'supported',reader:'adult',ink:'private',pin:'0000'};
assert.equal(C.score({...run,answers:'?'.repeat(22)}).band,null);
assert.equal(C.replay('A','2'),null);
assert.equal(C.replay('A','Y'.repeat(100)),null);
assert.equal(C.score({form:'B',answers:'YN??'}),null);
assert.deepEqual(C.merge([run],[extra]),C.merge([extra],[run]));
const clean=C.merge([extra,null,{...run,at:-1},{...run,form:'x'},{...run,answers:'YY'}]);
assert.equal(clean.length,1);
assert(!('ink' in clean[0])&&!('pin' in clean[0]));
assert.equal(C.report(clean).latest.skills.listen.band,2);
assert.equal(C.report(clean).latest.band,6);
assert.equal(C.report(clean).latest.oral,'supported');
assert.equal(C.report([], {...run,kind:'core',answers:'Y'}).latest,null);
assert.equal(C.merge(Array.from({length:15},(_,i)=>({...run,started:111+i}))).length,8);
console.log(count+' items, '+profiles+' synthetic skill profiles, adaptive exits, retakes, score boundaries and sync checks passed.');
