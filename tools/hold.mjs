import {open} from "./cdp.mjs";const b=await open("http://127.0.0.1:8138/#test",{w:1280,h:800});await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16)"});await b.send("Page.reload");await b.sleep(3000);
await b.ev(`document.querySelector("[data-p=glove]").getAttribute("aria-pressed")`);
const pt=await b.ev(`(()=>{const v=document.getElementById("view").getBoundingClientRect(),a=[];for(let y=.95;y>-1;y-=.03)for(let x=-.95;x<1;x+=.03){const q=TEST.D.hit(x,y);if(q&&(q.s===6||q.s===2))a.push([v.left+(x+1)/2*v.width,v.top+(1-y)/2*v.height])}return[a.reduce((s,p)=>s+p[0],0)/a.length,a.reduce((s,p)=>s+p[1],0)/a.length]})()`);
const mv=(x,y)=>b.send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});const m=()=>b.ev("[document.getElementById('mood').textContent,TEST.look?.nose?.toFixed(2),TEST.look?.under,TEST.hand].join()");
for(const [n,dx] of [["near",105],["on",0]]){await mv(1240,60);await b.sleep(1500);await mv(pt[0]+dx,pt[1]);const o=[];const t=Date.now();while(Date.now()-t<7000){o.push(((Date.now()-t)/1000).toFixed(1)+" "+await m());await b.sleep(250)}console.log(n,o.join(" | "));}
b.close();
