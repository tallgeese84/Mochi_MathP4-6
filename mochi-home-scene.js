/* Mochi's Home — the 3D room and the garden behind it. Draws both places, Mochi and his friends,
   runs Mochi's own little life (wandering, naps, grooming, window-watching, sniffing flowers), and turns
   touches into care events. A door in the room leads to the garden, where the friends live in a cottage.
   The rules of care live in mochi-home-core.js; this file only shows them.
   Models: the cottage and the cat tree are CC BY 4.0 works (credits in models/CREDITS.md and under the room). */
export const HOME_VERSION=2;

const ROOM={minX:-2.45,maxX:2.45,minZ:-2.0,maxZ:2.1};
const GARDEN={minX:-2.35,maxX:3.2,minZ:-2.05,maxZ:2.4};
const SPOTS={bed:[-1.85,-1.5],bowl:[1.35,.62],box:[.95,-1.55],tree:[-1.9,1.0],window:[.45,-1.65],basket:[2.05,-1.25]};
// Garden layout: Mochi's house along the back with its own door, the friends' cottage on the left.
const GSPOTS={stage:[.3,.8],flowers:[2.45,.45],sniff:[1.75,.8],house:{x:.45,z:-2.62},cottage:{x:-5.27,z:-.74,yaw:1.25,scale:.28}};
// The cat tree model is 1.5 units tall; scaled so the middle shelf (local height .96) is a good perch.
const TREE_MODEL={scale:1.55,shelf:[-.08,.96,-.2]};

export function timeOfDay(date=new Date()){const h=date.getHours()+date.getMinutes()/60;return h>=7&&h<17?'day':(h>=17&&h<19.5)||(h>=5.5&&h<7)?'golden':'night';}

function texture(T,draw,size=128){if(typeof document==='undefined'||typeof document.createElement!=='function')return null;const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
function particleTextures(T){
 const heart=(g,s)=>{g.fillStyle='#ff7a9c';g.beginPath();const x=s/2,y=s*.36;g.moveTo(x,s*.86);g.bezierCurveTo(s*.05,s*.52,s*.12,s*.08,x,y);g.bezierCurveTo(s*.88,s*.08,s*.95,s*.52,x,s*.86);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(s*.33,s*.34,s*.08,s*.05,-.6,0,7);g.fill();};
 const star=(g,s)=>{g.fillStyle='#ffe58a';g.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.14:s*.46,a=i/8*Math.PI*2-Math.PI/2;g.lineTo(s/2+Math.cos(a)*r,s/2+Math.sin(a)*r);}g.fill();g.fillStyle='#fff';g.beginPath();g.arc(s/2,s/2,s*.08,0,7);g.fill();};
 const zed=(g,s)=>{g.fillStyle='#8f7bd8';g.font=`bold ${s*.8}px system-ui, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('z',s/2,s/2);};
 const puff=(g,s)=>{const r=g.createRadialGradient(s/2,s/2,2,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,214,170,.9)');r.addColorStop(1,'rgba(255,214,170,0)');g.fillStyle=r;g.fillRect(0,0,s,s);};
 const firefly=(g,s)=>{const r=g.createRadialGradient(s/2,s/2,1,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,255,210,1)');r.addColorStop(.3,'rgba(236,255,120,.7)');r.addColorStop(1,'rgba(200,255,90,0)');g.fillStyle=r;g.fillRect(0,0,s,s);};
 const glow=(g,s)=>{const r=g.createRadialGradient(s/2,s/2,1,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,60,60,1)');r.addColorStop(.25,'rgba(255,40,40,.65)');r.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s);};
 const note=(g,s)=>{g.fillStyle='#ff9ecb';g.beginPath();g.ellipse(s*.38,s*.7,s*.16,s*.12,-.4,0,7);g.fill();g.fillRect(s*.5,s*.18,s*.06,s*.52);g.fillRect(s*.5,s*.18,s*.26,s*.08);};
 return {heart:texture(T,heart),star:texture(T,star),zed:texture(T,zed),puff:texture(T,puff),glow:texture(T,glow),note:texture(T,note),firefly:texture(T,firefly)};
}

export async function mountMochiHome(root,options={}){
 const T=options.three||await import('./vendor/three-r180/three.module.js');
 // The cat module shares this file's release version so an update never mixes old and new parts.
 const catURL=new URL('./mochi-home-cat.js',import.meta.url);catURL.search=new URL(import.meta.url).search;
 const {buildCat,buildWear}=options.catModule||await import(catURL.href);
 const stage=root.querySelector('.mh-stage')||root;
 const lite=options.quality==='lite';
 const reduced=!!options.reducedMotion;
 const renderer=new T.WebGLRenderer({antialias:!lite,alpha:true,powerPreference:'default'});
 renderer.debug.onShaderError=()=>{throw Error('The graphics driver could not draw Mochi’s home.');};
 let pixelRatio=Math.min(window.devicePixelRatio||1,lite?1:2);renderer.setPixelRatio(pixelRatio);renderer.setClearColor(0,0);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NeutralToneMapping||T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 renderer.shadowMap.enabled=!lite;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.className='mh-canvas';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Mochi’s home: a cosy 3D room where Mochi the ginger kitten lives.');
 stage.prepend(canvas);
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(32,1,.1,60);
 const disposables=new Set();const keep=x=>{disposables.add(x);return x;};
 const tex=particleTextures(T);Object.values(tex).forEach(t=>t&&keep(t));
 const std=(c,r=.8,extra={})=>keep(new T.MeshStandardMaterial({color:c,roughness:r,...extra}));
 const add=(geo,mat,parent,pos,rot,scale,shadow=[true,true])=>{const m=new T.Mesh(keep(geo),mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);if(scale)m.scale.set(...scale);m.castShadow=shadow[0]&&!lite;m.receiveShadow=shadow[1]&&!lite;parent.add(m);return m;};

 // ---------------- lights ----------------
 const hemi=new T.HemisphereLight('#fffaf2','#d6cbe4',1.6);scene.add(hemi);
 const sun=new T.DirectionalLight('#fff3e2',2.4);sun.position.set(1.2,5.5,-3.2);sun.castShadow=!lite;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:14});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);
 const fill=new T.DirectionalLight('#f0e8ff',.9);fill.position.set(4,4,6);scene.add(fill);
 const lamp=new T.PointLight('#ffcf8a',0,6,1.6);lamp.position.set(-2.3,1.55,-.45);scene.add(lamp);

 // ---------------- room ----------------
 const room=new T.Group();room.name='Room';scene.add(room);
 const floorMat=std('#e9c9a4',.75),wallMat=std('#f3ecfb',.95),trimMat=std('#ffffff',.6),woodMat=std('#c98e5e',.6);
 const slab=add(new T.BoxGeometry(5.6,.3,4.8),floorMat,room,[0,-.15,0]);slab.name='floor';
 for(let i=-6;i<=6;i++)add(new T.BoxGeometry(.012,.002,4.8),std('#d9b38c',.8),room,[i*.42,.001,0],null,null,[false,true]);
 const back=add(new T.BoxGeometry(5.6,2.7,.14),wallMat,room,[0,1.35,-2.47]);back.name='wall';
 const left=add(new T.BoxGeometry(.14,2.7,4.8),wallMat,room,[-2.87,1.35,0]);left.name='wall';
 add(new T.BoxGeometry(5.6,.12,.04),trimMat,room,[0,.06,-2.39]);add(new T.BoxGeometry(.04,.12,4.8),trimMat,room,[-2.79,.06,0]);
 // wallpaper dots
 if(!lite){const dot=keep(new T.CircleGeometry(.035,10)),dm=std('#e6dbf4',1);for(let i=0;i<70;i++){const m=new T.Mesh(dot,dm);if(i<40){m.position.set(-2.6+(i%10)*.56+(Math.floor(i/10)%2)*.28,.55+Math.floor(i/10)*.5,-2.395);if(Math.abs(m.position.x+1.15)<.56&&m.position.y<1.8)continue;}else{const j=i-40;m.position.set(-2.795,.55+Math.floor(j/8)*.5,-2.1+(j%8)*.56+(Math.floor(j/8)%2)*.28);m.rotation.y=Math.PI/2;}room.add(m);}}
 // window with sky
 const skyCanvas=typeof document!=='undefined'&&typeof document.createElement==='function'?document.createElement('canvas'):null;let skyTex=null;
 if(skyCanvas){skyCanvas.width=256;skyCanvas.height=192;skyTex=keep(new T.CanvasTexture(skyCanvas));skyTex.colorSpace=T.SRGBColorSpace;}
 const win=new T.Group();win.position.set(.45,1.5,-2.39);room.add(win);
 const sky=add(new T.PlaneGeometry(1.5,1.1),keep(new T.MeshBasicMaterial({map:skyTex,color:skyTex?'#ffffff':'#bfe3ff',toneMapped:false})),win,[0,0,0],null,null,[false,false]);
 for(const [w,h,x,y] of [[1.7,.1,0,.6],[1.7,.12,0,-.6],[.1,1.3,-.8,0],[.1,1.3,.8,0],[1.5,.05,0,0],[.05,1.1,0,0]])add(new T.BoxGeometry(w,h,.1),trimMat,win,[x,y,.04]);
 add(new T.BoxGeometry(1.85,.07,.32),trimMat,win,[0,-.67,.14]);
 const curtainMat=std('#f6b9c9',.9);for(const s of [-1,1])add(new T.CylinderGeometry(.12,.16,1.35,10,1,true),curtainMat,win,[s*.95,-.05,.12],null,[1,1,.5]);
 // rug
 const rug=add(new T.CylinderGeometry(1.25,1.25,.025,64),std('#f7d6e3',.95),room,[.05,.012,.25]);rug.name='rug';
 add(new T.CylinderGeometry(.95,.95,.028,64),std('#fbe9f0',.95),room,[.05,.014,.25]);
 // bed
 const bed=new T.Group();bed.position.set(SPOTS.bed[0],0,SPOTS.bed[1]);bed.name='bed';room.add(bed);
 add(new T.TorusGeometry(.48,.17,16,40),std('#b9a3e3',.9),bed,[0,.15,0],[Math.PI/2,0,0]);
 add(new T.CylinderGeometry(.5,.52,.12,40),std('#fff3e6',.95),bed,[0,.07,0]);
 // bowls
 const bowl=new T.Group();bowl.position.set(1.62,0,.92);bowl.name='bowl';room.add(bowl);
 const lathe=pts=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),32);
 add(lathe([[0,0],[.26,0],[.3,.03],[.28,.13],[.24,.13],[.23,.04],[0,.04]]),std('#ff9f8a',.4),bowl,[0,0,0]);
 const kibbleGeo=keep(new T.SphereGeometry(.035,8,6)),kibble=new T.InstancedMesh(kibbleGeo,std('#b0703f',.7),24);kibble.count=0;
 const dummy=new T.Object3D();for(let i=0;i<24;i++){const a=i*2.4,r=.04+Math.sqrt(i/24)*.16;dummy.position.set(Math.cos(a)*r,.07+(1-r/.2)*.04+Math.random()*.02,Math.sin(a)*r);dummy.updateMatrix();kibble.setMatrixAt(i,dummy.matrix);}bowl.add(kibble);
 const water=new T.Group();water.position.set(2.15,0,.45);room.add(water);
 add(lathe([[0,0],[.22,0],[.25,.03],[.23,.11],[.2,.11],[.19,.04],[0,.04]]),std('#8fc9f0',.4),water,[0,0,0]);
 add(new T.CylinderGeometry(.19,.19,.01,24),std('#cfeeff',.1,{transparent:true,opacity:.85}),water,[0,.085,0],null,null,[false,false]);
 // basket of toys
 const basket=new T.Group();basket.position.set(2.15,0,-1.55);basket.name='basket';room.add(basket);
 add(new T.CylinderGeometry(.32,.26,.32,20,1,true),std('#d6a36a',.9,{side:T.DoubleSide}),basket,[0,.16,0]);
 add(new T.SphereGeometry(.13,16,12),std('#ff8fb1',.9),basket,[-.08,.3,.05]);add(new T.SphereGeometry(.1,16,12),std('#8fd3ff',.9),basket,[.1,.28,-.06]);
 // plant and lamp
 const plant=new T.Group();plant.position.set(2.32,0,-2.05);room.add(plant);
 add(new T.CylinderGeometry(.2,.15,.36,16),std('#e88a5a',.7),plant,[0,.18,0]);
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(new T.SphereGeometry(.16,12,10),std(i%2?'#7cc47a':'#5fae6a',.8),plant,[Math.cos(a)*.14,.5+(i%3)*.12,Math.sin(a)*.14],null,[.7,1.4,.7]);}
 const lampG=new T.Group();lampG.position.set(-2.32,0,-.45);room.add(lampG);
 add(new T.CylinderGeometry(.18,.2,.05,20),woodMat,lampG,[0,.025,0]);add(new T.CylinderGeometry(.025,.025,1.4,8),woodMat,lampG,[0,.72,0]);
 const shadeMat=std('#fff1d6',.8,{emissive:'#ffcf8a',emissiveIntensity:0});add(new T.CylinderGeometry(.18,.3,.32,24,1,true),shadeMat,lampG,[0,1.5,0]).material.side=T.DoubleSide;
 // shelf & framed paw print
 add(new T.BoxGeometry(.3,.04,1.0),woodMat,room,[-2.66,1.15,.8]);
 const picture=new T.Group();picture.position.set(-2.78,1.75,.8);picture.rotation.y=Math.PI/2;room.add(picture);
 add(new T.BoxGeometry(.7,.55,.04),woodMat,picture,[0,0,0]);add(new T.PlaneGeometry(.58,.43),std('#fff8ef',1),picture,[0,0,.025]);
 for(const [x,y,r] of [[0,-.05,.09],[-.11,.09,.045],[-.035,.13,.045],[.04,.13,.045],[.11,.09,.045]])add(new T.CircleGeometry(r,16),std('#f19ab0',1),picture,[x,y,.027]);
 add(new T.SphereGeometry(.09,14,10),std('#ffd166',.6),room,[-2.66,1.24,.55]);add(new T.BoxGeometry(.12,.18,.12),std('#9fd8c7',.7),room,[-2.66,1.26,1.05]);

 // ---------------- doors ----------------
 // A door has a panel on a hinge and a picture of the other place behind it, seen when it swings open.
 // `spot` is where a cat stands in front of it; `out` is just beyond the wall, where a cat disappears.
 function view(top,bottom,draw){return texture(T,(g,s)=>{const gr=g.createLinearGradient(0,0,0,s);gr.addColorStop(0,top);gr.addColorStop(.55,top);gr.addColorStop(.56,bottom);gr.addColorStop(1,bottom);g.fillStyle=gr;g.fillRect(0,0,s,s);draw?.(g,s);});}
 function buildDoor(parent,x,z,name,scene){
  const g=new T.Group();g.position.set(x,0,z);g.name=name;parent.add(g);
  const pic=keep(new T.MeshBasicMaterial({map:scene?keep(scene):null,color:scene?'#ffffff':'#bfe3b0',toneMapped:false}));
  add(new T.PlaneGeometry(.8,1.56),pic,g,[0,.78,.004],null,null,[false,false]);
  for(const s of [-1,1])add(new T.BoxGeometry(.09,1.66,.08),trimMat,g,[s*.445,.83,.02]);
  add(new T.BoxGeometry(.98,.1,.08),trimMat,g,[0,1.67,.02]);
  const hinge=new T.Group();hinge.position.set(-.4,0,.032);g.add(hinge);
  add(new T.BoxGeometry(.8,1.56,.05),std('#c98e5e',.6),hinge,[.4,.79,0]);
  add(new T.CircleGeometry(.14,24),std('#cfeeff',.2),hinge,[.4,1.22,.027],null,null,[false,false]);
  add(new T.BoxGeometry(.54,.44,.012),std('#b97f50',.6),hinge,[.4,.52,.03],null,null,[false,true]);
  for(const [px,py,r] of [[0,-.04,.07],[-.085,.06,.034],[-.028,.095,.034],[.032,.095,.034],[.088,.06,.034]])add(new T.CircleGeometry(r,14),std('#f19ab0',1),hinge,[.4+px,.52+py,.037],null,null,[false,false]);
  add(new T.SphereGeometry(.035,10,8),std('#ffd166',.35,{metalness:.3}),hinge,[.72,.8,.05]);
  return {g,hinge,open:0,want:false,spot:[x,z+.6],out:[x,z-.55],face:Math.PI,swing(){hinge.rotation.y=-this.open*1.45;}};
 }
 const gardenView=view('#bfe6ff','#9fd47f',(g,s)=>{g.fillStyle='#6fb563';g.beginPath();g.arc(s*.7,s*.5,s*.18,0,7);g.fill();g.fillStyle='#8b6a4a';g.fillRect(s*.68,s*.55,s*.05,s*.12);g.fillStyle='#ff9ecb';for(let i=0;i<7;i++){g.beginPath();g.arc(s*(.1+i*.13),s*(.8+(i%2)*.06),s*.03,0,7);g.fill();}});
 const doors={room:buildDoor(room,-1.15,-2.4,'door',gardenView)};
 add(new T.BoxGeometry(.86,.012,.42),std('#9fd8c7',.95),room,[-1.15,.006,-2.1],null,null,[false,true]);

 // optional furniture (bought with coins)
 const owned={box:null,tree:null};
 function buildBox(){const g=new T.Group();g.position.set(SPOTS.box[0],0,SPOTS.box[1]);g.name='box';const m=std('#d9a76a',.9,{side:T.DoubleSide});const W=.8,D=.65,H=.36;
  add(new T.BoxGeometry(W,.02,D),m,g,[0,.01,0]);for(const s of [-1,1]){add(new T.BoxGeometry(W,H,.02),m,g,[0,H/2,s*D/2]);add(new T.BoxGeometry(.02,H,D),m,g,[s*W/2,H/2,0]);
  const f=add(new T.BoxGeometry(W,.02,.22),m,g,[0,H,s*(D/2+.1)]);f.rotation.x=s*-.5;}add(new T.BoxGeometry(.18,.02,.14),std('#c0392b',.7),g,[.2,H*.6,D/2+.012],[Math.PI/2,0,0]);return g;}
 // The cat tree: a 3D model when it has loaded, otherwise a simple tree built here. Either way Mochi
 // climbs to a shelf facing the middle of the room.
 const TREE_YAW=(()=>{const [sx,,sz]=TREE_MODEL.shelf;return Math.atan2(-SPOTS.tree[0],-SPOTS.tree[1])-Math.atan2(sx,sz);})();
 function treeSpots(){
  const t=SPOTS.tree,out=Math.atan2(-t[0],-t[1]),fx=Math.sin(out),fz=Math.cos(out);
  if(owned.tree?.userData.model){const [sx,sy,sz]=TREE_MODEL.shelf,k=TREE_MODEL.scale,c=Math.cos(TREE_YAW),n=Math.sin(TREE_YAW),px=t[0]+(sx*c+sz*n)*k,pz=t[1]+(-sx*n+sz*c)*k;
   return {approach:[px+fx*.75,pz+fz*.75],perch:[px,pz],h:sy*k,down:[px+fx*.85,pz+fz*.85],face:out};}
  return {approach:[t[0]+.55,t[1]+.35],perch:[t[0]-.15,t[1]-.12],h:1.22,down:[t[0]+.6,t[1]+.4],face:out};
 }
 function treeModel(g){loadModel('cat-tree').then(m=>{if(owned.tree!==g||disposed)return;g.clear();const o=m.clone();o.scale.setScalar(TREE_MODEL.scale);o.rotation.y=TREE_YAW;g.add(o);g.userData.model=true;}).catch(()=>{});}
 function buildTree(){const g=new T.Group();g.position.set(SPOTS.tree[0],0,SPOTS.tree[1]);g.name='tree';const carpet=std('#b9a3e3',.95),sisal=std('#e4c891',.95);
  add(new T.BoxGeometry(.9,.08,.9),carpet,g,[0,.04,0]);add(new T.CylinderGeometry(.08,.08,1.1,12),sisal,g,[-.2,.6,-.15]);add(new T.CylinderGeometry(.08,.08,.6,12),sisal,g,[.22,.35,.2]);
  add(new T.CylinderGeometry(.34,.34,.07,24),carpet,g,[.18,.68,.18]);add(new T.CylinderGeometry(.38,.38,.07,24),carpet,g,[-.15,1.18,-.12]);add(new T.TorusGeometry(.3,.07,10,24),carpet,g,[-.15,1.24,-.12],[Math.PI/2,0,0]);
  const dangle=add(new T.SphereGeometry(.07,12,10),std('#ff8fb1',.8),g,[.45,.45,.2]);dangle.name='dangle';queueMicrotask(()=>treeModel(g));return g;}
 function setToys(ids=[]){
  for(const k of ['box','tree']){const want=ids.includes(k);if(want&&!owned[k]){owned[k]=k==='box'?buildBox():buildTree();room.add(owned[k]);}if(!want&&owned[k]){owned[k].removeFromParent();owned[k]=null;}}
  toyIds=[...ids];
 }
 let toyIds=[];

 // ---------------- 3D models ----------------
 // Loaded after the home first appears; until then (or if one cannot load) the simple shapes stay.
 const models={};
 const canLoad=options.models!==false&&typeof document!=='undefined'&&typeof document.createElement==='function'&&typeof fetch==='function';
 let loaderMod=null;
 function loadModel(name){
  if(!canLoad)return Promise.reject(Error('3D models are off'));
  if(!models[name]){loaderMod=loaderMod||import(new URL('./vendor/three-r180/GLTFLoader.js',import.meta.url).href);
   models[name]=loaderMod.then(({GLTFLoader})=>{const u=new URL(`./models/${name}.glb`,import.meta.url);u.search=new URL(import.meta.url).search;return new GLTFLoader().loadAsync(u.href);})
    .then(g=>{g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=!lite;keep(o.geometry);keep(o.material);for(const k of ['map','normalMap'])if(o.material[k])keep(o.material[k]);});return g.scene;});}
  return models[name];
 }

 // ---------------- garden ----------------
 const garden=new T.Group();garden.name='Garden';garden.visible=false;scene.add(garden);
 const lawn=add(new T.CircleGeometry(18,56),std('#a8d98a',.95),garden,[0,0,0],[-Math.PI/2,0,0],null,[false,true]);lawn.name='lawn';
 for(const [x,z,r] of [[.6,.4,2.6],[-1.2,1.6,1.4],[2.4,-.6,1.5]])add(new T.CircleGeometry(r,40),std('#b3df97',.95),garden,[x,.003,z],[-Math.PI/2,0,0],null,[false,true]);
 // distant hills hide the edge of the lawn
 for(const [x,z,r,c] of [[-15,-1,7,'#9fcf84'],[-11,-11,7.5,'#93c77c'],[-2,-16,8,'#a3d38a'],[8,-14,7,'#96ca80'],[15,-6,6.5,'#a3d38a']])add(new T.SphereGeometry(r,24,12),std(c,1),garden,[x,-r*.55,z],null,[1,.75,1],[false,false]);
 // Mochi's house: the back wall of the garden, with his own door and a window box
 const house=new T.Group();house.name='house';garden.add(house);
 const H=GSPOTS.house,siding=std('#efe6fb',.9),line=std('#ddd0f2',.9);
 add(new T.BoxGeometry(5.6,2.7,3),siding,house,[1.15,1.35,H.z-1.5]);
 for(let i=0;i<8;i++){const y=.34+i*.3;if(y>1.8)add(new T.BoxGeometry(5.6,.025,.02),line,house,[1.15,y,H.z+.01],null,null,[false,true]);else for(const [a,b] of [[-1.65,H.x-.52],[H.x+.52,3.95]])add(new T.BoxGeometry(b-a,.025,.02),line,house,[(a+b)/2,y,H.z+.01],null,null,[false,true]);}
 const tri=new T.Shape();tri.moveTo(-1.8,0);tri.lineTo(0,1.15);tri.lineTo(1.8,0);tri.lineTo(-1.8,0);
 add(new T.ExtrudeGeometry(tri,{depth:5.9,bevelEnabled:false}),std('#9b84d6',.75),house,[-1.8,2.7,H.z-1.5],[0,Math.PI/2,0]);
 add(new T.BoxGeometry(5.6,.16,.05),trimMat,house,[1.15,.08,H.z+.02]);
 const houseGlass=std('#cfeeff',.15,{emissive:'#ffcf8a',emissiveIntensity:0});
 const hw=new T.Group();hw.position.set(2.45,1.45,H.z+.01);house.add(hw);
 add(new T.PlaneGeometry(.9,.7),houseGlass,hw,[0,0,.005],null,null,[false,false]);
 for(const [w,h,x,y] of [[1.04,.08,0,.39],[1.04,.08,0,-.39],[.08,.86,-.48,0],[.08,.86,.48,0],[.9,.04,0,0],[.04,.7,0,0]])add(new T.BoxGeometry(w,h,.06),trimMat,hw,[x,y,.03]);
 add(new T.BoxGeometry(1.1,.18,.24),std('#c98e5e',.7),hw,[0,-.53,.12]);
 doors.garden=buildDoor(house,H.x,H.z,'door',view('#f3ecfb','#e9c9a4',(g,s)=>{g.fillStyle='#f7d6e3';g.beginPath();g.ellipse(s*.5,s*.8,s*.35,s*.07,0,0,7);g.fill();g.fillStyle='#b9a3e3';g.beginPath();g.ellipse(s*.25,s*.66,s*.16,s*.06,0,0,7);g.fill();}));
 add(new T.CylinderGeometry(.42,.44,.04,24),std('#d9d2c5',.9),garden,[H.x,.02,H.z+.45],null,[1,1,.75]);
 // flowers: beds and a window box, coloured with one instanced mesh
 const flowerSpots=[],FC=['#ff9ecb','#ffd166','#ffffff','#c9a7ff','#ff8a7a'];
 const flowerBed=(x,z,r,n)=>{add(new T.CylinderGeometry(r,r+.05,.08,28),std('#a8774f',.95),garden,[x,.04,z]);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(new T.SphereGeometry(r*.42,12,10),std(i%2?'#6fb86a':'#5fae6a',.9),garden,[x+Math.cos(a)*r*.5,.16,z+Math.sin(a)*r*.5],null,[1,.7,1]);}for(let i=0;i<n;i++){const a=i*2.4,rr=Math.sqrt((i+.5)/n)*r*.85;flowerSpots.push([x+Math.cos(a)*rr,.27+((i*7)%5)*.02,z+Math.sin(a)*rr]);}};
 flowerBed(...GSPOTS.flowers,.6,lite?14:26);flowerBed(-1.1,2.05,.45,lite?8:14);
 for(let i=0;i<9;i++)flowerSpots.push([2.45-.42+i*.105,1.45-.42,H.z+.2+((i%2)*.05)]);
 for(let i=0;i<4;i++)add(new T.SphereGeometry(.09,10,8),std('#6fb86a',.9),hw,[-.36+i*.24,-.42,.14]);
 const flowers=new T.InstancedMesh(keep(new T.SphereGeometry(.055,10,8)),std('#ffffff',.6),flowerSpots.length);
 flowerSpots.forEach(([x,y,z],i)=>{dummy.position.set(x,y,z);dummy.scale.set(1,.7,1);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);flowers.setColorAt(i,new T.Color(FC[i%FC.length]));});
 dummy.scale.set(1,1,1);flowers.castShadow=!lite;garden.add(flowers);
 // grass tufts
 if(!lite){const tufts=new T.InstancedMesh(keep(new T.ConeGeometry(.028,.13,4)),std('#86c46c',.95),240);for(let i=0;i<240;i++){const a=i*2.39996,r=1+Math.sqrt(i/240)*6.5;dummy.position.set(Math.cos(a)*r+.4,.06,Math.sin(a)*r);dummy.rotation.set((Math.random()-.5)*.4,a,(Math.random()-.5)*.4);dummy.scale.setScalar(.7+Math.random()*.7);dummy.updateMatrix();tufts.setMatrixAt(i,dummy.matrix);}dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);garden.add(tufts);}
 // trees behind the buildings and along the side
 for(const [x,z,s] of [[-1.8,-4.4,1.15],[4.9,-1.6,1],[5.6,-4.2,1.1],[-3.9,3.4,.9]]){const t=new T.Group();t.position.set(x,0,z);t.scale.setScalar(s);garden.add(t);add(new T.CylinderGeometry(.12,.17,1.6,10),std('#8b6a4a',.9),t,[0,.8,0]);for(const [dx,dy,dz,r,c] of [[0,2.0,0,.75,'#6fb86a'],[-.45,1.7,.2,.5,'#5fae6a'],[.45,1.75,-.1,.55,'#7cc47a'],[.1,2.45,-.1,.5,'#7cc47a']])add(new T.SphereGeometry(r,16,12),std(c,.9),t,[dx,dy,dz]);}
 // stepping stones from Mochi's door to the cottage
 const C=GSPOTS.cottage,cc=Math.cos(C.yaw),cs=Math.sin(C.yaw);
 const atCottage=(lx,lz)=>[C.x+(lx*cc+lz*cs)*C.scale,C.z+(-lx*cs+lz*cc)*C.scale];
 const cDoor=atCottage(0,9.6),cFront=atCottage(0,12.6),cIn=atCottage(0,6);
 for(let i=1;i<7;i++){const k=i/7,x=H.x+(cFront[0]-H.x)*k,z=H.z+.45+(cFront[1]-H.z-.45)*k+Math.sin(k*Math.PI)*.55;add(new T.CylinderGeometry(.17,.19,.03,12),std('#d9d2c5',.9),garden,[x,.015,z],[0,i,0],[1,1,.8],[false,true]);}
 // lantern by the cottage path, lit in the evening
 const lanternMat=std('#fff1c6',.4,{emissive:'#ffcf8a',emissiveIntensity:0});
 const lanternAt=atCottage(-4.5,12.4),lantern=new T.Group();lantern.position.set(lanternAt[0],0,lanternAt[1]);garden.add(lantern);
 add(new T.CylinderGeometry(.035,.05,1.15,8),std('#5d4a3a',.6),lantern,[0,.58,0]);add(new T.BoxGeometry(.18,.22,.18),lanternMat,lantern,[0,1.25,0]);add(new T.ConeGeometry(.15,.12,4),std('#5d4a3a',.6),lantern,[0,1.42,0],[0,Math.PI/4,0]);
 // the friends' cottage: a 3D model when it has loaded, otherwise a simple one built here
 const cottage=new T.Group();cottage.name='cottage';cottage.position.set(C.x,0,C.z);cottage.rotation.y=C.yaw;cottage.scale.setScalar(C.scale);garden.add(cottage);
 const simple=new T.Group();cottage.add(simple);
 add(new T.BoxGeometry(12.6,6,19.8),std('#f1ece6',.9),simple,[0,3,-.4]);
 const roofTri=new T.Shape();roofTri.moveTo(-7.4,0);roofTri.lineTo(0,5);roofTri.lineTo(7.4,0);roofTri.lineTo(-7.4,0);
 add(new T.ExtrudeGeometry(roofTri,{depth:21,bevelEnabled:false}),std('#e9743f',.8),simple,[0,6,-10.9]);
 add(new T.BoxGeometry(3.6,4.4,.3),std('#a8693f',.8),simple,[0,2.6,9.5]);
 // An open doorway (dark inside) and the door swung open, shown while a cat goes in or out.
 const archShape=new T.Shape();archShape.moveTo(-1.75,.4);archShape.lineTo(1.75,.4);archShape.lineTo(1.75,2.9);archShape.absarc(0,2.9,1.75,0,Math.PI,false);archShape.lineTo(-1.75,.4);
 const doorway=add(new T.ShapeGeometry(archShape),keep(new T.MeshBasicMaterial({color:'#3a2a22'})),cottage,[0,0,9.86],null,null,[false,false]);doorway.visible=false;
 const cHinge=new T.Group();cHinge.position.set(-1.8,0,9.9);cottage.add(cHinge);cHinge.visible=false;
 add(new T.BoxGeometry(3.5,4.5,.3),std('#a8693f',.8),cHinge,[1.75,2.65,.15]);add(new T.SphereGeometry(.22,10,8),std('#ffd166',.35),cHinge,[3.1,2.2,.4]);
 doors.cottage={g:cottage,open:0,want:false,spot:cFront,out:cIn,face:C.yaw+Math.PI,swing(){const on=this.open>.03;doorway.visible=on;cHinge.visible=on;cHinge.rotation.y=-this.open*1.7;}};
 loadModel('cat-cottage').then(m=>{if(disposed)return;simple.removeFromParent();cottage.add(m);}).catch(()=>{});
 // butterflies over the flowers in the daytime
 const butterflies=[];
 for(const [i,c] of ['#ffb3d1','#ffe17a','#a8dcff'].slice(0,lite?2:3).entries()){const b=new T.Group();garden.add(b);const wm=std(c,.7,{side:T.DoubleSide});
  for(const s of [-1,1]){const w=new T.Group();b.add(w);const m=add(new T.CircleGeometry(.07,10),wm,w,[s*.07,0,0],[-Math.PI/2,0,0],[1,1.3,1],[false,false]);w.userData.side=s;}
  add(new T.CapsuleGeometry(.012,.07,3,6),std('#5d4a3a',.6),b,[0,0,0],[Math.PI/2,0,0],null,[false,false]);b.userData.i=i;butterflies.push(b);}
 // fireflies at night
 const fireflies=[];if(tex.firefly)for(let i=0;i<(lite?5:9);i++){const f=new T.Sprite(keep(new T.SpriteMaterial({map:tex.firefly,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));f.scale.setScalar(.12);f.visible=false;f.userData.i=i;garden.add(f);fireflies.push(f);}
 function flutter(now){const t=now/1000;
  for(const f of fireflies){if(!f.visible)continue;const i=f.userData.i;f.position.set(Math.sin(t*.23+i*1.7)*2.6+.4,.35+Math.sin(t*.6+i)*.25+(i%3)*.2,Math.sin(t*.17+i*2.3)*1.9+.2);f.material.opacity=.25+.75*Math.max(0,Math.sin(t*2.2+i*1.9));}const [cx,cz]=GSPOTS.flowers;for(const b of butterflies){if(!b.visible)continue;const i=b.userData.i,x=cx+Math.sin(t*.45+i*2.1)*1.3-.3,z=cz+Math.sin(t*.31+i*1.3)*1.1-.4,y=.55+Math.sin(t*1.7+i)*.18+i*.12;
  b.rotation.y=Math.atan2(x-b.position.x,z-b.position.z)||b.rotation.y;b.position.set(x,y,z);for(const w of b.children)if(w.userData.side)w.rotation.z=w.userData.side*(.25+Math.abs(Math.sin(t*14+i))*.9);}}
 // the garden's sky is painted behind everything
 const skyPaint=typeof document!=='undefined'&&typeof document.createElement==='function'?document.createElement('canvas'):null;let gardenSky=null;
 if(skyPaint){skyPaint.width=4;skyPaint.height=256;gardenSky=keep(new T.CanvasTexture(skyPaint));gardenSky.colorSpace=T.SRGBColorSpace;}
 function paintGardenSky(c){if(!skyPaint){gardenSky=new T.Color(c[1]);return;}const g=skyPaint.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,c[0]);gr.addColorStop(.75,c[1]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,0,4,256);gardenSky.needsUpdate=true;}
 const gardenObstacles=[[[GSPOTS.flowers[0],GSPOTS.flowers[1]],.75],[[-1.1,2.05],.6],[[lanternAt[0],lanternAt[1]],.25],[atCottage(5.2,9.6),.4],[atCottage(3.2,9.6),.32],[[2.45,H.z+.12],.28]];

 // ---------------- time of day ----------------
 let tod='';
 function setTimeOfDay(date=options.now?.()||new Date()){
  const next=timeOfDay(date);if(next===tod)return;tod=next;
  const cfg={day:{sky:['#9fd4ff','#e3f4ff'],hemi:['#fffaf2','#d6cbe4',1.6],sun:['#fff3e2',2.4],lamp:0,exp:1},golden:{sky:['#ff9f80','#ffd9a0'],hemi:['#fff0e0','#d9c3d6',1.35],sun:['#ffbe85',2.0],lamp:.6,exp:.98},night:{sky:['#1c2450','#3d4a86'],hemi:['#d9dcf8','#a596c6',.95],sun:['#c3ccff',.7],lamp:3.2,exp:1}}[tod];
  hemi.color.set(cfg.hemi[0]);hemi.groundColor.set(cfg.hemi[1]);hemi.intensity=cfg.hemi[2];sun.color.set(cfg.sun[0]);sun.intensity=cfg.sun[1];lamp.intensity=cfg.lamp;shadeMat.emissiveIntensity=cfg.lamp?.9:0;renderer.toneMappingExposure=cfg.exp;
  if(skyCanvas){const g=skyCanvas.getContext('2d'),gr=g.createLinearGradient(0,0,0,192);gr.addColorStop(0,cfg.sky[0]);gr.addColorStop(1,cfg.sky[1]);g.fillStyle=gr;g.fillRect(0,0,256,192);
   if(tod==='night'){g.fillStyle='#fff8dc';g.beginPath();g.arc(190,52,22,0,7);g.fill();g.fillStyle=cfg.sky[0];g.beginPath();g.arc(180,46,20,0,7);g.fill();g.fillStyle='#fff';for(let i=0;i<26;i++){g.globalAlpha=.4+((i*37)%60)/100;g.fillRect((i*71)%250,(i*43)%140,2,2);}g.globalAlpha=1;}
   else{g.fillStyle=tod==='day'?'#fff6b8':'#ffe0a3';g.beginPath();g.arc(70,62,24,0,7);g.fill();g.fillStyle='rgba(255,255,255,.9)';for(const [x,y,s] of [[160,70,1],[210,110,.8],[60,130,.7]]){for(const [dx,dy,r] of [[0,0,16],[18,-6,20],[38,2,15]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();}}}
   skyTex.needsUpdate=true;}
  paintGardenSky(cfg.sky);lanternMat.emissiveIntensity=tod==='night'?1.4:tod==='golden'?.5:0;houseGlass.emissiveIntensity=tod==='night'?.8:0;for(const b of butterflies)b.visible=tod!=='night';for(const f of fireflies)f.visible=tod==='night';
  root.dataset.timeOfDay=tod;
 }

 // ---------------- cats ----------------
 let growth=Math.max(0,Math.min(4,options.growth|0));
 let mochi=null,heading=.6,pos=new T.Vector3(.2,0,.5),worn={};
 function placeMochi(){
  const old=mochi;mochi=buildCat(T,null,{growth,lite});mochi.group.name='Mochi';scene.add(mochi.group);
  mochi.group.position.copy(pos);mochi.group.rotation.y=heading;
  if(old){old.dispose();}
  applyWear(worn);
 }
 function applyWear(w){worn={...(w||{})};if(!mochi)return;for(const slot of ['head','eyes','neck']){const anchor=mochi.parts.wear[slot];while(anchor.children.length){const c=anchor.children[0];c.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.();});c.removeFromParent();}if(worn[slot])anchor.add(buildWear(T,worn[slot],mochi.parts.R));}}
 placeMochi();

 const friends=new Map();
 function setFriends(list=[]){
  const want=list.slice(0,3),ids=new Set(want.map(x=>x.id));
  for(const [id,f] of friends)if(!ids.has(id)){f.cat.dispose();friends.delete(id);}
  want.forEach((info,i)=>{if(friends.has(info.id))return;const cat=buildCat(T,info,{growth:4,lite:true});cat.group.scale.setScalar(.8);const spot=[[-.9,1.2],[1.0,1.35],[-.4,-1.0]][i%3];cat.group.position.set(spot[0],0,spot[1]);cat.group.rotation.y=Math.random()*6;cat.group.userData.friendId=info.id;scene.add(cat.group);const f={info,cat,target:null,wait:2+Math.random()*4,activity:'idle',hearts:0};friends.set(info.id,f);if(place==='garden')goInside(f,.5+i*1.2);});
 }

 // ---------------- particles ----------------
 const sprites=[];
 function emit(kind,at,n=1,spread=.25){
  if(!tex[kind])return;n=reduced?Math.ceil(n/2):n;
  for(let i=0;i<n;i++){const s=new T.Sprite(keepSprite(kind));s.position.copy(at).add(new T.Vector3((Math.random()-.5)*spread,Math.random()*spread*.5,(Math.random()-.5)*spread));const size=kind==='glow'?.25:kind==='puff'?.18:.14+Math.random()*.06;s.scale.setScalar(size);s.userData={v:new T.Vector3((Math.random()-.5)*.3,kind==='puff'?.15:.45+Math.random()*.3,(Math.random()-.5)*.3),life:kind==='zed'?2.2:1.3,age:0,size,kind};scene.add(s);sprites.push(s);}
 }
 const spriteMats={};function keepSprite(kind){return spriteMats[kind]||(spriteMats[kind]=keep(new T.SpriteMaterial({map:tex[kind],transparent:true,depthWrite:false})));}
 function updateSprites(dt){for(let i=sprites.length-1;i>=0;i--){const s=sprites[i],u=s.userData;u.age+=dt;s.position.addScaledVector(u.v,dt);if(u.kind==='zed')s.position.x+=Math.sin(u.age*3)*.004;s.material.opacity=1;const k=u.age/u.life;s.scale.setScalar(u.size*(1+k*.4));s.material.rotation=u.kind==='star'?u.age*2:0;if(k>=1){s.removeFromParent();sprites.splice(i,1);}else if(k>.6){s.scale.multiplyScalar(1-(k-.6)*1.5);}}}

 // ---------------- toys in play ----------------
 const toy=new T.Group();toy.visible=false;scene.add(toy);let toyKind=null;const toyPos=new T.Vector3(.8,0,.8),toyVel=new T.Vector3();
 const wand=new T.Group();toy.add(wand);
 const wandLine=new T.Line(keep(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,1,0)])),keep(new T.LineBasicMaterial({color:'#7a5c48'})));wand.add(wandLine);
 const feather=new T.Group();wand.add(feather);
 for(const [c,r] of [['#ff7aa8',0],['#ffd166',1.2],['#7bd3f7',2.4]]){const m=add(new T.ConeGeometry(.045,.22,8),std(c,.8),feather,[0,-.06,0],[0,r,.5]);m.position.x=Math.sin(r)*.03;}
 const ball=add(new T.SphereGeometry(.11,20,14),std('#ff8fb1',.9),toy,[0,.11,0]);
 const fish=new T.Group();toy.add(fish);add(new T.SphereGeometry(.12,16,12),std('#6cc4f0',.8),fish,[0,.09,0],null,[1.4,.7,.6]);add(new T.ConeGeometry(.08,.14,8),std('#4aa6d6',.8),fish,[-.2,.09,0],[0,0,Math.PI/2]);add(new T.SphereGeometry(.018,8,6),std('#222',.4),fish,[.11,.11,.05]);
 const laser=new T.Sprite(keepSprite('glow'));laser.scale.setScalar(.22);toy.add(laser);
 function showToy(kind){toyKind=kind;toy.visible=!!kind;wand.visible=kind==='feather';ball.visible=kind==='yarn';fish.visible=kind==='plush';laser.visible=kind==='laser';toyVel.set(0,0,0);if(kind)toyPos.set(THREEclamp(pos.x+.9,B.minX,B.maxX),0,THREEclamp(pos.z+.6,B.minZ,B.maxZ));}
 function THREEclamp(v,a,b){return Math.min(b,Math.max(a,v));}
 const treatItem=new T.Group();treatItem.visible=false;scene.add(treatItem);
 function showTreat(id,at){
  while(treatItem.children.length){const c=treatItem.children[0];c.removeFromParent();}
  if(!id){treatItem.visible=false;return;}
  if(id==='fish'){const f=fish.clone();f.scale.setScalar(.7);treatItem.add(f);}
  else if(id==='milk'){add(lathe([[0,0],[.16,0],[.18,.02],[.17,.07],[0,.07]]),std('#9fd3ff',.4),treatItem,[0,0,0]);add(new T.CylinderGeometry(.15,.15,.01,20),std('#ffffff',.3),treatItem,[0,.06,0]);}
  else if(id==='tuna'){add(new T.CylinderGeometry(.12,.12,.08,24),std('#c9d2db',.25,{metalness:.6}),treatItem,[0,.04,0]);add(new T.CylinderGeometry(.1,.1,.01,20),std('#f2a07b',.6),treatItem,[0,.082,0]);}
  else{const curve=new T.CatmullRomCurve3([new T.Vector3(-.12,.05,0),new T.Vector3(-.04,.12,0),new T.Vector3(.08,.1,0),new T.Vector3(.12,.03,0)]);add(new T.TubeGeometry(curve,16,.035,8),std('#ff9a7a',.6),treatItem,[0,0,0]);}
  const from=at?{x:at[0],z:at[1]}:pos,ahead=new T.Vector3(Math.sin(at?.6:heading),0,Math.cos(at?.6:heading)).multiplyScalar(.55);treatItem.position.set(THREEclamp(from.x+ahead.x,B.minX,B.maxX),0,THREEclamp(from.z+ahead.z,B.minZ,B.maxZ));treatItem.visible=true;
 }

 // ---------------- places ----------------
 // Mochi lives in two places. Going between them is a short walk through a door with a soft fade.
 let place='room',B=ROOM;
 const fadeMat=keep(new T.MeshBasicMaterial({color:'#fbf7ff',transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false}));
 const fadePlane=new T.Mesh(keep(new T.PlaneGeometry(4,4)),fadeMat);fadePlane.position.z=-.25;fadePlane.renderOrder=999;fadePlane.visible=false;camera.add(fadePlane);scene.add(camera);
 const roomLamp=lamp.position.clone();
 function setPlace(p){
  if(p===place)return;place=p;B=p==='garden'?GARDEN:ROOM;room.visible=p==='room';garden.visible=p==='garden';
  scene.background=p==='garden'?gardenSky:null;if(p==='garden')lamp.position.set(lanternAt[0],1.35,lanternAt[1]);else lamp.position.copy(roomLamp);
  canvas.setAttribute('aria-label',p==='garden'?'Mochi’s garden: flowers, butterflies and the cottage where his friends live.':'Mochi’s home: a cosy 3D room where Mochi the ginger kitten lives.');
  root.dataset.place=p;let i=0;for(const f of friends.values())goInside(f,(p==='garden'?.6:1.8)+1.4*i++);
  options.onPlace?.(p);
 }
 // A friend waits out of sight (inside the cottage, or in the other place) and comes through a door later.
 function goInside(f,wait){f.activity='inside';f.walk=null;f.target=null;f.cat.group.visible=false;f.wait=wait;}
 function doorFor(f){return place==='garden'?doors.cottage:doors.room;}
 // Walk a friend through a door: `enter` goes in and hides, otherwise it comes out into view.
 function throughDoor(f,enter){const d=doorFor(f),from=enter?d.spot:d.out,to=enter?d.out:d.spot;f.walk={from,to,t:0,dur:1.5,enter,door:d};f.activity='door';f.cat.group.visible=true;f.cat.group.position.set(from[0],0,from[1]);f.cat.group.rotation.y=Math.atan2(to[0]-from[0],to[1]-from[1]);f.cat.setPose({sit:0,lie:0,crouch:.35,happy:0,purr:0,blush:0});}
 function callFriendsOut(){for(const f of friends.values())if(f.activity==='inside'&&place==='garden')f.wait=Math.min(f.wait,.3+Math.random()*.6);}
 const fade={v:0};
 // Mochi steps through the door of this place and comes out of the other place's door.
 const through=to=>({name:'door',update(dt){
  const a=doors[place==='garden'?'garden':'room'],b=doors[to],t=this.t;
  if(!this.swapped){a.want=true;const k=Math.min(1,Math.max(0,t-.3)/1.0);pos.x=a.spot[0];pos.z=a.spot[1]+(a.out[1]-a.spot[1])*k;heading=Math.PI;fade.v=reduced?(k>.6?1:0):Math.min(1,Math.max(0,(k-.45)/.5));
   if(fade.v>=1){this.swapped=true;this.t0=t;a.open=0;a.swing();setPlace(to);b.open=1;pos.x=b.out[0];pos.z=b.out[1];heading=0;lastPos.x=pos.x;lastPos.z=pos.z;lastHeading=heading;}return false;}
  const u=t-this.t0,k=Math.min(1,u/1.0);b.want=k<.9;pos.x=b.out[0];pos.z=b.out[1]+(b.spot[1]+.3-b.out[1])*k;heading=0;fade.v=reduced?0:Math.max(0,1-u/.45);return k>=1;},
  exit(){fade.v=0;}});
 const lazy=build=>({name:'plan',update(){queue=[...build(),...queue];return true;}});
 function travel(to,then=[]){if(to===place)return then;const d=doors[place==='garden'?'garden':'room'],down=treeSpots().down;
  return [...(sleeping?[hold('stretch',{crouch:.9,mouth:1,eye:.2,tailUp:1},1.2)]:[]),...(elevated>.1&&owned.tree&&place==='room'?[climb(down,0)]:[]),walkTo(d.spot,1.0,true),face(Math.PI),through(to),...then];}
 const goPlace=(p,then=[])=>lazy(()=>travel(p,then));
 const inRoom=build=>lazy(()=>travel('room',build()));
 function goTo(p){if(p!=='room'&&p!=='garden')return false;if(mode==='nap')mode='idle';interrupt([goPlace(p,[faceCamera(),hold('arrive',{sit:1,happy:.7,tailUp:1,headTilt:.2},1.8)])]);return true;}

 // ---------------- behaviour ----------------
 let mode='idle',act=null,queue=[],needs={tummy:70,energy:85,clean:80,fun:65,love:70},sleeping=false,lookTarget=null,elevated=0;
 const obstacles=()=>place==='garden'?gardenObstacles:[[SPOTS.bed,.6],[[2.15,-1.55],.4],[[2.32,-2.05],.35],[[-2.32,-.45],.3],[[1.62,.92],.3],[[2.15,.45],.28],...(owned.tree?[[SPOTS.tree,.5]]:[]),...(owned.box?[[SPOTS.box,.48]]:[])];
 function clampRoom(v){v.x=THREEclamp(v.x,B.minX,B.maxX);v.z=THREEclamp(v.z,B.minZ,B.maxZ);return v;}
 // ---------------- personal space ----------------
 // Each cat is a circle on the floor sized from its body. Walking cats steer around others,
 // and a final pass nudges apart any that still touch. Friends make way for Mochi.
 // Two floor circles per cat: head-and-chest in front, haunches behind. Cats are long, so one circle is not enough.
 function circlesOf(cat,x,z,yaw,scale=1){const p=cat.parts,fx=Math.sin(yaw),fz=Math.cos(yaw),f=(p.bodyLen*.66+p.headR*.3)*scale,b=-p.bodyLen*.5*scale;
  return [{x:x+fx*f,z:z+fz*f,r:p.headR*1.0*scale},{x:x+fx*b,z:z+fz*b,r:Math.max(p.bodyW*1.05,p.headR*.7)*scale}];}
 function radiusOf(cat,scale=1){const p=cat.parts;return Math.max(p.headR,p.bodyW*1.05)*scale;}
 function catsList(){const list=[{id:'mochi',cat:mochi,g:{position:pos},yaw:heading,scale:1}];for(const [id,f] of friends)if(f.activity!=='inside'&&f.activity!=='door')list.push({id,f,cat:f.cat,g:f.cat.group,yaw:f.cat.group.rotation.y,scale:.8});return list;}
 function others(except){const out=[];for(const c of catsList())if(c.id!==except)out.push(...circlesOf(c.cat,c.g.position.x,c.g.position.z,c.id==='mochi'?heading:c.g.rotation.y,c.scale));return out;}
 function avoidHeading(x,z,want,r,except,dist){
  // Bend the heading sideways around cats ahead (more strongly the closer they are), plus a little push away.
  const bx=Math.sin(want),bz=Math.cos(want);let vx=bx,vz=bz;
  for(const o of others(except)){const dx=o.x-x,dz=o.z-z,l=Math.hypot(dx,dz),clear=r+o.r+.1;if(l<1e-4||l>clear+.7||l>dist+o.r)continue;
   const ahead=(dx*bx+dz*bz)/l;if(ahead<-.25)continue;
   const cross=dx*bz-dz*bx,side=cross>0?-1:1,w=Math.min(3,(clear+.7-l)/.7)*(.4+Math.max(0,ahead));
   vx+=side*bz*w-dx/l*w*.3;vz+=-side*bx*w-dz/l*w*.3;}
  return Math.atan2(vx,vz);
 }
 // Each cat's two circles joined into a capsule; two capsules are parted along the line between their closest points,
 // so a cat whose head is wedged against another's side is pushed out sideways rather than back and forth.
 function capsules(ca,cb,A,B){
  const [fa,ba]=ca,[fb,bb]=cb,d1x=fa.x-ba.x,d1z=fa.z-ba.z,d2x=fb.x-bb.x,d2z=fb.z-bb.z,rx=ba.x-bb.x,rz=ba.z-bb.z;
  const a=d1x*d1x+d1z*d1z||1e-9,e=d2x*d2x+d2z*d2z||1e-9,f=d2x*rx+d2z*rz,c=d1x*rx+d1z*rz,b=d1x*d2x+d1z*d2z,den=a*e-b*b,cl=x=>Math.max(0,Math.min(1,x));
  let u=den>1e-9?cl((b*f-c*e)/den):0,v=(b*u+f)/e;if(v<0){v=0;u=cl(-c/a);}else if(v>1){v=1;u=cl((b-c)/a);}
  const px=ba.x+d1x*u,pz=ba.z+d1z*u,qx=bb.x+d2x*v,qz=bb.z+d2z*v,ra=ba.r+(fa.r-ba.r)*u,rb=bb.r+(fb.r-bb.r)*v;
  let nx=qx-px,nz=qz-pz,l=Math.hypot(nx,nz);const pen=ra+rb+.005-l;if(pen<=0)return null;
  if(l<1e-4){nx=B.pos.x-A.pos.x||1;nz=B.pos.z-A.pos.z;l=Math.hypot(nx,nz);}
  return {pen,nx:nx/l,nz:nz/l};
 }
 function separate(){
  if(act?.name==='door')return;
  const aloft=['climb','perch','boxsit'].includes(act?.name)||elevated>.4;
  const items=catsList().map(c=>({...c,pos:c.id==='mochi'?pos:c.g.position,weight:c.id==='mochi'?((sleeping||aloft)?0:.25):1}));
  // A cat pressed against furniture or a wall cannot give way, so the other cat yields instead.
  const walls=it=>{const v=it.pos,bx=v.x,bz=v.z;if(it.id!=='mochi')for(const [[ox,oz],r] of obstacles()){const dx=v.x-ox,dz=v.z-oz,l=Math.hypot(dx,dz);if(l<r){v.x=ox+dx/l*r;v.z=oz+dz/l*r;}}if(it.id!=='mochi'||!(sleeping||act?.name==='door'))clampRoom(v);if(Math.hypot(v.x-bx,v.z-bz)>1e-5&&it.weight>0)it.weight=.02;};
  // Resolve cat contacts and walls together over a few rounds, so a cat pinned against furniture still ends up clear.
  for(let pass=0;pass<12;pass++){
   for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
    const A=items[i],B=items[j];if((A.id==='mochi'||B.id==='mochi')&&aloft)continue;
    const ca=circlesOf(A.cat,A.pos.x,A.pos.z,A.id==='mochi'?heading:A.g.rotation.y,A.scale),cb=circlesOf(B.cat,B.pos.x,B.pos.z,B.id==='mochi'?heading:B.g.rotation.y,B.scale);
    const best=capsules(ca,cb,A,B);if(!best)continue;
    const wa=A.weight,wb=B.weight,tot=wa+wb||1;
    A.pos.x-=best.nx*best.pen*wa/tot;A.pos.z-=best.nz*best.pen*wa/tot;B.pos.x+=best.nx*best.pen*wb/tot;B.pos.z+=best.nz*best.pen*wb/tot;
    for(const it of [A,B])if(it.f&&it.weight>0&&it.f.activity==='rest')it.f.wait=Math.min(it.f.wait,.2);
   }
   items.forEach(walls);
  }
 }
 // Velocity-based steering: ease in, brake before arriving, and slow down to turn rather than sliding sideways.
 let curSpeed=0,mochiGoal=null;
 function steer(from,to,speed,dt,allowInto){
  const d=new T.Vector3(to.x-from.x,0,to.z-from.z),dist=d.length();
  if(dist<.04&&curSpeed<.2){curSpeed=0;return true;}
  const run=speed>1.5,want=avoidHeading(from.x,from.z,Math.atan2(d.x,d.z),radiusOf(mochi),'mochi',dist);let diff=((want-heading+Math.PI*3)%(Math.PI*2))-Math.PI;
  const maxTurn=(run?6.5:4.2)*dt;heading+=Math.max(-maxTurn,Math.min(maxTurn,diff*Math.min(1,dt*9)));
  const decel=run?5:2.6,accel=run?6:2.4,align=Math.max(0,Math.cos(diff)),wantSpeed=Math.min(speed,Math.sqrt(2*decel*Math.max(0,dist-.03)))*(align>.35?align:0);
  curSpeed+=Math.max(-decel*1.6*dt,Math.min(accel*dt,wantSpeed-curSpeed));
  const step=Math.min(dist,curSpeed*dt);from.x+=Math.sin(heading)*step;from.z+=Math.cos(heading)*step;
  if(!allowInto)for(const [[ox,oz],r] of obstacles()){const dx=from.x-ox,dz=from.z-oz,l=Math.hypot(dx,dz);if(l<r){from.x=ox+dx/l*r;from.z=oz+dz/l*r;}}
  clampRoom(from);return dist<.05&&curSpeed<.25;
 }
 const P=x=>mochi.setPose(x);
 const base={sit:0,lie:0,crouch:0,headPitch:0,headYaw:0,headTilt:0,tailUp:.6,tailCurl:0,eye:1,happy:0,mouth:0,ears:0,blush:0,frontRaise:0,wave:0,walk:0,purr:0,lick:0};
 function start(a){act={t:0,...a};act.enter?.();}
 function next(){act=null;if(queue.length)start(queue.shift());}
 function interrupt(list,keepTreat){if(act?.name==='door'){queue=[...list];return;}queue=[];act?.exit?.();act=null;sleeping=false;elevated=0;rollAngle=0;if(!keepTreat)showTreat(null);list.forEach((a,i)=>i?queue.push(a):start(a));}
 const walkTo=(spot,speed=.8,into=false,then)=>({name:'walk',enter(){P({...base,tailUp:.85});mochiGoal=spot;},update(dt){const done=steer(pos,new T.Vector3(spot[0],0,spot[1]),speed,dt,into);mochi.current.walk>.1&&Math.random()<.01&&0;return done;},exit(){P({walk:0})}});
 const face=(yaw)=>({name:'face',update(dt){let diff=((yaw-heading+Math.PI*3)%(Math.PI*2))-Math.PI;heading+=diff*Math.min(1,dt*6);return Math.abs(diff)<.05;}});
 const faceCamera=()=>({name:'faceCam',update(dt){const yaw=Math.atan2(camera.position.x-pos.x,camera.position.z-pos.z);let diff=((yaw-heading+Math.PI*3)%(Math.PI*2))-Math.PI;heading+=diff*Math.min(1,dt*6);return Math.abs(diff)<.08;}});
 const hold=(name,pose,secs,each)=>({name,enter(){P({...base,...pose})},update(dt){each?.(dt,this);return this.t>=secs;}});
 const eatAt=(spot,secs,fromBowl)=>[walkTo(spot,1.05),fromBowl?face(Math.atan2(1.62-spot[0],.92-spot[1])):face(heading),hold('eat',{headPitch:.75,crouch:.35,tailUp:.9,ears:.1},secs,(dt,a)=>{mochi.setPose({mouth:.4+Math.sin(a.t*14)*.4});if(fromBowl&&Math.random()<dt*2.2&&kibble.count>0)kibble.count--;if(Math.random()<dt*1.2)emit('note',headPos(),1,.1);}),hold('lick',{sit:1,happy:1,blush:.6,mouth:.25,tailUp:.9},1.4,()=>{}),{name:'done',update(){if(!fromBowl)showTreat(null);kibble.count=fromBowl?0:kibble.count;return true;}}];
 function headPos(){const v=new T.Vector3();mochi.parts.head.getWorldPosition(v);return v;}
 const sleepAct=(manual)=>({name:'sleep',limit:40+Math.random()*30,enter(){sleeping=true;P({...base,lie:1,eye:0,tailCurl:1,headPitch:.3,headTilt:.35,tailUp:.2});},update(dt){if(Math.random()<dt*.7)emit('zed',headPos().add(new T.Vector3(.1,.15,0)),1,.05);if(manual){options.onNap?.(dt*.09);return false;}return this.t>this.limit||(needs.energy>=98&&this.t>12);},exit(){sleeping=false;}});
 function idlePick(){
  if(place==='garden')return gardenPick();
  const night=tod==='night',r=Math.random(),spot=()=>[B.minX+.6+Math.random()*(B.maxX-B.minX-1.2),B.minZ+.8+Math.random()*(B.maxZ-B.minZ-1.2)];
  if((needs.energy<55||night&&r<.45)&&!sleeping)return [walkTo(SPOTS.bed,.65,true),face(.4),sleepAct(false),hold('stretch',{crouch:.8,tailUp:1,mouth:.8,eye:.3},1.4)];
  if(owned.box&&r<.16)return [walkTo(SPOTS.box,.75,true),face(.9),hold('boxsit',{sit:1,happy:.0,tailUp:.4},6+Math.random()*6,(dt,a)=>{elevated=.02;}),{name:'out',update(){elevated=0;return true;}}];
  if(owned.tree&&r<.3)return climbTree(6+Math.random()*8,.8);
  if(r<.42)return [walkTo([SPOTS.window[0],SPOTS.window[1]],.75),face(Math.PI),hold('gaze',{sit:1,headPitch:-.35,tailUp:.5},5+Math.random()*5,(dt,a)=>mochi.setPose({tailUp:.4+Math.sin(a.t*2)*.15}))];
  if(r<.58)return [hold('groom',{sit:1,lick:1,eye:.4,frontRaiseSide:-1},3+Math.random()*2,(dt,a)=>mochi.setPose({lick:.8+Math.sin(a.t*5)*.2}))];
  if(r<.78)return [faceCamera(),hold('hello',{sit:1,headTilt:.25,tailUp:.9},3+Math.random()*3)];
  return [walkTo(spot(),.7),hold('look',{headYaw:(Math.random()-.5)*1.2},2+Math.random()*2)];
 }
 function climbTree(secs,speed){const t=treeSpots();return [walkTo(t.approach,speed,false),face(Math.atan2(t.perch[0]-t.approach[0],t.perch[1]-t.approach[1])),climb(t.perch,t.h),{name:'turn',update(dt){let diff=((t.face-heading+Math.PI*3)%(Math.PI*2))-Math.PI;heading+=diff*Math.min(1,dt*6);return Math.abs(diff)<.08;}},hold('perch',{lie:1,eye:.8,tailCurl:.6},secs),climb(t.down,0)];}
 // In the garden Mochi sniffs flowers, sunbathes, watches butterflies and visits his friends' cottage.
 function gardenPick(){
  const night=tod==='night',r=Math.random(),spot=()=>[B.minX+.6+Math.random()*(B.maxX-B.minX-1.2),B.minZ+.7+Math.random()*(B.maxZ-B.minZ-1.2)];
  // Sleepy in the daytime: a nap on the warm grass. Very tired at night: home to his own bed.
  if(night&&needs.energy<35&&!sleeping)return travel('room',[walkTo(SPOTS.bed,.65,true),face(.4),sleepAct(false),hold('stretch',{crouch:.8,tailUp:1,mouth:.8,eye:.3},1.4)]);
  if(!night&&needs.energy<45&&!sleeping)return [walkTo(spot(),.6),sleepAct(false),hold('stretch',{crouch:.8,tailUp:1,mouth:.8,eye:.3},1.4)];
  if(r<.2){const [fx,fz]=GSPOTS.flowers,s=GSPOTS.sniff;return [walkTo(s,.7),face(Math.atan2(fx-s[0],fz-s[1])),hold('sniff',{crouch:.55,headPitch:.5,tailUp:.9,ears:.15,eye:.6},3+Math.random()*2,(dt,a)=>{if(Math.random()<dt*.9)emit('heart',headPos(),1,.12);mochi.setPose({headYaw:Math.sin(a.t*1.6)*.35});})];}
  if(r<.34&&!night)return [walkTo(spot(),.7),hold('sunbathe',{lie:1,eye:.15,happy:.5,tailCurl:.8,headTilt:.3,tailUp:.3},7+Math.random()*6)];
  if(r<.48&&!night)return [hold('watch',{sit:1,headPitch:-.4,tailUp:.6,ears:.2},5+Math.random()*3,(dt,a)=>{const b=butterflies[0]?.position;if(b){const l=Math.atan2(b.x-pos.x,b.z-pos.z)-heading;mochi.setPose({headYaw:THREEclamp(((l+Math.PI*3)%(Math.PI*2))-Math.PI,-.8,.8),tailUp:.5+Math.sin(a.t*3)*.2});}})];
  if(r<.62)return visitCottage();
  if(r<.76)return [faceCamera(),hold('hello',{sit:1,headTilt:.25,tailUp:.9},3+Math.random()*3)];
  return [walkTo(spot(),.7),hold('look',{headYaw:(Math.random()-.5)*1.2},2+Math.random()*2)];
 }
 function visitCottage(){const d=doors.cottage,s=[d.spot[0]+.35,d.spot[1]+.45];return [walkTo(s,.85),face(Math.atan2(d.spot[0]-.3-s[0],d.spot[1]-.1-s[1])),hold('knock',{sit:1,frontRaise:.55,frontRaiseSide:1,tailUp:1,ears:.2},1.1,(dt,a)=>{if(a.t>.5&&!a.called){a.called=true;callFriendsOut();}}),hold('wait',{sit:1,headTilt:.2,tailUp:.85},3.5)];}
 const climb=(spot,height)=>({name:'climb',from:null,update(dt){if(!this.from){this.from={x:pos.x,z:pos.z,y:elevated};P({...base,crouch:.4,tailUp:1});}const k=Math.min(1,this.t/.7);pos.x=this.from.x+(spot[0]-this.from.x)*k;pos.z=this.from.z+(spot[1]-this.from.z)*k;elevated=this.from.y+(height-this.from.y)*k+Math.sin(k*Math.PI)*.35;if(k>=1){elevated=height;return true;}return false;}});
 function react(anim){
  if(!anim)return;
  if(anim==='eat'){interrupt([inRoom(()=>eatAt([1.62-.42,.92-.2],4.5,true))]);return;}
  if(anim.startsWith('treat:')){
   const id=anim.slice(6),from=nearBed()?stageSpot():[pos.x,pos.z],lead=toStage();
   interrupt([]);showTreat(id,from);
   const t=[treatItem.position.x,treatItem.position.z],d=new T.Vector3(from[0]-t[0],0,from[1]-t[1]).normalize().multiplyScalar(.3),spot=[t[0]+d.x,t[1]+d.z];
   interrupt([...lead,walkTo(spot,.95),face(Math.atan2(t[0]-spot[0],t[1]-spot[1])),...eatAt(spot,3,false).slice(2)],true);return;}
  if(anim==='purr'){if(act?.name==='sleep'&&mode==='nap')return;if(act?.name!=='purr')interrupt([hold('purr',{sit:1,happy:1,blush:1,purr:1,headTilt:.3,tailUp:.95,ears:.15},2.2)]);else act.t=Math.max(0,act.t-1);emit('heart',headPos().add(new T.Vector3(0,.2,0)),2);return;}
  if(anim==='shine'){emit('star',headPos(),8,.6);interrupt([hold('shine',{sit:1,happy:1,blush:1,tailUp:1},2)]);return;}
  if(anim==='hop'||anim==='trick:hop'){interrupt([hold('hop',{happy:1,blush:1,tailUp:1},1.6,(dt,a)=>{elevated=reduced?0:Math.abs(Math.sin(a.t*Math.PI*2.4))*.35;}),{name:'land',update(){elevated=0;return true;}}]);emit('star',headPos(),6,.5);return;}
  if(anim==='full'){interrupt([hold('full',{sit:1,headTilt:-.3,tailUp:.7},1.6,(dt,a)=>mochi.setPose({headYaw:Math.sin(a.t*8)*.3}))]);return;}
  if(anim==='yawn'||anim==='wake'){interrupt([hold('yawn',{crouch:.9,mouth:1,eye:.15,tailUp:1,ears:.4},1.6),hold('after',{sit:1},1)]);return;}
  if(anim==='tilt'){interrupt([faceCamera(),hold('tilt',{sit:1,headTilt:.55},1.6)]);return;}
  if(anim.startsWith('trick:')&&toStage().length&&!anim.endsWith(':again')){interrupt([...toStage(),{name:'then',update(){react(anim);return true;}}]);return;}
  if(anim==='trick:sit'){interrupt([faceCamera(),hold('sit',{sit:1,tailUp:.9},2.2)]);emit('heart',headPos(),1);return;}
  if(anim==='trick:highfive'){interrupt([faceCamera(),hold('hf',{sit:1,frontRaise:1,frontRaiseSide:1,happy:1,blush:.8,tailUp:1},2)]);setTimeout(()=>emit('star',headPos().add(new T.Vector3(.15,-.1,.15)),5,.2),500);return;}
  if(anim==='trick:wave'){interrupt([faceCamera(),hold('wave',{sit:1,frontRaise:.75,frontRaiseSide:1,wave:1,happy:.6,tailUp:1},2.6)]);return;}
  if(anim==='trick:spin'){interrupt([hold('spin',{walk:.8,tailUp:1},1.4,(dt)=>{heading+=dt*(reduced?2:4.6);}),faceCamera(),hold('ta',{sit:1,happy:1,tailUp:1},1)]);return;}
  if(anim==='trick:roll'){interrupt([hold('down',{lie:1,tailUp:.4},.6),hold('roll',{lie:1,happy:1,tailUp:.5},1.4,(dt,a)=>{rollAngle=reduced?0:Math.min(1,a.t/1.2)*Math.PI*2;}),{name:'up',update(){rollAngle=0;return true;}},faceCamera(),hold('ta',{sit:1,happy:1,blush:1},1)]);emit('star',headPos(),4,.5);return;}
  if(anim==='trick:chase'){const c=[pos.x,pos.z];interrupt([hold('chase',{walk:1,tailUp:1,crouch:.2},2.6,(dt,a)=>{heading+=dt*3.6;pos.x=c[0]+Math.sin(a.t*3.6)*.25;pos.z=c[1]+Math.cos(a.t*3.6)*.25;}),faceCamera(),hold('dizzy',{sit:1,headTilt:.4,happy:1},1.2,(dt,a)=>mochi.setPose({headTilt:Math.sin(a.t*6)*.35}))]);return;}
 }
 let rollAngle=0;
 const STAGE_SPOT=[.15,.75];
 function stageSpot(){return place==='garden'?GSPOTS.stage:STAGE_SPOT;}
 function nearBed(){return sleeping||place==='room'&&Math.hypot(pos.x-SPOTS.bed[0],pos.z-SPOTS.bed[1])<.7||elevated>.1;}
 function toStage(){const s=stageSpot();return nearBed()||Math.hypot(pos.x-s[0],pos.z-s[1])>1.6?[...(sleeping?[hold('stretch',{crouch:.9,mouth:1,eye:.2,tailUp:1},1.3)]:[]),...(elevated>.1&&owned.tree&&place==='room'?[climb(treeSpots().down,0)]:[]),walkTo(s,1.0)]:[];}
 function greet(){if(mode!=='idle')return;interrupt([...toStage(),faceCamera(),hold('hello',{sit:1,happy:1,blush:.8,tailUp:1,headTilt:.2},2.6)]);setTimeout(()=>emit('heart',headPos().add(new T.Vector3(0,.2,0)),2),2200);}

 // ---------------- modes ----------------
 function setMode(m){
  if(m===mode)return;mode=m;showToy(m.startsWith('play:')?m.slice(5):null);
  if(m==='brush'){interrupt([faceCamera(),hold('brush',{sit:1,happy:.6,tailUp:.9,blush:.5},1e9)]);focus(true);}
  else if(m==='nap'){interrupt([inRoom(()=>[walkTo(SPOTS.bed,.65,true),face(.4),sleepAct(true)])]);focus(false);}
  else if(m.startsWith('play:')){focus(false);interrupt([hold('ready',{crouch:.5,tailUp:1,ears:.2},.6)]);}
  else{focus(false);if(act?.name==='brush'||act?.name==='sleep'||act?.name==='chase')interrupt([hold('stretch',{crouch:.8,tailUp:1,mouth:.6,eye:.4},1.2)]);}
 }
 function wake(){if(sleeping||act?.name==='sleep'){interrupt([hold('stretch',{crouch:.9,mouth:1,eye:.2,tailUp:1},1.5),faceCamera(),hold('hi',{sit:1,happy:1,tailUp:1},1.2)]);}if(mode==='nap')mode='idle';}
 let swatCool=0;
 function playUpdate(dt){
  const target=toyPos;
  if(toyKind==='yarn'||toyKind==='plush'){toyPos.addScaledVector(toyVel,dt);toyVel.multiplyScalar(Math.exp(-dt*1.6));if(toyPos.x<B.minX||toyPos.x>B.maxX)toyVel.x*=-.7;if(toyPos.z<B.minZ||toyPos.z>B.maxZ)toyVel.z*=-.7;clampRoom(toyPos);ball.rotation.x+=toyVel.z*dt/.11;ball.rotation.z-=toyVel.x*dt/.11;fish.rotation.y=Math.atan2(toyVel.x,toyVel.z)-Math.PI/2;}
  ball.position.set(toyPos.x,.11,toyPos.z);fish.position.set(toyPos.x,0,toyPos.z);laser.position.set(toyPos.x,.02,toyPos.z);
  if(toyKind==='feather'){const h=.28+Math.sin(performance.now()/180)*.03;feather.position.set(toyPos.x,h,toyPos.z);const top=new T.Vector3(toyPos.x+.6,2.3,toyPos.z+1.2);const p=wandLine.geometry.attributes.position;p.setXYZ(0,top.x,top.y,top.z);p.setXYZ(1,toyPos.x,h+.05,toyPos.z);p.needsUpdate=true;wandLine.geometry.computeBoundingSphere();}
  if(act&&act.name!=='chase'&&act.name!=='pounce'&&act.name!=='swat'&&act.name!=='ready')return;
  if(act?.name==='ready'&&act.t<.6)return;
  const dist=Math.hypot(target.x-pos.x,target.z-pos.z);swatCool-=dt;
  if(dist>.55){if(act?.name!=='chase')start({name:'chase',enter(){P({...base,tailUp:1,ears:.25})},update(){return false;}});steer(pos,new T.Vector3(target.x,0,target.z),needs.energy<40?1.3:2.3,dt,false);lookTarget=target;if(Math.random()<dt*.3)options.onPlay?.(.06);}
  else if(swatCool<=0){swatCool=1.35;const ahead=dist>.33,side=Math.random()<.5?-1:1;curSpeed=0;
   start({name:ahead?'pounce':'swat',enter(){P({...base,crouch:ahead?1:.3,wiggle:ahead?1:0,frontRaise:0,frontRaiseSide:side,tailUp:1,ears:.35,happy:0});},
    update(dt){
     if(ahead){
      if(this.t<.42){const yaw=Math.atan2(target.x-pos.x,target.z-pos.z);let diff=((yaw-heading+Math.PI*3)%(Math.PI*2))-Math.PI;heading+=diff*Math.min(1,dt*10);return false;}
      if(!this.leap){let tx=target.x,tz=target.z;for(const o of others('mochi')){const dx=tx-o.x,dz=tz-o.z,l=Math.hypot(dx,dz),need=o.r+radiusOf(mochi)+.05;if(l<need){const bx=pos.x-o.x,bz=pos.z-o.z,bl=Math.hypot(bx,bz)||1;tx=o.x+bx/bl*need;tz=o.z+bz/bl*need;}}this.leap={x:pos.x,z:pos.z,tx,tz};mochi.setPose({crouch:0,wiggle:0});}
      const k=Math.min(1,(this.t-.42)/.42),e=k*k*(3-2*k);pos.x=this.leap.x+(this.leap.tx-this.leap.x)*e*.92;pos.z=this.leap.z+(this.leap.tz-this.leap.z)*e*.92;for(const [[ox,oz],r] of obstacles()){const dx=pos.x-ox,dz=pos.z-oz,l=Math.hypot(dx,dz);if(l<r){pos.x=ox+dx/l*r;pos.z=oz+dz/l*r;}}clampRoom(pos);elevated=reduced?0:Math.sin(k*Math.PI)*.22;
      if(k>=1){elevated=0;mochi.setPose({crouch:.35,frontRaise:0});return this.t>1.0;}return false;}
     if(this.t>.12&&this.t<.4)mochi.setPose({frontRaise:1});else mochi.setPose({frontRaise:0});return this.t>.55;},
    exit(){elevated=0;mochi.setPose({wiggle:0,crouch:0,frontRaise:0});}});
   options.onPlay?.(.22);emit(toyKind==='laser'?'star':'heart',new T.Vector3(target.x,.3,target.z),2,.2);
   if(toyKind==='yarn'||toyKind==='plush'){const a=heading+(Math.random()-.5)*1.2;toyVel.set(Math.sin(a)*2.2,0,Math.cos(a)*2.2);}
  }
 }

 // ---------------- camera ----------------
 let az=.62,azGoal=.62,focusOn=0,focusGoal=0;
 function focus(on){focusGoal=on?1:0;}
 const camTarget=new T.Vector3();
 function placeCamera(dt){
  az+=(azGoal-az)*Math.min(1,dt*(reduced?20:5));focusOn+=(focusGoal-focusOn)*Math.min(1,dt*(reduced?20:3));
  const g=place==='garden',wide=g?new T.Vector3(.1+pos.x*.3,.55,-.1+pos.z*.25):new T.Vector3(.05+pos.x*.4,.45,.2+pos.z*.35),close=new T.Vector3(pos.x,.35+elevated+mochi.parts.height*.45,pos.z);
  wide.y+=elevated*.6;camTarget.copy(wide).lerp(close,focusOn);
  const aspect=camera.aspect,radius=Math.min(g?10.5:9.5,(g?7.0:5.6)*Math.pow(Math.max(1,1.36/aspect),.85))*(1-focusOn)+2.4*focusOn,elev=(g?.4:.42)-.1*focusOn;
  camera.position.set(camTarget.x+Math.sin(az)*Math.cos(elev)*radius,camTarget.y+Math.sin(elev)*radius,camTarget.z+Math.cos(az)*Math.cos(elev)*radius);camera.lookAt(camTarget);
 }

 // ---------------- input ----------------
 const ray=new T.Raycaster(),ndc=new T.Vector2(),floorPlane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
 let press=null,strokeAcc=0,brushAcc=0;
 function pick(e){const r=canvas.getBoundingClientRect();ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,camera);}
 function hitCat(){return ray.intersectObject(mochi.group,true)[0]||null;}
 function hitFriend(){for(const [id,f] of friends){if(f.cat.group.visible&&ray.intersectObject(f.cat.group,true).length)return id;}return null;}
 function hitNamed(){const list=place==='garden'?[doors.garden.g,cottage]:[bed,bowl,water,basket,doors.room.g,...(owned.box?[owned.box]:[]),...(owned.tree?[owned.tree]:[])];const h=ray.intersectObjects(list,true)[0];if(!h)return null;let o=h.object;while(o&&!['bed','bowl','basket','box','tree','door','cottage'].includes(o.name))o=o.parent;return o?.name||(h.object.parent===water?'bowl':null);}
 function floorPoint(){return ray.ray.intersectPlane(floorPlane,hit)?clampRoom(hit.clone()):null;}
 const brush=new T.Group();brush.visible=false;scene.add(brush);
 add(new T.BoxGeometry(.05,.03,.26),std('#c98e5e',.5),brush,[0,.02,.13]);add(new T.BoxGeometry(.1,.025,.12),std('#f6a6c1',.6),brush,[0,0,-.03]);
 for(let i=0;i<12;i++)add(new T.CylinderGeometry(.006,.006,.05,4),std('#fff',.7),brush,[(i%4-1.5)*.025,-.03,-.08+Math.floor(i/4)*.04]);
 function onDown(e){canvas.setPointerCapture?.(e.pointerId);pick(e);press={x:e.clientX,y:e.clientY,moved:0,onCat:!!hitCat(),az:azGoal,last:{x:e.clientX,y:e.clientY}};if(mode.startsWith('play:')&&toyKind!=='yarn'&&toyKind!=='plush'){const f=floorPoint();if(f)toyPos.set(f.x,0,f.z);}wakeLoop();}
 function onMove(e){
  pick(e);
  if(mode==='brush'){const h=hitCat();brush.visible=!!h;if(h){brush.position.copy(h.point).addScaledVector(h.face?.normal?h.face.normal.clone().transformDirection(h.object.matrixWorld):new T.Vector3(0,1,0),.05);brush.lookAt(camera.position);brush.rotateX(-1.1);
   if(press){const d=Math.hypot(e.clientX-press.last.x,e.clientY-press.last.y);brushAcc+=d;if(Math.random()<.35)emit(Math.random()<.5?'star':'puff',h.point,1,.1);if(brushAcc>90){options.onBrush?.(.18);brushAcc=0;}}}}
  if(mode.startsWith('play:')&&(press||e.pointerType==='mouse')&&toyKind!=='yarn'&&toyKind!=='plush'){const f=floorPoint();if(f)toyPos.set(f.x,0,f.z);}
  if(!press)return;
  const dx=e.clientX-press.last.x,dy=e.clientY-press.last.y;press.moved+=Math.hypot(dx,dy);press.last={x:e.clientX,y:e.clientY};
  if(mode==='idle'&&press.onCat){if(hitCat()){strokeAcc+=Math.hypot(dx,dy);if(strokeAcc>110){strokeAcc=0;options.onStroke?.(1);}}}
  else if(mode==='idle'&&!press.onCat&&press.moved>10){azGoal=THREEclamp(press.az-(e.clientX-press.x)*.006,.05,1.15);}
 }
 function onUp(e){
  if(!press)return;const tap=press.moved<10;pick(e);
  if(tap){
   const fr=hitFriend();
   if(mode.startsWith('play:')&&(toyKind==='yarn'||toyKind==='plush')){const f=floorPoint();if(f){const d=new T.Vector3(f.x-toyPos.x,0,f.z-toyPos.z);toyVel.copy(d.multiplyScalar(1.6));}}
   else if(hitCat()&&mode==='idle'){options.onStroke?.(1);}
   else if(fr){petFriend(fr);options.onTap?.('friend',fr);}
   else if(mode==='idle'){const n=hitNamed();    if(n==='bowl'||n==='bed'||n==='basket')options.onTap?.(n);else if(n==='box'||n==='tree'){interrupt(n==='box'?[walkTo(SPOTS.box,1.2,true),face(.9),hold('boxsit',{sit:1,tailUp:.4},6)]:climbTree(6,1.2));}
    else if(n==='door'){goTo(place==='garden'?'room':'garden');options.onTap?.('door',place==='garden'?'room':'garden');}
    else if(n==='cottage'){interrupt(visitCottage());options.onTap?.('cottage');}
    else{const f=floorPoint();if(f){interrupt([...(sleeping?[hold('stretch',{crouch:.9,mouth:1,eye:.2,tailUp:1},1.2)]:[]),walkTo([f.x,f.z],1.1),faceCamera(),hold('arrive',{sit:1,tailUp:.9},2)]);}}}
  }
  press=null;strokeAcc=0;
 }
 canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointermove',onMove);canvas.addEventListener('pointerup',onUp);canvas.addEventListener('pointercancel',()=>{press=null;});canvas.addEventListener('pointerleave',()=>{brush.visible=false;});

 function petFriend(id){const f=friends.get(id);if(!f)return false;f.cat.setPose({sit:1,happy:1,blush:1,purr:1,tailUp:1});f.activity='petted';f.wait=2.2;const v=new T.Vector3();f.cat.parts.head.getWorldPosition(v);emit('heart',v.add(new T.Vector3(0,.2,0)),3);return true;}
 // A free spot on the floor: away from furniture, from Mochi and his destination, and from other cats.
 function clearSpot(except){
  let best=null,bestScore=-1;
  for(let k=0;k<14;k++){const c=[B.minX+.5+Math.random()*(B.maxX-B.minX-1),B.minZ+.9+Math.random()*(B.maxZ-B.minZ-1.3)];
   let score=Math.min(...obstacles().map(([[ox,oz],r])=>Math.hypot(c[0]-ox,c[1]-oz)-r),...others(except).map(o=>Math.hypot(c[0]-o.x,c[1]-o.z)-o.r-.25));
   if(mochiGoal)score=Math.min(score,Math.hypot(c[0]-mochiGoal[0],c[1]-mochiGoal[1])-.6);
   if(score>bestScore){bestScore=score;best=c;}if(score>.4)break;}
  return best;
 }
 function makeWay(){
  // A resting friend sitting where Mochi is heading gets up and moves.
  if(!mochiGoal)return;for(const f of friends.values()){if(f.activity!=='rest')continue;const g=f.cat.group.position;if(Math.hypot(g.x-mochiGoal[0],g.z-mochiGoal[1])<radiusOf(mochi)+radiusOf(f.cat,.8)+.15)f.wait=0;}
 }
 function updateFriends(dt){
  makeWay();
  for(const f of friends.values()){
   const g=f.cat.group;f.wait-=dt;
   const before={x:g.position.x,z:g.position.z,h:g.rotation.y};f.speed=f.speed||0;
   if(f.activity==='inside'){if(f.wait<=0)throughDoor(f,false);else continue;}
   if(f.activity==='door'){const w=f.walk;w.t+=dt;w.door.want=true;const k=Math.min(1,w.t/w.dur);g.position.x=w.from[0]+(w.to[0]-w.from[0])*k;g.position.z=w.from[1]+(w.to[1]-w.from[1])*k;
    if(k>=1){f.walk=null;if(w.enter)goInside(f,6+Math.random()*9);else{f.activity='rest';f.wait=.8+Math.random()*1.5;f.cat.setPose({crouch:0});}}}
   else if(f.activity==='walk'&&f.target){const d=new T.Vector3(f.target[0]-g.position.x,0,f.target[1]-g.position.z),l=d.length();
    if(l<.05&&f.speed<.15&&f.homeward){f.speed=0;f.homeward=false;throughDoor(f,true);}
    else if(l<.05&&f.speed<.15){f.speed=0;f.activity='rest';f.wait=4+Math.random()*7;f.cat.setPose({sit:Math.random()<.6?1:0,lie:Math.random()<.25?1:0,eye:1,happy:0});}
    else{const yaw=avoidHeading(g.position.x,g.position.z,Math.atan2(d.x,d.z),radiusOf(f.cat,.8),f.info.id,l);let diff=((yaw-g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;g.rotation.y+=Math.max(-3.5*dt,Math.min(3.5*dt,diff*Math.min(1,dt*8)));const align=Math.max(0,Math.cos(diff)),want=Math.min(.6,Math.sqrt(2*2.2*Math.max(0,l-.03)))*(align>.4?align:0);f.speed+=Math.max(-3.5*dt,Math.min(2*dt,want-f.speed));const st=Math.min(l,f.speed*dt);g.position.x+=Math.sin(g.rotation.y)*st;g.position.z+=Math.cos(g.rotation.y)*st;}}
   else if(f.wait<=0){f.activity='walk';f.homeward=place==='garden'&&Math.random()<.28;f.target=f.homeward?doors.cottage.spot:clearSpot(f.info.id);f.cat.setPose({sit:0,lie:0,happy:0,purr:0,blush:0});}
   f.cat.update(dt,reduced,{speed:dt>0?Math.hypot(g.position.x-before.x,g.position.z-before.z)/dt:0,turn:dt>0?(((g.rotation.y-before.h+Math.PI*3)%(Math.PI*2))-Math.PI)/dt:0});
  }
 }

 // ---------------- loop ----------------
 let visible=false,frame=null,last=null,disposed=false,lastPaint=-1e9,activeUntil=0;const gaps=[];
 function wakeLoop(){activeUntil=performance.now()+4000;}
 function resize(){const w=stage.clientWidth||600,h=stage.clientHeight||420;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(stage);resize();
 const lastPos={x:pos.x,z:pos.z},motion={speed:0,turn:0,air:false};let lastHeading=heading;
 function tick(dt){
  setTimeOfDay();for(const d of Object.values(doors))d.want=false;
  if(mode.startsWith('play:'))playUpdate(dt);
  if(!act){if(mode==='idle'){const plan=idlePick();plan.forEach((a,i)=>i?queue.push(a):start(a));}else if(mode==='brush'){start(hold('brush',{sit:1,happy:.6,tailUp:.9,blush:.5},1e9));}}
  if(act){act.t+=dt;if(act.update(dt)){act.exit?.();next();}}
  const moved=Math.hypot(pos.x-lastPos.x,pos.z-lastPos.z),dHead=((heading-lastHeading+Math.PI*3)%(Math.PI*2))-Math.PI;
  motion.speed=dt>0?moved/dt:0;motion.turn=dt>0?dHead/dt:0;motion.air=elevated>.04&&act?.name!=='boxsit'&&act?.name!=='perch';
  lastPos.x=pos.x;lastPos.z=pos.z;lastHeading=heading;if(act?.name!=='walk'&&act?.name!=='chase')curSpeed=Math.max(0,curSpeed-4*dt);
  mochi.group.position.set(pos.x,elevated,pos.z);mochi.group.rotation.set(0,heading,rollAngle);
  if(lookTarget&&mode.startsWith('play:')){const local=Math.atan2(lookTarget.x-pos.x,lookTarget.z-pos.z)-heading;mochi.setPose({headYaw:THREEclamp(((local+Math.PI*3)%(Math.PI*2))-Math.PI,-.7,.7)});}
  if(act?.name!=='walk')mochiGoal=null;
  mochi.update(dt,false,motion);updateFriends(dt);separate();mochi.group.position.x=pos.x;mochi.group.position.z=pos.z;updateSprites(dt);placeCamera(dt);
  if(owned.tree){const d=owned.tree.getObjectByName('dangle');if(d)d.position.x=.45+Math.sin(performance.now()/500)*.04;}
  for(const d of Object.values(doors)){d.open+=((d.want?1:0)-d.open)*Math.min(1,dt*(reduced?20:7));if(d.open<.002)d.open=0;d.swing();}
  fadeMat.opacity=fade.v;fadePlane.visible=fade.v>.001;
  if(place==='garden')flutter(performance.now());
 }
 function frameLoop(now){
  frame=null;if(disposed||!visible)return;
  const busy=now<activeUntil||mode!=='idle'||act?.name==='walk'||act?.name==='door'||fade.v>0,fps=lite?30:busy?60:30;
  if(now-lastPaint>=1000/fps-2){const dt=last===null?1/30:Math.min(.1,(now-last)/1000);if(last!==null)adapt(now-last);last=now;lastPaint=now;try{tick(dt);renderer.render(scene,camera);}catch(err){visible=false;options.onError?.(err);return;}}
  frame=requestAnimationFrame(frameLoop);
 }
 function adapt(gap){if(lite||gap>250)return;gaps.push(gap);if(gaps.length<60)return;const m=[...gaps].sort((a,b)=>a-b)[30];gaps.length=0;if(m>48&&pixelRatio>1.25){pixelRatio=Math.max(1.25,pixelRatio-.375);renderer.setPixelRatio(pixelRatio);resize();root.dataset.pixelRatio=String(pixelRatio);}}
 function setVisible(v){visible=!!v;if(visible&&frame===null&&!disposed){last=null;frame=requestAnimationFrame(frameLoop);}}
 const onHidden=()=>{if(document.hidden){visible=false;}};document.addEventListener('visibilitychange',onHidden);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;options.onError?.(Error('The browser reset the 3D view.'));});
 function dispose(){if(disposed)return;disposed=true;visible=false;ro?.disconnect();document.removeEventListener('visibilitychange',onHidden);mochi.dispose();for(const f of friends.values())f.cat.dispose();friends.clear();disposables.forEach(d=>d.dispose?.());scene.traverse(o=>{o.geometry?.dispose?.();});renderer.dispose();renderer.forceContextLoss?.();canvas.remove();}

 setTimeOfDay();setToys(options.toys||[]);setFriends(options.friends||[]);applyWear(options.worn||{});
 if(options.needs)needs={...needs,...options.needs};
 placeCamera(1);renderer.render(scene,camera);
 return {
  setVisible,dispose,setMode,wake,react,greet,setToys,setFriends,setTimeOfDay,
  getFriendCount:()=>friends.size,petFriend,goTo,get place(){return place;},
  setGrowth(level){level=Math.max(0,Math.min(4,level|0));if(level!==growth){growth=level;placeMochi();}},
  setWear:applyWear,
  setNeeds(n){needs={...needs,...n};},
  fillBowl(){kibble.count=24;},
  get mode(){return mode;},get activity(){return act?.name||'none';},get timeOfDay(){return tod;},
  debug:{scene,camera,renderer,get mochi(){return mochi},pos,tick:dt=>tick(dt),render:()=>renderer.render(scene,camera),friends,doors,treeSpots,setToy:(x,z)=>toyPos.set(x,0,z),models:()=>Promise.allSettled(Object.values(models))}
 };
}

/* Loader contract shared with mochi-room.js (kept so its safety checks still apply). */
export const CAT_FRIENDS_VERSION=1;
export async function mountMochiRoom(host,opts={}){
 const catalog=(typeof window!=='undefined'&&window.MochiCatFriends?.catalog)||[];
 const infos=ids=>(ids||[]).map(x=>typeof x==='string'?catalog.find(c=>c.id===x):x).filter(Boolean);
 const api=await mountMochiHome(host,{...opts,growth:opts.level,friends:infos(opts.friends)});
 // Copy property descriptors, not values, so live getters (mode, activity, place) keep updating.
 const out=Object.defineProperties({},Object.getOwnPropertyDescriptors(api));
 return Object.assign(out,{setFriends:ids=>api.setFriends(infos(ids)),pet:()=>api.react('purr'),feed:(name,id)=>api.react(id?'treat:'+id:'eat')});
}
