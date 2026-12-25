import {open} from "./cdp.mjs";
const [w,h,tag]=(process.argv[2]||"390,844,phone").split(",");
const b=await open("http://127.0.0.1:8138/#test",{w:+w,h:+h,flags:["--autoplay-policy=no-user-gesture-required"]});const t0=Date.now();
const until=async(x,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){if(await b.ev(x))return true;await b.sleep(40)}console.log("TIMEOUT",x,await b.ev("document.getElementById('mood').textContent+' '+document.getElementById('sign').dataset.s+' '+TEST.state+' mic '+TEST.mic+' '+document.getElementById('hint').textContent"));return false};
const shot=n=>b.shot(`shots/${tag}-${n}.png`),mood=m=>until(`document.getElementById('mood').textContent===${JSON.stringify(m)}`),W=["name","dance","come","jump","flip","face","eat","wake","bed"];
await until("!!window.TEST");await b.sleep(400);
await b.ev("document.getElementById('teach').click()");await until("TEST.lesson");await b.sleep(300);await shot("02-lesson-ready");
const full=process.argv[3]!=="quick";
for(let i=0;i<1;i++)for(let k=0;k<3;k++){ if(full&&i===0||0){
  await b.ev("rec.click()");if(k===0){await b.sleep(200);await shot("03-lesson-asks")}
  await until("rec.dataset.s==='rec'");await b.ev(`SAY("${W[i]}_t${k}")`);if(k===0){await b.sleep(350);await shot("04-lesson-speaks")}
  await until("TEST.state==='heard'");if(k===0){await b.sleep(200);await shot("05-lesson-judge")}
  await b.ev("ok.click()");await b.sleep(500);if(k===1)await shot("06-lesson-stars");if(k===2){await b.sleep(400);await shot("07-lesson-learned")}
 } else { // the same path into the core, without waiting for her to ask
  await b.ev(`(async()=>{const r=await fetch("words/${W[i]}_t${k}.wav");const a=new OfflineAudioContext(1,16000,16000),d=(await a.decodeAudioData(await r.arrayBuffer())).getChannelData(0),x=new Float32Array(17600+d.length);x.set(d.map(v=>v*.5),8000);const c=TEST.core;for(let j=0;j+320<=x.length;j+=320){new Float32Array(c.memory.buffer,0xa8000,320).set(x.subarray(j,j+320).map(v=>v+(Math.random()-.5)*.001));c.ear_hear(65536,0xa8000,320)}c.ear_learn(65536,${i+1},0,${k})})()`)}}
console.log(tag,((Date.now()-t0)/1000).toFixed(0)+" s",b.logs.filter(l=>/EXC|error|NETFAIL|net [45]/.test(l)).join("\n"));b.close();
