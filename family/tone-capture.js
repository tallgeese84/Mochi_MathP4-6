// No audio output. Stop collecting even if the main thread sleeps.
class SyllableInput extends AudioWorkletProcessor {
 constructor(){super();this.left=Math.ceil(sampleRate*3);}
 process(inputs){
  const x=inputs[0]?.[0];
  if(x&&this.left>0){const p=x.slice();this.port.postMessage(p,[p.buffer]);}
  this.left-=x?.length||128;
  if(this.left<=0){this.port.postMessage(null);return false;}
  return true;
 }
}
registerProcessor('syllable-input',SyllableInput);
