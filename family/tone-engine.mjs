// A dedicated worker runs a pinned, local SwiftF0 network. Only public
// program/model assets are requested. Recorded samples never leave this worker.
import * as ort from '../vendor/swift-f0/ort/ort.wasm.min.mjs';
import './tone-core.js?v=1';

const path=p=>new URL('../vendor/swift-f0/'+p,import.meta.url).href;
let engine;
const scalar=x=>new ort.Tensor('float32',Float32Array.of(x),[]);
export async function load(read=async url=>{
 const r=await fetch(url,{credentials:'omit'});
 if(!r.ok)throw Error('Missing tone model');
 return new Uint8Array(await r.arrayBuffer());
}){
 ort.env.wasm.numThreads=1;
 ort.env.wasm.wasmPaths={mjs:path('ort/ort-wasm-simd-threaded.mjs'),wasm:path('ort/ort-wasm-simd-threaded.wasm')};
 const [model,binary]=await Promise.all([read(path('model.onnx')),read(path('ort/ort-wasm-simd-threaded.wasm'))]);
 ort.env.wasm.wasmBinary=binary;
 try{
  engine=await ort.InferenceSession.create(model,{executionProviders:['wasm']});
 }finally{delete ort.env.wasm.wasmBinary;}
}
// Low-pass during resampling. Android commonly supplies 48 kHz, PCs 44.1 kHz.
export function convert(samples,rate){
 const step=rate/16000,n=Math.floor(samples.length/step);
 const audio=new Float32Array(n+6400);
 let dc=0;
 for(const s of samples)dc+=s;
 dc/=samples.length;
 if(rate===16000){
  for(let i=0;i<n;i++)audio[3200+i]=samples[i]-dc;
  return audio;
 }
 const width=16,cut=Math.min(1,1/step)*.94,phases=new Map();
 for(let i=0;i<n;i++){
  const pos=i*step,idx=Math.floor(pos),phase=Math.round((pos-idx)*256);
  let taps=phases.get(phase);
  if(!taps){
   taps=[];let sum=0;
   for(let j=1-width;j<=width;j++){
    const x=j-phase/256,t=Math.PI*x*cut;
    const w=(t?Math.sin(t)/t:1)*(.5+.5*Math.cos(Math.PI*x/width));
    taps.push(w);sum+=w;
   }
   taps=taps.map(w=>w/sum);phases.set(phase,taps);
  }
  let v=0;
  for(let j=0;j<taps.length;j++)v+=taps[j]*((samples[idx+1-width+j]??dc)-dc);
  audio[i+3200]=v;
 }
 return audio;
}
export async function analyse(samples,rate){
 if(!Number.isFinite(rate)||rate<8000||rate>192000||samples.length<.12*rate)return {reason:'short'};
 if(samples.length>rate*4)return {reason:'long'};
 let clipped=0,top=0;
 for(const v of samples){
  if(!Number.isFinite(v))return {reason:'unclear'};
  if(Math.abs(v)>.995)clipped++;
  top=Math.max(top,Math.abs(v));
 }
 if(top<.004)return {reason:'quiet'};
 if(clipped>samples.length*.012)return {reason:'clip'};
 const signal=convert(samples,rate);
 const e=globalThis.ToneCore,energy=e.db(signal,Math.floor(signal.length/256));
 const out=await engine.run({audio:new ort.Tensor('float32',signal,[1,signal.length]),fmin:scalar(68),fmax:scalar(620)});
 try{
  return e.judge(e.contour(out.pitch.data,out.confidence.data,energy));
 }finally{Object.values(out).forEach(t=>t.dispose?.());}
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=async ({data})=>{
  try{
   if(data.init){await load();self.postMessage({ready:true});}
   else self.postMessage({id:data.id,result:await analyse(data.samples,data.rate)});
  }catch{self.postMessage({error:true,id:data.id});}
 };
}
