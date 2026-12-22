const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');

function harness(supported = true) {
  const calls = [], track = {kind:'audio'}, stream = {getAudioTracks: () => [track]};
  class Recognizer {
    start(input) { this.input = input; calls.push(this); this.onstart(); }
    partial(...words) { this.onresult({results: words.map(transcript => [{transcript}])}); }
    stop() { this.stopped = true; this.onend(); }
    abort() { this.aborted = true; }
  }
  const window = supported ? {webkitSpeechRecognition:Recognizer} : {};
  vm.runInNewContext(read('family/decode.js'), {window, setTimeout, clearTimeout});
  const decoder = window.HuawenDecode({root:{}});
  function mount(index) {
    const fields = {'input':supported ? {} : null,'textarea':{},'.decodeStatus':{},'.decodeLabel':{},'.decodeHelp':{}};
    decoder.mount({querySelector:k => fields[k]}, index);
    return {box:fields.textarea,toggle:fields.input,label:fields['.decodeLabel'],status:fields['.decodeStatus']};
  }
  return {calls,track,stream,decoder,mount};
}

test('recording defaults to no speech service, Mandarin opt-in uses the same track and revised partials replace earlier words', () => {
  const {calls,track,stream,decoder,mount} = harness();
  const {box,toggle,label} = mount(4);
  assert.equal(toggle.checked,false);
  assert.equal(label.hidden,true);
  decoder.start(4,stream);
  decoder.stop(4);
  assert.equal(calls.length,0);
  toggle.checked=true;
  toggle.onchange();
  decoder.start(4,stream);
  const [r] = calls;
  assert.equal(r.input,track);
  assert.equal(r.lang,'zh-CN');
  r.partial('我');
  r.partial('我先','洗手');
  decoder.stop(4);
  assert.equal(r.stopped,true);
  assert.equal(box.value,'我先洗手');
  assert.equal(box.readOnly,false);
  box.value='我先喝水';
  box.oninput();
  r.partial('迟来的结果');
  assert.equal(mount(4).box.value,'我先喝水');
  assert.equal(mount(5).box.value,'');
  decoder.start(5,stream);
  decoder.release();
  assert.equal(calls[1].aborted,true);
  decoder.start(5,stream);
  assert.equal(calls.length,2);
});

test('an unavailable speech service still allows manual correction or keyboard dictation', () => {
  const {calls,stream,decoder,mount} = harness(false);
  const {box,label} = mount(1);
  assert.equal(label.hidden,false);
  decoder.start(1,stream);
  decoder.stop(1);
  assert.equal(calls.length,0);
  assert.equal(box.readOnly,false);
  box.value='妈妈';
  box.oninput();
  assert.equal(mount(1).box.value,'妈妈');
  decoder.discard(1);
  assert.equal(mount(1).box.value,'');
  decoder.release();
});

test('oral scripts precede the classroom, with matching versions for offline use and a direct launch link', () => {
  const html=read('index.html'), sw=read('sw.js');
  const classroom = html.match(/family\/chinese\.js\?v=(\d+)/);
  for (const name of ['decode','oral','pinyin','chinese']) {
    const asset = 'family/' + name + '.js?v=' + classroom[1];
    assert.ok(sw.includes('./' + asset));
    if (['decode','oral'].includes(name)) assert.ok(html.includes(asset) && html.indexOf(asset)<classroom.index);
  }
  assert.ok(read('today-ui.js').includes('FamilyChinese.openOral()'));
});

test('review uses plain counter snapshots and a new device can recover a placement without private voice data', () => {
  const level = require('../family/level-core.js');
  const window = {addEventListener(){},MochiChineseLevel:level,MochiLevelUI(){}};
  const document = {currentScript:{dataset:{student:'euna'},src:'https://mochi.test/family/chinese.js?v=4'},
    querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},dispatchEvent(){}};
  let answers='', q;
  while ((q=level.replay('A',answers).next)) answers+=q.skill==='write'?'N':'1';
  const state = {unit:'5.1',chars:{'一':{n:12}},drafts:{'5.1':'private draft'},oralHistory:[{form:'B',ratings:[1,null,null,null]}]};
  const localStorage = {getItem:()=>JSON.stringify(state),setItem(){}};
  vm.runInNewContext(read('family/chinese.js'), {window,document,localStorage,URL,Event,setInterval(){}});
  const family = window.FamilyChinese;
  family.accept({v:1,kid:'euna',at:9,unit:'5.1',levelRuns:[{v:1,form:'A',at:8,started:2,answers}]});
  const report=family.report();
  assert.equal(report.currentUnit,'1.1');
  assert.equal(report.oralHistory[0].ratings[0],1);
  report.characters['一'].n=50;
  assert.equal(family.report().characters['一'].n,12);
  assert.equal(family.cloud().oralHistory,undefined);
  assert.doesNotMatch(JSON.stringify(report),/private draft|transcript|blob:/);
});
