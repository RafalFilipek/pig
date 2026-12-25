// Plays every mood of web/dendi.js without a screen and measures that nothing goes through anything: node model/check.mjs
import fs from'fs';import vm from'vm';import{createRequire}from'module';import*as M from'./shape.mjs';
const here=new URL('.',import.meta.url),three=process.argv[2]||new URL('../clay/out/three.min.js',here).pathname,T=createRequire(import.meta.url)(three);
const ctx2=new Proxy({},{get:(o,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
let rnd=7;const math={};for(const k of Object.getOwnPropertyNames(Math))math[k]=Math[k];math.random=()=>(rnd=rnd*16807%2147483647)/2147483647;
const w={};vm.runInNewContext(fs.readFileSync(new URL('../web/dendi.js',here),'utf8'),{window:w,Math:math,document:{createElement:()=>({getContext:()=>ctx2})},fetch:async()=>{const b=fs.readFileSync(new URL('../web/dendi.glb',here));return{ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}},TextDecoder,DataView,Float32Array,Uint8Array,Int8Array,Int16Array,Uint16Array,Uint32Array,Error});
const her=w.DendiModel(T,{calm:false});await her.ready;
const parts=M.build(),mesh={},bone={};her.root.traverse(o=>{if(o.isSkinnedMesh)mesh[o.name]=o;if(o.isBone)bone[o.name]=o});
// points of each part, found in the mesh by place (Blender may reorder or split them)
const near={};for(const l of parts){const p=mesh[l.mesh].geometry.attributes.position,ids=near[l.mesh]??=(()=>{const g=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*500)).join();g.set(k,i)}return g})();
  l.ids=[];for(let i=0;i<l.P.length;i+=3){const a=l.P[i].map(x=>Math.round(x*500));let f;for(const d of[[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if((f=ids.get(a.map((x,j)=>x+d[j]).join()))!==undefined)break;if(f!==undefined)l.ids.push(f)}}
const by=Object.fromEntries(parts.map(l=>[l.name,l])),v=new T.Vector3(),inv=new T.Matrix4();
const rest={head:new T.Vector3(...M.PIVOT.head),body:new T.Vector3(...M.PIVOT.body)};
const inside=(q,b,at,c)=>{v.copy(q).applyMatrix4(inv.copy(bone[b].matrixWorld).invert()).add(rest[b]);const d=M.add([v.x,v.y,v.z],c,-1),l=M.len(d);return M.len(M.add(at(M.unit(d)),c,-1))-l};
const q=new T.Vector3(),pts=(n,f)=>{const l=by[n],m=mesh[l.mesh];for(const i of l.ids){m.getVertexPosition(i,q);q.applyMatrix4(m.matrixWorld);f(q)}};
const worst={},note=(k,x,where)=>{if(!(k in worst)||x>worst[k][0])worst[k]=[x,where]};
const LEN=[600,600,960,200,120,400,300,1000,500,600,200,300,300,200,160,170,200,200,300,200,600,300],NAME='Idle Walk Dance Sniff Sneeze Cuddle Kiss Eat Beg Asleep Ouch Hello Listen Joy Jump Flip Tongue Puff Grump Got Bedtime Stir'.split(' ');
let t=0,phase=0,lastNose=null;for(let m=0;m<22;m++)for(let k=0;k<LEN[m];k+=3){t+=.03;const legs=m===1?90:m===2?40:0;phase+=legs/60*.36;const g={x:Math.sin(t*.9),y:Math.sin(t*1.3)};
  her.pose({mood:m,t:k,legs,snout:m===3||m===4&&k>40?200:0,phase,dance:m===2,plan:0,light:m===12,wide:m===12,listen:m===12,sleep:m===9,dark:0,gaze:g,hear:0,huh:m===0&&k<170?k/100:9,talk:m===11?.8:0,strip:0},t,.03);if(k%12)continue;her.root.updateMatrixWorld(true);const at=NAME[m]+' '+k;
  for(const n of['collar','button'])pts(n,q=>note(n+' into head',inside(q,'head',M.headAt,M.HC),at));
  for(const n of['legFL','legFR','legBL','legBR'])pts(n,q=>{note('leg into head',inside(q,'head',M.headAt,M.HC),at);note('leg below ground',-q.y,at)});
  for(const n of['collar','button','trunk','skull'])pts(n,q=>note(n+' below ground',-q.y,at));
  pts('skull',q=>{if(!isFinite(q.x))throw Error('not a number '+at)});
  {const box=n=>{const b=new T.Box3();pts(n,q=>b.expandByPoint(q.clone().applyMatrix4(inv.copy(bone.body.matrixWorld).invert())));return b},b={};for(const n of['FL','FR','BL','BR'])b[n]=box('leg'+n);note('left leg into right',Math.max(b.FL.max.x-b.FR.min.x,b.BL.max.x-b.BR.min.x),at);
   const c=her.nose(new T.Vector3());if(lastNose)note('nose moves per 0.12 s',c.distanceTo(lastNose),at);lastNose=c}}
// The clock may jump back or stand still; she must not fly apart.
for(const d of[-3,0,-.5,.03,5,.03,.03]){t+=d;her.pose({mood:1,t:0,legs:80,snout:0,phase:0,gaze:{x:1,y:1},dark:0,hear:0,huh:9,talk:0},t,d)}{const b=new T.Box3();pts('skull',q=>b.expandByPoint(q));note('size after a clock jump',b.getSize(new T.Vector3()).length()>5?9:0,'clock')}
let bad=0;for(const k in worst){const over=!k.startsWith('nose')&&worst[k][0]>.02;bad+=over;console.log(over?'BAD':'ok ',k,worst[k][0].toFixed(3),worst[k][1])}process.exit(bad?1:0);
