// The country behind the meadow: hills with fields, a pond, Dendi's house at the end of a path, and the trees.
// It stands still while the meadow turns, and pales with distance so that Dendi stays in front.
// Places are given as [x, d]: to the side, and how far from the camera. `kit` is what scene.js shares.
window.DendiLand=function(T,scene,kit,{calm}){
  const{mat,join,blob,tint,rise,flat,rnd,U,tuft}=kit,C=c=>new T.Color(c),V=(x,y,z)=>new T.Vector3(x,y,z),mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,ss=T.MathUtils.smoothstep,EYE=9;
  let lawn;const root=new T.Group();scene.add(root);const pick=a=>a[Math.floor(rnd()*a.length)],near=(o,s)=>o+(rnd()-.5)*s;

  // --- The lie of the land: a dip behind the meadow, then three ridges, each higher than the one before it.
  const LINE=[[12,-3.4],[15,-2.75],[19,-1.9],[24,-.35],[28,-.6],[35,1.0],[40,.6],[50,2.7],[56,2.2],[70,5.2],[78,4.4]],POND=[-6.4,19.5,2.1,1.5];
  const line=d=>{for(let i=1;i<LINE.length;i++)if(d<=LINE[i][0]){const[a,p]=LINE[i-1],[b,q]=LINE[i];return mix(p,q,ss(d,a,b))}return LINE.at(-1)[1]};
  const inPond=(x,d)=>Math.hypot((x-POND[0])/POND[2],(d-POND[1])/POND[3]),HOME=[4.35,25];
  const wave=(x,d)=>{const k=d/30;return k*(.5*Math.sin(x*.33/k+d*.12+.6)+.28*Math.sin(x*.71/k-d*.2)+.12*Math.sin(x*1.6/k+d*.5))};
  const raw=(x,d)=>line(d)+wave(x,d)*ss(d,13,22),yard=raw(...HOME),water=raw(POND[0],POND[1]+1)-.12;
  const high=(x,d)=>{let h=raw(x,d);h=mix(yard,h,ss(Math.hypot(x-HOME[0],(d-HOME[1])*.8),1.1,2.6));const p=inPond(x,d);return p<1.9?mix(water-.25,h,ss(p,.85,1.9)):h};
  const at=([x,d],up=0)=>V(x,high(x,d)+up,EYE-d);

  // --- Its colours are painted once on a canvas laid out as the camera sees it, so near things get the most detail.
  const W=2048,H=1024,D0=12.5,D1=78,WIDE=.82,px=(x,d)=>[(x/d/WIDE*.5+.5)*W,(1-Math.log(d/D0)/Math.log(D1/D0))*H];
  const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  {const q=g.createLinearGradient(0,H,0,0);[[0,"#8fcb5b"],[.22,"#9ad163"],[.45,"#a5d271"],[.7,"#a9cf84"],[1,"#a9cfa0"]].forEach(a=>q.addColorStop(...a));g.fillStyle=q;g.fillRect(0,0,W,H)}
  const shape=(pts,fill,blur=0)=>{g.save();if(blur)g.filter=`blur(${blur}px)`;g.beginPath();pts.forEach((p,i)=>g[i?"lineTo":"moveTo"](...px(...p)));g.closePath();g.fillStyle=fill;g.fill();g.restore()};
  const curve=(pts,n=60)=>new T.CatmullRomCurve3(pts.map(([x,d])=>V(x,0,d))).getSpacedPoints(n).map(p=>[p.x,p.z]);
  const band=(pts,w)=>{const L=[],R=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1,k=(typeof w==="function"?w(i/pts.length):w)*(1+.12*Math.sin(i*1.7));L.push([p[0]-y/l*k,p[1]+x/l*k]);R.unshift([p[0]+y/l*k,p[1]-x/l*k])});return L.concat(R)};
  for(let i=0;i<150;i++){const d=D0*(D1/D0)**rnd(),x=(rnd()-.5)*1.6*d,r=(.5+rnd()*1.3)*(d/24);shape([...Array(14)].map((_,k)=>[x+Math.cos(k*.449)*r*1.7,d+Math.sin(k*.449)*r*.7]),i%2?"rgba(70,140,62,.13)":"rgba(226,240,140,.16)",10)}
  // Fields on the second and third ridge: a quilt with soft furrows, every border a hedge.
  const hedge=[],FIELDS=[[-15,29.5,6.4,4.6,"#d9d47a",1],[-8.2,29.8,5.2,4.4,"#8cc25c",0],[8.6,30.6,5.4,4.6,"#e3cf78",1],[14.4,30,6,4.8,"#93c765",0],[-24,43,9,5.6,"#9fcb76",0],[-14.5,43.5,8,5.6,"#e0d48a",1],[-5.6,44,7,5,"#b9d47c",1],[4.6,43.5,7,5.4,"#94c67a",0],[12.6,43,8,5.8,"#dccf88",1],[22,43.4,9,5.6,"#a6cf80",0]];
  for(const[x,d,w,h,col,crop]of FIELDS){const s=w*.09,P=[[x-w/2+s,d-h/2],[x+w/2-s*.4,d-h/2+h*.05],[x+w/2+s,d+h/2],[x-w/2+s*1.6,d+h/2-h*.04]];g.globalAlpha=.72;shape(P,col,2);g.globalAlpha=1;
    if(crop)for(let i=1;i<9;i++){const u=i/9,a=[mix(P[0][0],P[1][0],u),mix(P[0][1],P[1][1],u)],b=[mix(P[3][0],P[2][0],u),mix(P[3][1],P[2][1],u)];shape(band([a,b],w*.012),"rgba(140,120,50,.2)",1.5)}
    for(let e=0;e<4;e++){const a=P[e],b=P[(e+1)%4],n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])*1.5);for(let i=0;i<n;i++)if(rnd()<.8)hedge.push([near(mix(a[0],b[0],i/n),.25),near(mix(a[1],b[1],i/n),.2)])}}
  // The path: past the meadow, up to her door, and on over the hills. The brook runs down into the pond.
  const WAY=curve([[2.6,12.4],[4.3,14.2],[5.9,16.4],[5.9,18.8],[4.5,20.8],[4.1,22.6],[4.5,24]]),FARWAY=curve([[4.2,23.2],[1.6,24.6],[-3.6,26.4],[-6.6,29],[-6,32.6],[-9.6,36],[-10.6,41],[-7,47],[-8,52]],90),BROOK=curve([[-6.8,20.6],[-8.4,23],[-10.8,25.4],[-11.6,28],[-15,33],[-19.4,37],[-19.6,44],[-24,52]],80);
  for(const[p,w]of[[FARWAY,u=>.24+u*.2],[WAY,.42]]){shape(band(p,typeof w==="function"?u=>w(u)*1.5:w*1.45),"rgba(96,120,48,.35)",5);shape(band(p,w),"#ecd3a2",2);shape(band(p,typeof w==="function"?u=>w(u)*.5:w*.5),"rgba(255,240,205,.6)",5)}
  shape(band(BROOK,u=>.34+u*.2),"rgba(70,120,60,.4)",4);shape(band(BROOK,u=>.2+u*.16),"#8fd0ea",1.5);
  shape([...Array(30)].map((_,k)=>[POND[0]+Math.cos(k*.2094)*POND[2]*1.28,POND[1]+Math.sin(k*.2094)*POND[3]*1.3]),"#d8cb93",9);
  // Under every tree a pool of shade that falls away from the sun.
  const shade=(x,d,r,a=.42)=>{shape([...Array(20)].map((_,k)=>[x+r*.35+Math.cos(k*.314)*r*1.25,d+r*.25+Math.sin(k*.314)*r*.8]),`rgba(38,84,52,${a})`,clamp(150*r/d,2,16))};

  // --- Leaves are little folded shapes, each lit as part of the lump it belongs to: light on top, dark below.
  const leaves=(lumps,n,size,[dark,mid,lit],mid0)=>{const P=[],N=[],K=[],I=[],k=C(0),lo=C(dark),me=C(mid),hi=C(lit),dir=V(),n1=V(),a=V(),b=V(),o=V(),t=V();let ymin=9,ymax=-9;for(const l of lumps){ymin=Math.min(ymin,l[1]-l[3]);ymax=Math.max(ymax,l[1]+l[3])}
    const area=lumps.reduce((s,l)=>s+l[3]**2,0);for(const[x,y,z,r]of lumps){const m=Math.round(n*r*r/area);for(let i=0;i<m;i++){const u=1-2*(i+.5)/m,f=i*2.39996+x*7,q=Math.sqrt(1-u*u);dir.set(Math.cos(f)*q,u,Math.sin(f)*q);o.copy(dir).multiplyScalar(r*(.93+rnd()*.16)).add(t.set(x,y,z));
        if(lumps.some(l=>l[0]!==x&&Math.hypot(o.x-l[0],o.y-l[1],o.z-l[2])<l[3]*.86))continue;
        n1.copy(o).sub(mid0).normalize().lerp(dir,.55).normalize();a.set(rnd()-.5,rnd()-.8,rnd()-.5).cross(dir).normalize();b.crossVectors(dir,a).addScaledVector(dir,.35+rnd()*.35).normalize();const s=size*(.7+rnd()*.6),e=P.length/3;
        const w=clamp(.5+.36*dir.y+.5*((o.y-ymin)/(ymax-ymin)-.5)+(rnd()-.5)*.26,0,1);k.copy(lo).lerp(me,ss(w,.08,.5)).lerp(hi,ss(w,.5,1));
        for(const[p,v,h]of[[0,-.5,0],[.34,-.1,.1],[.24,.32,.08],[0,.62,-.02],[-.24,.32,.08],[-.34,-.1,.1]]){P.push(o.x+(a.x*p+b.x*v+dir.x*h)*s,o.y+(a.y*p+b.y*v+dir.y*h)*s,o.z+(a.z*p+b.z*v+dir.z*h)*s);N.push(n1.x,n1.y,n1.z);const j=1+(v+.1)*.16;K.push(k.r*j,k.g*j,k.b*j)}
        I.push(e,e+1,e+5,e+1,e+2,e+5,e+2,e+4,e+5,e+2,e+3,e+4)}}
    const G=new T.BufferGeometry();G.setAttribute("position",new T.Float32BufferAttribute(P,3));G.setAttribute("normal",new T.Float32BufferAttribute(N,3));G.setAttribute("color",new T.Float32BufferAttribute(K,3));G.setIndex(I);return G};
  // Wood: a bent tapering limb with a little bark in its colour.
  const limb=(pts,r0,r1,sides=9)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=pts.length*4,G=new T.TubeGeometry(cv,n,1,sides),p=G.attributes.position,q=V(),o=V();for(let i=0;i<=n;i++){cv.getPointAt(i/n,o);for(let j=0;j<=sides;j++){const v=i*(sides+1)+j,u=i/n;q.fromBufferAttribute(p,v).sub(o).multiplyScalar(mix(r0,r1,u**.8)*(1+.1*Math.sin(j*2.1+i*.5))).add(o);p.setXYZ(v,q.x,q.y,q.z)}}
    return tint(G,(c,x,y,z)=>c.set(0x7a5138).lerp(C(0xb48a63),clamp(.45+.3*Math.sin(x*23+z*19)+.2*Math.sin(y*9),0,1)))};
  const roots=r=>[0,1.3,2.5,3.8,5.1].map(a=>limb([[Math.cos(a)*r*.4,r*1.3,Math.sin(a)*r*.4],[Math.cos(a)*r*1.05,r*.4,Math.sin(a)*r*1.05],[Math.cos(a+.2)*r*2,-.08,Math.sin(a+.2)*r*2]],r*.5,r*.14,6));
  const APPLE=["#2f7a3c","#5fae48","#b4dc68"],POPLAR=["#2f7a4c","#58a656","#a5d674"],LIME=["#3d8a3c","#7dbd4c","#d0e67a"];
  const leafy=mat({side:2,roughness:.85},{flutter:calm?0:.035,haze:true}),bark=mat({roughness:.95},{haze:true}),fill=mat({roughness:1},{haze:true});
  const stand=(where,s,turn,wood,crown,n,size,col,extra=[])=>{const q=new T.Group(),mid=V();for(const l of crown)mid.add(V(l[0],l[1],l[2]));mid.multiplyScalar(1/crown.length).y-=.5;
    q.add(new T.Mesh(join(wood),bark),new T.Mesh(leaves(crown,n,size,col,mid),leafy),new T.Mesh(join(crown.map(([x,y,z,r])=>{const G=new T.SphereGeometry(r*.88,14,10);G.translate(x,y,z);return tint(G,rise(col[0],col[1],y-r,y+r*1.3))})),fill),...extra);
    q.position.copy(at(where,-.03));q.scale.setScalar(s);q.rotation.y=turn;root.add(q);return q};
  // The apple tree on the left leans towards her; a tall poplar and a birch stand to the right, a lime behind the house.
  const HER_APPLE=[-6.3,15.6];{const fruit=new T.InstancedMesh(new T.SphereGeometry(.13,14,10),new T.MeshStandardMaterial({color:0xe23b34,roughness:.45,envMapIntensity:.6}),13),o=new T.Object3D();
    const crown=[[.1,4.3,0,1.05],[-1.05,3.85,.2,.86],[1.25,3.95,.15,.9],[.45,5.05,-.15,.82],[-.6,4.85,-.1,.8],[1.95,3.45,.35,.56],[-1.75,3.4,.1,.55],[.35,3.7,.75,.72],[-.35,3.75,-.7,.75]];
    let i=0;for(const[l,a,b]of[[1,.2,-.4],[1,1.5,-.55],[2,.3,-.45],[2,1.4,-.2],[7,.9,-.5],[7,2.0,-.25],[7,1.4,.35],[5,1.1,-.4],[0,1.5,.45],[6,1.2,-.35],[2,.9,.5],[1,1.0,.35],[3,1.3,-.1]]){const[x,y,z,r]=crown[l];o.position.set(x+Math.cos(a)*Math.cos(b)*r*1.04,y+Math.sin(b)*r*1.04,z+Math.sin(a)*Math.cos(b)*r*1.04);o.scale.set(1,.92,1);o.updateMatrix();fruit.setMatrixAt(i++,o.matrix)}
    stand(HER_APPLE,1.02,.15,[limb([[0,-.1,0],[.12,.8,.02],[-.05,1.7,0],[.15,2.7,0]],.3,.19,12),limb([[-.03,1.75,0],[-.5,2.5,.05],[-1.1,3.6,.15]],.16,.07),limb([[.08,2.2,0],[.7,2.8,.1],[1.3,3.8,.15]],.17,.07),limb([[.13,2.6,0],[.2,3.4,-.05],[.3,4.6,-.1]],.17,.06),limb([[.85,2.95,.1],[1.4,3.1,.25],[1.9,3.4,.35]],.08,.04),...roots(.3)],crown,2300,.27,APPLE,[fruit]);shade(...HER_APPLE,2.1)}
  {const w=[8.1,17.2],crown=[...Array(9)].map((_,i)=>{const u=i/8;return[.16*Math.sin(i*2.3),1.7+u*4.5,.16*Math.cos(i*1.9),.36+.42*Math.sin((u*.84+.12)*Math.PI)]});stand(w,1.04,0,[limb([[0,-.1,0],[.06,1.2,0],[-.04,3,0],[.03,5.2,0]],.17,.04,10),limb([[0,1.2,0],[.25,1.7,.1],[.4,2.4,.12]],.06,.02),limb([[0,1.5,0],[-.25,2,.08],[-.36,2.7,.1]],.06,.02),...roots(.17)],crown,1500,.22,POPLAR);shade(...w,1.1)}
  {const w=[10.6,20.5],crown=[[0,2.6,0,.95],[-.85,2.3,.1,.7],[.9,2.35,0,.74],[.2,3.4,0,.72],[-.4,3.1,-.2,.6],[.3,2.2,.6,.62]];stand(w,1.05,.6,[limb([[0,-.1,0],[-.1,.7,0],[.05,1.5,0],[0,2.4,0]],.21,.12,10),limb([[0,1.3,0],[-.5,1.8,0],[-.8,2.3,.1]],.09,.04),limb([[.03,1.5,0],[.5,1.9,0],[.85,2.3,0]],.09,.04),...roots(.2)],crown,1100,.25,LIME);shade(...w,1.5)}
  {const w=[6.7,26.6],crown=[[0,2.5,0,1.0],[-.9,2.1,.1,.72],[.95,2.2,0,.78],[.1,3.35,0,.76],[.2,2.1,.65,.65]];stand(w,1.12,2,[limb([[0,-.1,0],[.08,.8,0],[0,1.9,0]],.2,.13),limb([[.05,1.1,0],[-.5,1.6,0],[-.8,2,.1]],.09,.04)],crown,800,.3,LIME);shade(...w,1.4)}

  // --- Small trees and hedges far away: whole lumps are enough there, but no two alike.
  const strew=(G,list,size,cols,low=0)=>{const im=new T.InstancedMesh(G,mat({roughness:1},{haze:true}),list.length),o=new T.Object3D(),k=C(0);list.forEach((p,i)=>{const s=size*(.7+rnd()*.65);o.position.copy(at(p,-low*s));o.rotation.set(0,rnd()*6.3,0);o.scale.set(s*(.85+rnd()*.35),s*(.8+rnd()*.5),s);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,k.set(pick(cols)).multiplyScalar(.9+rnd()*.2))});im.frustumCulled=false;root.add(im);return im};
  const small=balls=>{const t=new T.CylinderGeometry(.07,.12,.7,7,2);t.translate(0,.3,0);const G=blob(balls,.1,20,13),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.045*Math.sin(x*17+y*5)*Math.sin(y*15+1)*Math.sin(z*16+x*3);p.setXYZ(i,x*k,y*k,z*k)}G.computeVertexNormals();G.translate(0,1.15,0);return join([tint(t,flat(0x8a6246)),tint(G,rise(0x9aa89a,0xffffff,.55,1.75))])};
  const KINDS=[small([[0,0,0,.52],[.4,-.12,.1,.36],[-.38,-.08,0,.38],[.06,.38,0,.38]]),small([[0,.1,0,.4],[.08,.62,0,.3],[-.05,-.2,.1,.38],[.03,1.0,0,.17]]),small([[0,0,0,.44],[.46,.05,0,.34],[-.2,.28,.1,.34],[.85,-.08,0,.24]])];
  const groups=[[-3.4,28.4,5,2.2],[11.5,27.4,6,2.4],[-12.6,27,6,2.6],[-17.5,31.5,5,2],[18.5,29,6,3],[-4.2,37.5,6,3.5],[7.8,37,7,4],[17,38,6,4],[-17,38.5,7,4],[-26,40,5,4],[27,41,6,5],[1.5,50,7,6],[-13,50.5,8,7],[14,50,8,6],[26,51,6,6],[-28,51,6,6],[-20,67,9,12],[6,68,9,12],[26,67,9,11]],lists=[[],[],[]];
  for(const[x,d,n,w]of groups)for(let i=0;i<n;i++){const p=[near(x,w),near(d,1.6)];if(Math.hypot(p[0]-HOME[0],p[1]-HOME[1])<2.6)continue;lists[Math.floor(rnd()*3)].push(p);shade(...p,.7,.3)}
  KINDS.forEach((G,i)=>strew(G,lists[i],[1.15,1.2,1.1][i],[0x6fae52,0x84bd5a,0x5f9f55,0x9cc765],.05));
  const shrub=blob([[0,.1,0,.3],[.26,.05,.05,.22],[-.27,.04,0,.23]],.1,10,7);strew(tint(shrub,rise(0x93a08e,0xffffff,-.1,.4)),hedge,.95,[0x6ba850,0x7cb557,0x5e9b50]);for(const h of hedge)if(rnd()<.35)shade(...h,.35,.25);

  // --- Her house: round walls, a soft roof with two ears, a snout for a window, and smoke.
  const lamp=new T.MeshStandardMaterial({color:0xffe9b0,emissive:0xffb84d,emissiveIntensity:.15,roughness:.4}),puffs=[],house=new T.Group();
  {const h=house;h.position.copy(at(HOME,-.04));h.rotation.y=-.24;root.add(h);const M=mat({roughness:.9},{haze:true}),P=[],put=(G,col,x=0,y=0,z=0)=>{G.translate(x,y,z);P.push(typeof col==="function"?tint(G,col):tint(G,flat(col)))};
    put(new T.LatheGeometry([[0,0],[.86,0],[.93,.08],[.95,.5],[.9,1.02],[.8,1.12]].map(p=>new T.Vector2(...p)),36),rise(0xe9d2ae,0xfff3dc,0,.6));
    put(new T.LatheGeometry([[1.22,.9],[1.27,.98],[1.2,1.08],[.98,1.32],[.7,1.68],[.4,1.98],[.16,2.12],[0,2.16]].map(p=>new T.Vector2(...p)),40),(c,x,y,z)=>c.set(0xb8503f).lerp(C(0xf08a6a),clamp((y-.9)/1.2+.13*Math.sin(Math.atan2(z,x)*14)+.1*Math.sin(y*26),0,1)));
    put(new T.LatheGeometry([[0,.96],[1.2,.93]].map(p=>new T.Vector2(...p)),30),0x8d5a45);
    for(const s of[-1,1]){const e=new T.SphereGeometry(.24,20,14),p=e.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.24;p.setX(i,p.getX(i)*(1-.55*Math.max(0,y)));p.setY(i,y*.36);p.setZ(i,p.getZ(i)*.45+.12*Math.max(0,y)**2)}e.computeVertexNormals();e.rotateZ(-s*.62);put(e,rise(0xd9694f,0xf59c7d,1.6,2.2),s*.62,1.93,.18)}
    const door=new T.CylinderGeometry(.33,.33,.08,28);door.rotateX(Math.PI/2);put(door,0x7fae5c,-.2,.4,.95);const base=new T.BoxGeometry(.66,.4,.08);put(base,0x7fae5c,-.2,.2,.95);const arch=new T.TorusGeometry(.36,.05,8,28,Math.PI);put(arch,0x9a6b4a,-.2,.4,.97);for(const s of[-1,1])put(new T.CylinderGeometry(.05,.05,.42,8),0x9a6b4a,-.2+s*.36,.2,.97);put(new T.SphereGeometry(.035,10,8),0xffcf5c,.0,.38,1.02);
    const step=new T.CylinderGeometry(.42,.46,.09,24);step.scale(1,1,.7);put(step,0xd8d2c2,-.2,.03,1.12);
    const ring=new T.TorusGeometry(.2,.045,8,26);ring.rotateY(.55);put(ring,0x9a6b4a,.52,.62,.85);put(new T.CylinderGeometry(.13,.15,.62,14),rise(0xb98d76,0xd9b49c,1.4,2),-.6,1.86,-.25);put(new T.CylinderGeometry(.17,.17,.08,14),0xa87a64,-.6,2.18,-.25);
    for(const a of[.45,.72,1.0,2.32,2.62]){for(const[r,y,k]of[[1.02,.08,.17],[1.1,.2,.055]]){const s=new T.SphereGeometry(k,10,8);put(s,k<.1?pick([0xff8fb0,0xffd35c,0xffffff]):0x5f9f4e,Math.cos(a+(k<.1?.1:0))*r,y,Math.sin(a+(k<.1?.1:0))*r)}}
    h.add(new T.Mesh(join(P),M));const win=new T.Mesh(new T.CircleGeometry(.19,26),lamp);win.position.set(.52,.62,.85);win.rotation.y=.55;h.add(win);for(const s of[-1,1]){const n=new T.Mesh(new T.CapsuleGeometry(.028,.06,4,8),M.pane||(M.pane=new T.MeshStandardMaterial({color:0x9a6b4a})));n.position.set(.52+Math.cos(.55)*s*.065+Math.sin(.55)*.01,.62,.85-Math.sin(.55)*s*.065+Math.cos(.55)*.01);h.add(n)}
    for(let i=0;i<5;i++){const m=new T.Sprite(new T.SpriteMaterial({map:kit.glow,color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.userData.u=i/5;puffs.push(m);h.add(m)}shade(HOME[0],HOME[1],1.5,.4)}

  // --- A low fence along the path and beside the yard.
  {const P=[],paint=rise(0xcdb694,0xfff6e4,0,.4),run=(pts)=>{let old=null;for(const p of pts){const o=at(p,-.04),k=o.clone().add(V(0,.52,0));const post=new T.CylinderGeometry(.045,.055,.56,8);post.translate(0,.27,0);const cap=new T.SphereGeometry(.052,8,6);cap.translate(0,.55,0);const G=tint(join([tint(post,flat(0)),tint(cap,flat(0))]),paint);G.rotateZ((rnd()-.5)*.12);G.translate(o.x,o.y,o.z);P.push(G);
      if(old)for(const y of[.2,.4]){const a=old.clone().add(V(0,y,0)),b=o.clone().add(V(0,y,0)),l=a.distanceTo(b),r=new T.BoxGeometry(l*1.04,.07,.03,1,1,1);tint(r,flat(0xf6e8cf));r.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(1,0,0),b.clone().sub(a).normalize())));r.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);P.push(r)}old=o}};
    const side=(p,k)=>p.map(([x,d],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v);return[x+v/l*k,d-u/l*k]}),some=(p,a,b,n)=>[...Array(n)].map((_,i)=>p[Math.round(mix(a,b,i/(n-1)))]);
    run(some(side(WAY,.72),10,46,9));run([[2.5,24.2],[2.35,25.2],[2.5,26.2]]);run([[5.9,24.4],[6.6,24.5],[7.4,24.7],[8.2,24.8]]);root.add(new T.Mesh(join(P),mat({roughness:.9},{haze:true})))}

  // --- The pond, with stones and reeds.
  const pond=new T.Mesh(new T.CircleGeometry(1,56),new T.MeshStandardMaterial({color:0x7fc9ea,roughness:.12,envMapIntensity:.9}));pond.rotation.x=-Math.PI/2;pond.position.set(POND[0],water,EYE-POND[1]);pond.scale.set(POND[2]*1.12,POND[3]*1.12,1);root.add(pond);
  pond.material.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.vertexShader="varying vec2 vQ;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvQ=position.xy;");s.fragmentShader="varying vec2 vQ;uniform float uT;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
float r=length(vQ);diffuseColor.rgb=mix(diffuseColor.rgb*.82,vec3(.78,.93,.9),smoothstep(.72,1.,r));float w=sin(vQ.y*26.+sin(vQ.x*5.+uT*.5)*1.6+uT*.7)*sin(vQ.x*7.-uT*.3);diffuseColor.rgb+=.16*smoothstep(.72,.98,w)*(1.-r*.6);`)};
  {const st=tint(blob([[0,0,0,.16],[.1,-.02,.03,.12],[-.09,-.03,-.02,.11]],.08,16,10),rise(0xa9afa6,0xffffff,-.08,.14)),L=[],R=[];for(let i=0;i<17;i++){const a=i*.37+rnd()*.2;L.push([POND[0]+Math.cos(a)*POND[2]*1.16,POND[1]+Math.sin(a)*POND[3]*1.16])}strew(st,L,1.25,[0xd6d8cc,0xc3c9c0,0xe3ddcb]);
    const reed=[];for(let i=0;i<5;i++){const a=i*1.3,s=new T.CylinderGeometry(.012,.02,.8+.1*(i%3),5);s.translate(Math.cos(a)*.09,.4,Math.sin(a)*.09);reed.push(tint(s,rise(0x4f8f45,0x9acb62,0,.8)));if(i%2===0){const k=new T.CapsuleGeometry(.035,.13,4,8);k.translate(Math.cos(a)*.09,.82+.05*(i%3),Math.sin(a)*.09);reed.push(tint(k,flat(0x8d5a3c)))}}
    for(const a of[2.3,2.6,2.95,.5,.2,3.4])R.push([POND[0]+Math.cos(a)*POND[2]*1.05,POND[1]+Math.sin(a)*POND[3]*1.05]);strew(join(reed),R,1.05,[0xffffff])}

  // --- The ground itself, once everything has been painted on it, and grass on its near part.
  {const nx=150,nz=110,G=new T.PlaneGeometry(1,1,nx,nz),p=G.attributes.position,uv=G.attributes.uv;for(let j=0,v=0;j<=nz;j++)for(let i=0;i<=nx;i++,v++){const d=D0*(D1/D0)**(j/nz),x=(i/nx*2-1)*WIDE*d;p.setXYZ(v,x,high(x,d),EYE-d);uv.setXY(v,i/nx,j/nz)}
    G.index.array.reverse();G.computeVertexNormals();if(G.attributes.normal.getY(0)<0){G.index.array.reverse();G.computeVertexNormals()}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;root.add(new T.Mesh(G,mat({map:t,vertexColors:false,roughness:1,envMapIntensity:.25},{haze:true})));
    const spots=[];for(let i=0;i<2600;i++){const d=12.8+rnd()**1.4*9,x=(rnd()*2-1)*.72*d;if(inPond(x,d)<1.15||WAY.some(q=>Math.hypot(q[0]-x,q[1]-d)<.5))continue;spots.push([x,d])}
    lawn=strew(tuft,spots,1.15,[0x93cb57,0xa6d765,0x82bd4e])}

  // --- At night the window glows, and fireflies wander near the trees.
  const glow=new T.Sprite(new T.SpriteMaterial({map:kit.glow,color:0xffb457,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));glow.position.set(.62,.62,1.15);glow.scale.set(1.35,1.2,1);house.add(glow);
  const flies=[...Array(16)].map((_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:kit.glow,color:0xfff08a,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})),w=i<7?HER_APPLE:i<11?[4.2,20]:[8.1,17];m.userData={p:at([near(w[0],3.4),w[1]-.9-rnd()],.5+rnd()*2.4),k:rnd()*9};m.scale.setScalar(.26);root.add(m);return m});
  return{lighter(on){lawn.count=on?900:lawn.instanceMatrix.count},tick(t,dark){lamp.emissiveIntensity=mix(.12,1.7,dark);glow.material.opacity=dark*.5;pond.material.color.set(0x7fc9ea).lerp(C(0x6b78c4),dark);
    for(const m of flies){m.visible=dark>.05;const{p,k}=m.userData,s=calm?0:t;m.position.set(p.x+Math.sin(s*.4+k)*.4,p.y+Math.sin(s*.6+k*2)*.25,p.z);m.material.opacity=dark*Math.max(.12,Math.sin(s*1.1+k*3))*.95}
    for(const m of puffs){const u=calm?m.userData.u:(m.userData.u+t*.07)%1;m.position.set(-.6+Math.sin(u*5+t*.2)*.1+u*.35,2.3+u*1.5,-.25);m.scale.setScalar(.35+u*1.0);m.material.opacity=.75*Math.sin(Math.PI*Math.min(1,u*1.05))*(1-.55*dark)}}};
};
