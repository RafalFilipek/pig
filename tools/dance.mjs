import {open} from "./cdp.mjs";import fs from "node:fs";const url=process.argv[2],name=process.argv[3];const b=await open(url,{w:390,h:844,flags:process.argv[4]==="locked"?[]:["--autoplay-policy=no-user-gesture-required"]});
// Taps everything that reaches the speakers: rms per 0.25 s.
await b.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16);window.LV=[];
const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!(this instanceof ScriptProcessorNode)){const x=this.context;x.__m??=(()=>{const m=x.createAnalyser();m.fftSize=8192;const f=new Float32Array(8192);setInterval(()=>{m.getFloatTimeDomainData(f);let s=0;for(const v of f)s+=v*v;LV.push([performance.now()|0,Math.sqrt(s/8192)])},125);C.call(m,x.destination);return m})();return C.call(this,x.__m,...a)}return C.call(this,d,...a)}`});
await b.send("Page.reload");await b.sleep(1500);
const click=async s=>{const p=await b.ev(`(()=>{const r=document.querySelector('${s}').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);for(const type of["mousePressed","mouseReleased"])await b.send("Input.dispatchMouseEvent",{type,x:p[0],y:p[1],button:"left",clickCount:1})};
const t0=await b.ev("performance.now()|0");await click("[data-p=dance]");await b.sleep(14500);
const v=await b.ev("JSON.stringify(LV)");const a=JSON.parse(v),o=[];for(let s=0;s<14;s++){const q=a.filter(x=>x[0]-t0>=s*1000&&x[0]-t0<(s+1)*1000).map(x=>x[1]);o.push(q.length?(q.reduce((p,c)=>p+c,0)/q.length).toFixed(3):"-")}
console.log(name,"rms per second from the tap:",o.join(" "),"|",await b.ev("document.getElementById('mood').textContent"));b.close();
