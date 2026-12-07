// Load the toon cat in three (Node) without textures and compute bind-pose world data.
import {NodeIO} from '@gltf-transform/core';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import sharp from 'sharp';
import fs from 'fs';
const io=new NodeIO();const doc=await io.read(process.argv[2]);
const img=doc.getRoot().listTextures()[0].getImage();
const {data:tex,info}=await sharp(Buffer.from(img)).raw().toBuffer({resolveWithObject:true});
for(const t of doc.getRoot().listTextures())t.dispose();
for(const m of doc.getRoot().listMaterials())m.setBaseColorTexture(null);
const glb=await io.writeBinary(doc);
const gltf=await new Promise((res,rej)=>new GLTFLoader().parse(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'',res,rej));
const scene=gltf.scene;scene.updateMatrixWorld(true);
let mesh;scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});
const sk=mesh.skeleton;
const geo=mesh.geometry,P=geo.attributes.position,UV=geo.attributes.uv,SI=geo.attributes.skinIndex,SW=geo.attributes.skinWeight;
const bind=mesh.bindMatrix.clone();
const out={bones:[],verts:[]};
const bw=sk.boneInverses.map(m=>m.clone().invert());
sk.bones.forEach((b,i)=>{const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();bw[i].decompose(p,q,s);out.bones.push({name:b.name,parent:sk.bones.indexOf(b.parent),pos:p.toArray(),quat:q.toArray(),scale:s.toArray()});});
const v=new T.Vector3();
for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(bind);const u=UV.getX(i),w=UV.getY(i);const x=Math.min(info.width-1,Math.max(0,Math.floor(u*info.width))),y=Math.min(info.height-1,Math.max(0,Math.floor(w*info.height)));const o=(y*info.width+x)*info.channels;
 const j=[SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i)],ww=[SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i)];
 out.verts.push({p:v.toArray(),c:[tex[o],tex[o+1],tex[o+2]],uv:[u,w],j,w:ww});}
out.index=Array.from(geo.index.array);
{const N=geo.attributes.normal;out.normals=[];for(let i=0;i<N.count;i++)out.normals.push(N.getX(i),N.getY(i),N.getZ(i));}
out.bindMatrix=bind.toArray();
// animation clip, for reference
out.clip=gltf.animations[0].tracks.map(t=>({name:t.name,times:Array.from(t.times),values:Array.from(t.values)}));
fs.writeFileSync(process.argv[3]||'cat-bind.json',JSON.stringify(out));
console.log('bones',out.bones.length);
for(const b of out.bones)console.log(b.name.padEnd(20),'parent',String(b.parent).padStart(3),'pos',b.pos.map(x=>x.toFixed(1)).join(','),'scale',b.scale.map(x=>x.toFixed(2)).join(','));
const xs=out.verts.map(v=>v.p);for(const k of [0,1,2])console.log('axis',k,Math.min(...xs.map(p=>p[k])).toFixed(1),Math.max(...xs.map(p=>p[k])).toFixed(1));
