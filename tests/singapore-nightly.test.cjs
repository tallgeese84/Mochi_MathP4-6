const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const P=require('../tools/nightly-publication.cjs'),V=require('../tools/verify-learning-source.cjs'),C=require('../nightly-plan-core'),M=require('../entrance-core'),S=require('../science-path-core');
const now=Date.parse('2026-12-04T19:00:00Z'),source='2026-12-03T11:22:58.336Z',zone='Asia/Singapore';
test('Singapore export → publisher → existing relay → tablet at 03:00 local, with stale cutoffs preserved',()=>{
 const subjects={maths:{focus:'Include the rest in average speed.',steps:[{kind:'practice',unit:'motion',phase:'guided',count:1}]},science:{focus:'Trace the current.',steps:[{kind:'practice',unit:'circuits',phase:'apply',count:1}]}};
 const b=Buffer.from(JSON.stringify({app:'Mochi learning',version:1,exported:source,source:{timeZone:zone},learningPlanReview:{timeZone:zone},entrance:{},sciencePath:{},learning:{}})),meta={id:'synthetic',parents:['test'],size:b.length,mimeType:'text/plain',modifiedTime:source},expected={student:'Euna',fileId:'synthetic',parentId:'test'};
 assert.equal(V.verify(b,meta,meta,expected,now).proof.bytes,b.length);
 const invalid=Buffer.from(b.toString().replaceAll(zone,'Invalid/Zone'));assert.throws(()=>V.verify(invalid,{...meta,size:invalid.length},{...meta,size:invalid.length},expected,now),/timezone/);
 const opts={student:'Euna',timeZone:zone,sourceExportedAt:source,subjects,validate:P.appValidator('Euna',zone),now},p=P.prepare(opts).plan;
 assert.deepEqual([p.timeZone,p.sessionDate,p.reviewedDate],[zone,'2026-12-05','2026-12-03']);assert(P.prepare({...opts,existing:p}).unchanged);assert.throws(()=>P.prepare({...opts,now:now+4*86400000}),/current enough/);
 const relay=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../tools/family-drive-mirror.gs'),'utf8'),relay);relay.validateNightlyPlan_(p);
 assert.deepEqual(C.validate(p,{maths:M,science:S},now),p);assert(C.usable(p,now));assert(!C.usable(p,Date.parse('2026-12-05T16:00:00Z')));
 assert.equal(P.windowFor(Date.parse('2026-12-05T12:00:00Z'),'Euna',zone).sessionDate,'2026-12-06');
 assert.equal(P.windowFor(now,'Hana').timeZone,'America/Chicago');assert.equal(P.windowFor(now,'Jonah').sessionDate,'2026-12-04');
});
