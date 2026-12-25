// Teach the served (old) core, store its memory as the old page did, and open the new page with it.
import fs from "node:fs";import {open} from "./cdp.mjs";import {wav,pad} from "./hear.mjs";
const {instance:{exports:o}}=await WebAssembly.instantiate(fs.readFileSync(process.env.OLD_WASM||"../out/pig.wasm"),{});o.memory.grow(20);
const E=65536,S=0xa8000,feed=x=>{for(let i=0;i+320<=x.length;i+=320){new Float32Array(o.memory.buffer,S,320).set(x.subarray(i,i+320).map(v=>v*.5+(Math.random()-.5)*.001));o.ear_hear(E,S,320)}};
feed(new Float32Array(16000));["name","dance","come"].forEach((w,i)=>{for(let k=0;k<3;k++){feed(pad(wav(`words/${w}_t${k}.wav`)));o.ear_learn(E,i+1,0,k)}});
const mem=Buffer.from(o.memory.buffer,E,54*10412).toString("base64");fs.writeFileSync("site/old.txt",mem);
const b=await open("http://127.0.0.1:8138/old.txt",{w:390,h:844,flags:["--autoplay-policy=no-user-gesture-required"]});await b.sleep(400);
await b.ev(`fetch("old.txt").then(r=>r.text()).then(t=>localStorage.setItem("dendi-ear-3",t))`);await b.send("Page.navigate",{url:"http://127.0.0.1:8138/#test"});
const until=async(x,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await b.ev(x))return true;await b.sleep(40)}return false},mood=m=>until(`document.getElementById("mood").textContent===${JSON.stringify(m)}`);
await until("!!window.TEST");await b.sleep(600);console.log("old copy kept:",await b.ev(`localStorage.getItem("dendi-ear-3").length`)===mem.length);
await b.ev(`document.getElementById("mic").click()`);console.log("mic goes on without a new lesson:",await until("TEST.hearing"),!(await b.ev("TEST.lesson")));await b.sleep(500);
for(const [n,c,m] of [["a","dance_a","Tańczy!"],["b","come_b","Idzie!"]]){await until("TEST.hearing");await b.sleep(300);await b.ev(`SAY("name_${n}")`);const r=await mood("Słucha Cię");await until("TEST.hearing");await b.sleep(400);await b.ev(`SAY("${c}")`);console.log("name",r,c,await mood(m));await b.sleep(3500)}
console.log(b.logs.filter(l=>/EXC|error/.test(l)).join("\n"));b.close();
