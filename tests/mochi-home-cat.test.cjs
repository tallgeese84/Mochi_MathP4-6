const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const F=require('../cat-friends-core.js');
async function load(){return {T:await import('../vendor/three-r180/three.module.js'),C:await import('../mochi-home-cat.js')};}
const meshes=c=>{let n=0;c.group.traverse(o=>{if(o.isMesh)n++;});return n;};
const tailRadius=c=>{const P=c.parts.mesh.geometry.attributes.position;let r=0;for(let i=0;i<P.count;i++)if(P.getZ(i)<-.5)r=Math.max(r,Math.hypot(P.getX(i),P.getY(i)-.45));return r;};

test('every cat is the same skinned toon cat, credited to its author under CC BY 4.0',async()=>{
 const {T,C}=await load();
 assert.match(C.CREDIT,/Toon Cat FREE/);assert.match(C.CREDIT,/Omabuarts Studio/);assert.match(C.CREDIT,/CC BY 4\.0/);
 for(const info of [null,...F.catalog.slice(0,4)]){const c=C.buildCat(T,info);assert.ok(c.parts.mesh.isSkinnedMesh);assert.equal(c.parts.skeleton.bones.length,29);c.dispose();}
 const credits=fs.readFileSync(path.join(__dirname,'..','models','CREDITS.md'),'utf8');
 for(const who of ['Omabuarts Studio','Roman_Nilikovskii','patrakeevasveta'])assert.ok(credits.includes(who),`models/CREDITS.md names ${who}`);
 const page=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 for(const who of ['Omabuarts Studio','Roman_Nilikovskii','patrakeevasveta'])assert.ok(page.includes(who),`the app credits ${who}`);
 assert.ok(page.includes('creativecommons.org/licenses/by/4.0'),'the app links the licence');
});

test('Mochi is a Maine Coon: a bigger, longer cat with lynx-tipped ears, a collar and a plume of a tail',async()=>{
 const {T,C}=await load();const mochi=C.buildCat(T,null),round=C.buildCat(T,F.catalog.find(c=>c.shape==='round'));
 assert.equal(mochi.palette.shape,'coon');
 assert.ok(mochi.parts.bodyLen>round.parts.bodyLen*1.05,'longer body');assert.ok(mochi.parts.height>round.parts.height,'taller');
 assert.ok(mochi.parts.ears.every(e=>e.children.length>0),'both ears have lynx tips');
 assert.ok(tailRadius(mochi)>tailRadius(round)*1.2,'bushy tail');
 assert.ok(mochi.group.getObjectByName('bell'),'his blue collar has a bell');
 const kumo=C.buildCat(T,F.catalog.find(c=>c.id==='kumo'));assert.ok(kumo.parts.ears.every(e=>e.children.length>0),'Kumo, the Maine Coon friend, shares the ear tufts');
 [mochi,round,kumo].forEach(c=>c.dispose());
});

test('coats follow the breed: tabby stripes, colour points, tortoiseshell patches and tuxedo whites',async()=>{
 const {T,C}=await load();
 const by=breed=>C.buildCat(T,F.catalog.find(c=>c.breed===breed));
 const siamese=by('Siamese'),tortie=by('Tortoiseshell shorthair'),tux=by('Tuxedo shorthair'),mochi=C.buildCat(T,null);
 assert.equal(siamese.palette.pattern,'point');assert.equal(tortie.palette.pattern,'tortie');assert.equal(mochi.palette.pattern,'tabby');
 assert.equal(tux.palette.cream,'#f7f3ec');assert.equal(tux.palette.socks,true);
 assert.notEqual(siamese.parts.uniforms.uPattern.value,mochi.parts.uniforms.uPattern.value,'the pattern reaches the coat shader');
 [siamese,tortie,tux,mochi].forEach(c=>c.dispose());
});

test('faces are painted: blinks, happy eyes and blushes cost no extra meshes',async()=>{
 const {T,C}=await load();const c=C.buildCat(T,null);const before=meshes(c);
 c.setPose({happy:1,blush:1});c.update(1/30,true);const U=c.parts.uniforms;
 assert.equal(U.uHappy.value,1);assert.equal(U.uBlush.value,1);
 c.setPose({happy:0,blush:0,eye:0});c.update(1/30,true);assert.equal(U.uLid.value,1,'closed eyes while asleep');
 assert.equal(meshes(c),before);c.dispose();
});

test('stays cheap to draw on a tablet: one skinned mesh plus a few small extras',async()=>{
 const {T,C}=await load();
 for(const lite of [false,true]){const c=C.buildCat(T,null,{lite});assert.ok(meshes(c)<=6,`${lite?'lite':'full'} Mochi uses ${meshes(c)} meshes`);c.dispose();}
 const friend=C.buildCat(T,F.catalog[0],{lite:true});assert.ok(meshes(friend)<=3);
 const t0=performance.now();for(let i=0;i<600;i++)friend.update(1/60,false,{speed:.5,turn:0});
 assert.ok((performance.now()-t0)/600<1.5,'a pose update takes well under a frame');friend.dispose();
});

test('paws stay on the floor when Mochi stands, sits, lies down or crouches',async()=>{
 const {T,C}=await load();const c=C.buildCat(T,null,{growth:2});const scene=new T.Scene();scene.add(c.group);
 for(const pose of [{},{sit:1},{lie:1},{crouch:1}]){
  c.reset();c.setPose(pose);for(let i=0;i<4;i++)c.update(1/30,true);scene.updateMatrixWorld(true);
  for(const L of c.parts.legs){const y=L.paw.getWorldPosition(new T.Vector3()).y;assert.ok(y>0&&y<.07,`${JSON.stringify(pose)} ${L.k} paw at ${y.toFixed(3)}`);}
 }
 c.reset();c.setPose({sit:1});c.update(1/30,true);scene.updateMatrixWorld(true);
 const sitting=c.parts.body.getWorldPosition(new T.Vector3()).y;c.reset();c.update(1/30,true);scene.updateMatrixWorld(true);
 assert.ok(sitting<c.parts.body.getWorldPosition(new T.Vector3()).y*.6,'sitting lowers the haunches');
 c.dispose();
});
