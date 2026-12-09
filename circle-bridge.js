/* Circle foundations (v7.19): three short bridge topics before "Curved boundaries and area ratios".
   Records from November and December 2026 showed circle questions going wrong at the base: what π is,
   circumference against area, and which edges a semicircle's perimeter includes. The pathway had no
   question on the circumference or area of a whole circle. Original lessons, questions and pictures.
   No learner data is stored here. */
(function(root){
'use strict';
const unit=(id,title,prerequisites,ideas,check,why)=>({id,title,strand:'geometry',foundation:'m-circles',benchmarkPages:'Targeted foundation bridge for circles (not a new entrance-test specification)',bridge:true,microBridge:true,circleBridge:true,prerequisites,ideas,check,why});
const units=[
 unit('circ-measure','Radius, diameter and circumference',[],[
  'Every point on a circle is the same distance from its centre. That distance is the radius, r. A diameter, d, goes right across the circle through the centre, so it is two radii: d = 2 × r. A circle of radius 5 cm has a diameter of 10 cm.',
  'The circumference is the distance all the way round a circle, like a piece of string wrapped once round a tin. Measure any circle and its circumference is a little more than 3 of its diameters: about 3.14 diameters. That number is called π (pi), and it is the same for every circle, big or small.',
  'So circumference = π × diameter = 2 × π × radius. For radius 5 cm the diameter is 10 cm, so the circumference is π × 10 = 10π cm. “In terms of π” means keep π as a symbol, the way you keep cm: the answer is 10π cm.',
  'If a question says “take π = 3.14”, put 3.14 in place of π: 3.14 × 10 = 31.4 cm. If it says “take π = 22/7”, use 22/7; it works neatly when the diameter or radius is a multiple of 7. Check the size: the circumference is a bit more than 3 diameters, so a circle 10 cm across has a circumference a bit over 30 cm.'
 ],['A circle has radius 4 cm. What is its circumference?',['4π cm','8π cm','16π cm'],1,'The diameter is 2 × 4 = 8 cm, and circumference = π × diameter = 8π cm.'],'Find the diameter first. The circumference is π times the diameter, a little more than 3 diameters.'),
 unit('circ-area','Area of a circle',['circ-measure'],[
  'Area is the space inside a circle, counted in square units such as cm². Circumference is a length round the edge, in cm. They are different things, so they have different formulas and different units.',
  'Cut a circle into many thin slices, like a pizza, and lay them top to tail. They make a shape that is nearly a rectangle. Its length is half the circumference, π × r, and its height is the radius, r. So the area of a circle = π × r × r, written πr².',
  'r² means r × r, not 2 × r. Always use the radius: if you are given the diameter, halve it first. A circle of radius 3 cm has area π × 3 × 3 = 9π cm². Taking π = 3.14, that is 3.14 × 9 = 28.26 cm².',
  'Check the size: the circle fits inside a square whose side is the diameter. Its area is less than that square but more than half of it. For radius 3 cm the square is 6 × 6 = 36 cm², so 28.26 cm² is sensible, but 113 cm² (from using the diameter) is far too big.'
 ],['A circle has diameter 10 cm. What is its area?',['10π cm²','25π cm²','100π cm²'],1,'The radius is 5 cm, so the area is π × 5 × 5 = 25π cm². Using 10 × 10 would make it four times too big.'],'Area = π × radius × radius, in square units. Halve a diameter before you square it.'),
 unit('circ-parts','Semicircles and quarter circles',['circ-measure','circ-area'],[
  'A semicircle is half of a circle and a quarter circle is one quarter. Their areas are a half or a quarter of the whole circle’s area. A semicircle of radius 6 cm has area 36π ÷ 2 = 18π cm².',
  'The curved edge is a half or a quarter of the whole circumference. But the perimeter goes all the way round the shape, so the straight edges count too: a semicircle has one diameter, and a quarter circle has two radii. Trace the outline with your finger and name each piece as you pass it.',
  'For a semicircle of radius 6 cm: curved edge 6π cm, straight edge 12 cm, so the perimeter is 12 + 6π cm. Write a plus sign: 12 and 6π cannot be joined into one number unless you are told a value for π. With π = 3.14 the perimeter is 12 + 18.84 = 30.84 cm.',
  'A full circle has no straight edge. A semicircle’s perimeter is not half of the circle’s circumference, because the diameter is added. When shapes are joined, an edge they share is inside the new shape and is not part of its perimeter.'
 ],['A quarter circle has radius 4 cm. What is its perimeter?',['2π cm','8 + 2π cm','8 + 4π cm'],1,'The curved edge is a quarter of 8π, which is 2π cm. Add the two straight radii, 4 + 4 = 8 cm: the perimeter is 8 + 2π cm.'],'Perimeter = curved edge + every straight edge on the outline. Area = the same fraction of πr².')
];
const ORDER=units.map(u=>u.id),IDS=new Set(ORDER);

// ---------------- numbers ----------------
const fmt=n=>{const v=Math.round(n*10000)/10000;return String(Object.is(v,-0)?0:v);};
const exact=(a,b)=>({a,b});
const label=(a,b)=>!a?`${fmt(b)}π`:b>=0?`${fmt(a)} + ${fmt(b)}π`:`${fmt(a)} − ${fmt(-b)}π`;
const EXACT='Give your answer in terms of π.',T314='Take π = 3.14.',T227='Take π = 22/7.';
const area314=n=>Math.round(3.14*n*10000)/10000;

// ---------------- questions ----------------
function make(id,form,seed,r){
 if(!IDS.has(id))return null;
 let q;const pick=a=>a[r(0,a.length-1)];
 const out=(kind,text,answer,steps,params,extra={})=>q={text,answer,steps,params,structure:'pb3:'+id+':'+kind,...extra};
 const ex=(kind,text,a,b,steps,params,suffix,figure)=>out(kind,text,exact(a,b),steps,params,{suffix,answerLabel:label(a,b),figure});
 const num=(kind,text,v,steps,params,suffix,figure)=>out(kind,text,Math.round(v*10000)/10000,steps,params,{suffix,answerLabel:fmt(v),figure});
 const kindOf=list=>form===0?list[0][r(0,list[0].length-1)]:form===2?pick(list[2]):pick(list[1]);

 if(id==='circ-measure'){
  const kind=kindOf([['from-r','from-d'],['value-314','value-227','inverse','wheel'],['string','gap','turns']]);
  if(kind==='from-r'){const rad=r(2,15);ex(kind,`A circle has radius ${rad} cm. Find its circumference. ${EXACT}`,0,2*rad,[`The diameter is 2 × ${rad} = ${2*rad} cm.`,`Circumference = π × diameter = π × ${2*rad} = ${2*rad}π cm.`,`Check: a little more than 3 × ${2*rad} = ${6*rad} cm, so the size is sensible.`],{radius:rad},'cm',{kind:'circ-circle',show:'r',label:`${rad} cm`});}
  if(kind==='from-d'){const d=r(3,30);ex(kind,`A circle has diameter ${d} cm. Find its circumference. ${EXACT}`,0,d,[`Circumference = π × diameter.`,`= π × ${d} = ${d}π cm.`,`Check: a little more than 3 × ${d} = ${3*d} cm.`],{diameter:d},'cm',{kind:'circ-circle',show:'d',label:`${d} cm`});}
  if(kind==='value-314'){const byR=r(0,1)===1,n=r(2,20),d=byR?2*n:n,v=3.14*d;num(kind,`A circular plate has ${byR?'radius':'diameter'} ${n} cm. ${T314} Find its circumference.`,v,[...(byR?[`The diameter is 2 × ${n} = ${d} cm.`]:[]),`Circumference = π × diameter = 3.14 × ${d}.`,`= ${fmt(v)} cm.`],{d,byR},'cm',{kind:'circ-circle',show:byR?'r':'d',label:`${n} cm`});}
  if(kind==='value-227'){const byR=r(0,1)===1,k=r(1,6),n=7*k,d=byR?2*n:n,v=22*d/7;num(kind,`A round table top has ${byR?'radius':'diameter'} ${n} cm. ${T227} Find its circumference.`,v,[...(byR?[`The diameter is 2 × ${n} = ${d} cm.`]:[]),`Circumference = π × diameter = 22/7 × ${d}.`,`${d} ÷ 7 = ${d/7}, and 22 × ${d/7} = ${fmt(v)} cm.`],{d,byR},'cm',{kind:'circ-circle',show:byR?'r':'d',label:`${n} cm`});}
  if(kind==='inverse'){const rad=r(3,20),wantD=r(0,1)===1;num(kind,`A circle has circumference ${2*rad}π cm. Find its ${wantD?'diameter':'radius'}.`,wantD?2*rad:rad,[`Circumference = π × diameter, so ${2*rad}π = π × diameter.`,`The diameter is ${2*rad} cm.`,wantD?`So the diameter is ${2*rad} cm.`:`The radius is half of that: ${rad} cm.`],{radius:rad,wantD},'cm',{kind:'circ-circle',show:wantD?'d':'r',label:'?'});}
  if(kind==='wheel'){const d=7*r(4,10),turns=r(2,10),c=22*d/7,v=c*turns;num(kind,`A wheel has diameter ${d} cm. It rolls along the ground and turns ${turns} complete times. ${T227} How far does it move, in centimetres?`,v,[`In one turn the wheel moves one circumference.`,`One circumference = 22/7 × ${d} = ${fmt(c)} cm.`,`${turns} turns: ${fmt(c)} × ${turns} = ${fmt(v)} cm.`],{d,turns},'cm',{kind:'circ-circle',show:'d',label:`${d} cm`});}
  if(kind==='string'){const k=r(1,6),L=44*k,rad=7*k;num(kind,`A piece of string is exactly long enough to go once round a circular lid. The string is ${L} cm long. ${T227} What is the radius of the lid?`,rad,[`The string is the circumference: ${L} cm.`,`Circumference = 22/7 × diameter, so diameter = ${L} ÷ 22/7 = ${L} × 7/22 = ${2*rad} cm.`,`Radius = ${2*rad} ÷ 2 = ${rad} cm.`],{L},'cm',{kind:'circ-circle',show:'r',label:'?'});}
  if(kind==='gap'){const inner=r(3,40),x=r(1,9);ex(kind,`Two circles have the same centre. The inner circle has radius ${inner} cm, and the outer circle’s radius is ${x} cm longer. How much longer is the outer circumference than the inner circumference? ${EXACT}`,0,2*x,[`Inner circumference = 2 × π × ${inner} = ${2*inner}π cm.`,`Outer radius = ${inner+x} cm, so outer circumference = ${2*(inner+x)}π cm.`,`Difference = ${2*(inner+x)}π − ${2*inner}π = ${2*x}π cm. It is 2π × ${x} whatever the inner radius.`],{inner,x},'cm',{kind:'circ-ring',inner,outer:inner+x,labels:[`${inner} cm`,`${x} cm`]});}
  if(kind==='turns'){const rad=pick([25,50]),c=2*3.14*rad,turns=r(4,20),dist=c*turns/100;num(kind,`A wheel of radius ${rad} cm rolls in a straight line for ${fmt(dist)} m without slipping. ${T314} How many complete turns does it make?`,turns,[`One turn moves the wheel one circumference: 2 × 3.14 × ${rad} = ${fmt(c)} cm.`,`${fmt(dist)} m = ${fmt(dist*100)} cm.`,`Turns = ${fmt(dist*100)} ÷ ${fmt(c)} = ${turns}.`],{rad,turns},'',{kind:'circ-circle',show:'r',label:`${rad} cm`});}
 }

 if(id==='circ-area'){
  const kind=kindOf([['from-r'],['from-d','value-314','value-227','inverse'],['from-circumference','ring','value-from-c']]);
  if(kind==='from-r'){const rad=r(2,20);ex(kind,`A circle has radius ${rad} cm. Find its area. ${EXACT}`,0,rad*rad,[`Area = π × radius × radius.`,`= π × ${rad} × ${rad} = ${rad*rad}π cm².`,`Check: it fits in a ${2*rad} by ${2*rad} square of area ${4*rad*rad} cm², and ${rad*rad}π is about ${fmt(3.14*rad*rad)} cm², which is less.`],{radius:rad},'cm²',{kind:'circ-circle',show:'r',label:`${rad} cm`,shade:true});}
  if(kind==='from-d'){const d=2*r(2,12),rad=d/2;ex(kind,`A circular rug has diameter ${d} cm. Find its area. ${EXACT}`,0,rad*rad,[`Halve the diameter first: radius = ${d} ÷ 2 = ${rad} cm.`,`Area = π × ${rad} × ${rad} = ${rad*rad}π cm².`,`Using ${d} × ${d} would give an area four times too big.`],{diameter:d},'cm²',{kind:'circ-circle',show:'d',label:`${d} cm`,shade:true});}
  if(kind==='value-314'){const rad=pick([1,2,3,4,5,6,8,10,12,20]),v=area314(rad*rad);num(kind,`A circular badge has radius ${rad} cm. ${T314} Find its area.`,v,[`Area = π × radius × radius = 3.14 × ${rad} × ${rad}.`,`= 3.14 × ${rad*rad} = ${fmt(v)} cm².`],{radius:rad},'cm²',{kind:'circ-circle',show:'r',label:`${rad} cm`,shade:true});}
  if(kind==='value-227'){const k=r(1,4),rad=7*k,v=22*rad*rad/7;num(kind,`A round flower bed has radius ${rad} m. ${T227} Find its area.`,v,[`Area = π × radius × radius = 22/7 × ${rad} × ${rad}.`,`${rad} ÷ 7 = ${k}, so this is 22 × ${k} × ${rad} = ${fmt(v)} m².`],{radius:rad},'m²',{kind:'circ-circle',show:'r',label:`${rad} m`,shade:true});}
  if(kind==='inverse'){const rad=r(2,12);num(kind,`A circular mat has area ${rad*rad}π cm². What is its radius?`,rad,[`Area = π × radius × radius, so radius × radius = ${rad*rad}.`,`${rad} × ${rad} = ${rad*rad}, so the radius is ${rad} cm.`],{radius:rad},'cm',{kind:'circ-circle',show:'r',label:'?',shade:true});}
  if(kind==='from-circumference'){const rad=r(2,15);ex(kind,`A circle has circumference ${2*rad}π cm. Find its area. ${EXACT}`,0,rad*rad,[`Circumference = π × diameter, so the diameter is ${2*rad} cm and the radius is ${rad} cm.`,`Area = π × ${rad} × ${rad} = ${rad*rad}π cm².`],{radius:rad},'cm²',{kind:'circ-circle',show:'r',label:'?',shade:true});}
  if(kind==='ring'){const R=r(3,12),w=r(1,4),b=(R+w)*(R+w)-R*R;ex(kind,`A circular pond has radius ${R} m. A path ${w} m wide goes all the way round it. Find the area of the path. ${EXACT}`,0,b,[`The outer edge of the path is a circle of radius ${R} + ${w} = ${R+w} m.`,`Big circle: ${(R+w)*(R+w)}π m². Pond: ${R*R}π m².`,`Path = ${(R+w)*(R+w)}π − ${R*R}π = ${b}π m².`],{R,w},'m²',{kind:'circ-ring',inner:R,outer:R+w,labels:[`${R} m`,`${w} m`],shadeRing:true});}
  if(kind==='value-from-c'){const rad=pick([5,10,15,20,25,30]),c=6.28*rad,v=area314(rad*rad);num(kind,`A circle has circumference ${fmt(c)} cm. ${T314} Find its area.`,v,[`Circumference = 2 × 3.14 × radius = 6.28 × radius.`,`Radius = ${fmt(c)} ÷ 6.28 = ${rad} cm.`,`Area = 3.14 × ${rad} × ${rad} = ${fmt(v)} cm².`],{radius:rad},'cm²',{kind:'circ-circle',show:'r',label:'?',shade:true});}
 }

 if(id==='circ-parts'){
  const kind=kindOf([['semi-area','semi-arc','quarter-area'],['semi-perimeter','quarter-perimeter','quarter-area-227','semi-perimeter-314','quarter-perimeter-227'],['rect-semi-perimeter','rect-semi-area','square-quarter','track']]);
  if(kind==='semi-area'){const rad=2*r(1,7);ex(kind,`A semicircle has radius ${rad} cm. Find its area. ${EXACT}`,0,rad*rad/2,[`The whole circle would have area π × ${rad} × ${rad} = ${rad*rad}π cm².`,`A semicircle is half: ${rad*rad}π ÷ 2 = ${rad*rad/2}π cm².`],{radius:rad},'cm²',{kind:'circ-semi',show:'r',label:`${rad} cm`,shade:true});}
  if(kind==='semi-arc'){const rad=r(2,15);ex(kind,`A semicircle has radius ${rad} cm. Find the length of its curved edge only. ${EXACT}`,0,rad,[`The whole circumference would be 2 × π × ${rad} = ${2*rad}π cm.`,`The curved edge is half of it: ${rad}π cm.`,`The straight edge is not asked for here.`],{radius:rad},'cm',{kind:'circ-semi',show:'r',label:`${rad} cm`,curve:true});}
  if(kind==='quarter-area'){const rad=2*r(1,7);ex(kind,`A quarter circle has radius ${rad} cm. Find its area. ${EXACT}`,0,rad*rad/4,[`The whole circle would have area π × ${rad} × ${rad} = ${rad*rad}π cm².`,`A quarter of it: ${rad*rad}π ÷ 4 = ${rad*rad/4}π cm².`],{radius:rad},'cm²',{kind:'circ-quarter',label:`${rad} cm`,shade:true});}
  if(kind==='semi-perimeter'){const rad=r(2,15);ex(kind,`A semicircle has radius ${rad} cm. Find its perimeter: the whole way round, curved edge and straight edge. ${EXACT}`,2*rad,rad,[`Curved edge = half of 2 × π × ${rad} = ${rad}π cm.`,`Straight edge = the diameter = ${2*rad} cm.`,`Perimeter = ${2*rad} + ${rad}π cm. Use a plus sign: these cannot be joined into one number.`],{radius:rad},'cm',{kind:'circ-semi',show:'r',label:`${rad} cm`,outline:true});}
  if(kind==='quarter-perimeter'){const rad=2*r(1,8);ex(kind,`A quarter circle has radius ${rad} cm. Find its perimeter. ${EXACT}`,2*rad,rad/2,[`Curved edge = a quarter of 2 × π × ${rad} = ${rad/2}π cm.`,`Straight edges = two radii = ${rad} + ${rad} = ${2*rad} cm.`,`Perimeter = ${2*rad} + ${rad/2}π cm.`],{radius:rad},'cm',{kind:'circ-quarter',label:`${rad} cm`,outline:true});}
  if(kind==='quarter-area-227'){const rad=7*r(1,4),v=22*rad*rad/28;num(kind,`A quarter circle has radius ${rad} cm. ${T227} Find its area.`,v,[`Whole circle: 22/7 × ${rad} × ${rad} = ${fmt(22*rad*rad/7)} cm².`,`A quarter of it: ${fmt(22*rad*rad/7)} ÷ 4 = ${fmt(v)} cm².`],{radius:rad},'cm²',{kind:'circ-quarter',label:`${rad} cm`,shade:true});}
  if(kind==='semi-perimeter-314'){const rad=r(2,20),v=2*rad+3.14*rad;num(kind,`A semicircular table top has radius ${rad} cm. ${T314} Find its perimeter.`,v,[`Curved edge = half of 2 × 3.14 × ${rad} = ${fmt(3.14*rad)} cm.`,`Straight edge = diameter = ${2*rad} cm.`,`Perimeter = ${fmt(3.14*rad)} + ${2*rad} = ${fmt(v)} cm.`],{radius:rad},'cm',{kind:'circ-semi',show:'r',label:`${rad} cm`,outline:true});}
  if(kind==='quarter-perimeter-227'){const k=r(1,5),rad=14*k,v=11*k*2+2*rad;num(kind,`A quarter circle has radius ${rad} cm. ${T227} Find its perimeter.`,v,[`Curved edge = a quarter of 2 × 22/7 × ${rad} = ${22*k} cm.`,`Straight edges = two radii = ${2*rad} cm.`,`Perimeter = ${22*k} + ${2*rad} = ${fmt(v)} cm.`],{radius:rad},'cm',{kind:'circ-quarter',label:`${rad} cm`,outline:true});}
  if(kind==='rect-semi-perimeter'){const h=2*r(2,8),w=r(h/2+2,24);ex(kind,`A shape is made of a rectangle ${w} cm long and ${h} cm wide, with a semicircle drawn outwards on one of its ${h} cm sides. Find the perimeter of the whole shape. ${EXACT}`,2*w+h,h/2,[`Trace the outline: two long sides (${w} + ${w}), one short side (${h}) and the curved edge. The side shared with the semicircle is inside the shape.`,`The semicircle’s diameter is ${h} cm, so its curved edge is half of π × ${h} = ${h/2}π cm.`,`Perimeter = ${2*w+h} + ${h/2}π cm.`],{w,h},'cm',{kind:'circ-rect-semi',w,h,labels:[`${w} cm`,`${h} cm`]});}
  if(kind==='rect-semi-area'){const h=4*r(1,4),w=r(h/2+2,24),rad=h/2;ex(kind,`A shape is made of a rectangle ${w} cm long and ${h} cm wide, with a semicircle drawn outwards on one of its ${h} cm sides. Find the area of the whole shape. ${EXACT}`,w*h,rad*rad/2,[`Rectangle: ${w} × ${h} = ${w*h} cm².`,`The semicircle has diameter ${h} cm, so radius ${rad} cm. Its area is half of π × ${rad} × ${rad} = ${rad*rad/2}π cm².`,`Total = ${w*h} + ${rad*rad/2}π cm².`],{w,h},'cm²',{kind:'circ-rect-semi',w,h,labels:[`${w} cm`,`${h} cm`],shade:true});}
  if(kind==='square-quarter'){const s=2*r(2,8);ex(kind,`A square has sides of ${s} cm. A quarter circle of radius ${s} cm is drawn inside it, with its centre at one corner of the square. Find the area of the square that is outside the quarter circle. ${EXACT}`,s*s,-s*s/4,[`Square: ${s} × ${s} = ${s*s} cm².`,`Quarter circle: a quarter of π × ${s} × ${s} = ${s*s/4}π cm².`,`Area outside = ${s*s} − ${s*s/4}π cm².`],{s},'cm²',{kind:'circ-square-quarter',s,label:`${s} cm`});}
  if(kind==='track'){const L=10*r(5,12),D=10*r(4,7);ex(kind,`A running track has two straight sides, each ${L} m long, joined at each end by a semicircle of diameter ${D} m. How long is one lap round the track? ${EXACT}`,2*L,D,[`The straight parts: ${L} + ${L} = ${2*L} m.`,`The two semicircles together make one whole circle of diameter ${D} m: π × ${D} = ${D}π m.`,`One lap = ${2*L} + ${D}π m.`],{L,D},'m',{kind:'circ-track',L,D,labels:[`${L} m`,`${D} m`]});}
 }
 return q;
}

// ---------------- pictures ----------------
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Number(x.toFixed(2));
const T=(x,y,t,extra='')=>`<text x="${n(x)}" y="${n(y)}"${/text-anchor/.test(extra)?'':' text-anchor="middle"'} ${extra}>${esc(t)}</text>`;
const L=(a,b,extra='')=>`<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" ${extra}/>`;
const dot=(x,y)=>`<circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="#222"/>`;
const CURVE='stroke="#d9731f" stroke-width="3.2"',STRAIGHT='stroke="#2f6fb3" stroke-width="3.2"';
function diagram(spec,id='figure'){
 if(!spec||!String(spec.kind).startsWith('circ-'))return '';
 const key='cb-'+String(id).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,90),hatch=`url(#${key})`;let out='',alt='Circle figure; use the stated measurements, not the size on the screen.';
 const fill=spec.shade?`fill="${hatch}"`:'fill="none"';
 if(spec.kind==='circ-circle'){const cx=240,cy=158,R=118;out=`<circle cx="${cx}" cy="${cy}" r="${R}" ${fill}/>`+dot(cx,cy);
  if(spec.show==='d'){out+=L([cx-R,cy],[cx+R,cy],'stroke-dasharray="6 4"')+T(cx,cy-12,spec.label);alt=`A circle with a diameter marked: ${spec.label}.`;}
  else{out+=L([cx,cy],[cx+R*.82,cy-R*.57],'stroke-dasharray="6 4"')+T(cx+60,cy-56,spec.label);alt=`A circle with a radius marked: ${spec.label}.`;}}
 if(spec.kind==='circ-semi'){const cx=240,cy=250,R=170,arc=`M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy}`;
  out=`<path d="${arc} Z" ${fill}/>`+(spec.outline||spec.curve?`<path d="${arc}" fill="none" ${CURVE}/>`:'')+(spec.outline?L([cx-R,cy],[cx+R,cy],STRAIGHT):'')+dot(cx,cy)+L([cx,cy],[cx+R*.7,cy-R*.71],'stroke-dasharray="6 4"')+T(cx+92,cy-72,spec.label);alt=`A semicircle with radius ${spec.label}.`;}
 if(spec.kind==='circ-quarter'){const ox=130,oy=280,R=230,arc=`M${ox+R} ${oy} A${R} ${R} 0 0 0 ${ox} ${oy-R}`;
  out=`<path d="M${ox} ${oy} L${ox+R} ${oy} A${R} ${R} 0 0 0 ${ox} ${oy-R} Z" ${fill}/>`+(spec.outline?`<path d="${arc}" fill="none" ${CURVE}/>`+L([ox,oy],[ox+R,oy],STRAIGHT)+L([ox,oy],[ox,oy-R],STRAIGHT):'')+dot(ox,oy)+`<path d="M${ox} ${oy-16}h16v16"/>`+T(ox+R/2,oy+26,spec.label)+T(ox-34,oy-R/2,spec.label);alt=`A quarter circle with radius ${spec.label}.`;}
 if(spec.kind==='circ-rect-semi'){const w=Math.min(250,Math.max(150,spec.w*10)),h=Math.min(170,Math.max(90,spec.h*9)),x=50,y=60;
  out=`<path d="M${x} ${y} H${x+w} A${h/2} ${h/2} 0 0 1 ${x+w} ${y+h} H${x} Z" ${fill}/>`+L([x+w,y],[x+w,y+h],'stroke-dasharray="6 4"')+T(x+w/2,y-12,spec.labels[0])+T(x-30,y+h/2+6,spec.labels[1]);alt=`A rectangle ${spec.labels[0]} by ${spec.labels[1]} with a semicircle on one short side. The dashed side is shared.`;}
 if(spec.kind==='circ-square-quarter'){const x=110,y=30,s=260;out=`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${hatch}"/>`+`<path d="M${x} ${y+s} L${x+s} ${y+s} A${s} ${s} 0 0 0 ${x} ${y} Z" fill="white"/>`+dot(x,y+s)+T(x+s/2,y+s+26,spec.label)+T(x+s+38,y+s/2,spec.label);alt=`A square of side ${spec.label}. A quarter circle centred at its bottom-left corner is unshaded; the rest is shaded.`;}
 if(spec.kind==='circ-track'){const x=110,y=80,w=260,h=150;out=`<path d="M${x} ${y} H${x+w} A${h/2} ${h/2} 0 0 1 ${x+w} ${y+h} H${x} A${h/2} ${h/2} 0 0 1 ${x} ${y}" fill="none"/>`+L([x,y],[x,y+h],'stroke-dasharray="6 4"')+L([x+w,y],[x+w,y+h],'stroke-dasharray="6 4"')+T(x+w/2,y-14,spec.labels[0])+T(x+w/2,y+h/2+6,`diameter ${spec.labels[1]}`);alt=`A running track: two straight sides of ${spec.labels[0]} and two semicircular ends of diameter ${spec.labels[1]}.`;}
 if(spec.kind==='circ-ring'){const cx=240,cy=160,R=140,ri=Math.max(40,R*spec.inner/spec.outer);out=`<circle cx="${cx}" cy="${cy}" r="${R}" ${spec.shadeRing?`fill="${hatch}"`:'fill="none"'}/><circle cx="${cx}" cy="${cy}" r="${n(ri)}" fill="white"/>`+dot(cx,cy)+L([cx,cy],[cx+ri,cy],'stroke-dasharray="6 4"')+L([cx+ri,cy],[cx+R,cy],'stroke-dasharray="2 3"')+T(cx+ri/2,cy-10,spec.labels[0])+T(cx+(ri+R)/2,cy-10,spec.labels[1]);alt=`Two circles with the same centre. Inner radius ${spec.labels[0]}; the outer radius is ${spec.labels[1]} more.`;}
 return `<svg class="entrance-figure circle-figure" viewBox="0 0 480 320" role="img" aria-labelledby="${key}-title" xmlns="http://www.w3.org/2000/svg"><title id="${key}-title">${esc(alt)}</title><defs><pattern id="${key}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke="#888" stroke-width=".7"/></pattern></defs><g fill="none" stroke="#222" stroke-width="1.6" stroke-linejoin="round">${out}</g><style>.entrance-figure text{fill:#222;stroke:none;font:19px Georgia,serif;text-anchor:middle}</style></svg>`;
}

// ---------------- routing ----------------
function ready(E,d,id,now){const e=E.evidence(d,id,now);return e.taught&&e.apply>=2&&e.transfer>=1;}
const CIRCLE_UNITS=['circles','ch-circles'];
/* Circles is weak when two of her last four first answers there (30 days) went wrong or were revealed,
   or the topic has been sent back for re-teaching. */
function weak(E,d,now=Date.now()){
 const recent=d.attempts.filter(a=>a.mode==='practice'&&a.responses?.length&&CIRCLE_UNITS.includes(a.unit)&&a.answeredAt>=now-30*86400000).slice(-4);
 const c=E.evidence(d,'circles',now);
 return recent.filter(a=>!a.firstCorrect||a.revealed).length>=2||(c.attempts>0&&(c.needsTeaching||c.parked));
}
/* "Curved boundaries and area ratios" builds on all three foundations. A learner who is managing circles
   is not sent back; once circles goes wrong, the unfinished foundations come first. Evidence already earned is kept. */
function prerequisite(E,d,id,now=Date.now()){
 if(!CIRCLE_UNITS.includes(id)&&!IDS.has(id))return null;
 if(CIRCLE_UNITS.includes(id)&&!weak(E,d,now))return null;
 const need=id==='circ-measure'?[]:id==='circ-area'?['circ-measure']:id==='circ-parts'?['circ-measure','circ-area']:ORDER;
 return need.find(x=>!ready(E,d,x,now))||null;
}
/* The next unfinished foundation comes first on the turns that are not the week's new topic. */
function focus(s,E,now=Date.now()){
 const d=s.entrance||E.fresh();
 if(!weak(E,d,now))return null;
 const next=ORDER.find(x=>!ready(E,d,x,now));if(!next)return null;
 const e=E.evidence(d,next,now);
 return {kind:!e.taught||e.needsTeaching?'learn':e.overdue?'recall':'practice',unit:next,circleBridge:true,reason:'Build up circles step by step: radius, π, circumference and area.'};
}

// ---------------- answer format ----------------
/* A rule about the form of the answer, not a guess about her thinking: shown only after a wrong answer. */
function formatNote(q,input,parse){
 if(!q||typeof q.answer==='string'||typeof parse!=='function')return '';
 const got=parse(input,q.suffix);if(!got)return '';
 const wantExact=typeof q.answer==='object'&&q.answer.b!==0,given=/π\s*=\s*(3\.14|22\/7)/.exec(q.text||'');
 if(wantExact&&got[1]===0){
  const a=q.answer.a,b=q.answer.b,near=v=>Math.abs(got[0]-v)<=Math.max(.06,Math.abs(v)*.006);
  if(near(a+b*3.14)||near(a+b*22/7)||near(a+b*Math.PI))return 'That is the decimal size of the answer. This question wants it exact, in terms of π: keep π as π, for example 8 + 4π.';
  return 'This question asks for the answer in terms of π, so your answer needs π in it, for example 10π or 8 + 4π.';
 }
 // "18*9π" for 18 + 9π: the straight part and the curved part were multiplied, not added.
 if(wantExact&&q.answer.a!==0&&got[0]===0&&/[*×]/.test(String(input))&&Math.abs(got[1]-q.answer.a*q.answer.b)<1e-9)return 'The two parts of this answer are added, not multiplied, so join them with a plus sign: a number + a number π.';
 if(given&&got[1]!==0)return `This question says take π = ${given[1]}. Put ${given[1]} in place of π and work out one number.`;
 return '';
}

// ---------------- explorer ----------------
/* An interactive picture in the lesson (open) and as optional help in practice (closed; opening it records
   help on that question, like the geometry lab). */
const LAB=new Set([...ORDER,'circles']);
const modeFor=id=>id==='circ-area'?'slices':id==='circ-parts'||id==='circles'?'parts':'edge';
function panel(id,practice=false){if(!LAB.has(id))return '';return `<details class="geometry-lab circle-lab" id="circleLab" ${practice?'':'open'}><summary>${practice?'Visual help · explore circles':'See it: π, circumference and area'}</summary><div id="circleLabBody"></div><p class="geometry-foot">${practice?'Opening visual help records support on this question. The pictures use their own example, not the numbers in your question.':'Move the slider and predict what will change before you look.'}</p></details>`;}
function edgeSvg(rcm){const s=11,R=rcm*s,cx=80,cy=100,C=2*Math.PI*R,d=2*R,x0=20,y=228;let seg='';
 for(let i=0;i<3;i++)seg+=L([x0+i*d,y],[x0+(i+1)*d,y],`stroke="${i%2?'#7d9cc4':'#2f6fb3'}" stroke-width="7"`)+T(x0+(i+.5)*d,y+28,String(i+1),'class="cl-small"');
 seg+=L([x0+3*d,y],[x0+C,y],'stroke="#d9731f" stroke-width="7"');
 return `<svg viewBox="0 0 520 280" class="circle-lab-svg" role="img" aria-label="A circle of radius ${rcm} cm. Its circumference, unrolled into a straight line, is just over three of its diameters."><g fill="none" stroke="#37313e" stroke-width="1.6"><circle cx="${cx}" cy="${cy}" r="${n(R)}" stroke="#d9731f" stroke-width="3.5"/>${L([cx-R,cy],[cx+R,cy],'stroke="#2f6fb3" stroke-width="3"')}${dot(cx,cy)}${seg}</g>${T(330,60,`radius ${rcm} cm · diameter ${2*rcm} cm`)}${T(330,92,`circumference ≈ ${fmt(2*3.14*rcm)} cm`)}${T(330,124,'that is 3.14 diameters: π × diameter')}${T(x0,y-16,'the edge, unrolled:','text-anchor="start" class="cl-small"')}</svg>`;}
function slicesSvg(k){const R=62,th=2*Math.PI/k,cx=95,cy=130,c=2*R*Math.sin(th/2),h=R*Math.cos(th/2),x0=210,yt=95,yb=yt+h,col=i=>i%2?'#f2b880':'#9cc0e6';let left='',right='';
 for(let i=0;i<k;i++){const a=i*th-Math.PI/2,b=a+th;left+=`<path d="M${cx} ${cy} L${n(cx+R*Math.cos(a))} ${n(cy+R*Math.sin(a))} A${R} ${R} 0 0 1 ${n(cx+R*Math.cos(b))} ${n(cy+R*Math.sin(b))} Z" fill="${col(i)}"/>`;}
 for(let j=0;j<k/2;j++){const ux=x0+c/2+j*c,dl=x0+j*c,dr=x0+(j+1)*c;right+=`<path d="M${n(ux)} ${yt} L${n(dl)} ${n(yb)} A${R} ${R} 0 0 0 ${n(dr)} ${n(yb)} Z" fill="${col(0)}"/>`;
  right+=`<path d="M${n(dr)} ${n(yb)} L${n(ux)} ${yt} A${R} ${R} 0 0 1 ${n(ux+c)} ${yt} Z" fill="${col(1)}"/>`;}
 const w=c*k/2+c/2;
 return `<svg viewBox="0 0 520 280" class="circle-lab-svg" role="img" aria-label="A circle cut into ${k} slices, laid top to tail into a shape that is nearly a rectangle: length half the circumference, height the radius."><g stroke="#37313e" stroke-width="1.1">${left}${right}</g><g fill="none" stroke="#37313e" stroke-width="1.6">${L([x0,yb+R*(1-Math.cos(th/2))+12],[x0+w,yb+R*(1-Math.cos(th/2))+12])}${L([x0+w+12,yt],[x0+w+12,yb])}</g>${T(x0+w/2,yb+R*(1-Math.cos(th/2))+36,'half the circumference = π × r')}${T(x0+w+30,(yt+yb)/2+5,'r','text-anchor="start"')}${T(95,240,`${k} slices`)}${T(360,262,`area ≈ (π × r) × r = πr²`)}</svg>`;}
function partsSvg(shape,rcm){const R=110,isQ=shape==='quarter',cx=isQ?50:260,cy=isQ?230:210;
 const arc=isQ?`M${cx+R} ${cy} A${R} ${R} 0 0 0 ${cx} ${cy-R}`:`M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy}`,straight=isQ?L([cx,cy],[cx+R,cy],STRAIGHT)+L([cx,cy],[cx,cy-R],STRAIGHT):L([cx-R,cy],[cx+R,cy],STRAIGHT);
 const curved=isQ?rcm/2:rcm,straightLen=2*rcm,areaB=isQ?rcm*rcm/4:rcm*rcm/2,tx=isQ?190:260,ty=isQ?110:252;
 return `<svg viewBox="0 0 520 300" class="circle-lab-svg" role="img" aria-label="A ${isQ?'quarter circle':'semicircle'} of radius ${rcm} cm with its curved edge in orange and straight edges in blue."><g fill="none" stroke="#37313e" stroke-width="1.6"><path d="${arc}" ${CURVE}/>${straight}${dot(cx,cy)}</g>${isQ?T(tx,ty,`curved edge: ¼ × 2π × ${rcm} = ${fmt(curved)}π cm`,'class="cl-curve" text-anchor="start"')+T(tx,ty+30,`straight edges: ${rcm} + ${rcm} = ${straightLen} cm`,'class="cl-straight" text-anchor="start"')+T(tx,ty+60,`perimeter = ${straightLen} + ${fmt(curved)}π cm`,'text-anchor="start"')+T(tx,ty+90,`area = ¼ × π × ${rcm} × ${rcm} = ${fmt(areaB)}π cm²`,'text-anchor="start"'):T(tx,30,`curved edge: ½ × 2π × ${rcm} = ${fmt(curved)}π cm`,'class="cl-curve"')+T(tx,ty+30,`straight edge: ${straightLen} cm`,'class="cl-straight"')+T(tx,58,`perimeter = ${straightLen} + ${fmt(curved)}π cm   ·   area = ${fmt(areaB)}π cm²`)}</svg>`;}
function mount(host,id,{practice=false,onHelp=()=>{}}={}){
 const box=host.querySelector('#circleLab'),body=box?.querySelector('#circleLabBody');if(!box||!body)return null;
 const st={mode:modeFor(id),r:3,k:8,shape:'semi'};let supported=false;const markHelp=()=>{if(practice&&!supported){supported=true;onHelp();}};
 const tab=(m,t)=>`<button type="button" data-cl-mode="${m}" aria-pressed="${st.mode===m}">${t}</button>`;
 function draw(){
  const control=st.mode==='slices'?`<label class="cl-control">Slices <input type="range" min="2" max="5" step="1" value="${Math.log2(st.k)}" data-cl="k" aria-valuetext="${st.k} slices"> <output>${st.k}</output></label>`
   :`<label class="cl-control">Radius <input type="range" min="1" max="5" step="1" value="${st.r}" data-cl="r" aria-valuetext="${st.r} centimetres"> <output>${st.r} cm</output></label>${st.mode==='parts'?`<span class="cl-shape">${['semi','quarter'].map(s=>`<button type="button" data-cl-shape="${s}" aria-pressed="${st.shape===s}">${s==='semi'?'Semicircle':'Quarter circle'}</button>`).join('')}</span>`:''}`;
  body.innerHTML=`<div class="cl-tabs" role="group" aria-label="Choose a picture">${tab('edge','Round the edge')}${tab('slices','Slices into area')}${tab('parts','Parts of a circle')}</div><div class="cl-controls">${control}</div>${st.mode==='edge'?edgeSvg(st.r):st.mode==='slices'?slicesSvg(st.k):partsSvg(st.shape,st.r)}`;
 }
 const onClick=e=>{const m=e.target.closest('[data-cl-mode]'),s=e.target.closest('[data-cl-shape]');if(m){st.mode=m.dataset.clMode;markHelp();draw();}if(s){st.shape=s.dataset.clShape;markHelp();draw();}};
 const onInput=e=>{const t=e.target;if(t.dataset?.cl==='r'){st.r=+t.value;}else if(t.dataset?.cl==='k'){st.k=2**+t.value;}else return;markHelp();draw();body.querySelector(`[data-cl="${t.dataset.cl}"]`)?.focus();};
 const onToggle=()=>{if(box.open)markHelp();};
 body.addEventListener('click',onClick);body.addEventListener('input',onInput);box.addEventListener('toggle',onToggle);draw();
 return {dispose(){body.removeEventListener('click',onClick);body.removeEventListener('input',onInput);box.removeEventListener('toggle',onToggle);}};
}

root.MochiCircleBridge={units,ORDER,make,diagram,ready,weak,prerequisite,focus,formatNote,panel,mount,label};
if(typeof module!=='undefined')module.exports=root.MochiCircleBridge;
})(typeof globalThis!=='undefined'?globalThis:this);
