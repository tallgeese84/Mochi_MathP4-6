const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../cat-friends-core.js');
// Scene behaviour uses Math.random; seed it so every run (here and on GitHub) is identical.
let seed=+(process.env.SCENE_SEED||12345);Math.random=()=>((seed=(seed*16807)%2147483647)/2147483647);
async function setup(opts={}){
 const T0=await import('../vendor/three-r180/three.module.js'),cat=await import('../mochi-home-cat.js');
 const listeners={};const canvas={className:'',style:{},setAttribute(){},addEventListener(k,f){listeners[k]=f;},removeEventListener(){},remove(){},getBoundingClientRect:()=>({left:0,top:0,width:800,height:500}),setPointerCapture(){}};
 class FakeRenderer{constructor(){this.domElement=canvas;this.debug={};this.shadowMap={};this.renders=0;}setPixelRatio(){}setClearColor(){}setSize(){}render(){this.renders++;}dispose(){this.disposed=true;}forceContextLoss(){}}
 const T={...T0,WebGLRenderer:FakeRenderer};
 globalThis.window=globalThis.window||{devicePixelRatio:2};globalThis.document=globalThis.document||{addEventListener(){},removeEventListener(){},hidden:false};
 const stage={clientWidth:800,clientHeight:500,prepend(){}},host={dataset:{},querySelector:()=>stage};
 const events={stroke:0,brush:0,play:0,nap:0};
 const {mountMochiHome,timeOfDay}=await import('../mochi-home-scene.js');
 const api=await mountMochiHome(host,{three:T,catModule:cat,quality:'full',growth:2,toys:['feather','yarn'],now:()=>new Date(2026,9,1,11),onStroke:()=>events.stroke++,onBrush:n=>events.brush+=n,onPlay:n=>events.play+=n,onNap:n=>events.nap+=n,...opts});
 const run=(secs)=>{for(let i=0;i<secs*30;i++)api.debug.tick(1/30);};
 return {api,run,events,T,host,timeOfDay};
}
test('the home draws Mochi, follows the clock, and never shows more than three friends',async()=>{
 const {api,host,timeOfDay}=await setup();
 assert.equal(api.timeOfDay,'day');assert.equal(host.dataset.timeOfDay,'day');
 assert.equal(timeOfDay(new Date(2026,9,1,22)),'night');assert.equal(timeOfDay(new Date(2026,9,1,18)),'golden');
 assert.ok(api.debug.scene.getObjectByName('Mochi'));
 api.setFriends(F.catalog.slice(0,5));assert.equal(api.getFriendCount(),3);
 assert.equal(api.petFriend(F.catalog[0].id),true);assert.equal(api.petFriend(F.catalog[4].id),false);
 api.setFriends([F.catalog[1]]);assert.equal(api.getFriendCount(),1);
 api.setToys(['feather','yarn','box','tree']);assert.ok(api.debug.scene.getObjectByName('box'));assert.ok(api.debug.scene.getObjectByName('tree'));
 api.setToys(['feather','yarn']);assert.equal(api.debug.scene.getObjectByName('box'),undefined);
 api.dispose();api.dispose();
});
test('every reaction and trick runs without errors and Mochi stays inside the room',async()=>{
 const {api,run}=await setup();
 for(const a of ['eat','treat:fish','treat:milk','treat:tuna','treat:prawn','purr','shine','hop','full','yawn','wake','tilt','trick:sit','trick:highfive','trick:spin','trick:roll','trick:wave','trick:chase','trick:hop']){api.react(a);run(3);}
 api.greet();run(60);
 const p=api.debug.pos;assert.ok(p.x>=-2.46&&p.x<=2.46&&p.z>=-2.01&&p.z<=2.11,'inside the room');
 api.dispose();
});
test('play, brushing and naps report progress back to the care rules',async()=>{
 const {api,run,events}=await setup();
 api.setMode('play:laser');run(8);assert.ok(events.play>0,'chasing the laser counts as play');
 api.setMode('play:yarn');run(8);assert.ok(events.play>0);
 api.setMode('nap');run(25);assert.ok(events.nap>0,'sleeping restores energy');assert.equal(api.activity,'sleep');
 api.wake();run(1);assert.notEqual(api.activity,'sleep');
 api.setMode('brush');run(2);assert.equal(api.activity,'brush');
 api.setMode('idle');run(3);
 api.setGrowth(4);api.setWear({head:'crown',eyes:'specs',neck:'bow'});run(1);
 const wear=api.debug.mochi.parts.wear;assert.equal(wear.head.children.length,1);assert.equal(wear.eyes.children.length,1);assert.equal(wear.neck.children.length,1);
 api.setWear({});assert.equal(wear.head.children.length,0);
 api.dispose();
});
test('lite quality and reduced motion still work',async()=>{
 const {api,run}=await setup({quality:'lite',reducedMotion:true});api.react('trick:roll');run(4);api.react('hop');run(2);api.dispose();
});

test('paws stay planted while walking: the gait follows distance travelled, not the clock',async()=>{
 const T=await import('../vendor/three-r180/three.module.js'),C=await import('../mochi-home-cat.js');
 for(const growth of [0,4])for(const speed of [.65,1.0]){
  const c=C.buildCat(T,null,{growth});const scene=new T.Scene();scene.add(c.group);const dt=1/60;let x=0,v=0,slip=0,n=0,hmin=1e9,hmax=-1e9;const prev=c.parts.legs.map(()=>null);
  for(let i=0;i<600;i++){v=Math.min(speed,v+2.5*dt);x+=v*dt;c.group.position.z=x;c.update(dt,false,{speed:v,turn:0});scene.updateMatrixWorld(true);
   c.parts.legs.forEach((L,k)=>{const q=L.paw.getWorldPosition(new T.Vector3());if(prev[k]&&i>240&&L.lift<1e-6&&prev[k].lift<1e-6){slip+=Math.abs(q.z-prev[k].z);n++;if(!L.front){hmin=Math.min(hmin,q.y);hmax=Math.max(hmax,q.y);}}prev[k]=Object.assign(q,{lift:L.lift});});}
  const ratio=slip/n/(speed*dt);
  assert.ok(ratio<.2,`growth ${growth} speed ${speed}: planted paws slide ${(ratio*100).toFixed(0)}% of body motion`);
  assert.ok(hmax-hmin<.012,`planted hind paws stay on the floor (height varies ${((hmax-hmin)*1000).toFixed(1)} mm)`);
 }
});
test('Mochi eases into motion and brakes before arriving instead of starting and stopping at full speed',async()=>{
 const {api}=await setup();const D=api.debug;
 // Start well away from the rug so the greeting always walks him over.
 D.pos.set(2.1,0,1.8);api.greet();
 const speeds=[];let last={x:D.pos.x,z:D.pos.z};
 for(let i=0;i<150;i++){D.tick(1/30);speeds.push(Math.hypot(D.pos.x-last.x,D.pos.z-last.z)*30);last={x:D.pos.x,z:D.pos.z};}
 const moving=speeds.findIndex(v=>v>.05);assert.ok(moving>=0);
 assert.ok(speeds[moving]<.4,'starts gently');
 const peak=Math.max(...speeds),stopAt=speeds.findIndex((v,i)=>i>moving&&v<.02);
 assert.ok(stopAt<0||speeds[stopAt-3]<peak*.8,'slows down before stopping');
 api.dispose();
});

function minGap(api){
 // Same two-circle footprint as the scene: head-and-chest and haunches.
 const D=api.debug,cats=[{g:D.mochi.group,c:D.mochi,s:1},...[...D.friends.values()].map(f=>({g:f.cat.group,c:f.cat,s:.8}))];
 const circ=x=>{const p=x.c.parts,y=x.g.rotation.y,fx=Math.sin(y),fz=Math.cos(y),f=(p.bodyLen*.66+p.headR*.3)*x.s,b=-p.bodyLen*.5*x.s,P=x.g.position;return [{x:P.x+fx*f,z:P.z+fz*f,r:p.headR*x.s},{x:P.x+fx*b,z:P.z+fz*b,r:Math.max(p.bodyW*1.05,p.headR*.7)*x.s}];};
 let worst=Infinity;
 for(let i=0;i<cats.length;i++)for(let j=i+1;j<cats.length;j++)for(const a of circ(cats[i]))for(const b of circ(cats[j]))worst=Math.min(worst,Math.hypot(a.x-b.x,a.z-b.z)/(a.r+b.r));
 return worst;
}
test('cats never pass through each other while Mochi and three friends roam the room',async()=>{
 const {api}=await setup();api.setFriends(F.catalog.slice(0,3));let worst=Infinity;
 for(let i=0;i<30*90;i++){api.debug.tick(1/30);if(i%90===0&&i)api.greet();worst=Math.min(worst,minGap(api));}
 assert.ok(worst>.97,`closest pair reached ${(worst*100).toFixed(0)}% of touching distance`);
 api.dispose();
});
test('a friend in Mochi’s path is walked around or gets up and makes way',async()=>{
 const {api}=await setup();api.setFriends([F.catalog[0]]);const D=api.debug,f=[...D.friends.values()][0];
 f.cat.group.position.set(.15,0,.75);f.activity='rest';f.wait=60;D.pos.set(-1.9,0,.75);
 api.greet();let worst=Infinity,closest=Infinity;for(let i=0;i<30*8;i++){D.tick(1/30);worst=Math.min(worst,minGap(api));closest=Math.min(closest,Math.hypot(D.pos.x-.15,D.pos.z-.75));}
 assert.ok(worst>.97,`overlap ${(worst*100).toFixed(0)}%`);assert.ok(closest<.25,`Mochi still reaches his spot (closest ${closest.toFixed(2)})`);assert.ok(Math.hypot(f.cat.group.position.x-.15,f.cat.group.position.z-.75)>.3,'the friend moved aside');
 api.dispose();
});
test('playing chase never sends Mochi through a friend',async()=>{
 const {api}=await setup();api.setFriends(F.catalog.slice(3,6));api.setMode('play:laser');const D=api.debug;let worst=Infinity;
 for(let i=0;i<30*40;i++){if(i%45===0)D.setToy(-2+Math.random()*4,-1.6+Math.random()*3.4);D.tick(1/30);worst=Math.min(worst,minGap(api));}
 assert.ok(worst>.95,`overlap ${(worst*100).toFixed(0)}%`);api.dispose();
});

// ---------------- v7.15: the garden ----------------
const inside=(p,b)=>p.x>=b.minX-.01&&p.x<=b.maxX+.01&&p.z>=b.minZ-.01&&p.z<=b.maxZ+.01;
const GARDEN={minX:-2.35,maxX:3.2,minZ:-2.05,maxZ:2.4},ROOM={minX:-2.45,maxX:2.45,minZ:-2.0,maxZ:2.1};
async function until(api,run,ok,secs=40){for(let i=0;i<secs*2&&!ok();i++)run(.5);return ok();}

test('the door in Mochi’s room leads to the garden and back, with a soft fade between them',async()=>{
 const places=[];const {api,run}=await setup({onPlace:p=>places.push(p)});const D=api.debug;
 assert.equal(api.place,'room');assert.ok(D.scene.getObjectByName('Room').visible);assert.equal(D.scene.getObjectByName('Garden').visible,false);
 api.goTo('garden');let fade=0,opened=0;for(let i=0;i<30*40&&api.place!=='garden';i++){D.tick(1/30);fade=Math.max(fade,D.camera.children[0].material.opacity);opened=Math.max(opened,D.doors.room.open);}
 assert.equal(api.place,'garden','Mochi walks through the door');assert.ok(opened>.9,'the door swings open');assert.ok(fade>.95,'the view fades softly between places');
 assert.deepEqual(places,['garden']);assert.ok(D.scene.getObjectByName('Garden').visible);assert.equal(D.scene.getObjectByName('Room').visible,false);
 run(4);assert.ok(inside(D.pos,GARDEN),'he comes out into the garden');
 for(const a of ['purr','shine','hop','trick:sit','trick:spin','trick:roll','trick:wave']){api.react(a);run(3);}
 run(40);assert.equal(api.place,'garden','he stays outside until asked');assert.ok(inside(D.pos,GARDEN),'and inside the garden fence');
 api.goTo('room');assert.ok(await until(api,run,()=>api.place==='room'));run(4);
 assert.deepEqual(places,['garden','room']);assert.ok(inside(D.pos,ROOM));
 assert.equal(api.goTo('moon'),false,'only the two places exist');
 api.dispose();
});

test('food and naps need the room, so Mochi heads home first when he is in the garden',async()=>{
 const {api,run}=await setup();
 api.goTo('garden');await until(api,run,()=>api.place==='garden');run(3);
 api.react('eat');assert.ok(await until(api,run,()=>api.activity==='eat'),'he walks home to his bowl and eats');assert.equal(api.place,'room');
 api.goTo('garden');await until(api,run,()=>api.place==='garden');run(3);
 api.setMode('nap');assert.ok(await until(api,run,()=>api.activity==='sleep'),'and naps in his own bed');assert.equal(api.place,'room');
 api.setMode('idle');api.dispose();
});

test('friends live in the cottage: they come out to play, go home for a while, and never overlap',async()=>{
 const {api,run}=await setup();const D=api.debug;api.setFriends(F.catalog.slice(0,3));
 api.goTo('garden');await until(api,run,()=>api.place==='garden');
 const seen=new Set();let worst=Infinity,opened=0;
 for(let i=0;i<30*150;i++){D.tick(1/30);for(const f of D.friends.values())seen.add(f.activity);opened=Math.max(opened,D.doors.cottage.open);
  if(i%3===0){const cats=[{g:D.mochi.group,c:D.mochi,s:1},...[...D.friends.values()].filter(f=>f.activity!=='inside'&&f.activity!=='door').map(f=>({g:f.cat.group,c:f.cat,s:.8}))];
   for(let a=0;a<cats.length;a++)for(let b=a+1;b<cats.length;b++)worst=Math.min(worst,gapOf(cats[a],cats[b]));}}
 assert.ok(seen.has('door'),'friends walk through the cottage door');assert.ok(seen.has('rest')||seen.has('walk'),'and spend time in the garden');
 assert.ok([...D.friends.values()].some(f=>f.cat.group.visible),'someone is out in the garden');
 assert.ok(worst>.95,`cats in the garden keep apart (${(worst*100).toFixed(0)}%)`);
 assert.ok(opened>.9,'the cottage door opens for them');
 api.goTo('room');await until(api,run,()=>api.place==='room');run(12);
 assert.ok([...D.friends.values()].every(f=>f.cat.group.visible&&inside(f.cat.group.position,ROOM)),'friends follow Mochi back inside');
 api.dispose();
});

test('the cat tree uses its own shelf as the perch, and the room keeps working without the 3D models',async()=>{
 const {api,run}=await setup({toys:['feather','yarn','tree']});const s=api.debug.treeSpots();
 assert.ok(s.h>1&&s.h<1.6,'a perch Mochi can leap to');assert.ok(inside({x:s.approach[0],z:s.approach[1]},ROOM),'he climbs from inside the room');
 run(2);assert.ok(api.debug.scene.getObjectByName('cottage'),'a simple cottage stands in until the model loads');
 api.dispose();
});
function gapOf(A,B){const circ=x=>{const p=x.c.parts,y=x.g.rotation.y,fx=Math.sin(y),fz=Math.cos(y),f=(p.bodyLen*.66+p.headR*.3)*x.s,b=-p.bodyLen*.5*x.s,P=x.g.position;return [{x:P.x+fx*f,z:P.z+fz*f,r:p.headR*x.s},{x:P.x+fx*b,z:P.z+fz*b,r:Math.max(p.bodyW*1.05,p.headR*.7)*x.s}];};
 let w=Infinity;for(const a of circ(A))for(const b of circ(B))w=Math.min(w,Math.hypot(a.x-b.x,a.z-b.z)/(a.r+b.r));return w;}
