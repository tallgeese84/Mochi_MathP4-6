/* v7.20 A second worked method, the way it is taught in Singapore primary schools (units, comparing,
   working backwards), shown beside solutions that use an equation with a letter. It never changes a
   question: each method is rebuilt from the question's own numbers and is shown only if it reaches
   the same answer. */
(function(root){
'use strict';
const n=x=>Math.round(x*1e6)/1e6,whole=x=>Math.abs(x-Math.round(x))<1e-9,money=x=>'$'+(whole(x)?Math.round(x):n(x).toFixed(2));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function build(q){
 const p=q.params||{},t=q.text||'',kind=String(q.structure||'');
 if(q.unit==='relationships'){
  if(/is multiplied by \d+, then \d+ is added/.test(t)&&p.a&&p.b!=null){const result=p.a*p.x+p.b;
   return {name:'Work backwards',value:p.x,steps:[`Start from the result and undo the last step first: ${result} − ${p.b} = ${result-p.b}.`,`Then undo the multiplying: ${result-p.b} ÷ ${p.a} = ${p.x}.`,`The number is ${p.x}.`]};}
  const g=kind.endsWith('swap-height')?[p.gap1,p.gap2]:/swap places/.test(t)&&p.a&&p.b?[p.a,p.b]:null;
  if(g){const h=(g[0]+g[1])/2,what=/platform/.test(t)?'platform':'shelf';
   return {name:'Compare the two pictures',value:h,steps:[`First picture: the gap is the ${what} height and the height difference together, ${g[0]} cm.`,`Second picture: the gap is the ${what} height with the height difference taken away, ${g[1]} cm.`,`Put the two gaps together. The difference is added once and taken away once, so 2 ${what} heights = ${g[0]} + ${g[1]} = ${g[0]+g[1]} cm.`,`1 ${what} height = ${g[0]+g[1]} ÷ 2 = ${n(h)} cm.`]};}
 }
 if(q.unit==='percent'){
  if(/more junior members than senior members/.test(t)&&p.difference&&p.total){const extra=n(1.2*p.difference),rest=n(p.total-extra),one=n(rest/210),x=n(one*100);
   return {name:'Take away the extra group',value:x,steps:[`Split the juniors into a group the same size as the seniors, and ${p.difference} extra juniors.`,`The ${p.difference} extra juniors grow by 20%: 120% of ${p.difference} = ${extra}.`,`Take them away from the new total: ${p.total} − ${extra} = ${rest}.`,`What is left is 90% of the seniors and 120% of the seniors: 210% of the seniors = ${rest}.`,`1% = ${rest} ÷ 210 = ${one}, so 100% = ${x}. There were ${x} senior members.`]};}
  if(kind.endsWith('two-wholes')&&p.gap&&p.final&&/more children than adults/.test(t)&&/number of adults was \d+% lower and the number of children was \d+% higher/.test(t)){
   const up=100+p.pc,down=100-p.pa,extra=n(p.gap*up/100),rest=n(p.final-extra),one=n(rest/(up+down)),adults=n(one*100),children=adults+p.gap,total=n(p.ac*adults+p.cc*children);
   return {name:'Take away the extra group',value:total,steps:[`Split Saturday's children into a group the same size as the adults, and ${p.gap} extra children.`,`On Sunday the ${p.gap} extra children become ${up}% of ${p.gap} = ${extra}.`,`Take them away from Sunday's total: ${p.final} − ${extra} = ${rest}.`,`What is left is ${down}% of the adults and ${up}% of the adults: ${up+down}% of the adults = ${rest}.`,`1% = ${rest} ÷ ${up+down} = ${one}, so 100% = ${adults}. On Saturday there were ${adults} adults and ${adults} + ${p.gap} = ${children} children.`,`Money on Saturday = ${p.ac} × ${adults} + ${p.cc} × ${children} = ${money(total)}.`]};}
 }
 if(q.unit==='simultaneous'){
  let m=t.match(/^Two (\w+)s and three (\w+)s cost \$(\d+)\. Four \1s and one \2 cost \$(\d+)\. What is the price of one \1\?/);
  if(m){const [,A,B]=m,one=+m[3],two=+m[4],b=(2*one-two)/5,a=(one-3*b)/2;
   return {name:'Make one item the same, then compare',value:a,steps:[`Double the first purchase: 4 ${A}s and 6 ${B}s cost 2 × ${one} = $${2*one}.`,`The second purchase is 4 ${A}s and 1 ${B} for $${two}.`,`Both have 4 ${A}s. The first has 5 more ${B}s and costs ${2*one} − ${two} = $${2*one-two} more.`,`1 ${B} = ${2*one-two} ÷ 5 = ${money(b)}.`,`2 ${A}s = ${one} − 3 × ${n(b)} = $${n(one-3*b)}, so 1 ${A} costs ${money(a)}.`]};}
  m=t.match(/^Three (\w+)s and two (\w+)s cost \$(\d+)\. Two \1s and five \2s cost \$(\d+)\. What is the cost of four \1s and three \2s\?/);
  if(m){const [,A,B]=m,one=+m[3],two=+m[4],b=(3*two-2*one)/11,a=(one-2*b)/3;
   return {name:'Make one item the same, then compare',value:4*a+3*b,steps:[`Double the first purchase: 6 ${A}s and 4 ${B}s cost 2 × ${one} = $${2*one}.`,`Triple the second purchase: 6 ${A}s and 15 ${B}s cost 3 × ${two} = $${3*two}.`,`Both have 6 ${A}s. The second has 11 more ${B}s and costs ${3*two} − ${2*one} = $${3*two-2*one} more.`,`1 ${B} = ${3*two-2*one} ÷ 11 = ${money(b)}.`,`3 ${A}s = ${one} − 2 × ${n(b)} = $${n(one-2*b)}, so 1 ${A} costs ${money(a)}.`,`4 ${A}s and 3 ${B}s cost 4 × ${n(a)} + 3 × ${n(b)} = ${money(4*a+3*b)}.`]};}
  m=t.match(/^(\d+) years ago, an adult was 5 times a child’s age\. In \1 years, the adult will be 3 times the child’s age\. How old is the child now\?/);
  if(m){const y=+m[1],unit=2*y;
   return {name:'Units: the age difference never changes',value:unit+y,steps:[`${y} years ago: child = 1 unit, adult = 5 units. The difference is 4 units.`,`In ${y} years: child = 1 part, adult = 3 parts. The difference is 2 parts.`,`The difference in their ages stays the same, so 2 parts = 4 units and 1 part = 2 units.`,`From 1 unit to 2 units the child grows by 1 unit, and that takes ${y} + ${y} = ${2*y} years. So 1 unit = ${unit} years.`,`${y} years ago the child was ${unit}. Now the child is ${unit} + ${y} = ${unit+y} years old.`]};}
 }
 return null;
}
/* Only methods that reach the question's own answer are offered. */
function alt(q){
 if(!q||typeof q.answer!=='number')return null;let m=null;try{m=build(q);}catch(_){m=null;}
 if(!m||!Number.isFinite(m.value)||Math.abs(m.value-q.answer)>1e-6||m.steps.some(s=>/NaN|undefined|Infinity/.test(s)))return null;
 return {name:m.name,steps:m.steps};
}
function html(q){const m=alt(q);if(!m)return '';
 return `<details class="ep-school-way" open><summary>Another way: ${esc(m.name.toLowerCase())}</summary><ol>${m.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="ep-note">This is the kind of working taught in school, with no letters. Both ways are correct. Use the one you can explain.</p></details>`;}
root.MochiSchoolWay={alt,html};
if(typeof module!=='undefined')module.exports=root.MochiSchoolWay;
})(typeof globalThis!=='undefined'?globalThis:this);
