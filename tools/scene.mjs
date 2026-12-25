// before/after pictures: node scene.mjs <url> <tag>; time is stepped by hand, so pictures repeat
import {open} from "./cdp.mjs";const [url,tag]=process.argv.slice(2);
for(const [w,h,n] of [[390,844,"phone"],[1280,800,"desk"]]){const b=await open(url+"#test",{w,h,dsf:n==="phone"?2:1});
await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__t=1000;performance.now=()=>window.__t;window.__s=7;Math.random=()=>(window.__s=window.__s*16807%2147483647)/2147483647;window.requestAnimationFrame=()=>0;"});await b.send("Page.reload");for(let i=0;i<40&&!(await b.ev("!!window.TEST"));i++)await b.sleep(150);await b.sleep(400);
const go=(o,n=120)=>b.ev(`(()=>{for(let i=0;i<${n};i++){window.__t+=16;TEST.D.draw(Object.assign({mood:0,legs:0,snout:0,phase:0,light:false,sleep:false,t:i,plan:0,hear:0,huh:9,wide:false,gaze:{x:0,y:0},talk:0,strip:0,listen:false,dance:false},${JSON.stringify(o)}))}return 0})()`);
await go({});await b.shot(`shots/${tag}-${n}-day.png`);if(n==="desk"){await go({mood:14,t:35},25);await b.shot(`shots/${tag}-${n}-jump.png`)}await go({mood:9,sleep:true},420);await b.shot(`shots/${tag}-${n}-night.png`);
const l=b.logs.filter(l=>/EXC|error/.test(l)).join("\n");if(l)console.log(l);b.send("Browser.close").catch(()=>{});await b.sleep(400)}
process.exit();
