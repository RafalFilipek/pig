import {open} from "./cdp.mjs";
const [w,h,tag]=(process.argv[2]||"390,844,phone").split(",");
const b=await open("http://127.0.0.1:8138/#test",{w:+w,h:+h,flags:["--autoplay-policy=no-user-gesture-required"]});const t0=Date.now();
const until=async(x,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){if(await b.ev(x))return true;await b.sleep(40)}console.log("TIMEOUT",x,await b.ev("document.getElementById('mood').textContent+' '+document.getElementById('sign').dataset.s+' '+TEST.state+' mic '+TEST.mic+' '+document.getElementById('hint').textContent"));return false};
const shot=n=>b.shot(`shots/${tag}-${n}.png`),mood=m=>until(`document.getElementById('mood').textContent===${JSON.stringify(m)}`),W=["name","dance","come","jump","flip","face","eat","wake","bed"];
await until("!!window.TEST");await b.sleep(400);if(!process.argv[4])await shot("01-off");
await b.ev("document.getElementById('teach').click()");await until("TEST.lesson");await b.sleep(300);await shot("02-lesson-ready");
const full=process.argv[3]!=="quick";
for(let i=0;i<9;i++)for(let k=0;k<3;k++){ if(full&&i===0||0){
  await b.ev("rec.click()");if(k===0){await b.sleep(200);await shot("03-lesson-asks")}
  await until("rec.dataset.s==='rec'");await b.ev(`SAY("${W[i]}_t${k}")`);if(k===0){await b.sleep(350);await shot("04-lesson-speaks")}
  await until("TEST.state==='heard'");if(k===0){await b.sleep(200);await shot("05-lesson-judge")}
  await b.ev("ok.click()");await b.sleep(500);if(k===1)await shot("06-lesson-stars");if(k===2){await b.sleep(400);await shot("07-lesson-learned")}
 } else { // the same path into the core, without waiting for her to ask
  await b.ev(`(async()=>{const r=await fetch("words/${W[i]}_t${k}.wav");const a=new OfflineAudioContext(1,16000,16000),d=(await a.decodeAudioData(await r.arrayBuffer())).getChannelData(0),x=new Float32Array(17600+d.length);x.set(d.map(v=>v*.5),8000);const c=TEST.core;for(let j=0;j+320<=x.length;j+=320){new Float32Array(c.memory.buffer,0xa8000,320).set(x.subarray(j,j+320).map(v=>v+(Math.random()-.5)*.001));c.ear_hear(65536,0xa8000,320)}c.ear_learn(65536,${i+1},0,${k})})()`)}}
await b.ev("document.getElementById('close').click()");await b.sleep(600);await until("TEST.hearing");await b.sleep(500);;
const word=async(w,v="a")=>{await b.ev(`SAY("${w}_${v}")`)};


await b.ev("LEAK(TEST.V.all.context,TEST.V.all,.4)");await until("TEST.hearing");await b.sleep(5000);
console.log("music now:",await b.ev("TEST.V.tune"));
const say=async(n)=>{const t=Date.now();await word("name",n);const ok=await until(`document.getElementById("mood").textContent==="Słucha Cię"`,4000);return ok?(Date.now()-t)+" ms":"MISSED"};
const go=async(p,m)=>{await b.ev(`document.querySelector('[data-p=${p}]').click()`);await until(`document.getElementById("mood").textContent===${JSON.stringify(m)}`,4000)};
for(const n of["a","b","c"]){await go("dance","Tańczy!");await b.sleep(3500);console.log("name over the dance:",await say(n));await b.sleep(400)}
for(const n of["d","e"]){await go("come","Idzie!");await b.sleep(2600);console.log("name while walking, happy music "+await b.ev("TEST.V.tune")+":",await say(n));await b.sleep(400)}
await until(`document.getElementById("mood").textContent==="Dendi"`,12000);await b.sleep(600);let bad=0;for(let i=0;i<60;i++){await b.sleep(200);if(await b.ev(`document.getElementById("mood").textContent==="Słucha Cię"`))bad++}console.log("12 s of only music: false calls",bad);
await b.ev("document.getElementById('teach').click()");await b.sleep(900);console.log("music in the lesson:",await b.ev("TEST.V.tune"));
console.log(tag,((Date.now()-t0)/1000).toFixed(0)+" s",b.logs.filter(l=>/EXC|error|NETFAIL|net [45]/.test(l)).join("\n"));b.close();
