/* Original practice. Stable forms keep answers, figures and saved attempts paired.
   Never renumber a published form: add a new one if a problem changes. */
(function(root){
'use strict';
const forms=[[],[],[]];
const line=d=>'<path d="'+d+'"/>';
const shade=(d,c='#b6a0f0')=>'<path d="'+d+'" fill="'+c+'"/>';
const labels=rows=>rows.map(([x,y,t])=>'<text x="'+x+'" y="'+y+'" stroke="none" fill="#302546" text-anchor="middle" font-size="16" font-family="Arial,sans-serif">'+t+'</text>').join('');
const svg=(w,h,alt,content)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" role="img" aria-label="'+alt+'" stroke="#302941" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>';
const frac=(a,b)=>'<span class="nm-frac" aria-label="'+a+' over '+b+'"><span>'+a+'</span><span>'+b+'</span></span>';
const gcd=(a,b)=>b?gcd(b,a%b):a;
const money=c=>'$'+(c/100).toFixed(2);
const question=(prompt,answer,unit,solution,figure='')=>({prompt,answer,unit,solution,figure});
function family(n,params,make){
 params.forEach((values,j)=>{forms[j][n-1]=make(...values);});
}
family(1,[[23,14],[29,16],[31,18]],(a,b)=>question(
 `Find the value without a calculator.<div class="nm-formula">(${a}² − ${b}²) ÷ (${frac(a,b)} − ${frac(b,a)})</div>`,a*b,'',
 `Use the common denominator ${a} × ${b}. The difference of the fractions becomes (${a}² − ${b}²) over that denominator. The matching differences cancel, leaving ${a} × ${b} = ${a*b}.`));
family(2,[[5,3],[4,4],[6,3]],(c,r)=>{
 const x=c*(c+1)/2,y=r*(r+1)/2;
 return question('A window has an unbroken grid of straight bars. How many different rectangles can you outline along the bars? Count squares too.',x*y,'rectangles',
 `Choose two of the ${c+1} vertical lines in ${x} ways, then two of the ${r+1} horizontal lines in ${y} ways. Each choice makes a different rectangle: ${x} × ${y} = ${x*y}.`,
 svg(344,208,`${c} columns and ${r} rows with continuous grid lines.`,line(Array.from({length:c+1},(_,i)=>'M'+(12+320*i/c)+' 12V196').join(' ')+Array.from({length:r+1},(_,i)=>'M12 '+(12+184*i/r)+'H332').join(' '))));
});
family(3,[[36,15,40,13],[44,35,55,17],[28,45,70,16]],(n,a,b,k)=>{
 const c=n*a+(b-a)*k;
 return question(`The school shop sold ${n} badges, some at ${a}¢ and the rest at ${b}¢. Sales were ${money(c)}. How many cheaper badges were sold?`,n-k,'badges',
 `At ${a}¢ each, all ${n} would cost ${n*a}¢. The extra ${c-n*a}¢ comes from upgrades of ${b-a}¢. So ${k} badges were dearer and ${n} − ${k} = ${n-k} were cheaper.`);
});
family(4,[[5,7,11],[7,11,13],[13,17,23]],(a,b,c)=>{
 const d=a+b+c;
 return question(`Four different primes are each at least ${a}. The largest equals the sum of the other three. How small can the product of all four be?`,a*b*c*d,'',
 `${a===13?'The smallest triple 13, 17, 19 sums to 49, which is 7 × 7. Try the next smallest triple: ':'Try the three smallest allowed primes: '}${a}, ${b}, ${c}. They total ${d}, also prime. Any larger triple increases both its product and its sum. Multiply the four to get ${a*b*c*d}.`);
});
family(5,[[4,7,54],[7,9,48],[5,8,75]],(a,b,h)=>{
 const u=2*h/(b-a);
 return question(`Two cyclists leave opposite ends of a straight path at the same moment. Their steady speeds are in the ratio ${a} : ${b}. They pass each other ${h} m from the halfway marker. How long is the path?`,u*(a+b),'m',
 `Equal times give the same ratio of distances. The difference is 2 × ${h} = ${2*h} m for ${b-a} parts. One part is ${u} m, so the path is ${a+b} × ${u} = ${u*(a+b)} m.`);
});
family(6,[[743],[826],[964]],sum=>{
 let n=102;
 while(new Set(String(n)+String(sum-n)).size!==6)n++;
 return question(`Two three-digit ticket numbers add to ${sum}. No digit occurs twice anywhere on the two tickets. What is the smallest possible value of the smaller number?`,n,'',
 `Start at 102, the first three-digit number with distinct digits. Subtract candidates from ${sum} in order. Reject a repeated digit on either ticket or across the two. The first pair with six different digits is ${n} and ${sum-n}.`);
});
family(7,[[3,5,13,6],[2,7,15,9],[5,6,16,5]],(a,b,c,u)=>{
 const s=a+b+c,d=s/3-b;
 return question(`Three teams split a supply of stickers in the ratio ${a} : ${b} : ${c}. If every team had received the same number, the second team would have gained ${d*u} stickers. How many stickers were there?`,s*u,'stickers',
 `There are ${s} parts. Equal shares would be ${s/3} parts each. A gain of ${d} parts is ${d*u}, so one part is ${u}. Multiply by ${s} for ${s*u} stickers.`);
});
family(8,[[4,3,4,8],[5,3,4,10],[5,4,3,6]],(a,b,u,z)=>{
 const w=a*u,h=b*u;
 const area=w*h+z*z-w*(h-z)/2-z*z/2-(w+z)*h/2;
 const scale=320/(w+z),x=22+w*scale,y=24+(h-z)*scale,bottom=24+h*scale;
 return question(`A rectangular tile has area ${w*h} cm² and its long and short sides are in the ratio ${a} : ${b}. A square tile of area ${z*z} cm² lies against its right edge, flush with the bottom. Find the area of the purple triangle.`,area,'cm²',
 `One of the ${a*b} equal squares in the rectangle has side ${u} cm. The rectangle is ${w} by ${h}, and the square has side ${z}. Subtract the three white triangles: ${w*h+z*z} − ${w*(h-z)/2} − ${z*z/2} − ${(w+z)*h/2} = ${area} cm².`,
 svg(364,bottom+22,'The shaded triangle joins the upper left corners of the rectangle and square to the bottom right corner of the square.',shade(`M22 24L${x} ${y}L342 ${bottom}Z`)+line(`M22 24H${x}V${bottom}H22Z M${x} ${y}H342V${bottom}H${x}`)));
});
family(9,[[90,78,28,60,60],[120,96,30,50,60],[150,110,24,60,70]],(t,n,m,u,target)=>{
 const a=t*m/u,b=n-a;
 return question(`Two printers together print ${n} posters in ${t} minutes. The first prints ${m} posters in ${u} minutes. At the same steady rates, how many minutes would the second printer take to print ${target} posters alone?`,t*target/b,'min',
 `In ${t} minutes the first prints ${t} × ${m} ÷ ${u} = ${a}. The second prints ${n} − ${a} = ${b}. So ${target} posters take ${t} × ${target} ÷ ${b} = ${t*target/b} minutes.`);
});
family(10,[[32,71,72,8],[36,83,84,6],[28,75,77,12]],(n,a,b,d)=>{
 const sum=n*a-(n-2)*b;
 return question(`The mean of ${n} quiz scores is ${a}. Removing Lin’s and Jo’s scores changes the mean to ${b}. Lin scored ${d} more than Jo. What did Lin score?`,(sum+d)/2,'marks',
 `Together they scored ${n} × ${a} − ${n-2} × ${b} = ${sum}. Add the difference to get twice Lin’s score: (${sum} + ${d}) ÷ 2 = ${(sum+d)/2}.`);
});
family(11,[[250,12,4,6],[300,9,3,5],[400,7,2,4]],(n,a,b,m)=>{
 const k=n*(a-m)/(m-b);
 return question(`A nursery received ${n} ferns and some orchids. Of these, ${a}% of ferns and ${b}% of orchids were damaged. Overall, ${100-m}% were undamaged. How many orchids arrived?`,k,'orchids',
 `The overall damage rate was ${m}%. Balance the excess of ${a-m} points on each fern with the deficit of ${m-b} on each orchid. There were ${n} × ${a-m} ÷ ${m-b} = ${k} orchids.`);
});
family(12,[[2],[4],[6]],a=>{
 const n=9*a+10;
 return question(`Find the least two-digit number greater than ${a*10} which, when added to the number formed by reversing its digits, does not give a palindrome. A palindrome reads the same in both directions.`,n,'',
 `The sum equals 11 times the digit sum. A digit sum up to 9 gives a repeated pair. The first sum of 10 gives 110. Starting with ${a} in the tens place gives ${n} as the first success.`);
});
family(13,[[3,1],[2,3],[4,1]],(k,u)=>{
 const area=4*(k+1)*(2*k+1)*u,a=2*k*u,b=(k+1)*u;
 const e=24+280/(k+1),ox=24+280/(2*k+1),oy=22+172*k/(2*k+1);
 return question(`Rectangle ABCD covers ${area} cm². F bisects AD. The length of EB is ${k} times AE. DE and FB cross at O. Find the area of AEOF.`,a+b,'cm²',
 `Join AO. Call areas AEO and AFO x and y. Equal heights give EBO = ${k}x and DFO = y. Using triangles AED and AFB gives x + 2y = ${a+2*b} and ${k+1}x + y = ${(k+1)*a+b}. Double the second and subtract the first to get x = ${a}. Then y = ${b}. The area is ${a+b} cm².`,
 svg(328,217,'E lies on AB and F on AD. The segments DE and FB intersect inside the rectangle at O.',line(`M24 22H304V194H24Z M24 194L${e} 22 M24 108L304 22`)+labels([[14,16,'A'],[311,16,'B'],[311,211,'C'],[14,211,'D'],[e,16,'E'],[13,114,'F'],[ox+11,oy+17,'O']])));
});
family(14,[[90,270,6,9],[120,280,6,14],[160,320,8,16]],(a,b,t,w)=>{
 const v=a/t+b/w;
 return question(`Three skaters move steadily in the same direction. Ivy leads Bea by ${a} m and Bea leads Paz by ${b} m. Bea will reach Ivy in ${t} minutes. Paz will reach Bea in ${w} minutes. How long from now until Paz reaches Ivy?`,(a+b)/v,'min',
 `Bea gains ${a/t} m/min on Ivy. Paz gains ${b/w} m/min on Bea. Together that is ${v} m/min across a ${a+b} m gap. Divide to get ${(a+b)/v} minutes.`);
});
family(15,[[7,2],[11,2],[13,2]],(n,jump)=>{
 const pt=(i,r)=>[166+r*Math.sin(i*Math.PI*2/n),166-r*Math.cos(i*Math.PI*2/n)];
 const vs=Array.from({length:n},(_,i)=>i);
 return question(`A star is traced by moving ${jump} places clockwise at a time around ${n} evenly spaced points. Add the angles at all the labelled tips, ignoring crossings.`,180*n-360*jump,'°',
 `Following the edges takes you ${jump} times around the centre. Turn angles add to ${jump*360}°. Each tip angle completes a straight angle with its turn. The tips total ${n} × 180° − ${jump*360}° = ${180*n-360*jump}°.`,
 svg(332,332,`A ${n}-point star joining every ${jump === 2?'second':'third'} point.`,line('M'+vs.map(i=>pt(i*jump,135).join(' ')).join('L')+'Z')+labels(vs.map(i=>{const [x,y]=pt(i,154);return [x,y+5,String.fromCharCode(i+65)];}))));
});
family(16,[[13,6,4],[17,8,4],[16,9,5]],(a,b,u)=>question(
 `Two positive integers have product ${a*b*u*u}. The ratio of their sum to their positive difference is ${a+b} : ${a-b}. Find the smaller integer.`,b*u,'',
 `Halving the sum plus and minus the difference gives ${a} and ${b} parts. One part squared is ${a*b*u*u} ÷ (${a} × ${b}) = ${u*u}, so one part is ${u}. The smaller is ${b*u}.`));
family(17,[[5,4],[7,4],[4,3]],(a,b)=>{
 const z=150*b/a,x=178-z/2,y=98+z/2;
 const d=gcd(b*b,4*a*a);
 return question(`A corner of square P sits at the centre of square Q. Their sides are parallel. The overlap covers ${frac(b*b/d,4*a*a/d)} of P. If the side lengths P : Q reduce to m : n, find m + n.`,a+b,'',
 `The overlap is a quarter of Q. Multiply the given fraction by 4 for the area of Q compared with P. Thus P : Q in area is ${a*a} : ${b*b}. In length it is ${a} : ${b}, so the sum is ${a+b}.`,
 svg(266,266,'The upper right corner of P is at the centre of Q, with the overlap coloured.',shade(`M${x} 98H178V${y}H${x}Z`)+line(`M28 98H178V248H28Z M${x} ${98-z/2}h${z}v${z}h-${z}Z`)+labels([[97,187,'P'],[194,80,'Q']])));
});
family(18,[[50,10],[75,15],[90,18]],(u,rest)=>{
 const width=u*12/5,loop=2*(5*u+width)+rest,cut=u*12;
 return question(`Two robots start together at A and move at 1 m/s. One follows the rectangle A → B → C → D → A and waits ${rest} seconds at A after each lap. The other repeats A → E → D → A without stopping. All lengths are in metres. After how many minutes are they first together again at A?`,u,'min',
 `The first completes a cycle in 2 × (${5*u} + ${width}) + ${rest} = ${loop} seconds. The second takes ${cut} seconds. Its first four returns miss the waiting windows. At 5 × ${cut} = 4 × ${loop} = ${60*u} seconds both are at A. Divide by 60 for ${u} minutes.`,
 svg(412,226,`AD ${5*u}, AB ${width}, AE ${3*u}, ED ${4*u}. E is on BC.`,line('M45 30H395V198H45Z M45 30L171 198L395 30')+labels([[35,24,'A'],[36,215,'B'],[401,215,'C'],[401,24,'D'],[171,217,'E'],[220,23,5*u],[21,119,width],[133,111,3*u],[258,108,4*u]])));
});
family(19,[[4],[5],[2]],i=>{
 const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 return question(`The class calendar shows five ${days[(i+1)%7]}s, five ${days[(i+2)%7]}s and five ${days[i]}s this month. Which day ends the month? Enter 1 for Monday through 7 for Sunday.`,(i+2)%7+1,'day code',
 `After four whole weeks, the extra days in order are ${days[i]}, ${days[(i+1)%7]} and ${days[(i+2)%7]}. That last day has code ${(i+2)%7+1}.`);
});
family(20,[[365,187,94,146],[425,211,98,201],[288,113,86,166]],(t,a,b,c)=>question(
 `All ${t} pupils belong to at least one of the music, art and drama clubs. Music has ${a} members, art has ${c}, and ${b} pupils belong to drama but not music. How many belong only to art?`,t-a-b,'pupils',
 `The ${a} music members and ${b} drama members outside music do not overlap. Everyone else belongs only to art. Subtract ${a} and ${b} from ${t} to get ${t-a-b}.`));
family(21,[[2],[4],[7]],t=>question(
 `Nine equilateral tiles fit together as shown. The tiny triangle between the groups has side ${t} cm. How much trim is needed to cover the six outside edges in total?`,30*t,'cm',
 `Call each small top-left edge a. The large tile has side 2a. The top-right pair have side a + ${t}. The lower-right pair have side 2a − ${t}, also a + ${2*t}. Thus a = ${3*t}. Clockwise from the top the lengths are ${[7,4,5,5,6,3].map(m=>m*t).join(', ')} cm. Total: ${30*t} cm.`,
 svg(344,266,'Three matching tiles at top left, two at top right, two at lower right, one large at lower left, one tiny between.', '<g transform="translate(14 14) scale(30 25.98076)" stroke-width=".06">'+line('M0 3L1.5 0H8.5L10.5 4L8 9H3Z M1.5 0L3 3L4.5 0L6.5 4L8.5 0 M0 3H6L3 9 M5.5 4H10.5 M5.5 4L8 9')+shade('M6 3L6.5 4H5.5Z')+'</g>')));
family(22,[[13,129],[15,156],[17,114]],(n,m)=>question(
 `A list of ${n} numbers has a constant step between neighbouring terms. All the numbers together total ${n*m}. What is the sum of the two end terms?`,2*m,'',
 `The centre number is the mean, ${n*m} ÷ ${n} = ${m}. The two ends are equally far from it. They add to ${2*m}.`));
function hollow(){
 const face='M0 0H108V108H0Z M36 36H72V72H36Z';
 return svg(206,184,'A cube with square holes in the centres of its faces, cut through to the middle.',
 '<g fill-rule="evenodd"><path transform="translate(15 60)" fill="#c8bde9" d="'+face+'"/><path transform="matrix(.5 -.44 0 1 123 60)" fill="#9482cb" d="'+face+'"/><path transform="matrix(1 0 .5 -.44 15 60)" fill="#e9e1fb" d="'+face+'"/></g>');
}
family(23,[[3],[4],[5]],a=>question(
 `A large cube with edge ${3*a} cm consists of 27 small cubes of edge ${a} cm. Remove the middle cube and the central cube from each of the six faces. If you paint every exposed surface, including the insides of the tunnels, what area is painted?`,72*a*a,'cm²',
 `Each outer face keeps 8 small squares. Six short tunnels each add four inside walls. The centre contributes none. That makes 6 × 8 + 6 × 4 = 72 small squares of ${a*a} cm², totalling ${72*a*a} cm².`,hollow()));
family(24,[[1,7,31,58],[3,5,46,73],[2,9,52,77]],(a,m,i,j)=>{
 let v=a,cycle=[];
 do{cycle.push(v);v=2*v%m;}while(v!==a);
 const x=cycle[(i-1)%cycle.length],y=cycle[(j-1)%cycle.length];
 return question(`A sequence starts with ${a}. Every term after that is twice the previous term. What is the remainder when term ${i} and term ${j} are added together and their sum is divided by ${m}?`,(x+y)%m,'',
 `The remainders repeat as ${cycle.join(', ')}. Count term 1 as the first position. Term ${i} has remainder ${x} and term ${j} has remainder ${y}. Add them and keep the remainder on division by ${m}: ${(x+y)%m}.`);
});
family(25,[[2,5,4,3,3,2],[3,7,5,4,2,3],[4,9,3,2,3,5]],(a,b,c,d,x,y)=>{
 const u=a*x+c*y,v=b*x+d*y,g=gcd(u,v),h=gcd(a*x,c*y);
 return question(`At the east camp the ratio of swimmers to non-swimmers is ${a} : ${b}. At the west camp it is ${c} : ${d}. Combined, the ratio is ${u/g} : ${v/g}. The east and west swimmer counts are in the ratio m : n in simplest form. Find m + n.`,u/h,'',
 `Use one east part e and one west part w. Cross-multiply: ${v/g}(${a}e + ${c}w) = ${u/g}(${b}e + ${d}w). Rearranging gives e : w = ${x} : ${y}. The swimmers compare as ${a*x} : ${c*y} or ${a*x/h} : ${c*y/h}. The sum is ${u/h}.`);
});
family(26,[[3,40,25,24,9],[6,60,20,32,6],[12,50,40,45,6]],(r,p,q,extra,k)=>{
 const last=120*k,a=(last-extra)*100/(100-p),b=last/r*100/(100-q);
 const pct=r===3?'33⅓':r===6?'16⅔':'8⅓';
 return question(`A warehouse began with ${a+b} lamps and clocks altogether. It sold ${p}% of the lamps and ${q}% of the clocks. Then ${extra} more lamps arrived. The clocks left now number ${pct}% of the lamps left. How many clocks were there at first?`,b,'clocks',
 `The final ratio of clocks to lamps is 1 : ${r}. Call the clocks left u. Work backwards: u × 100 ÷ ${100-q} + (${r}u − ${extra}) × 100 ÷ ${100-p} = ${a+b}. Clear the denominators and solve to get u = ${last/r}. The original clock count is ${last/r} × 100 ÷ ${100-q} = ${b}.`);
});
family(27,[[3,5,7,40],[2,5,8,60],[3,6,10,68]],(a,b,c,budget)=>{
 const prices=[a,b,c],litres=[a-1,b-1,c],best=[0,0,0,0],bounds=[];
 for(let z=0;z*c<=budget;z++)for(let y=0;y*b+z*c<=budget;y++){
  const x=Math.floor((budget-z*c-y*b)/a),amount=(a-1)*x+(b-1)*y+c*z;
  bounds[z]=Math.max(bounds[z]||0,amount);
  if(amount>best[0])best.splice(0,4,amount,x,y,z);
 }
 const [amount,x,y,z]=best;
 return question(`An aquarium buys sand in whole bags. A shop offers these options:<table><tr><th>Size</th><th>Kilograms</th><th>Cost</th></tr>${prices.map((p,i)=>'<tr><td>'+['Small','Medium','Large'][i]+'</td><td>'+litres[i]+'</td><td>$'+p+'</td></tr>').join('')}</table>What is the greatest mass it can buy for $${budget}?`,amount,'kg',
 `Only large bags give a full kilogram per dollar. Since $${budget} is not a multiple of $${c}, you must lose at least one kilogram to change or a smaller bag. For each count of large bags, test how many medium bags fit, then spend the rest on small bags. From 0 to ${bounds.length-1} large bags, the best totals in kg are ${bounds.join(', ')}. A best mix is ${x} small, ${y} medium and ${z} large: ${amount} kg.`);
});
family(28,[[16,64],[24,78],[35,53]],(a,d)=>{
 const b=204+d,c=340,x=204+d*136/(136+204),y=182-156*136/340;
 return question(`WXYZ is a parallelogram. Z, W and T lie in that order on a straight line. YT cuts WX at P. Triangle ZWP covers ${a} cm². Find the area of triangle XPT.`,a,'cm²',
 `Join WY. WYT and WXT have common base WT and equal heights. Subtract WPT from both: WYP and XPT are equal in area. WYP and ZWP have common base WP and equal heights since YZ is parallel to WP. Therefore XPT covers ${a} cm².`,
 svg(366,207,'Z, W, T lie along the base. Y and X are the vertices above it. YT meets WX at P.',line(`M0 182L${d} 26H${b}L204 182H0 M204 182H${c}L${b} 26 M${d} 26L340 182 M0 182L${x} ${y}`).replace('<path ','<path transform="translate(10 0)" ')+labels([[11,201,'Z'],[211,201,'W'],[352,201,'T'],[d+7,19,'Y'],[b+15,19,'X'],[x+25,y+3,'P']])));
});
family(29,[[17,4],[23,5],[26,6]],(n,p)=>{
 const all=n*(n+1)/2+1,loss=p*(p-1)/2;
 return question(`An artist draws ${n} straight lines across a plane. A group of ${p} lines must all be parallel. What is the greatest possible number of regions?`,all-loss,'regions',
 `Without parallel lines, put each new crossing at a distinct point. The maximum is 1 + 1 + 2 + … + ${n} = ${all}. Each pair in the parallel group removes one crossing and one region. Subtract ${p} × ${p-1} ÷ 2 = ${loss} to get ${all-loss}.`);
});
family(30,[[31,'Red','Blue'],[34,'West','East'],[37,'May','February']],(hi,last,first)=>{
 const names=first==='Blue'?['Blue','Gold','Green','Red']:first==='East'?['East','North','South','West']:['Feb','Mar','Apr','May'];
 let bars='';
 for(let i=0;i<4;i++){
  const x=18+i*90,y=146-36*i;
  bars+=line(`M4 ${y}H358`)+shade(`M${x} 186V${y}h54V186Z`,'#c6b7f5')+labels([[x+27,y-9,names[i]]]);
 }
 return question(`The bottom of this sales chart is missing. The four bars account for all sales. If ${last} accounts for ${hi}%, what percentage comes from ${first}?`,50-hi,'%',
 `The bar heights rise in equal steps. The two outside shares therefore sum to the same as the two middle shares: half of 100%. The smallest is 50% − ${hi}% = ${50-hi}%.`,
 svg(364,192,'Only bar tops are visible. From left to right the four bars rise by equal steps: '+names.join(', ')+'.',bars+'<path fill="white" stroke="none" d="M0 173L57 181L134 169L209 182L295 171L364 179V192H0Z"/>'+line('M0 173L57 181L134 169L209 182L295 171L364 179')));
});
family(31,[[19,3],[29,4],[31,5]],(w,b)=>{
 const a=b*(w+1-b);
 return question(`An integer-sided rectangle is divided as shown. The bottom-left part S is a square. The top strip A and B has area ${w} cm² and the right strip B and C has area ${a} cm². Every length is a positive whole number of centimetres. Find the greatest possible area of S.`,(w-b)**2,'cm²',
 `The top area is prime, so the strip has height 1 and width ${w}. With right width r, the square has side ${w} − r, and the right strip has height ${w+1} − r. Find factors of ${a} adding to ${w+1}: ${b} and ${w+1-b}. Use the smaller width for the largest square. Its area is ${w-b}² = ${(w-b)**2} cm².`,
 svg(294,196,'A and B above S and C respectively, with a common vertical division.',line('M12 12H282V184H12Z M12 54H282 M142 12V184')+labels([[77,39,'A'],[214,39,'B'],[214,125,'C'],[77,125,'S']])));
});
family(32,[[2,7],[3,4],[3,6]],(k,n)=>{
 const a=k*n,b=n*(n+1)*k*k;
 let d=Math.floor(Math.sqrt(b));while(b%d)d--;
 const x=a+d,y=a+b/d;
 return question(`For positive whole numbers x and y satisfying the equation below, what is the least possible value of xy?<div class="nm-formula">(1 + ${frac(k,'x')})(1 + ${frac(k,'y')}) = 1 + ${frac(1,n)}</div>`,x*y,'',
 `Each factor is smaller than the target, so x and y exceed ${a}. Multiply through by ${n}xy: xy = ${a}(x + y) + ${n*k*k}. Adding ${a*a} to both sides after rearranging gives (x − ${a})(y − ${a}) = ${b}. Minimising xy means minimising x + y. The closest factors are ${d} and ${b/d}. This gives ${x} × ${y} = ${x*y}.`);
});
family(33,[[14,9,4,85],[16,11,6,73],[18,14,4,90]],(n,k,d,p)=>{
 const total=n*p+d*k;
 return question(`A pupil buys ${n} pens and pencils altogether for ${money(total)}. Both kinds are bought, with more pens than pencils. A pen costs ${d} cents more than a pencil. All prices are in whole cents. How many cents were spent on pens alone?`,k*(p+d),'cents',
 `Try pen counts from ${n/2+1} through ${n-1}. Subtract ${d} cents per pen from ${total} cents. Only ${k} pens leave a total divisible by ${n}, giving ${p} cents per pencil. Pens cost ${p+d} cents each, so ${k} pens cost ${k*(p+d)} cents.`);
});
family(34,[[1372],[2500],[3210]],n=>{
 const r=Math.floor((Math.sqrt(8*n+1)-1)/2),s=r*(r+1)/2;
 return question(`A machine prints one 1, then the block 10, then 100, then 1000 and so on, with one extra zero in each block. How many zeros are among the first ${n} digits?`,n-r-1,'zeros',
 `The first ${r} blocks use ${r} × ${r+1} ÷ 2 = ${s} digits. The next ${n-s} digits include one more 1. Subtract the ${r+1} ones from ${n} to get ${n-r-1} zeros.`);
});
family(35,[[14,16,21],[17,15,25],[18,21,32]],(a,b,r)=>{
 const n=Math.max(a,b,Math.ceil((a+b+r)/3));
 return question(`A ranger checks for rain each morning, afternoon and evening. There are ${r} rainy checks altogether, ${a} dry mornings and ${b} dry afternoons. Each rainy check counts separately. What is the fewest possible days of observations?`,n,'days',
 `At least ${r+a+b} checks are needed for all the wet periods and known dry ones. With three checks a day, round up to ${n} days. That gives ${n-a} wet mornings and ${n-b} wet afternoons. The remaining ${r-2*n+a+b} rainy checks fit in the evenings, so ${n} is achievable.`);
});
root.MochiNMOSPractice=forms;
if(typeof module!=='undefined'&&module.exports)module.exports=forms;
})(typeof window!=='undefined'?window:globalThis);
