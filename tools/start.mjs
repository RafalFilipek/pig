// The name in the first seconds of the dance: her line and the tune play. Offsets, leaks, fresh and settled ears.
import fs from "node:fs";import {pad,wav,W} from "./hear.mjs";
const WASM=process.argv[2]||"../out/pig.wasm";const bytes=fs.readFileSync(WASM);
const mk=async()=>{const{instance:{exports:e}}=await WebAssembly.instantiate(bytes,{});e.memory.grow(60);return e};
const s=await mk(),O=0x100000;const to16=x=>Float32Array.from({length:x.length/3|0},(_,i)=>(x[i*3]+x[i*3+1]+x[i*3+2])/3);
const clip=c=>{const n=s.sound_clip(c,O,48000*13);return to16(new Float32Array(s.memory.buffer,O,n).slice())};const D=clip(10);
const beat=s.sound_beat(0),song=new Float32Array(beat*8+96000);for(let b=0;b<8;b++){const n=s.sound_bar(0,b,11,O,48000*13),x=new Float32Array(s.memory.buffer,O,n);for(let i=0;i<n;i++)song[b*beat+i]+=x[i]}const calm=to16(song).map(v=>v*.34);
const E=65536,S=0xa8000,Q=0xa9000,e=await mk();const taught=(()=>{const q=(x,g)=>{for(let i=0;i+320<=x.length;i+=320){const b=new Float32Array(e.memory.buffer,S,320);for(let j=0;j<320;j++)b[j]=x[i+j]*g+(Math.random()-.5)*.001;e.ear_hear(E,S,320)}};q(new Float32Array(16000),1);W.forEach((w,i)=>["t0","t1","t2"].forEach((t,k)=>{q(pad(wav(`words/${w}_${t}.wav`)),.5);e.ear_learn(E,i+1,0,k)}));return new Uint8Array(e.memory.buffer).slice(0,0xa0000)})();
const lines=["dance_1","dance_2"].map(f=>wav("cl16/"+f+".wav"));
function own(line,settle){const n=settle*16000+16000*6,x=new Float32Array(n),a=settle*16000;for(let i=0;i<a;i++)x[i]=calm[i%calm.length];
  for(let i=0;i<16000*6;i++){const t=i<line.length;x[a+i]+=(D[i]||0)*.75*(t?.4:1)+(t?line[i]*.67:0)}return x}
export const run=(g,leak,settle,off,name,line,wary=1)=>{new Uint8Array(e.memory.buffer).set(taught);const ow=own(lines[line],settle),x=wav(`words/name_${name}.wav`),at=(settle+off)*16000|0,hits=[],delay=1600;
  for(let i=0;i+320<=ow.length;i+=320){const b=new Float32Array(e.memory.buffer,S,320),o=new Float32Array(e.memory.buffer,Q,320);for(let j=0;j<320;j++){const k=i+j;b[j]=(x[k-at]||0)*g+(k>=delay?ow[k-delay]*leak:0)+(Math.random()-.5)*.001;o[j]=ow[k]}
    e.ear_wary(E,i>=settle*16000?wary:0);const r=e.ear_hear_over(E,S,320,Q,320);if(r>1)hits.push([r,(i/16000-settle-off).toFixed(2)]);else if(r)hits.push([1,(i/16000-settle-off).toFixed(2),e.ear_score(E)&65535,e.ear_score(E)>>>16])}return hits};
if(process.argv[1].endsWith("start.mjs")){console.log("line lengths",lines.map(l=>(l.length/16000).toFixed(2)).join());
 for(const settle of[1,8])for(const[n,leak]of[["none",0],["-20dB",.1],["-10dB",.316],["0dB",1]]){const o=[];for(const off of[0,.4,.8,1.2,1.6,2,2.5,3]){let ok=0,wr=0;for(const l of[0,1])for(const t of"abcde"){const h=run(.5,leak,settle,off,t,l);if(h.some(v=>v[0]===2))ok++;if(h.some(v=>v[0]>2))wr++}o.push(off+"s "+ok+(wr?"!"+wr:""))}console.log("settled",settle+"s","leak",n.padEnd(6),"of 10:",o.join(" | "))}}
