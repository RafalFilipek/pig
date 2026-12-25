// Pictures for the buttons, taken of Dendi herself: transparent, 256 px.
import {open} from "./cdp.mjs";import fs from "node:fs";
const b=await open("http://127.0.0.1:8138/#test",{w:600,h:700});await b.send("Page.addScriptToEvaluateOnNewDocument",{source:`
window.NOW=null;{const n=performance.now.bind(performance);performance.now=()=>NOW??n();const q=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.HOLD?0:q(f);}
{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){if(this.id==="view"&&/webgl/.test(k))o={...o,alpha:true,preserveDrawingBuffer:true};return g.call(this,k,o)}}
let A;Object.defineProperty(window,"Dendi3D",{configurable:true,get:()=>A,set:f=>{A=function(...a){const W=THREE.WebGLRenderer;THREE.WebGLRenderer=function(p){return window.R=new W({...p,alpha:true,preserveDrawingBuffer:true})};try{return f.apply(this,a)}finally{THREE.WebGLRenderer=W}}}});`});
await b.send("Page.reload");for(let i=0;i<60&&!(await b.ev("!!(window.TEST&&window.R)"));i++)await b.sleep(100);await b.ev("TEST.D.ready.then(()=>1)");await b.sleep(1500);await b.ev("window.HOLD=true");await b.sleep(100);
// name: mood, tick to stop at, camera angle, height, distance, look-at height, extra state
const P={name:[0,400,0,2.3,8.2,1.95],dance:[2,250,28,2.3,8.8,1.7],come:[1,180,52,2.2,9.2,1.6],jump:[14,65,42,2.0,10,1.9],flip:[15,95,60,2.3,10.5,2.0],face:[16,120,0,2.3,7.4,1.95],eat:[7,130,14,2.3,8.2,1.85],bed:[9,900,18,2.6,8.6,1.35,{sleep:true}],wake:[13,60,0,2.2,8.4,1.95],pat:[13,30,-14,2.3,8.6,2.1],nose:[5,150,0,2.3,7.4,1.95],kiss:[6,110,0,2.3,7.4,1.95],sleep:[9,900,0,2.4,7.6,1.4,{sleep:true}]};
for(const[k,[m,end,ang,cy,far,ly,x={}]]of Object.entries(P)){
 const url=await b.ev(`(()=>{const D=TEST.D,S=D.scene;NOW??=1e6;const go=(m,t,x)=>{NOW+=33;D.draw({mood:m,t,legs:m===1?90:m===2?40:0,snout:0,phase:t/100*.55,light:false,sleep:false,plan:0,hear:0,huh:9,wide:false,gaze:{x:0,y:0},talk:0,strip:0,listen:false,dance:m===2,...x})};
  for(const o of S.children)o.visible=true;for(let i=0;i<60;i++)go(0,400+i*3,{});const n=${m===9?120:0};for(let i=0;i<n;i++)go(9,i*3,{sleep:true});for(let t=${m===9?400:0};t<=${end};t+=3)go(${m},t,${JSON.stringify(x)});
  let her;S.traverse(o=>{if(o.isSkinnedMesh)her=o});let top=her;while(top.parent!==S)top=top.parent;const was=S.children.map(o=>o.visible);for(const o of S.children)if(o!==top&&!o.isLight)o.visible=false;S.background=null;S.fog=null;
  let sh=[];S.traverse(o=>{if(o.isLight&&o.castShadow!==undefined)sh.push(o)});
  const c=new THREE.PerspectiveCamera(26,1,.1,100),a=${ang}*Math.PI/180;c.position.set(Math.sin(a)*${far},${cy},Math.cos(a)*${far});c.lookAt(0,${ly},0);R.setClearColor(0,0);R.setPixelRatio(1);R.setSize(768,768,false);R.render(S,c);R.getContext().finish();
  const g=document.createElement("canvas");g.width=g.height=768;const q=g.getContext("2d");q.drawImage(R.domElement,0,0);const d=q.getImageData(0,0,768,768).data;let x0=768,y0=768,x1=0,y1=0;for(let y=0;y<768;y++)for(let x=0;x<768;x++)if(d[(y*768+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const s=Math.max(x1-x0,y1-y0)+8,o=document.createElement("canvas");o.width=o.height=256;const w=o.getContext("2d");w.imageSmoothingQuality="high";w.drawImage(g,(x0+x1)/2-s/2,(y0+y1)/2-s/2,s,s,0,0,256,256);S.children.forEach((o,i)=>o.visible=was[i]);R.setSize(600,400,false);return o.toDataURL("image/webp",.9)})()`);
 fs.writeFileSync(`pics3d/${k}.webp`,Buffer.from(url.split(",")[1],"base64"))}
console.log(b.logs.filter(l=>/EXC|error/.test(l)).join("\n"));b.close();
