// Plays Dendi with a hand on her, without a screen, and measures in every picture that no part of the glove is behind
// Exit code 0 means that nothing went through.
// or inside her skin: node model/touch.mjs /full/path/three.min.js [way ...]. It runs the page's own dendi3d.js on both ways in,
// the mouse and made-up camera hands; WEB=/other/web measures another version. Without a way it runs all, in as many processes.
import fs from'fs';import path from'path';import{spawn}from'child_process';import{fileURLToPath}from'url';
const WAYS=['mouse','nose','open','fist','point','side','back','push','guest'],lib=process.argv[2],ways=process.argv.slice(3);
if(!lib){console.log('usage: node model/touch.mjs /full/path/three.min.js [way ...]');process.exit(2)}
if(ways.length!==1){const list=ways.length?ways:WAYS;let bad=0;await Promise.all([0,1,2,3].map(async()=>{while(list.length)bad+=await new Promise(ok=>spawn(process.execPath,[fileURLToPath(import.meta.url),lib,list.shift()],{stdio:'inherit'}).on('exit',c=>ok(c?1:0)))}));process.exit(bad?1:0)}
const way=ways[0],web=process.env.WEB||fileURLToPath(new URL('../web',import.meta.url)),T={...(()=>{const m={exports:{}};console.warn=()=>{};new Function('exports','module',fs.readFileSync(lib,'utf8'))(m.exports,m);return m.exports})()};
let now=1000,seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,math={};for(const k of Object.getOwnPropertyNames(Math))math[k]=Math[k];math.random=rnd;
const ink=new Proxy({},{get:(o,k)=>String(k).endsWith('Gradient')?()=>({addColorStop(){}}):()=>{},set:()=>true}),scenes=[];
T.WebGLRenderer=class{constructor(){this.info={}}setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld();scenes[0]=[s,c]}};
const w={},env={window:w,THREE:T,Math:math,document:{createElement:()=>({getContext:()=>ink})},performance:{now:()=>now},matchMedia:()=>({matches:false}),devicePixelRatio:1,
  fetch:async()=>{const b=fs.readFileSync(path.join(web,'dendi.glb'));return{ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}},DendiScene:()=>({tick(){},lighter(){},wet(){}})};
for(const f of['dendi','glove','touch','dendi3d',...(process.argv[3]==='guest'?['clay','surprises']:[])]){const file=path.join(web,f+'.js');if(!fs.existsSync(file))continue;const all={...env,DendiModel:w.DendiModel,Glove:w.Glove,Touch:w.Touch,Clay:w.Clay};new Function(...Object.keys(all),fs.readFileSync(file,'utf8'))(...Object.values(all))}
const D=w.Dendi3D({clientWidth:way==='side'?390:1280,clientHeight:way==='side'?700:760,getContext:()=>null});await D.ready;
const guests=way==='guest'?w.Surprises(D):null,GUESTS=[1,2,3,8,11,15];

// ---- hands, as app.js gives them: 21 points in the mirrored picture
const OPEN=[[0,1],[-.33,.78],[-.6,.5],[-.78,.25],[-.93,.02],[-.32,.02],[-.4,-.42],[-.44,-.7],[-.47,-.95],[0,-.05],[0,-.55],[0,-.86],[0,-1.12],[.27,.02],[.34,-.42],[.38,-.7],[.41,-.94],[.5,.17],[.64,-.13],[.71,-.34],[.77,-.54]];
const shape={mouse:()=>[0,0,0,0,0],nose:()=>[0,0,0,0,0],open:t=>[.1,.15,.1,.15,.2],guest:()=>[0,0,0,0,0],fist:()=>[.9,1.45,1.5,1.5,1.5],point:()=>[.9,0,1.4,1.5,1.5],side:t=>[.2,.4,.4,.4,.4],back:()=>[.2,.3,.3,.3,.3],push:t=>[0,.2,.2,.2,.2].map(x=>x+.3*Math.sin(t*2))}[way];
const turn={open:t=>[.2*Math.sin(t),.3*Math.sin(t*.7),.4*Math.sin(t*.5)],fist:t=>[.5*Math.sin(t*.6),.4*Math.sin(t*.9),0],point:t=>[-.9+.5*Math.sin(t*.8),.3*Math.sin(t),.3],side:t=>[0,1.4*Math.sin(t*.4),1.2*Math.sin(t*.3)],back:t=>[.3,Math.PI+.3*Math.sin(t),.2],push:t=>[-.7*Math.abs(Math.sin(t)),0,.8*Math.sin(t*.6)]}[way];
const V=(x,y,z)=>new T.Vector3(x,y,z),hand=(X,Y,t)=>{const p=OPEN.map(([x,y])=>V(x,-y,0)),bend=shape(t);
  bend.forEach((a,f)=>{const s=f*4+1,dir=p[s+1].clone().sub(p[s]).normalize(),ax=V().crossVectors(dir,V(0,0,-1)).normalize(),o=p.slice(s,s+4).map(q=>q.clone());let sum=0;for(let j=0;j<3;j++){sum+=a;p[s+j+1].copy(o[j+1]).sub(o[j]).applyAxisAngle(ax,sum).add(p[s+j])}});
  const right=way!=='fist'&&way!=='side'&&way!=='back'&&way!=='push',mouse=way==='mouse'||way==='nose'||way==='guest',e=turn?new T.Euler(...turn(t)):null,k=.1;if(!right)for(const q of p)q.x*=-1;if(e)for(const q of p)q.applyEuler(e);
  const c=V();for(const i of[0,5,9,13,17])c.addScaledVector(p[i],.2);const shake=mouse?0:.03,m=p.map((q,i)=>({x:(X/1.45+1)/2+(q.x-c.x+(rnd()-.5)*shake)*k,y:(1-Y/1.45)/2-(q.y-c.y+(rnd()-.5)*shake)*k,z:mouse?(i&&i%4===0?-.03:0):(q.z+(rnd()-.5)*shake*2)*k}));m.aspect=1;m.right=right;m.mouse=mouse;return m};
let meet=null;
// Where it goes: over all of her, sometimes in one jump; or into her snout.
const goes=t=>{if(way==='guest'&&meet){const p=meet;return[Math.max(-.7,Math.min(.7,p.x))+.12*Math.sin(t*2.3),Math.max(-.9,Math.min(.85,p.y))+.12*Math.sin(t*1.7)]}if(way==='nose'||way==='push'){D.scene.updateMatrixWorld();const p=D.nose(V()).project(D.cam);return[p.x+.10*Math.sin(t*1.7),p.y-.08+.16*Math.sin(t*1.1)]}const j=Math.floor(t/2.6)%3===2?1.7*Math.floor(t*2.5):0;return[.42*Math.sin(t*1.31+j)*(way==='side'?1.6:1),.05+.85*Math.sin(t*.83+j*.7)]};

// ---- her real skin as a picture of depth around the glove
const S=.011/9,q=V(),v=V(),skins=[],balls=[],gloves=[];
D.draw({mood:0,t:0,legs:0,snout:0,phase:0,gaze:{x:0,y:0},huh:9,talk:0,hear:0});D.hand(hand(0,0,0));D.draw({mood:0,t:0,legs:0,snout:0,phase:0,gaze:{x:0,y:0},huh:9,talk:0,hear:0});
const[scene,cam]=scenes[0];let root;scene.traverse(o=>{if(o.isSkinnedMesh)skins.push(o)});root=skins[0].parent;scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;let p=o;while(p&&p!==root)p=p.parent;if(p)balls.push(o);else gloves.push(o)});
if(guests)scene.traverse(o=>{let p=o;while(p.parent&&p.parent!==scene)p=p.parent;if(!o.isMesh||!p.isGroup||!gloves.includes(o)||gloveRoot(o))return;gloves.splice(gloves.indexOf(o),1);if(!o.isInstancedMesh)balls.push(o);else if(!o.userData.thin)for(let i=0;i<o.count;i++){const m=new T.Matrix4();o.getMatrixAt(i,m);balls.push({geometry:o.geometry,visible:true,parent:o,get matrixWorld(){return m.clone().premultiply(o.matrixWorld)}})}});
function gloveRoot(o){while(o.parent!==scene)o=o.parent;return o.children[0]?.geometry?.type==='BufferGeometry'&&o.children[0].material.color.getHex()===0xffffff}
const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const measure=()=>{const G=[],inv=cam.matrixWorldInverse;let a=9,b=9,c=-9,d=-9,low=9;for(const o of gloves){if(!seen(o))continue;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);low=Math.min(low,Math.hypot(q.x,q.y+8,q.z)-8);q.applyMatrix4(inv);const u=q.x/-q.z,v=q.y/-q.z;G.push(u,v,-q.z);a=Math.min(a,u);c=Math.max(c,u);b=Math.min(b,v);d=Math.max(d,v)}}
  if(!G.length)return[0,0,low];const nx=Math.ceil((c-a)/S)+3,ny=Math.ceil((d-b)/S)+3,F=new Float32Array(nx*ny).fill(99);
  for(const o of[...skins,...balls]){if(!seen(o))continue;const p=o.geometry.attributes.position,n=p.count,P=new Float32Array(n*3),M=o.matrixWorld;for(let i=0;i<n;i++){if(o.isSkinnedMesh)o.getVertexPosition(i,q);else q.fromBufferAttribute(p,i);q.applyMatrix4(M).applyMatrix4(inv);P[i*3]=(q.x/-q.z-a)/S+1;P[i*3+1]=(q.y/-q.z-b)/S+1;P[i*3+2]=-q.z}
    const I=o.geometry.index||{count:n,getX:i=>i};for(let t=0;t<I.count;t+=3){const i=I.getX(t)*3,j=I.getX(t+1)*3,k=I.getX(t+2)*3,x0=P[i],y0=P[i+1],x1=P[j],y1=P[j+1],x2=P[k],y2=P[k+1],l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(nx-1,Math.floor(Math.max(x0,x1,x2))),e=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),f=Math.min(ny-1,Math.floor(Math.max(y0,y1,y2)));if(l>r||e>f)continue;const A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!A)continue;
      for(let y=e;y<=f;y++)for(let x=l;x<=r;x++){const B=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/A,C=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/A;if(B<0||C<0||B+C>1)continue;const z=P[i+2]*(1-B-C)+P[j+2]*B+P[k+2]*C;if(z<F[x+nx*y])F[x+nx*y]=z}}}
  let deep=0,count=0,gap=9;for(let i=0;i<G.length;i+=3){const g=G[i+2]-F[Math.round((G[i]-a)/S)+1+nx*(Math.round((G[i+1]-b)/S)+1)];if(g>.015)count++;deep=Math.max(deep,g);gap=Math.min(gap,-g)}return[Math.max(0,deep),count,low,gap]};

const LEN=[200,250,480,160,120,160,160,340,160,200,140,140,160,140,160,170,140,140,140,80,560,140],NAME='Idle Walk Dance Sniff Sneeze Cuddle Kiss Eat Beg Asleep Ouch Hello Listen Joy Jump Flip Tongue Puff Grump Got Bedtime Stir'.split(' ');
let n=0,bad=0,worst=[0,0,''],low=9,phase=0,t=0,cost=0,draws=0,step=0;const closest=[],before=V(),spot=V();
play:for(let m=0;m<22;m++)for(let tick=0;tick<LEN[m];tick+=1.6){now+=16;t+=.016;const legs=m===1?90:m===2?40:0;phase+=legs/60*.19;const[X,Y]=goes(t);
  if(way==='mouse'||way==='nose'||way==='guest'||draws%2===0)D.hand(hand(X,Y,t)); // a camera has fewer pictures
  if(guests)meet=guests.draw(GUESTS[Math.floor(t/7)%6]|Math.floor(t%7*100)<<16,.016);const s0=process.hrtime.bigint();D.draw({mood:m,t:Math.floor(tick),legs,snout:m===3||m===4&&tick>40?200:0,phase,dance:m===2,plan:0,light:m===12,wide:m===12,listen:m===12,sleep:m===9,gaze:{x:X*.9,y:Y*.8},hear:0,huh:m===0&&tick<170?tick/100:9,talk:m===11?.8:0,strip:0});cost+=Number(process.hrtime.bigint()-s0)/1e6;draws++;if(draws===+process.env.STOP)break play;
  if(draws%(m===14||m===15?5:13))continue;const[deep,count,l,gap]=measure();n++;low=Math.min(low,l);if(gap!==undefined&&gap<5)closest.push(gap);if(count)bad++;if(deep>worst[0])worst=[deep,count,NAME[m]+' '+Math.floor(tick)+' at '+X.toFixed(2)+','+Y.toFixed(2)]}
closest.sort((a,b)=>a-b);
console.log(`${bad||low<0?'BAD':'ok '} ${way.padEnd(6)} pictures ${n}, with the glove behind her skin ${bad}, deepest ${worst[0].toFixed(3)} (${worst[1]} points, ${worst[2]}); lowest above the meadow ${low.toFixed(2)}; usual gap ${closest[closest.length>>1]?.toFixed(3)}; ${(cost/draws).toFixed(1)} ms a picture`);process.exit(bad||low<0?1:0);
