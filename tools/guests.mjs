// Pictures of the surprises next to Dendi, with the clock in our hands: tools/run.sh node guests.mjs [width,height] [number ...]
import {open} from "./cdp.mjs";const[w,h]=(process.argv[2]||"760,640").split(",").map(Number),only=process.argv.slice(3).map(Number);
const AT={1:3.5,2:4,3:4,7:.9,8:4.5,9:9,10:6.5,11:3.4,12:6.3,13:2.5,14:2.6,15:6,16:3.2},NIGHT=[7,13,14,15,16];
const b=await open("about:blank",{w,h});await b.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.MUTE=1;for(const k of["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"]){const f=WebGL2RenderingContext.prototype[k];WebGL2RenderingContext.prototype[k]=function(...a){if(!window.MUTE)f.apply(this,a)}}
window.NOW=null;{const n=performance.now.bind(performance);performance.now=()=>window.NOW??n()}window.requestAnimationFrame=f=>window.HOLD?0:setTimeout(()=>f(performance.now()),16)`});
await b.send("Page.navigate",{url:"http://127.0.0.1:8138/#test"});for(let i=0;i<300&&!(await b.ev("!!window.TEST").catch(()=>0));i++)await b.sleep(100);await b.sleep(1500);await b.ev("window.HOLD=true;TEST.D.quality('full')");
for(const k in AT){if(only.length&&!only.includes(+k))continue;const night=NIGHT.includes(+k);
  await b.ev(`(()=>{window.MUTE=1;NOW??=1e6;const D=TEST.D,S=TEST.S,n=Math.round(${AT[k]}*25);D.hand(null);const go=t=>{NOW+=40;S.draw(${k}|t<<16,.04);D.draw({mood:${night?9:0},t:400+t,legs:0,snout:0,phase:0,light:false,sleep:${night},gaze:{x:0,y:0},huh:9,talk:0,hear:0,strip:0})};S.draw(0,.04);${night?"for(let i=0;i<120;i++)go(4);S.draw(0,.04);":"for(let i=0;i<90;i++){NOW+=40;D.draw({mood:0,t:400,legs:0,snout:0,phase:0,gaze:{x:0,y:0},huh:9,talk:0,hear:0,strip:0})}"}for(let i=1;i<=n;i++)go(i*4);window.MUTE=0;go(n*4+1)})()`);
  await b.shot(`shots/guest-${k.padStart(2,"0")}.png`);console.log(k)}
console.log(b.logs.filter(l=>/EXC|error/i.test(l)).slice(0,6).join("\n"));b.close();
