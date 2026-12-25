import fs from "node:fs";import {ear,pad,wav,W} from "./hear.mjs";
const h=await ear(),e=h.e;const{instance:{exports:s}}=await WebAssembly.instantiate(fs.readFileSync("../out/pig.wasm"),{});s.memory.grow(60);const O=0x100000,N=48000*13;
const to16=x=>Float32Array.from({length:x.length/3|0},(_,i)=>(x[i*3]+x[i*3+1]+x[i*3+2])/3);
const song=(t,bars,seed)=>{const st=s.sound_beat(t),f=new Float32Array(st*bars+96000);for(let b=0;b<bars;b++){const n=s.sound_bar(t,b,seed,O,N),x=new Float32Array(s.memory.buffer,O,n);for(let i=0;i<n;i++)f[b*st+i]+=x[i]}return to16(f)};
const clip=c=>{const n=s.sound_clip(c,O,N);return to16(new Float32Array(s.memory.buffer,O,n).slice())};
const rms=x=>Math.sqrt(x.reduce((a,v)=>a+v*v,0)/x.length),mul=(x,g)=>x.map(v=>v*g);
h.feed(new Float32Array(16000));W.forEach((w,i)=>["t0","t1","t2"].forEach((t,k)=>{h.feed(pad(wav(`words/${w}_${t}.wav`)),.5);e.ear_learn(h.E,i+1,0,k)}));
const over=(x,gain,bg,at,delay,ref)=>{const out=[],S=0xa8000,Q=0xa9000;for(let i=0;i+320<=x.length;i+=320){const b=new Float32Array(e.memory.buffer,S,320),o=new Float32Array(e.memory.buffer,Q,320);for(let j=0;j<320;j++){b[j]=x[i+j]*gain+(bg?bg[(at+i+j-delay+bg.length)%bg.length]:0)+(Math.random()-.5)*.001;o[j]=bg?ref[(at+i+j)%ref.length]:0}const g=e.ear_hear_over(h.E,S,320,Q,320);if(g)out.push([g])}return out};
const T0=song(0,60,11),T1=song(1,60,12),T2=song(2,30,13),D=clip(10);
console.log("speech rms at normal",(rms(wav("words/name_a.wav"))*.5).toFixed(3),"music rms as played",(rms(T0)*.34).toFixed(4),"dance as played",(rms(D)*.42).toFixed(4));
function rate(words,bg,gain,wary,ref=bg,delay=1600,settle=96000){let ok=0,wrong=0,n=0;e.ear_deafen(h.E);e.ear_wary(h.E,wary);if(bg)over(new Float32Array(settle),1,bg,0,delay,ref);let at=settle;
 for(const w of words)for(const t of"abcde"){const x=pad(wav(`words/${w}_${t}.wav`),12000,9000);const r=over(x,gain,bg,at,delay,ref).filter(v=>v[0]>1);at+=x.length;n++;if(r.length===1&&r[0][0]===W.indexOf(w)+2)ok++;else if(r.length)wrong++}return`${ok}/${n}${wrong?" wrong "+wrong:""}`}
for(const gain of[.5,.12]){console.log("--- voice",gain===.5?"normal":"quiet (12 dB lower)");console.log("silence        name",rate(["name"],null,gain,0),"commands",rate(W.slice(1),null,gain,0));
 for(const[db,g]of[[0,1],[-10,.316],[-20,.1]])for(const[n,bg,lv]of[["calm",T0,.34],["happy",T1,.34],["dance",D,.75]])console.log(`leak ${db} dB ${n}`.padEnd(20),"name",rate(["name"],mul(bg,lv*g),gain,n==="dance"?1:0,mul(bg,lv)),n==="dance"?"":"| commands with ducked music "+rate(W.slice(1),mul(bg,lv*g*.12),gain,0,mul(bg,lv*.12)))}
// false triggers: only our own sounds
let mins=0,hits=[];const listen=(x,name,wary)=>{e.ear_wary(h.E,wary);mins+=x.length/16000/60;for(const r of over(new Float32Array(x.length),1,x,0,1600,mul(x,1/lk)))hits.push(name+":"+(r[0]>1?W[r[0]-2]:"unknown word"))};
let lk=1;for(const g of[1,.3]){lk=g;for(const[n,x,l]of[["calm",T0,.34],["happy",T1,.34],["night",T2,.34],["dance",D,.75]])listen(mul(x,l*g),n,n==="dance"?1:0);for(let c=2;c<36;c++){const x=clip(c);if(x.length)listen(pad(mul(x,.42*g)),"sound "+c,1)}
 for(const f of fs.readdirSync("cl16"))if(!/^(say_|joy_1|first_name)/.test(f))listen(pad(mul(wav("cl16/"+f),.67*g)),f.replace(".wav",""),1)}
console.log("false triggers in",mins.toFixed(1),"min:",hits.filter(x=>!/unknown/.test(x)).length,hits.filter(x=>!/unknown/.test(x)).join(" "),"| heard as some unknown word:",hits.filter(x=>/unknown/.test(x)).length);
