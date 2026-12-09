/* Toon cats for Mochi's Home (v7.15). Every cat is the same skinned "Toon Cat" body
   (“Toon Cat FREE” by Omabuarts Studio, CC BY 4.0), painted with its own coat, eyes and markings,
   and posed procedurally: a pose is a set of numbers blended each frame, legs are placed with
   two-bone IK so planted paws never slide, and faces (blinks, happy eyes, blush) are painted in
   the shader. The API matches the earlier procedural cats, so the room logic is unchanged. */
export const CAT_VERSION=2;

// The geometry module shares this file's release version so an update never mixes old and new parts.
const dataURL=new URL('./mochi-toon-cat-data.js',import.meta.url);dataURL.search=new URL(import.meta.url).search;
const {TOON_CAT}=await import(dataURL.href);
export const CREDIT=TOON_CAT.credit;

const MOCHI={name:'Mochi',coat:'#e8994f',stripe:'#b45f2a',cream:'#fff3e4',inner:'#f6aeb0',nose:'#ee8f93',eyes:'#79c349',pattern:'tabby',shape:'coon',socks:true,bib:true,collar:'#4fa3e6'};

function shade(T,hex,amount){const c=new T.Color(hex);const hsl={};c.getHSL(hsl);c.setHSL(hsl.h,hsl.s,Math.max(0,Math.min(1,hsl.l+amount)));return '#'+c.getHexString();}
export function palette(T,info){
 if(!info||info.id==='mochi')return {...MOCHI};
 const breed=String(info.breed||'').toLowerCase();
 const pattern=/tortoise|calico/.test(breed)?'tortie':/tabby|maine|bengal|mackerel|mau|ocicat|abyss/.test(breed)?'tabby':/point|siamese|ragdoll|birman|himalayan|balinese/.test(breed)?'point':'solid';
 const tux=/tuxedo/.test(breed),socks=tux||(pattern!=='point'&&/white|calico/.test(breed))||/ragdoll|birman/.test(breed);
 return {name:info.name,coat:info.coat,stripe:info.point,cream:tux?'#f7f3ec':shade(T,info.coat,.16),inner:'#efb0ab',nose:shade(T,'#d88b8f',-.04),eyes:info.eyes,pattern,shape:info.shape||'round',socks,bib:pattern!=='point',collar:null};
}

// ---------------- decoded geometry (once) ----------------
let decoded=null;
function bytes(b64){if(typeof atob==='function'){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}return new Uint8Array(Buffer.from(b64,'base64'));}
function decode(){
 if(decoded)return decoded;const D=TOON_CAT,n=D.count;
 const q=new Uint16Array(bytes(D.position).buffer),nb=new Int8Array(bytes(D.normal).buffer),jb=bytes(D.joints),wb=bytes(D.weights),ib=bytes(D.info),idx=new Uint16Array(bytes(D.index).buffer);
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),ji=new Uint16Array(n*4),wt=new Float32Array(n*4),region=new Float32Array(n),fur=new Float32Array(n*3);
 for(let i=0;i<n;i++){
  for(let a=0;a<3;a++){const [lo,hi]=D.box[a];pos[i*3+a]=lo+q[i*3+a]/65535*(hi-lo);nor[i*3+a]=nb[i*3+a]/127;}
  for(let c=0;c<4;c++){ji[i*4+c]=jb[i*4+c];wt[i*4+c]=wb[i*4+c]/255;}
  const r=ib[i*3];region[i]=r===5||r===6?0:r;fur[i*3]=ib[i*3+2]/100;fur[i*3+1]=r===5?1:0;fur[i*3+2]=r===6?1:0;
 }
 const part=new Uint8Array(n);for(let i=0;i<n;i++)part[i]=ib[i*3+1];
 decoded={n,pos,nor,ji,wt,region,fur,part,idx:new Uint16Array(idx)};return decoded;
}

// ---------------- painted coat (shader) ----------------
const VERT_HEAD=`attribute vec3 aBind;attribute vec3 aFur;attribute float aRegion;varying vec3 vBind;varying vec3 vFur;flat varying float vRegion;uniform float uFloorY;`;
const FRAG_HEAD=`varying vec3 vBind;varying vec3 vFur;flat varying float vRegion;
uniform vec3 uCoat;uniform vec3 uStripe;uniform vec3 uCream;uniform vec3 uIris;uniform vec3 uNose;uniform vec3 uInner;
uniform float uPattern;uniform float uSocks;uniform float uBib;uniform float uLid;uniform float uHappy;uniform float uSleep;uniform float uBlush;uniform float uMouth;uniform vec3 uNoseAt;
uniform vec4 uEye;
float band(float x,float w){return 1.0-smoothstep(w*.55,w,abs(x));}
float tortie(vec3 p){return sin(p.x*37.0+sin(p.z*19.0)*2.0)*sin(p.y*29.0+p.z*13.0)+.6*sin(p.z*31.0+p.x*23.0+p.y*7.0);}
vec3 furColor(vec3 p){
 float ax=abs(p.x);vec3 col=uCoat;
 float tail=smoothstep(-.34,-.4,p.z)*smoothstep(.28,.36,p.y);
 float leg=1.0-smoothstep(.2,.27,p.y);
 float head=smoothstep(.5,.56,p.y)*smoothstep(.12,.2,p.z);
 float muzzle=1.0-smoothstep(.75,1.0,length(vec3(p.x/.12,(p.y-.655)/.065,(p.z-.6)/.13)));
 float chin=1.0-smoothstep(.7,1.0,length(vec3(p.x/.09,(p.y-.6)/.05,(p.z-.52)/.12)));
 float bib=(1.0-smoothstep(.06,.15,ax))*smoothstep(.12,.24,p.z)*(1.0-smoothstep(.42,.52,p.y))*(1.0-head);
 float belly=(1.0-smoothstep(.25,.31,p.y))*(1.0-smoothstep(.1,.16,ax))*(1.0-tail);
 if(uPattern>.5&&uPattern<1.5){// tabby
  float body=smoothstep(.36,.46,p.y)*(1.0-head)*(1.0-tail)*step(-.4,p.z);
  float s=smoothstep(.3,.75,sin(p.z*62.0+ax*ax*70.0+p.y*6.0))*body;
  float fore=smoothstep(.79,.83,p.y)*smoothstep(.36,.42,p.z)*(1.0-smoothstep(.12,.15,ax));
  float m=max(band(ax-.012,.012),band(ax-.05,.011))*fore;
  float cheek=smoothstep(.17,.2,ax)*head*(band(p.y-.675,.008)+band(p.y-.705,.008))*smoothstep(.3,.45,p.z);
  float legs=leg*smoothstep(.3,.8,sin(p.y*85.0))*smoothstep(.2,.26,p.y+ax);
  float tl=tail*smoothstep(.2,.7,sin(p.z*58.0));
  float tip=smoothstep(-.82,-.87,p.z);
  col=mix(col,uStripe,clamp(max(max(max(s,m),max(cheek,legs)),max(tl,tip))*.88,0.0,1.0));
 }else if(uPattern>1.5&&uPattern<2.5){// colourpoint
  float face=1.0-smoothstep(.6,1.0,length(vec3(p.x/.16,(p.y-.68)/.1,(p.z-.56)/.14)));
  float ears=smoothstep(.85,.9,p.y);
  float paws=1.0-smoothstep(.06,.22,p.y);
  float tl=smoothstep(-.45,-.72,p.z)*smoothstep(.3,.36,p.y);
  col=mix(col,uStripe,clamp(max(max(face,ears),max(paws,tl)),0.0,1.0)*.85);
 }else if(uPattern>2.5){// tortoiseshell patches
  float t=tortie(p);col=mix(col,uStripe,smoothstep(.15,.35,t));col=mix(col,mix(uCoat,uCream,.55),smoothstep(-.55,-.8,t)*.8);
 }
 if(uBib>.5){col=mix(col,uCream,clamp(max(max(muzzle,chin),max(bib,belly)),0.0,1.0)*(uPattern>1.5&&uPattern<2.5?0.0:.92));}
 if(uSocks>.5){col=mix(col,uCream,1.0-smoothstep(.07,.11,p.y));}
 return col;
}
vec3 catColor(){
 vec3 p=vBind;
 if(vRegion>.5&&vRegion<1.5){
  float side=p.x>0.0?1.0:-1.0;vec2 q=vec2((p.x-side*uEye.x)/uEye.z*side,(p.y-uEye.y)/uEye.w);float r=length(q);
  vec3 col=mix(uIris*1.2,uIris*.6,smoothstep(.15,.95,r));
  col=mix(col,vec3(.11,.08,.09),smoothstep(.82,.97,r));
  float pu=length(vec2(q.x/.42,(q.y+.04)/.78));col=mix(vec3(.07,.05,.06),col,smoothstep(.93,1.03,pu));
  col=mix(col,vec3(1.0),1.0-smoothstep(.2,.26,length(q-vec2(-.3,.36))));
  col=mix(col,vec3(1.0),(1.0-smoothstep(.09,.13,length(q-vec2(.32,-.34))))*.9);
  vec3 lidC=furColor(p);
  float closed=max(uHappy,step(.97,uLid));
  float edge=1.08-2.16*uLid;
  if(closed<.5){col=mix(col,lidC,smoothstep(edge-.03,edge+.03,q.y));col=mix(vec3(.18,.11,.1),col,mix(1.0,smoothstep(.07,.15,abs(q.y-edge)),step(.03,uLid)));}
  else{col=lidC;float u=clamp(q.x,-1.0,1.0);float c=uHappy>.5?-.3+.6*(1.0-u*u):.2-.55*(1.0-u*u);col=mix(vec3(.2,.12,.11),col,max(smoothstep(.1,.2,abs(q.y-c)),step(.9,abs(q.x))));}
  return col;
 }
 if(vRegion>1.5&&vRegion<2.5)return vec3(.95,.95,.97);
 // inside of the mouth: a soft dark line while the mouth is shut, pink-red only when it opens
 if(vRegion>2.5&&vRegion<3.5)return mix(vec3(.36,.24,.24),vec3(.66,.22,.27),uMouth);
 if(vRegion>3.5)return vec3(.98,.97,.94);
 vec3 col=furColor(p);
 col=mix(col,uInner,vFur.y*.85);
 // The nose is painted by position, as a small rounded triangle. (Marking whole triangles of this low-polygon
 // face pink spread the colour down over the lips, which looked like lipstick.)
 float ny=(p.y-uNoseAt.y-.047)/.017,nose=(1.0-smoothstep(.75,1.0,length(vec2(p.x/(.032-.012*clamp(-ny,0.,1.)),ny))))*step(uNoseAt.z-.09,p.z);
 col=mix(col,uNose,nose);
 float cheek=1.0-smoothstep(.6,1.0,length(vec3((abs(p.x)-.165)/.05,(p.y-.69)/.035,(p.z-.47)/.08)));
 col=mix(col,vec3(1.0,.58,.65),cheek*uBlush*.6);
 return col*vFur.x;
}`;
function coatMaterial(T,pal,lite){
 const U={uCoat:{value:new T.Color(pal.coat)},uStripe:{value:new T.Color(pal.stripe||pal.coat)},uCream:{value:new T.Color(pal.cream)},uIris:{value:new T.Color(pal.eyes)},uNose:{value:new T.Color(pal.nose)},uInner:{value:new T.Color(pal.inner)},
  uPattern:{value:{solid:0,tabby:1,point:2,tortie:3}[pal.pattern]||0},uSocks:{value:pal.socks?1:0},uBib:{value:pal.bib?1:0},uLid:{value:0},uHappy:{value:0},uSleep:{value:0},uBlush:{value:0},uFloorY:{value:0},uMouth:{value:0},uNoseAt:{value:new T.Vector3(...TOON_CAT.landmarks.nose)},
  uEye:{value:new T.Vector4(TOON_CAT.landmarks.eyeL.c[0],TOON_CAT.landmarks.eyeL.c[1],TOON_CAT.landmarks.eyeL.r[0]*1.02,TOON_CAT.landmarks.eyeL.r[1]*1.02)}};
 const m=new T.MeshStandardMaterial({roughness:lite?.75:.62,metalness:0,side:T.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VERT_HEAD).replace('#include <begin_vertex>','#include <begin_vertex>\nvBind=aBind;vFur=aFur;vRegion=aRegion;')
   // Fur that still touches the floor after posing is pressed flat against it rather than drawn through it.
   .replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed.y=max(transformed.y,uFloorY);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FRAG_HEAD).replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( catColor(), opacity );');};
 m.customProgramCacheKey=()=>'mochi-toon-cat-3';m.userData.uniforms=U;return m;
}

// ---------------- shapes ----------------
const SHAPES={
 coon:{size:1.06,body:1.1,tail:1.55,ruff:1.16,cheek:1.1,ears:1.08,tufts:true},
 tufted:{size:1.04,body:1.08,tail:1.5,ruff:1.14,cheek:1.08,ears:1.06,tufts:true},
 fluffy:{size:1.0,body:1.1,tail:1.42,ruff:1.14,cheek:1.08,ears:.96,tufts:false},
 round:{size:.98,body:1.12,tail:1.08,ruff:1.04,cheek:1.07,ears:.92,tufts:false},
 slender:{size:1.0,body:.9,tail:.82,ruff:1,cheek:.96,ears:1.16,tufts:false}
};
function shapePositions(src,shape,D){
 const s=SHAPES[shape]||SHAPES.round,pos=new Float32Array(src.pos),L=TOON_CAT.landmarks;
 const tail=TOON_CAT.bones.filter(b=>/^tail/.test(b.name)).map(b=>b.p);
 const earBase={1:TOON_CAT.bones.find(b=>b.name==='earL').p,[-1]:TOON_CAT.bones.find(b=>b.name==='earR').p};
 for(let i=0;i<D.n;i++){
  let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];const part=D.part[i];
  if(part===4){// inflate around the tail's centre line
   let best=1e9,cx=0,cy=0,cz=0;for(let k=0;k<tail.length-1;k++){const a=tail[k],b=tail[k+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l2=dx*dx+dy*dy+dz*dz,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/l2)),px=a[0]+dx*t,py=a[1]+dy*t,pz=a[2]+dz*t,d=(x-px)**2+(y-py)**2+(z-pz)**2;if(d<best){best=d;cx=px;cy=py;cz=pz;}}
   const f=s.tail*(z<-.8?1+(s.tail-1)*.4:1);x=cx+(x-cx)*f;y=cy+(y-cy)*f;z=cz+(z-cz)*Math.min(f,1.2);
  }else if(part===0){
   const mid=.42;x*=s.body;y=mid+(y-mid)*(1+(s.body-1)*.6);
   if(z>.12&&y>.32){const k=Math.min(1,(z-.12)/.15);x*=1+(s.ruff-1)*k;y=.5+(y-.5)*(1+(s.ruff-1)*.5*k);z=.2+(z-.2)*(1+(s.ruff-1)*.6*k);}
  }else if(part===1){
   if(Math.abs(x)>.12&&y<.74&&D.region[i]===0){const k=Math.min(1,(Math.abs(x)-.12)/.1)*(1-Math.max(0,(y-.62)/.12));x*=1+(s.cheek-1)*k;}
   if(y<.6&&z<.4){x*=1+(s.ruff-1)*.7;z=.32+(z-.32)*(1+(s.ruff-1)*.5);}
  }else if(part===2){const side=x>0?1:-1,b=earBase[side];x=b[0]+(x-b[0])*s.ears;y=b[1]+(y-b[1])*s.ears;z=b[2]+(z-b[2])*s.ears;}
  pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
 }
 return pos;
}

function smooth(a,b,x){const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);}

export function buildCat(T,info,{growth=4,lite=false}={}){
 const pal=palette(T,info),g=Math.max(0,Math.min(4,growth|0)),shape=SHAPES[pal.shape]?pal.shape:'round',SH=SHAPES[shape],D=decode();
 const disposables=[];const keep=x=>{disposables.push(x);return x;};
 const S=(.95+g*.12)*SH.size;
 // ---- geometry ----
 const geo=keep(new T.BufferGeometry());
 const shaped=shapePositions(D,shape,D);
 geo.setAttribute('position',new T.BufferAttribute(shaped,3));
 geo.setAttribute('normal',new T.BufferAttribute(D.nor,3));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(D.ji,4));
 geo.setAttribute('skinWeight',new T.BufferAttribute(D.wt,4));
 geo.setAttribute('aBind',new T.BufferAttribute(D.pos,3));
 geo.setAttribute('aFur',new T.BufferAttribute(D.fur,3));
 geo.setAttribute('aRegion',new T.BufferAttribute(D.region,1));
 geo.setIndex(new T.BufferAttribute(D.idx,1));
 const mat=keep(coatMaterial(T,pal,lite)),U=mat.userData.uniforms;
 // ---- skeleton at the bind pose ----
 const B=TOON_CAT.bones,n=B.length,id=Object.fromEntries(B.map((b,i)=>[b.name,i]));
 const bindQ=B.map(b=>new T.Quaternion(...b.q)),bindP=B.map(b=>new T.Vector3(...b.p));
 const bones=B.map(b=>{const x=new T.Bone();x.name=b.name;return x;});
 const restQ=[],restP=[];
 B.forEach((b,i)=>{const p=b.parent;let q=bindQ[i].clone(),v=bindP[i].clone();if(p>=0){const iq=bindQ[p].clone().invert();q=iq.clone().multiply(bindQ[i]);v=bindP[i].clone().sub(bindP[p]).applyQuaternion(iq);bones[p].add(bones[i]);}
  bones[i].position.copy(v);bones[i].quaternion.copy(q);restQ.push(q);restP.push(v);});
 const mesh=new T.SkinnedMesh(geo,mat);mesh.name='coat';mesh.add(bones[0]);mesh.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);keep(skeleton);
 mesh.castShadow=!lite;mesh.receiveShadow=!lite;mesh.frustumCulled=false;
 const cat=new T.Group();cat.name=pal.name||'Cat';cat.userData.isCat=true;
 const scaler=new T.Group();scaler.scale.setScalar(S);cat.add(scaler);scaler.add(mesh);
 const bone=k=>bones[id[k]];
 // Kittens have bigger heads; grown cats a little smaller.
 const headScale=1.1-g*.04;bone('head').scale.setScalar(headScale);
 // Slightly bigger eyes than the original model, for a friendlier face.
 const EYE=1.28;bone('eyeL').scale.setScalar(EYE);bone('eyeR').scale.setScalar(EYE);
 // ---- anchors that follow bones (accessories, collar, test probes) ----
 const anchor=(k,p,name)=>{const a=new T.Group();a.name=name||k+'-anchor';const i=id[k];const iq=bindQ[i].clone().invert();a.position.copy(new T.Vector3(...p).sub(bindP[i]).applyQuaternion(iq));a.quaternion.copy(iq);bones[i].add(a);return a;};
 const L=TOON_CAT.landmarks,R=.23;
 const head=anchor('head',[0,.72,.42],'head');
 const neckA=anchor('spine02',[0,.575,.31],'neck');
 const wear={head:anchor('head',[0,.935,.36],'wear-head'),eyes:anchor('head',[0,L.eyeL.c[1],L.eyeL.c[2]+.03],'wear-eyes'),neck:anchor('spine02',[0,.53,.4],'wear-neck')};
 // Ear tufts (Maine Coon look) and a collar with a bell for Mochi.
 const extras=[];
 if(SH.tufts){const tm=keep(new T.MeshStandardMaterial({color:pal.stripe||pal.coat,roughness:.8})),tg=keep(new T.ConeGeometry(.018,.075,lite?6:10));
  for(const [k,s] of [['earL',1],['earR',-1]]){const a=anchor(k,[s*.152,1.0*SH.ears+(1-SH.ears)*.886,.318],k+'-tip');const m=new T.Mesh(tg,tm);m.position.y=.03;a.add(m);a.rotation.z+=-s*.12;extras.push(m);}}
 if(pal.collar){const cm=keep(new T.MeshStandardMaterial({color:pal.collar,roughness:.45}));const band=anchor('spine02',[0,.565,.31],'collar');
  const ring=new T.Mesh(keep(new T.TorusGeometry(.15*SH.ruff,.019,10,44)),cm);ring.rotation.x=Math.PI/2+.52;ring.scale.set(1.22,.98,1);ring.castShadow=!lite;band.add(ring);
  const bell=new T.Mesh(keep(new T.SphereGeometry(.026,14,10)),keep(new T.MeshStandardMaterial({color:'#f2c94c',roughness:.25,metalness:.6})));bell.name='bell';bell.position.set(0,-.08,.142*SH.ruff);band.add(bell);extras.push(ring,bell);}
 const eyes=[anchor('eyeL',L.eyeL.c,'eye-L'),anchor('eyeR',L.eyeR.c,'eye-R')];
 // ---- legs ----
 const LEGS=[['FL',1,1],['FR',1,-1],['BL',0,1],['BR',0,-1]].map(([k,front,side])=>{
  const chain=front?['legupper'+k,'leglower'+k,'foot'+k]:['thigh'+k,'legupper'+k,'leglower'+k,'foot'+k];const ids=chain.map(c=>id[c]);
  const foot=ids[ids.length-1];
  const paw=new T.Group();paw.name='paw';bones[foot].add(paw);
  // IK segments: front (upper, lower) → wrist; back (thigh, upper) → hock, then the long lower bone to the ankle.
  const a=ids[0],b=ids[1],c=ids[2];
  const La=bindP[b].distanceTo(bindP[a]),Lb=bindP[c].distanceTo(bindP[b]);
  const line=bindP[c].clone().sub(bindP[a]).normalize(),pole=bindP[b].clone().sub(bindP[a]);pole.sub(line.clone().multiplyScalar(pole.dot(line))).normalize();
  const meta=front?0:bindP[foot].distanceTo(bindP[c]);
  return {k,front:!!front,side,ids,foot,paw,La,Lb,pole,meta,rest:bindP[foot].clone(),lift:0,pivot:bones[a],lower:bones[b]};
 });
 // ---- working pose (my own forward kinematics in mesh space) ----
 const lq=restQ.map(q=>q.clone()),lp=restP.map(p=>p.clone()),wq=bindQ.map(q=>q.clone()),wp=bindP.map(p=>p.clone());
 const sc=new Float32Array(n).fill(1);sc[id.head]=headScale;
 // ---- floor probes: the outermost points of each bone's share of the body, in that bone's own frame ----
 // Posing moves bones, not fur, so these let the pose check where the fur actually is and keep it above the floor.
 const FLOOR=.004,probes=(()=>{const own=Array.from({length:n},()=>[]),cnt=shaped.length/3;
  for(let v=0;v<cnt;v++){let b=0,w=0;for(let k=0;k<4;k++)if(D.wt[v*4+k]>w){w=D.wt[v*4+k];b=D.ji[v*4+k];}if(w>.45)own[b].push(v);}
  const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1],[0,-1,1],[0,-1,-1],[1,-1,0],[-1,-1,0],[0,1,1],[0,1,-1],[1,0,1],[1,0,-1],[-1,0,1],[-1,0,-1]];
  return own.map((vs,b)=>{if(!vs.length)return [];const iq=bindQ[b].clone().invert(),pts=vs.map(v=>new T.Vector3(shaped[v*3]-bindP[b].x,shaped[v*3+1]-bindP[b].y,shaped[v*3+2]-bindP[b].z).applyQuaternion(iq));
   const pick=new Set();for(const d of dirs){let best=0,bv=-1e9;pts.forEach((q,i)=>{const t=q.x*d[0]+q.y*d[1]+q.z*d[2];if(t>bv){bv=t;best=i;}});pick.add(best);}return [...pick].map(i=>pts[i]);});})();
 const pv=new T.Vector3();
 // how thick each foreleg is at the elbow, so a lying cat's elbow rests on the floor rather than in it
 for(const Lg of LEGS)if(Lg.front){const b=Lg.ids[1],ax=restP[Lg.ids[2]].clone().normalize();Lg.rElbow=FLOOR+Math.max(...probes[b].map(q=>q.clone().sub(ax.clone().multiplyScalar(q.dot(ax))).length()))*.85;}
 // the tail's thickness at each joint, and the far tip of the last tail bone
 const thick=b=>{const kid=B.findIndex(x=>x.parent===b),ax=kid>=0?restP[kid].clone().normalize():null;return Math.max(0,...probes[b].map(q=>ax?q.clone().sub(ax.clone().multiplyScalar(q.dot(ax))).length():0));};
 const tailIds=['tail','tail01','tail02','tail03','tailend'].map(k=>id[k]),tailR=tailIds.map((b,k)=>FLOOR+.85*Math.max(thick(b),k?thick(tailIds[k-1]):0));
 const tailTip=probes[tailIds[4]].reduce((a,q)=>q.length()>a.length()?q:a,new T.Vector3());tailR[4]=FLOOR+.85*thick(tailIds[3]);
 function lowest(b){let m=Infinity;for(const o of probes[b]){pv.copy(o).multiplyScalar(sc[b]).applyQuaternion(wq[b]);if(pv.y+wp[b].y<m)m=pv.y+wp[b].y;}return m;}
 function fk(from=0){for(let i=from;i<n;i++){const p=B[i].parent;if(p<0){wq[i].copy(lq[i]);wp[i].copy(lp[i]);}else{wq[i].copy(wq[p]).multiply(lq[i]);wp[i].copy(lp[i]).multiplyScalar(sc[p]).applyQuaternion(wq[p]).add(wp[p]);}}}
 const tq=new T.Quaternion(),tq2=new T.Quaternion(),tv=new T.Vector3(),tv2=new T.Vector3(),tv3=new T.Vector3(),tv4=new T.Vector3(),AX={x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),z:new T.Vector3(0,0,1)};
 // Rotate bone i by a rotation expressed in mesh space (about its own origin).
 function turn(i,q){const p=B[i].parent;tq2.copy(q).multiply(wq[i]);if(p<0)lq[i].copy(tq2);else lq[i].copy(wq[p]).invert().multiply(tq2);fk(i);}
 function turnAxis(i,axis,angle){if(Math.abs(angle)<1e-6)return;tq.setFromAxisAngle(axis,angle);turn(i,tq);}
 function aim(i,child,to){tv.copy(wp[child]).sub(wp[i]).normalize();tv2.copy(to).sub(wp[i]).normalize();if(tv.dot(tv2)>.999999)return;tq.setFromUnitVectors(tv,tv2);turn(i,tq);}
 const bodyDelta=new T.Quaternion();
 function ik(L,target,poleDir){
  const [a,b,c]=L.ids,root=wp[a];tv3.copy(target).sub(root);let d=tv3.length();const lo=Math.abs(L.La-L.Lb)*1.05+1e-4,hi=(L.La+L.Lb)*.998;d=Math.min(hi,Math.max(lo,d));tv3.normalize();
  const bend=poleDir.clone().sub(tv3.clone().multiplyScalar(poleDir.dot(tv3))).normalize();
  const cosA=Math.min(1,Math.max(-1,(L.La*L.La+d*d-L.Lb*L.Lb)/(2*L.La*d))),sinA=Math.sqrt(1-cosA*cosA);
  const mid=root.clone().addScaledVector(tv3,L.La*cosA).addScaledVector(bend,L.La*sinA),end=root.clone().addScaledVector(tv3,d);
  aim(a,b,mid);aim(b,c,end);
 }
 // ---------------- pose blending ----------------
 const pose={sit:0,lie:0,crouch:0,headPitch:0,headYaw:0,headTilt:0,tailUp:.6,tailCurl:0,eye:1,happy:0,mouth:0,ears:0,blush:0,frontRaise:0,frontRaiseSide:1,wave:0,walk:0,purr:0,lean:0,lick:0,wiggle:0};
 const target={...pose};let blinkT=2+Math.random()*3,blink=0,time=0;
 const legWorld=wp[id.legupperFL].y;// shoulder height: the unit for strides
 let gait=0,moveW=0,airW=0,bank=0,look=0,wW=1,tW=0,gW=0,gaitName='walk',sink=0;
 const GAITS={walk:{off:[.25,.75,0,.5],duty:.62,stride:1.6},trot:{off:[0,.5,.5,0],duty:.5,stride:2.2},gallop:{off:[.5,.6,0,.1],duty:.38,stride:3.2}};
 for(const gg of Object.values(GAITS))gg.half=gg.stride*gg.duty/2;
 const ease=u=>u*u*(3-2*u);
 // Stance: the paw moves back along the floor at exactly the body's speed; swing: it lifts and reaches forward.
 function legCycle(p,gg){if(p<gg.duty)return [gg.half*(1-2*p/gg.duty),0];const u=(p-gg.duty)/(1-gg.duty);return [-gg.half+2*gg.half*ease(u),Math.sin(Math.PI*u)];}
 const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const hips=id.torso,hipH=bindP[hips].y,sp1=id.spine01,sp2=id.spine02,neck=id.neck,hd=id.head,mouth=id.mouth,ears=[id.earL,id.earR],tails=['tail','tail01','tail02','tail03','tailend'].map(k=>id[k]),BODY=[hips,sp1,sp2,neck,hd];
 const poleRest=LEGS.map(Lg=>Lg.pole.clone());
 function update(dt,still=false,motion={}){
  time+=dt;for(const k of Object.keys(pose))pose[k]=still?target[k]:damp(pose[k],target[k],k==='eye'?18:6,dt);
  const p=pose,world=S*(cat.scale.x||1);
  const speed=Math.max(0,(motion.speed||0)/world),turnRate=motion.turn||0,rel=speed/legWorld,air=motion.air?1:0;
  const stepping=rel<.6&&Math.abs(turnRate)>.7&&!air;
  if(gaitName==='walk'&&rel>6.5)gaitName='trot';else if(gaitName==='trot'&&rel<5)gaitName='walk';else if(gaitName==='trot'&&rel>11.5)gaitName='gallop';else if(gaitName==='gallop'&&rel<9)gaitName='trot';
  wW=damp(wW,gaitName==='walk'?1:0,12,dt);gW=damp(gW,gaitName==='gallop'?1:0,12,dt);tW=Math.max(0,1-wW-gW);
  const stride=(GAITS.walk.stride*wW+GAITS.trot.stride*tW+GAITS.gallop.stride*gW)*legWorld;
  gait=(gait+(stepping?Math.abs(turnRate)*dt*.32:speed*dt/stride))%1;
  moveW=damp(moveW,air?0:Math.min(1,Math.max(rel/1.2,stepping?.7:0)),10,dt);airW=damp(airW,air,14,dt);
  bank=damp(bank,Math.max(-.12,Math.min(.12,-turnRate*rel*.012)),6,dt);look=damp(look,Math.max(-.4,Math.min(.4,turnRate*.14)),5,dt);
  // ---- face ----
  blinkT-=dt;if(blinkT<0){blink=1;blinkT=2.5+Math.random()*4;}blink=Math.max(0,blink-dt*7);
  const open=Math.max(0,p.eye*(1-Math.sin(Math.min(1,blink)*Math.PI)));
  U.uLid.value=p.happy>.5?1:Math.min(1,1-open);U.uHappy.value=p.happy>.5?1:0;U.uBlush.value=Math.min(1,p.blush);U.uMouth.value=Math.min(1,Math.max(0,(p.mouth-.12)/.3));
  // ---- body ----
  for(let i=0;i<n;i++){lq[i].copy(restQ[i]);lp[i].copy(restP[i]);}
  const breathe=Math.sin(time*(p.lie>.5?1.6:2.6))*.004*(1+p.lie);
  const P2=gait*Math.PI*2,bob=(-Math.cos(2*P2)*(.003*wW+.007*tW)+Math.sin(P2)*.02*gW)*moveW;
  const pitch=-.68*p.sit+.1*p.crouch+Math.sin(P2+.6)*.1*gW*moveW-.1*airW;
  lp[hips].y=hipH-p.sit*.2-p.lie*(hipH-.2)-p.crouch*.09+bob+breathe;lp[hips].z+=p.lie*.02-p.sit*.04;fk();
  turnAxis(hips,AX.x,pitch);turnAxis(hips,AX.z,Math.sin(time*40)*.006*p.purr+Math.sin(P2)*.025*wW*moveW+bank);
  turnAxis(hips,AX.y,Math.sin(time*16)*.07*p.wiggle);
  bodyDelta.copy(wq[hips]).multiply(tq2.copy(bindQ[hips]).invert());
  // spine eases the sitting curve; lying keeps the chest a little higher than the hips
  turnAxis(sp1,AX.x,.18*p.sit-.06*p.lie);turnAxis(sp2,AX.x,.22*p.sit+.08*p.lick-.04*p.crouch);
  if(p.lie>.01){const chestDrop=wp[sp2].y-(.26+.02);if(chestDrop>0)turnAxis(sp1,AX.x,Math.min(.35,chestDrop*1.6)*p.lie);}
  // ---- head: stays level when sitting, then looks where it is told ----
  const level=-(pitch+.18*p.sit+.22*p.sit)*.85;
  turnAxis(neck,AX.x,level+p.headPitch*.6-.1*p.crouch+p.lie*.12-bob*1.2);
  turnAxis(hd,AX.x,p.headPitch*.4+p.lick*.3);turnAxis(hd,AX.y,p.headYaw+look);turnAxis(hd,AX.z,-(p.headTilt+Math.sin(time*14)*.03*p.lick));
  turnAxis(mouth,AX.x,p.mouth*.6-.08);
  ears.forEach((e,i)=>{const s=i?-1:1;turnAxis(e,AX.z,-s*(p.ears*.55)+Math.sin(time*1.3+i*2)*.02);turnAxis(e,AX.x,-p.ears*.25);});
  // ---- tail ----
  const sway=(Math.sin(time*1.6)*.25*(1-moveW)+Math.sin(P2)*.16*moveW)*(1-p.lie*.6)+Math.sin(time*13)*.35*p.wiggle,up=Math.min(1,p.tailUp+.15*moveW);
  turnAxis(tails[0],AX.x,(up-.45)*1.5-p.lie*.55+p.sit*.15);
  tails.forEach((t,i)=>{const f=i/tails.length;if(i)turnAxis(t,AX.x,up*.2*(f>.5?1.5:.4)-p.lie*.1);turnAxis(t,AX.y,sway*(.15+f*.25)+p.tailCurl*.45*Math.max(p.lie,p.sit*.5));});
  // ---- legs: IK onto paw targets in mesh space ----
  const targets=LEGS.map((Lg,li)=>{
   let off=0,lift=0;for(const [gg,w] of [[GAITS.walk,wW],[GAITS.trot,tW],[GAITS.gallop,gW]]){if(w<.01)continue;const [o,l]=legCycle((gait+gg.off[li])%1,gg);off+=o*w;lift+=l*w;}
   off*=moveW*legWorld;lift*=moveW;Lg.lift=lift;Lg.off=off;
   const tgt=Lg.rest.clone();tgt.z+=off;tgt.y+=lift*.06;
   if(Lg.front){
    tgt.z+=p.lie*.12+p.sit*.02-p.crouch*.01+.12*airW;tgt.y+=.05*airW;
    // Lying like a sphinx: the elbow is tucked under the chest on the floor and the forearm lies flat in front of it.
    if(p.lie>.01){const sh=wp[Lg.ids[0]],up=sh.y-Lg.rElbow;if(up<Lg.La){const ez=sh.z-Math.sqrt(Lg.La*Lg.La-up*up);Lg.elbow=(Lg.elbowV||(Lg.elbowV=new T.Vector3())).set(sh.x,Lg.rElbow,ez);tgt.lerp(tv.set(Lg.rest.x,Lg.rest.y,ez+Math.sqrt(Math.max(0,Lg.Lb*Lg.Lb-(Lg.rElbow-Lg.rest.y)**2))),p.lie);}else Lg.elbow=null;}else Lg.elbow=null;
    const raise=Lg.side===p.frontRaiseSide?p.frontRaise:0,lick=Lg.side===p.frontRaiseSide?p.lick:0;
    if(raise>0){const sh=wp[Lg.ids[0]];tgt.lerp(tv.set(Lg.rest.x*.85+Math.sin(time*8)*.05*p.wave,sh.y+.02+Math.sin(time*9)*.02*p.wave,sh.z+.2),Math.min(1,raise));}
    if(lick>0){const m=wp[mouth];tgt.lerp(tv.set(Lg.rest.x*.35,m.y-.05,m.z-.02),Math.min(1,lick));}
   }else{tgt.z+=p.sit*.05+p.lie*.06-.1*airW;tgt.x*=1+p.lie*.25;tgt.y+=.04*airW;}
   return tgt;
  });
  // The toon cat's legs are short. Lower the body by what the longest reach of this stride needs (a planted paw at
  // either end of its step) and hold that through the whole stride, so the cat glides instead of bobbing.
  // A last check still lowers it further if a planted paw would otherwise leave the floor.
  const half=(GAITS.walk.half*wW+GAITS.trot.half*tW+GAITS.gallop.half*gW)*moveW*legWorld;
  const short=(Lg,t,dz0)=>{const hip=wp[Lg.ids[0]],len=(Lg.La+Lg.Lb)*.97+(Lg.front?0:Lg.meta*.95),dx=hip.x-t.x,dz=hip.z-t.z-dz0;return hip.y-t.y-Math.sqrt(Math.max(0,len*len-dx*dx-dz*dz));};
  let need=0;LEGS.forEach((Lg,li)=>{for(const e of [half,-half])need=Math.max(need,short(Lg,targets[li],e-Lg.off));});
  sink=still?need:damp(sink,need,6,dt);
  let extra=0;LEGS.forEach((Lg,li)=>{const w=1-Math.min(1,Lg.lift/.05);if(w>0)extra=Math.max(extra,(short(Lg,targets[li],0)-sink)*w);});
  const drop=Math.max(0,sink)+Math.max(0,extra);
  if(drop>0){lp[hips].y-=drop;fk();}
  // ---- floor: lying and sitting rest the body on the floor, never in it ----
  let low=Infinity;for(const b of BODY)low=Math.min(low,lowest(b));
  if(low<FLOOR){lp[hips].y+=FLOOR-low;fk();}
  // the tail lies along the floor: each joint stays a tail's thickness above it, bending the joint before when needed
  for(let k=1;k<tails.length;k++){const b=tails[k],par=tails[k-1],r=tailR[k];if(wp[b].y>=r)continue;
   const len=wp[b].distanceTo(wp[par]),ny=Math.max(-len,Math.min(len,r-wp[par].y)),hl=Math.sqrt(len*len-ny*ny);tv4.copy(wp[b]).sub(wp[par]);const h=Math.hypot(tv4.x,tv4.z)||1e-6;
   tv4.set(tv4.x/h*hl,ny,tv4.z/h*hl).add(wp[par]);aim(par,b,tv4);}
  {const e=tails[tails.length-1],r=tailR[tails.length-1]*.7;tv2.copy(tailTip).applyQuaternion(wq[e]);if(wp[e].y+tv2.y<r){const len=tv2.length(),ny=Math.max(-len,Math.min(len,r-wp[e].y)),h=Math.hypot(tv2.x,tv2.z)||1e-6,hl=Math.sqrt(len*len-ny*ny);
   tv3.set(tv2.x/h*hl,ny,tv2.z/h*hl).normalize();tq.setFromUnitVectors(tv2.normalize(),tv3);turn(e,tq);}}
  LEGS.forEach((Lg,li)=>{
   const tgt=targets[li],lift=Lg.lift;
   const pole=poleRest[li].clone().applyQuaternion(bodyDelta);
   let hock=null;
   if(Lg.front){if(Lg.elbow)pole.lerp(tv.copy(Lg.elbow).sub(wp[Lg.ids[0]]).normalize(),p.lie);}
   else{// keep the long lower bone upright when standing, flat along the floor when sitting or lying
    const flat=Math.max(p.sit,p.lie,p.crouch*.4),hip=wp[Lg.ids[0]],reach=(Lg.La+Lg.Lb)*.97;
    const up=tv2.set(0,1-flat*.85,-flat*.5).normalize(),toHip=tv3.copy(hip).sub(tgt).normalize();hock=tgt.clone();
    // When the paw is far behind (end of a stride) the hock leans towards the hip so the leg can still reach the floor.
    for(let s=0;s<=10;s++){hock.copy(up).lerp(toHip,s/10).normalize().multiplyScalar(Lg.meta).add(tgt);if(hock.distanceTo(hip)<=reach)break;}}
   const solve=pl=>{if(Lg.front)ik(Lg,tgt,pl);else{ik(Lg,hock,pl);aim(Lg.ids[2],Lg.foot,tgt);}};
   solve(pole);
   // a folded knee or elbow stays above the floor: it swings outwards and up until it clears
   if(lift<.02&&(p.lie>.01||p.sit>.01)){const out=new T.Vector3(Lg.side*.9,.45,Lg.front?-.2:.3).normalize();
    for(const t of [.35,.7,1]){if(Math.min(lowest(Lg.ids[0]),lowest(Lg.ids[1]))>=FLOOR-.003)break;solve(pole.clone().lerp(out,t).normalize());}}
   // paws stay flat on the floor and curl as they lift
   const f=Lg.foot,par=B[f].parent,footAt=ang=>{tq.copy(bindQ[f]);tq2.setFromAxisAngle(AX.x,ang);tq.premultiply(tq2);lq[f].copy(wq[par]).invert().multiply(tq);fk(f);};
   const tilt=(Lg.front?.8:-.5)*lift+(Lg.front?0:-.6*Math.max(p.sit,p.lie));footAt(tilt);
   // a planted paw tilts only as far as its sole stays on the floor
   if(lift<.02&&lowest(f)<FLOOR-.002){let lo=0,hi=1;for(let k=0;k<6;k++){const m=(lo+hi)/2;footAt(tilt*m);if(lowest(f)<FLOOR-.002)hi=m;else lo=m;}footAt(tilt*lo);}
  });
  for(let i=0;i<n;i++){bones[i].quaternion.copy(lq[i]);bones[i].position.copy(lp[i]);}
  // the floor press is only right while the cat is upright (a roll-over turns the whole cat)
  U.uFloorY.value=Math.cos(cat.rotation.z)>.999&&Math.abs(cat.rotation.x)<.01?0:-1e4;
 }
 function setPose(next){Object.assign(target,next);}
 function reset(){Object.assign(target,{sit:0,lie:0,crouch:0,headPitch:0,headYaw:0,headTilt:0,tailUp:.6,tailCurl:0,eye:1,happy:0,mouth:0,ears:0,blush:0,frontRaise:0,wave:0,walk:0,purr:0,lean:0,lick:0,wiggle:0});}
 function dispose(){disposables.forEach(d=>d.dispose?.());cat.removeFromParent();}
 const bodyLen=(bindP[sp2].z-bindP[hips].z+.2)*S,bodyW=.2*SH.body*S;
 const parts={head,neck:bones[neck],body:bones[hips],torso:bones[sp1],legs:LEGS,tail:tails.map(i=>bones[i]),eyes,ears:ears.map(i=>bones[i]),wear,mouthOpen:bones[mouth],extras,
  R,headR:.2*S*headScale,bodyW,height:S*(1+(headScale-1)*.4),scale:S,bodyLen,mesh,skeleton,uniforms:U};
 cat.userData.parts=parts;
 update(0,true);
 return {group:cat,parts,pose:target,current:pose,update,setPose,reset,dispose,palette:pal,growth:g};
}

/* Accessories in 3D, matching the shop's names. Returned group is attached to the slot. */
export function buildWear(T,id,headR){
 const g=new T.Group(),R=headR,m=c=>new T.MeshStandardMaterial({color:c,roughness:.5});
 const add=(geo,mat,pos,rot,scale)=>{const x=new T.Mesh(geo,mat);x.position.set(...pos);if(rot)x.rotation.set(...rot);if(scale)x.scale.set(...scale);x.castShadow=true;g.add(x);return x;};
 if(id==='party'){const cone=new T.ConeGeometry(R*.38,R*.95,24);const cols=[];const p=cone.attributes.position,c=new T.Color();for(let i=0;i<p.count;i++){c.set(Math.sin(p.getY(i)*28/R*.3)>0?'#ff7a45':'#ffd166');cols.push(c.r,c.g,c.b);}cone.setAttribute('color',new T.Float32BufferAttribute(cols,3));add(cone,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),[R*.15,R*.42,0],[0,0,-.25]);add(new T.SphereGeometry(R*.12,14,10),m('#7bd389'),[R*.27,R*.9,0]);}
 if(id==='crown'){const gold=new T.MeshStandardMaterial({color:'#f2c14e',roughness:.25,metalness:.7});add(new T.CylinderGeometry(R*.42,R*.4,R*.22,24,1,true),gold,[0,R*.1,0]);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(new T.ConeGeometry(R*.08,R*.24,8),gold,[Math.sin(a)*R*.41,R*.32,Math.cos(a)*R*.41]);add(new T.SphereGeometry(R*.055,10,8),m(i%2?'#ef6f8f':'#45c4a0'),[Math.sin(a)*R*.43,R*.1,Math.cos(a)*R*.43]);}}
 if(id==='specs'){const rim=m('#3b2b28');for(const s of [-1,1])add(new T.TorusGeometry(R*.3,R*.035,8,28),rim,[s*R*.4,0,0],[0,s*.22,0]);add(new T.CylinderGeometry(R*.025,R*.025,R*.18,6),rim,[0,R*.04,0],[0,0,Math.PI/2]);}
 if(id==='shades'){const black=new T.MeshStandardMaterial({color:'#1d1a24',roughness:.15,metalness:.3});for(const s of [-1,1])add(new T.SphereGeometry(R*.33,20,14),black,[s*R*.4,0,0],[0,s*.22,0],[1,.8,.22]);add(new T.CylinderGeometry(R*.03,R*.03,R*.2,6),black,[0,R*.06,0],[0,0,Math.PI/2]);}
 if(id==='bow'){const pink=m('#ef6f8f');for(const s of [-1,1])add(new T.ConeGeometry(R*.16,R*.32,12),pink,[s*R*.17,-R*.1,R*.3],[0,0,s*Math.PI/2]);add(new T.SphereGeometry(R*.09,12,10),m('#d94f72'),[0,-R*.1,R*.33]);}
 if(id==='scarf'){const green=m('#2fa37a');add(new T.TorusGeometry(R*.6,R*.13,12,36),green,[0,0,0],[-(Math.PI/2-.5),0,0]);add(new T.BoxGeometry(R*.22,R*.55,R*.09),green,[R*.22,-R*.4,R*.45],[.3,0,.18]);}
 g.userData.wearId=id;return g;
}
