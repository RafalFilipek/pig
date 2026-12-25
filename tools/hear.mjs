// Offline: teach the wasm ear and count hits, with an optional background and level.
import fs from "node:fs";
export const W=["name","dance","come","jump","flip","face","eat","wake","bed"];
export const wav=f=>{const b=fs.readFileSync(f);let o=12;while(b.toString("latin1",o,o+4)!=="data")o+=8+b.readUInt32LE(o+4);const n=b.readUInt32LE(o+4)/2;return Float32Array.from({length:Math.min(n,(b.length-o-8)/2|0)},(_,i)=>b.readInt16LE(o+8+i*2)/32768)};
export async function ear(){const{instance:{exports:e}}=await WebAssembly.instantiate(fs.readFileSync("../out/pig.wasm"),{});e.memory.grow(20);const E=65536,S=0xa8000;let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647-.5;
 return{e,E,feed(x,gain=1,bg=null,at=0,noise=.001){const out=[];const n=x.length;for(let i=0;i+320<=n;i+=320){const b=new Float32Array(e.memory.buffer,S,320);for(let j=0;j<320;j++)b[j]=x[i+j]*gain+(bg?bg[(at+i+j)%bg.length]:0)+rnd()*noise;const g=e.ear_hear(E,S,320);if(g)out.push([g,i/16000,e.ear_score(E)&65535,e.ear_score(E)>>>16])}return out}}}
export const pad=(w,a=8000,b=8000)=>{const x=new Float32Array(a+w.length+b);x.set(w,a);return x};
if(process.argv[1].endsWith("hear.mjs")){const h=await ear();h.feed(new Float32Array(16000));
 W.forEach((w,i)=>["t0","t1","t2"].forEach((t,k)=>{const g=h.feed(pad(wav(`words/${w}_${t}.wav`)),.5);if(g.length!==1)console.log("teach",w,t,g.length,"pieces");h.e.ear_learn(h.E,i+1,0,k)}));
 for(const wary of[0,1]){h.e.ear_wary(h.E,wary);let ok=0,n=0,wrong=0;const miss=[];W.forEach((w,i)=>["a","b","c","d","e"].forEach(t=>{for(const g of[.5,.12]){n++;const r=h.feed(pad(wav(`words/${w}_${t}.wav`)),g);const hit=r.filter(v=>v[0]>1);if(hit.length===1&&hit[0][0]===i+2)ok++;else{if(hit.length)wrong++;miss.push(w+t+g+":"+r.map(v=>v[0]+"/"+v[2]+"/"+v[3]))}}}));console.log("wary",wary,"right",ok+"/"+n,"wrong",wrong,miss.slice(0,12).join(" "))}}
