// node page.mjs prefix w h dsf '[{state}]' : draws the real page's scene for each state after settling
import{open}from"../cdp.mjs";import fs from'fs';const[,,pre,w,h,dsf,list]=process.argv;
const b=await open('http://127.0.0.1:8152/index.html#test',{w:+w,h:+h,dsf:+dsf,flags:['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist']});
try{for(let i=0;i<60&&!(await b.ev('!!(window.TEST&&TEST.D)'));i++)await b.sleep(300);
await b.ev(`(async()=>{window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,300));window.NOW=1000;performance.now=()=>NOW;Math.random=()=>.5;
 const v=TEST.D.scene?document.querySelector('canvas'):0;window.CV=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];CV.style.cssText='position:fixed;inset:0;width:${w}px;height:${h}px;z-index:99999';
 window.shoot=o=>{const s={mood:0,t:0,legs:0,snout:0,phase:0,light:false,sleep:false,dance:false,plan:0,wide:false,listen:false,huh:9,talk:0,hear:0,strip:0,gaze:{x:0,y:0},...o};const n=o.settle??25;for(let i=0;i<n;i++){NOW+=33;const q={...s};if(o.run){q.t=Math.max(0,s.t-(n-1-i)*3.3);q.phase=s.phase-(n-1-i)*.12}
   if(i===n-1&&o.zoom){const c=TEST.D.cam;}TEST.D.draw(q)}CV.getContext('webgl2').finish();return CV.toDataURL('image/png')}})()`);
let i=0;for(const o of JSON.parse(list)){const u=await b.ev(`shoot(${JSON.stringify(o)})`);fs.writeFileSync(`${pre}${String(i++).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))}
const l=b.logs.filter(l=>/EXC|error:|NETFAIL/i.test(l)&&!/favicon|404/.test(l));console.log(l.slice(0,8).join('\n')||'ok')}catch(e){console.log('ERR',e.message,b.logs.filter(l=>!/net 200/.test(l)).slice(0,15).join('\n'))}b.close();setTimeout(()=>process.exit(),800);
