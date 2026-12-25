import {open} from "./cdp.mjs";
const [w,h,tag]=(process.argv[2]||"390,844,phone").split(",");
const b=await open("http://127.0.0.1:8138/#test",{w:+w,h:+h,dsf:2,flags:["--autoplay-policy=no-user-gesture-required"]});const t0=Date.now();
const until=async(x,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){if(await b.ev(x))return true;await b.sleep(40)}return false};
const shot=n=>b.shot(`shots/${tag}-${n}.png`),moodNow=()=>b.ev("document.getElementById('mood').textContent");
const tap=async sel=>{const r=await b.ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})()`);
 for(const type of["mousePressed","mouseReleased"])await b.send("Input.dispatchMouseEvent",{type,x:r[0],y:r[1],button:"left",clickCount:1});return r};
console.log("page ready:",await until("!!window.TEST"));await b.sleep(900);await shot("p01-start");
console.log("layout:",JSON.stringify(await b.ev(`(()=>{const q=[...document.querySelectorAll("#play button")].map(b=>{const r=b.getBoundingClientRect();return[b.dataset.p,Math.round(r.width),Math.round(r.height),r.bottom<=innerHeight&&r.right<=innerWidth]});return{inner:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],q}})()`)));
await b.ev(`(()=>{const s=document.createElement("style");s.id="notext";s.textContent="*{color:transparent!important;text-shadow:none!important}svg text{fill:transparent!important}";document.head.append(s)})()`);await b.sleep(150);await shot("p02-no-text");await b.ev("document.getElementById('notext').remove()");
for(const p of["dance","come","jump","flip","face","eat","pat","nose","kiss"]){
  await tap(`[data-p=${p}]`);const seen=[];const t=Date.now();let lit=false,shotDone=false;
  while(Date.now()-t<(p==="kiss"?4200:3000)){const m=await moodNow();if(seen.at(-1)!==m)seen.push(m);
    if(await b.ev(`document.querySelector("[data-p=${p}]").classList.contains("now")`)){lit=true;if(!shotDone&&["dance","jump","flip","face","eat"].includes(p)){shotDone=true;await b.sleep(450);await shot("p1-"+p)}}await b.sleep(60)}
  console.log(p.padEnd(6),"lit:",lit,"|",seen.join(" > "))}
await tap("[data-p=bed]");const s=[];const t1=Date.now();while(Date.now()-t1<14000){const m=await moodNow();if(s.at(-1)!==m)s.push(m);if(m==="Śpi")break;await b.sleep(80)}
await b.sleep(900);await shot("p20-asleep");console.log("bed   |",s.join(" > "),"| dimmed:",await b.ev(`[...document.querySelectorAll("#play .dim")].map(x=>x.dataset.p).join()`));
await tap("[data-p=wake]");console.log("wake  awake:",await until(`document.getElementById('mood').textContent!=="Śpi"`,3000),await moodNow());
await b.sleep(600);const g=await b.ev(`(()=>{const r=gear.getBoundingClientRect();return[r.x+22,r.y+22]})()`);
await tap("#gear");await b.sleep(300);console.log("gear short tap opens:",!(await b.ev("adult.hidden")));
await b.send("Input.dispatchMouseEvent",{type:"mousePressed",x:g[0],y:g[1],button:"left",clickCount:1});await b.sleep(1200);await b.send("Input.dispatchMouseEvent",{type:"mouseReleased",x:g[0],y:g[1],button:"left",clickCount:1});
console.log("gear held opens:",!(await b.ev("adult.hidden")));await b.sleep(200);await shot("p30-adult");await tap("#back");console.log("back closes:",await b.ev("adult.hidden"));
console.log(tag,((Date.now()-t0)/1000).toFixed(0)+" s",b.logs.filter(l=>/EXC|error|NETFAIL|net [45]/.test(l)).join("\n"));b.close();
