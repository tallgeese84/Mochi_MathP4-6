/* Isolated Mandarin syllables. The estimator deliberately has no target,
   text transcript, age, sex or speaker ID as input. One frame = 16 ms. */
(function(root){
'use strict';
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const median=a=>{const b=[...a].sort((x,y)=>x-y);return (b[b.length>>1]+b[(b.length-1)>>1])/2;};

const db=(samples,n)=>{
 const values=[];let prev=0;
 for(let i=0;i<n;i++){
  let power=0;
  for(let j=256*i;j<256*(i+1);j++)power+=samples[j]*samples[j];
  values.push(10*Math.log10(1e-10+(power+prev)/512));prev=power;
 }
 return values;
};
function contour(hz,prob,energy){
 const peak=Math.max(...energy);
 if(!Number.isFinite(peak)||peak< -48)return {reason:'quiet'};
 const good=[];
 for(let i=0;i<hz.length;i++){
  if(hz[i]>=70 && hz[i]<=605 && prob[i]>=.36 && energy[i]>=Math.max(-58,peak-25))
   good.push({i,x:12*Math.log2(hz[i]/200),c:prob[i]});
 }
 // Ignore isolated clicks and fricative noise. Preserve short voicing gaps,
 // including the low, creaky part of a third tone.
 let groups=[];
 for(let j=0;j<good.length;j++){
  if(!j||good[j].i-good[j-1].i>11)groups.push([]);
  groups.at(-1).push(good[j]);
 }
 groups=groups.filter(g=>g.length>=5);
 if(groups.length>1)return {reason:'separate'};
 if(!groups.length||groups[0].length<7)return {reason:'short'};
 const a=groups[0];
 // Drop late, weak echoes without clipping the end of an ordinary rise.
 while(a.length>=7 && energy[a.at(-1).i]<peak-16)a.pop();
 while(a.length>=7 && energy[a[0].i]<peak-16)a.shift();
 if(a.length<7)return {reason:'short'};
 while(a.length>=7&& (a[1].i-a[0].i>2||Math.abs(a[0].x-median(a.slice(1,4).map(v=>v.x)))>6.5))a.shift();
 while(a.length>=7&& (a.at(-1).i-a.at(-2).i>2||Math.abs(a.at(-1).x-median(a.slice(-4,-1).map(v=>v.x)))>6.5))a.pop();
 const n=a.at(-1).i-a[0].i+1,quality=mean(a.map(v=>v.c));
 if(n>94)return {reason:'long'};
 if(a.length<7||quality<.58||a.length/n<.60)return {reason:'unclear'};

 let repairs=0;
 // The tracker can momentarily lock onto half the true frequency.
 for(let j=1;j<a.length;j++){
  const d=a[j].x-a[j-1].x;
  if(a[j].i-a[j-1].i<4 && Math.abs(d)>8.4 && Math.abs(d)<16.5){a[j].x-=Math.sign(d)*12;repairs++;}
 }
 const smooth=a.map((p,j)=>median(a.slice(Math.max(0,j-1),j+2).map(v=>v.x)));
 let jumps=0;
 for(let j=1;j<a.length;j++)if(Math.abs(smooth[j]-smooth[j-1])>3.6*(a[j].i-a[j-1].i))jumps++;
 if(repairs>a.length*.30||jumps>1)return {reason:'unclear'};
 const samples=[];
 for(let k=0,j=1;k<=20;k++){
  const t=a[0].i+(n-1)*k/20;
  while(j<a.length-1&&a[j].i<t)j++;
  const u=(t-a[j-1].i)/(a[j].i-a[j-1].i);
  samples.push((1-u)*smooth[j-1]+u*smooth[j]);
 }
 const f=samples.map((v,i)=>(samples[i-1]??v)*.2+v*.6+(samples[i+1]??v)*.2);
 const avg=mean(f),curve=f.map(x=>x-avg);
 let rough=0;
 for(let j=2;j<curve.length;j++)rough+=Math.abs(curve[j]-2*curve[j-1]+curve[j-2]);
 if(rough>13.5||Math.max(...curve)-Math.min(...curve)>22)return {reason:'unclear'};
 return {curve,quality,frames:n};
}
function features(c){
 const head=mean(c.slice(0,4)),tail=mean(c.slice(-3)),first=Math.max(...c.slice(1,8)),valley=Math.min(...c.slice(5,15));
 const range=Math.max(...c)-Math.min(...c);
 return [head-valley,tail-valley,tail-head,first-tail,range,...[1,4,7,10,13,16,19].map(i=>c[i])];
}
// Small acoustic classifier trained on time-normalised contour shapes.
// The first layer has 12 tanh units. The four outputs always use tone order 1–4.
const [W,b,V,a]=[[[0.609185,0.163816,-0.445208,1.096499,0.107609,0.052806,0.193827,-0.220921,0.616252,0.071651,-0.315781,-0.214407],[-0.049543,-0.731926,-0.682414,0.876512,0.855176,-0.009519,0.041604,0.239123,0.284772,0.196464,-0.095895,-0.673442],[0.617091,0.77857,0.161429,0.209257,-0.435172,0.036504,0.140453,-0.288923,0.739372,0.300555,-1.068341,0.342485],[0.554239,0.286225,-0.268152,0.009118,1.480883,0.370489,0.115559,-0.179371,-0.644844,-0.239674,0.645562,-0.030671],[0.961542,0.37578,-0.585746,1.010858,0.330659,0.34282,0.188563,-0.341101,0.340402,-0.117348,-0.028574,-0.161177],[0.880889,0.897549,0.016618,-0.402499,0.922992,0.664574,0.260675,-0.340774,-0.982143,-0.502547,0.410709,0.540706],[0.961594,0.375621,-0.586072,1.010893,0.330088,0.343697,0.189101,-0.34134,0.339226,-0.117773,-0.028949,-0.16084],[-0.611913,-0.162195,0.449661,-1.085392,-0.102998,-0.063433,-0.197609,0.222552,-0.600451,-0.064704,0.309906,0.211041],[-0.490414,-0.867971,-0.377774,0.495329,-0.616893,-0.061091,0.026384,0.041195,-0.307811,-0.197675,0.851664,-0.417223],[-0.051707,-0.736456,-0.684918,0.877283,0.867753,-0.010959,0.04297,0.241528,0.284049,0.197021,-0.09434,-0.677632],[0.489154,0.867432,0.378205,-0.494365,0.615727,0.060282,-0.025424,-0.040081,0.30761,0.195884,-0.851721,0.417495],[0.571726,0.754335,0.182465,-0.582929,0.163008,0.452651,0.164651,-0.332889,-0.808762,-0.437996,0.501386,0.512132]],[0.560184,-1.782398,-0.459444,-1.101506,-0.45684,-1.252915,-0.45516,-0.549805,0.652878,-1.793785,-0.651032,-0.769721],[[0.074481,-0.959072,0.255767,-1.80932,-0.754686,-1.877631,-0.753498,-0.057594,0.554571,-0.970188,-0.5518,-1.304733],[-1.386383,-0.057673,-0.708708,0.8233,-1.099231,1.292664,-1.098277,1.371122,-0.502563,-0.059501,0.50201,1.129681],[1.14439,-0.812446,1.596692,0.366204,1.458142,0.924988,1.456649,-1.14449,-1.285753,-0.811276,1.283375,0.58253],[0.167372,1.829138,-1.144066,0.619724,0.396064,-0.34018,0.395065,-0.168753,1.233519,1.840566,-1.233271,-0.407614]],[1.477636,0.20492,-1.11835,0.301947]];
function logits(v){
 const y=W.map((row,k)=>Math.tanh(row.reduce((z,w,i)=>z+w*v[i]/4,b[k])));
 return V.map((row,k)=>row.reduce((z,w,i)=>z+w*y[i],a[k]));
}
function judge(x){
 if(!x.curve)return x;
 const curve=x.curve,v=features(curve),[down,up,net,fall,range]=v;
 const scores=logits(v),order=[0,1,2,3].sort((i,j)=>scores[j]-scores[i]);
 const dist=scores[order[0]]-scores[order[1]];
 const tone=order[0]+1;
 // A close neural decision, conflicting shape, or unstable trace is a retry.
 // This threshold measures separation, not a calibrated probability.
 const terminal=mean(curve.slice(-2))-Math.min(...curve.slice(10));
 const fits=[range<4.6 && Math.abs(net)<3.4,
             net>1.6 && up>1.75 && down<3.05,
             down>1.18 && up>1.1 && range<12,
             fall>3.15 && net<-.65 && (terminal<.8 || fall>7)];
 if(dist<1.4||!fits[tone-1])return {reason:'mixed',curve};
 return {tone,curve};
}
const api={contour,features,db,judge};
root.ToneCore=api;
if(typeof module==='object')module.exports=api;
})(globalThis);
