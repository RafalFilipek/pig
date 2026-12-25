// node web/voice-check.mjs: the dance tune goes on while Dendi talks. Once it did not: her line cut it off.
import fs from "node:fs";import assert from "node:assert";
const made=[];const param=()=>({value:0,setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
const node=o=>({gain:param(),frequency:param(),threshold:param(),ratio:param(),to:[],connect(d){this.to.push(d);return d},disconnect(){this.to=[]},...o});
const ac={state:"running",currentTime:1,destination:node(),createGain:()=>node(),createBiquadFilter:()=>node(),createDynamicsCompressor:()=>node(),decodeAudioData:async()=>({duration:2}),
  createBufferSource(){const n=node({start(_,at=0){n.on=true;n.at=at},stop(){n.on=false}});made.push(n);return n}};
globalThis.window=globalThis;globalThis.fetch=async f=>({ok:true,json:async()=>({dance_1:"a",name_3:"b"}),arrayBuffer:async()=>0});
globalThis.AudioBuffer=class{constructor(o){this.duration=o.length/48000}copyToChannel(){}};
globalThis.Worker=class{postMessage(q){if(q.id)setTimeout(()=>this.onmessage({data:{id:q.id,x:new Float32Array(48000*12)}}))}};
(0,eval)(fs.readFileSync(new URL("voice.js",import.meta.url),"utf8"));
const V=DendiVoice();V.open(ac);V.core(new Uint8Array());await new Promise(r=>setTimeout(r,60));
V.tuneFor(10,0);const tune=made.at(-1),way=tune.to[0];assert(tune.on&&way.to.length,"the dance has a tune");
assert(V.say("dance"),"she says a line");V.clip(24);V.tuneFor(10,1);assert(tune.on&&tune.to.length&&way.to.length&&way.gain.value>.2,"her line does not cut the tune off");
V.quiet();V.tuneFor(10,2);assert(tune.on&&way.gain.value>.7,"it is loud again after the line");
V.tunes=false;V.tuneFor(10,3);assert(tune.on,"the button of the background music leaves it alone");
V.duck(true);V.tuneFor(10,4);assert(way.gain.value<.3,"quieter while somebody speaks");V.duck(false);V.tuneFor(10,5);assert(way.gain.value>.7,"and back");
V.tuneFor(0,0);assert(!tune.on,"it ends with the dance");
ac.state="suspended";V.tuneFor(10,0);ac.state="running";V.tuneFor(10,4);assert(made.at(-1).on&&made.at(-1).at===4,"allowed late, it joins in where the dance is");
console.log("voice ok");process.exit();
