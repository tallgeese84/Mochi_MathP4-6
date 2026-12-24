const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
// Guards family sync, cloud backup, the Drive mirror and the progress-review export.
// v7.7.3 adds allowlisted error tags only; upload/auth/merge semantics remain pinned.
// App transports remain pinned; the archived v7.7 relay is kept as a negative control.
// The downloadable relay now serves the whole family; its upload baseline is checked below.
// If one must change, update its hash deliberately
// and confirm existing tablets can still read and merge the data they already hold.
// v7.12 deliberately adds one optional top-level key, `contest` (merged by sprint id, exported with a review);
// tests/contest-sprint.test.cjs checks that states without it, and older tablets, merge unchanged.
// v7.13 adds optional learningGoals and its review summary.
// tests/learning-goals-integration.test.cjs exercises missing-key sync, deduplicated
// awards/payments, private exports, older backup imports and reset preservation.
// v7.13.1 keeps the Firebase schema and changes checkpoint and response handling.
// Two-device behavior and backup compatibility are exercised in cloud-sync.test.cjs.
// v7.21 keeps the exact backup, endpoint and secret envelope. Only the client
// delivery policy changes. tablet-day.test.cjs exercises ack/retry, and the
// original relay, review builder and Firebase merge/storage pins are unchanged.
// v7.22 added the Chinese merge, changed-event listener and review summary.
// These pins include exactly those three additions. The v7.24 oral exercises
// use the existing report path and keep recordings and transcripts out of it.
// v7.28 adds optional NMOS work and summary only. tests/nmos.test.cjs
// checks older states, merge, expiry, grading and private review boundaries.
// v7.30 adds the separate, optional SMO state and review. tests/nmos.test.cjs
// also checks isolation between the two papers when restoring and syncing.
// v7.31 adds the optional daily Olympiad sequence. olympiad-daily.test.cjs
// checks missing-key, two-device and private review compatibility.
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const FROZEN={
 'cloud-sync.js':'be0ae27bdfedbbc1a752c02c89b2e4e9064f98f002a71dca7f844584ce6d0fc8',
 'cloud-backup.js':'a8237588bb7c0e9e0df0196d146b0c78e7fd471a7d00f399775be9c80c7532a8',
 'drive-mirror.js':'f4247f1bd82300fb7ade2f21e515a860ac4e76addec95e74020bf9daa98f122e',
 'learning-review.js':'bbd8354e9e6762c55b659081afb3dcafec965421e078489f55b8bf8f909bdf56',
 'network.js':'9295381b7ad29d88db6c310a9b95565240ab49815711a99e2e3a62a33ca794e3',
 'tools/family-relay-tests/euna-only-v7.7.0.gs':'28722d9d45aaec8e3853f8af09efefbbe5d5062746306391089fa2164b4d967e'
};
test('sync/backup remain frozen; v7.7 read-only integration changes are pinned',()=>{
 for(const [f,h] of Object.entries(FROZEN))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex'),h,f+' changed');
});
test('saved-state and sync identifiers are unchanged',()=>{
 assert.match(read('app.js'),/const KEY = 'mochi-tutor-v1';/);
 assert.match(read('cloud-sync.js'),/CONFIG_KEY='cubs_sync', META_KEY='mochi_cloud_meta_v1', DEVICE_KEY='mochi_cloud_device_v1', APP='mochi-math-p4-6'/);
 assert.match(read('cloud-sync.js'),/schema:1,app:APP,student:'Euna'/);
 assert.match(read('learning-review.js'),/data\.review=\{schema:1,/);
});

test('Mochi relay download matches the tested family relay and preserves its upload code',()=>{
 const s=read('tools/mochi-drive-mirror.gs'),family=read('tools/family-drive-mirror.gs'),original=read('tools/family-relay-tests/family-original.gs');
 assert.equal(s,family,'Mochi download must expose the same verified three-child relay');
 const start=original.indexOf('  var b=body.backup'),helpers=original.indexOf('function validateHana_');
 assert(start>=0&&helpers>start,'Original family upload baseline must be present');
 assert(s.includes(original.slice(start,helpers)),'Original upload dispatch and writes changed');
 assert(s.includes(original.slice(helpers)),'Original validators, merge, upsert and snapshot helpers changed');
});
