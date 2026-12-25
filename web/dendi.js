// Dendi herself: her skin and joints (dendi.glb, made by model/) and how each mood looks. The scene around her,
// the camera and the glove are in dendi3d.js, and they know her only by what this returns.
//
// Units: her head is about 2 wide. Origin on the ground between her feet, y up, she looks towards +z.
// Blood says what she does and for how long; everything here only shows it.
window.DendiModel=function(T,{calm}){
  const tau=Math.PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),soft=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const root=new T.Group(),touch=[],bones={},rest={},shapes={},SHAPES=["open","puff","smile","frown"];
  const HEAD=V(0,1.92,.62),SNOUT=V(0,1.785,1.7);

  // ---- skin: soft vinyl with fine pores, a warm edge where light passes through, a moist nose, polished hooves
  const night={value:0};
  const skin=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.5,sheen:.55,sheenRoughness:.45,sheenColor:new T.Color(1,.62,.66),clearcoat:.12,clearcoatRoughness:.42,envMapIntensity:.55});
  skin.onBeforeCompile=s=>{s.uniforms.night=night;
    s.vertexShader="varying vec3 vRest;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvRest=position;");
    s.fragmentShader=`uniform float night;varying vec3 vRest;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader
      .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
float moist=smoothstep(1.78,1.93,vRest.z)*smoothstep(.45,.2,length(vRest.xy-vec2(0.,1.765)));float horn=smoothstep(.2,.185,vRest.y);
roughnessFactor=mix(mix(roughnessFactor,.34,moist),.3,horn)+.07*(n3(vRest*9.)-.5);`)
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{vec3 rx=dFdx(vRest),ry=dFdy(vRest);float fine=1.-smoothstep(.006,.02,length(rx)+length(ry));if(fine>0.){vec3 p=vRest*70.;float a=n3(p);vec3 G=vec3(n3(p+vec3(.3,0,0))-a,n3(p+vec3(0,.3,0))-a,n3(p+vec3(0,0,.3))-a)*.16*fine;
vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float d=dot(dx,r1);vec3 nb=abs(d)*normal-sign(d)*(dot(G,rx)*r1+dot(G,ry)*r2);float l=dot(nb,nb);if(l>1e-20)normal=nb/sqrt(l);}}`)
      .replace("#include <opaque_fragment>",`{float e=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.4)*pow(e,2.6)*.34*(1.-.7*night);}
#include <opaque_fragment>`)};
  const strap=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.35,clearcoatRoughness:.4,envMapIntensity:.6});
  strap.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
{float g=smoothstep(.16,.3,vColor.g);metalnessFactor=.75*g;roughnessFactor=mix(roughnessFactor,.24,g);}`)};

  // ---- eyes: dark, wet, with the light drawn on the ball itself so it can never float off its edge
  const gaze={value:V(0,0,1)},spark={value:1},wide={value:0};
  const eyeMat=()=>{const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.3});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{gaze,spark,wide,night});
    s.vertexShader="varying vec3 vBall;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvBall=normalize(position);");
    s.fragmentShader="uniform vec3 gaze;uniform float spark,wide,night;varying vec3 vBall;\n"+s.fragmentShader
      .replace("#include <color_fragment>",`#include <color_fragment>
{vec3 g=normalize(gaze),b=normalize(vBall);float a=acos(clamp(dot(g,b),-1.,1.));vec3 up=normalize(vec3(0,1,0)-g*g.y),rt=cross(up,g);vec2 q=vec2(dot(b,rt),dot(b,up));float w=atan(q.y,q.x);
float pupil=mix(.36,.46,max(wide,night*.6)),iris=.86;float fib=.5+.5*sin(w*37.+3.*sin(w*9.));
vec3 brown=mix(vec3(.050,.014,.009),vec3(.50,.17,.052),smoothstep(.22,-.62,q.y))*(.72+.28*fib);
vec3 c=mix(vec3(.007,.003,.005),brown,smoothstep(pupil-.05,pupil+.09,a));c=mix(c,vec3(.010,.004,.007),smoothstep(iris-.24,iris+.04,a));diffuseColor.rgb=c;}`)
      .replace("#include <opaque_fragment>",`{vec3 n=normalize(normal);float A=length((n.xy-vec2(-.30,.40))*vec2(1.,.92)),B=length(n.xy-vec2(.34,-.36));
float aa=fwidth(A)*1.2;outgoingLight=mix(outgoingLight,vec3(1.),smoothstep(.255+aa,.255-aa,A)*spark);outgoingLight=mix(outgoingLight,vec3(1.,.95,.93),.85*smoothstep(.11+aa,.11-aa,B)*spark);
outgoingLight+=vec3(.20,.25,.36)*smoothstep(.55,.95,length(n.xy))*smoothstep(-.1,.8,n.y)*(1.-.6*night);}
#include <opaque_fragment>`)};return m};
  const shade=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3),q=V();for(let i=0;i<p.count;i++){const k=f(q.fromBufferAttribute(p,i));c[i*3]=k[0];c[i*3+1]=k[1];c[i*3+2]=k[2]}g.setAttribute("color",new T.BufferAttribute(c,3));return g};
  // A lid is a bowl with a rolled edge inside the head and comes down over the ball.
  const PINK=[1,.491,.546],LINE=[.09,.014,.03];
  const lidGeo=upper=>{const pts=[],R=.2345,r=.0095;for(let i=0;i<=26;i++){const a=i/26*(Math.PI/2);pts.push(new T.Vector2(Math.max(1e-4,Math.sin(a)*R),Math.cos(a)*R))}for(let i=1;i<=9;i++){const a=i/9*Math.PI;pts.push(new T.Vector2(R-r+Math.cos(a)*r,-Math.sin(a)*r*1.35))}
    const g=new T.LatheGeometry(pts,56);return shade(g,p=>{const e=soft(.05,.0,p.y),k=soft(.20,.02,p.y)*.35,c=[PINK[0]*(1-k*.12),PINK[1]*(1-k),PINK[2]*(1-k)];return upper&&p.z>-.05?c.map((x,i)=>x+(LINE[i]-x)*soft(.012,-.002,p.y)):c.map(x=>x*(1-.25*e))})};
  const lidMat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.5,envMapIntensity:.5,side:2});
  const upGeo=lidGeo(true),lowGeo=lidGeo(false),ballGeo=new T.SphereGeometry(.22,48,36);
  const eyes=[-1,1].map(k=>{const g=new T.Group(),b=new T.Mesh(ballGeo,eyeMat()),u=new T.Mesh(upGeo,lidMat),l=new T.Mesh(lowGeo,lidMat),U=new T.Group(),L=new T.Group();g.position.set(k*.45,2.12,1.655).sub(HEAD);g.rotation.y=k*.30;g.scale.set(.94,1.14,.8);U.add(u);L.add(l);L.scale.setScalar(.985);L.rotation.z=Math.PI;g.add(b,U,L);u.castShadow=true;b.receiveShadow=true;return{g,k,u,l,U,b}});

  // ---- tongue, apple, light
  const pinkish=(c,r=.4,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.5,...o});
  const tongueGeo=(()=>{const g=new T.SphereGeometry(1,32,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.15,y*.052-(y>0?.022*Math.exp(-((x/.16)**2))*(z>-.4?1:0):0),(z+1)*.17)}g.computeVertexNormals();return g})(),tongue=new T.Mesh(tongueGeo,pinkish(0xf0647c,.38));tongue.castShadow=tongue.receiveShadow=true;
  // The apple in five states, each with one more bite taken out of it.
  const apple=new T.Group(),APPLE=[];{const flesh=[.93,.78,.50],bites=[[.16,.17,-.13,.155],[-.15,.16,-.12,.15],[.02,.03,-.21,.15],[.0,.2,.02,.12]];
    for(let n=0;n<5;n++){const g=new T.SphereGeometry(1,56,40),p=g.attributes.position,c=new Float32Array(p.count*3),q=V(),d=V(),o=V();
      for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const t=Math.hypot(q.x,q.z),dip=.30*Math.exp(-t*t*9)*(q.y>0?1:.45),R=.235*(1-dip)*(1+.05*Math.cos(Math.atan2(q.z,q.x)*5)*(q.y<0?.5:.12)*t);q.multiplyScalar(R);q.y*=.92;let bit=0;
        for(const[x,y,z,r]of bites.slice(0,n)){o.set(x,y,z);d.copy(q);for(let s=0;s<30&&d.distanceTo(o)<r;s++)d.multiplyScalar(.95);if(d.lengthSq()<q.lengthSq()-1e-7){bit=1;q.copy(d)}}
        p.setXYZ(i,q.x,q.y,q.z);const streak=.86+.14*Math.sin(Math.atan2(q.z,q.x)*23)*t;(bit?flesh:[.72*streak,.035+.05*(1-t),.035]).forEach((x,k)=>c[i*3+k]=x)}
      g.setAttribute("color",new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,pinkish(0xffffff,.28,{vertexColors:true}));m.castShadow=m.receiveShadow=true;APPLE.push(m);apple.add(m)}
    const stalk=new T.Mesh(new T.CylinderGeometry(.011,.016,.13,10),pinkish(0x5d3a1e,.8));stalk.position.set(.0,.2,.03);stalk.rotation.z=-.25;const leaf=new T.Mesh(new T.SphereGeometry(1,20,12),pinkish(0x5fae3f,.5));leaf.scale.set(.085,.012,.042);leaf.position.set(.09,.235,.04);leaf.rotation.set(.2,.3,.35);stalk.castShadow=leaf.castShadow=true;apple.add(stalk,leaf)}
  const lens=new T.Mesh(new T.SphereGeometry(.118,32,16,0,tau,0,Math.PI/2),new T.MeshPhysicalMaterial({color:0xffffff,emissive:0xff3366,roughness:.12,clearcoat:1,envMapIntensity:.6}));lens.rotation.x=Math.PI/2;lens.scale.y=.42;
  const shine=new T.Sprite(new T.SpriteMaterial({map:(()=>{const k=document.createElement("canvas");k.width=k.height=64;const g=k.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"#fff");q.addColorStop(.35,"#ffffff66");q.addColorStop(1,"#ffffff00");g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(k)})(),transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}));shine.scale.setScalar(.7);

  // ---- what a finger or the glove can touch: simple solids on the joints, never drawn
  const proxy=(s,bone,at,size)=>{const m=new T.Mesh(new T.SphereGeometry(1,24,16));m.visible=false;m.userData.s=s;m.scale.set(...size);m.position.set(...at).sub(rest[bone]);bones[bone].add(m);touch.push(m)};

  // ---- reading dendi.glb
  const load=async()=>{const r=await fetch("dendi.glb");if(!r.ok)throw Error("dendi.glb "+r.status);const buf=await r.arrayBuffer(),jl=new DataView(buf).getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))).extras,bin=28+jl,[S,D]=J.scale;
    const K={I2:Int16Array,I1:Int8Array,U1:Uint8Array,U2:Uint16Array,U4:Uint32Array},get=i=>{const[o,t,n]=J.views[i];return new K[t](buf,bin+o,n)};
    const list=J.bones.map(b=>{const o=new T.Bone();o.name=b.name;o.position.fromArray(b.at);bones[b.name]=o;return o});J.bones.forEach((b,i)=>{if(b.up>=0)list[b.up].add(list[i])});bones.root.updateMatrixWorld(true);
    for(const b of list)rest[b.name]=V().setFromMatrixPosition(b.matrixWorld);const skeleton=new T.Skeleton(list);root.add(bones.root);
    for(const m of J.meshes){const g=new T.BufferGeometry(),n=m.count,p=get(m.position),c=get(m.color),w=get(m.skin),P=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint8Array(n*4),W=new Uint8Array(n*4);
      for(let i=0;i<n*3;i++){P[i]=p[i]/32767*S;C[i]=(c[i]/255)**2}for(let i=0;i<n;i++){I[i*4]=w[i*3];I[i*4+1]=w[i*3+1];W[i*4]=w[i*3+2];W[i*4+1]=255-w[i*3+2]}
      g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(new Int8Array(get(m.normal)),3,true));g.setAttribute("color",new T.BufferAttribute(C,3));g.setAttribute("skinIndex",new T.BufferAttribute(I,4));g.setAttribute("skinWeight",new T.BufferAttribute(W,4,true));g.setIndex(new T.BufferAttribute(get(m.index),1));
      if(m.shapes.length){g.morphTargetsRelative=true;g.morphAttributes.position=[];g.morphAttributes.normal=[];for(const s of m.shapes){const at=get(s.at),mv=get(s.move),tn=get(s.turn),A=new Float32Array(n*3),B=new Float32Array(n*3);at.forEach((k,i)=>{for(let a=0;a<3;a++){A[k*3+a]=mv[i*3+a]/32767*D;B[k*3+a]=tn[i*3+a]/127*2}});g.morphAttributes.position.push(new T.BufferAttribute(A,3));g.morphAttributes.normal.push(new T.BufferAttribute(B,3))}}
      const o=new T.SkinnedMesh(g,m.name==="hard"?strap:skin);o.name=m.name;o.bind(skeleton,new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true;if(m.shapes.length){o.updateMorphTargets();m.shapes.forEach((s,i)=>shapes[s.name]=v=>o.morphTargetInfluences[i]=v)}root.add(o)}
    for(const e of eyes)bones.head.add(e.g);bones.head.add(tongue,apple);const tag=rest.tag;lens.position.set(0,-.24,.047);shine.position.set(0,-.24,.14);bones.tag.add(lens,shine);void tag;
    proxy(1,"head",[0,1.96,.82],[1.08,.97,.95]);proxy(6,"snout",[0,1.785,1.86],[.37,.29,.24]);proxy(1,"body",[0,1.15,-.25],[.82,.76,1]);proxy(16,"tag",[0,rest.tag.y-.24,rest.tag.z+.02],[.2,.2,.07]);
    for(const[k,q]of[[-1,"L"],[1,"R"]]){proxy(1,"ear"+q,[k*.92,2.98,.82],[.3,.42,.16]);for(const f of"FB")proxy(32,"leg"+f+q,[rest["leg"+f+q].x,.4,rest["leg"+f+q].z],[.27,.42,.3])}proxy(1,"tuft",[0,3.0,1.04],[.33,.24,.17]);proxy(1,"tailA",[0,1.55,-1.5],[.2,.2,.25]);
    for(const b of list)b.userData.p=b.position.clone();up=true};

  // ---- movement. A spring follows its target with weight: it lags, overshoots a little and settles.
  let up=false;const springs={};
  const spring=(id,to,hz,damp,dt)=>{const s=springs[id]||(springs[id]={x:to,v:0}),w=hz*tau,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){s.v+=(w*w*(to-s.x)-2*damp*w*s.v)*h;s.x+=s.v*h}return s.x};
  const near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),wave=(t,a,b,c)=>.5*Math.sin(t*a)+.3*Math.sin(t*b+1.3)+.2*Math.sin(t*c+4.1);
  let blink=2,twice=false,shut=0,walk=0,sit=0,air=0,turn=0,spin=0,cheer=0,fond=0,jolt=0,lit=0,flick=3,flickOf=1,flickAt=9,twitch=2,twitchAt=9,dart=1,dx=0,dy=0,wagAt=9,wag=5,lastY=0,lastV=0,mouth=0;
  const m4=new T.Matrix4(),inv=new T.Matrix4(),hip=V(),aim=V(),down=V(0,-1,0),quat=new T.Quaternion(),q2=new T.Quaternion(),qx=new T.Quaternion(),sc=V(),FEET=[["FL",-1,1],["FR",1,1],["BL",-1,-1],["BR",1,-1]];
  const place=(b,x=0,y=0,z=0)=>{const p=bones[b].userData.p;bones[b].position.set(p.x+x,p.y+y,p.z+z)};

  return{
    /// Resolves when she can be shown. Until then the scene stays empty.
    ready:load(),
    /// Everything of hers, to be put into the scene.
    root,
    /// What a finger or the glove can touch. `userData.s`: 1 fur, 6 nose, 16 collar button, 32 legs.
    touch,
    /// Places on her, in the world. The nose is where a hand touches it, `perch` where a butterfly sits on it,
    /// the crown the top of her head, the face what the camera looks for.
    nose:v=>up?bones.snout.localToWorld(v.set(0,0,.37)):v.copy(SNOUT),perch:v=>up?bones.snout.localToWorld(v.set(0,.29,.2)):v.copy(SNOUT),crown:v=>up?bones.head.localToWorld(v.set(0,1.02,.42)):v.set(0,2.94,1),face:v=>up?bones.head.localToWorld(v.set(0,.04,.1)):v.copy(HEAD),
    /// How high she is: 0 on the ground, 1 at the top of her somersault. For the shadow under her feet.
    lift:()=>clamp(lastY/1.2),
    /// Small things on top of any mood: "cheer" a happy hop, "wriggle" a giggle, "hic" one jolt.
    react(what){if(what==="cheer")cheer=1;else if(what==="hic")jolt=1;else fond=1},
    /// One picture. `s` is described in README.md; `t` is the time and `dt` the step, in seconds.
    pose(s,t,dt){
      if(!up)return;dt=clamp(dt||0,0,.05);const k=calm?.35:1,m=s.mood,T0=s.t,g=s.gaze;night.value=s.dark;skin.envMapIntensity=.55-.3*s.dark;lidMat.envMapIntensity=skin.envMapIntensity;
      const bed=m===20?soft(250,560,T0):0,abed=s.sleep?1:bed,awake=1-abed,dance=m===2,joy=m===13||m===19;
      sit=near(sit,abed,2.6,dt);const lie=soft(0,1,sit);
      const move=s.legs!==0&&m!==14&&m!==15;walk=near(walk,move?1:0,8,dt);const amp=walk*k,ph=s.phase;

      // Jump and somersault: crouch, flight, landing. Blood gives the ticks; the arc is a real throw.
      let fly=0,press=0,tuck=0;
      if(m===14&&T0<140){const u=T0%70/70;fly=u>.14&&u<.88?4*(u-.14)*(.88-u)/.5476:0;press=u<.14?Math.sin(u/.14*Math.PI)*.9:u>.88?Math.sin((u-.88)/.12*Math.PI)*.8:0;tuck=fly;fly*=.78}
      if(m===15){const u=clamp((T0-15)/110);fly=4*u*(1-u);press=T0<15?Math.sin(T0/15*Math.PI)*1.1:T0>125&&T0<148?Math.sin((T0-125)/23*Math.PI)*1.1:0;tuck=fly;turn=calm?0:soft(0,1,u)*tau;fly*=1.2}else turn=turn>.01&&turn<tau-.02?near(turn,tau,8,dt):0;
      air=fly*k>air?fly*k:near(air,fly*k,16,dt);cheer=Math.max(0,cheer-dt*1.2);
      const hop=Math.abs(Math.sin(cheer*tau))*.36*cheer*k+(m===13?Math.abs(Math.sin(t*9))*.2*k:0),beat=dance?T0*tau/96:0,bar=dance?T0/48%8:0,nod=bar>=4&&bar<6?Math.max(0,Math.sin(beat*2))*k:0,whirl=dance&&!calm&&T0>=288?soft(6,7.9,bar):0,bounce=dance?Math.abs(Math.sin(beat))*(whirl>0&&whirl<1?.30:.13)*k:0;
      if(whirl>0)spin=whirl*tau;else spin=spin>.01&&spin<tau-.02?near(spin,tau,7,dt):0;
      const y=air+hop+(whirl>0&&whirl<1?bounce:0);const vy=(y-lastY)/Math.max(dt,.001),push=clamp((vy-lastV)*.05,-1.5,1.5);lastY=y;lastV=near(lastV,vy,30,dt);
      const land=hop>0&&hop<.05?.35:0,sq=spring("squash",1-.17*press*k-.06*land-(dance?.07*Math.abs(Math.cos(beat))**3*k:0)+clamp(vy*.018,-.05,.09)*k,4.2,.42,dt);
      const wideness=1/Math.sqrt(sq),R=bones.root;R.scale.set(wideness,sq,wideness);R.rotation.x=turn;R.position.set(0,y+1.45-1.45*Math.cos(turn),-1.45*Math.sin(turn));
      R.rotation.y=near(R.userData.y||0,dance?Math.sin(beat*.5)*.26*k:(s.wide?0:g.x*.22-.12*awake),4.5,dt);R.rotation.order="YXZ";const facing=R.userData.y=R.rotation.y;R.rotation.y=facing+spin;

      // The trunk: breath, weight moving from foot to foot, a roll in the walk, hips in the dance.
      const slow=s.sleep||abed>.6,breath=Math.sin(t*(slow?1.35:2.3))+(slow?.25*Math.sin(t*2.7+.6):0),shift=wave(t,.43,.71,1.13)*awake*(1-walk)*k;
      const bx=spring("bx",shift*.045+(dance?Math.sin(beat)*.10*k:0),dance?3.2:1.6,.7,dt),by=-.31*lie-.05*press*k+bounce*.4-(dance?.05:0)+Math.abs(Math.sin(ph))*.055*amp+breath*(slow?.012:.005);
      const B=bones.body,step=Math.sin(ph);place("body",bx,by,(m===6?.06:0)-.05*lie);B.rotation.set(spring("bp",(m===4?(s.snout?.10:-.07):0)+(m===6?.07:0)+.02*Math.sin(ph*2)*amp,3,.6,dt),(dance?-Math.sin(beat)*.10*k:0)+step*.045*amp,spring("br",step*.05*amp-bx*.45+(dance?Math.sin(beat)*.10*k:0)+Math.sin(fond*13)*.035*fond*k,3.2,.55,dt));
      const br=breath*(slow?.022:.010);B.scale.set(1+br,1+br*.8,1+br*.6);

      // The head: it leads with the look, then the rest follows.
      const huh=s.huh<1.7&&!s.sleep?Math.sin(Math.min(1,s.huh/.35)*1.57)*(s.huh<1?1:-.7)*(s.huh>1.4?(1.7-s.huh)/.3:1):0;fond=Math.max(0,fond-dt*.9);jolt=Math.max(0,jolt-dt*3.5);
      const sneeze=m===4?(s.snout?.34:-.27*soft(0,38,T0)):0,yawn=m===20?Math.sin(clamp(T0/150)*Math.PI):0,cyc=T0%160,meal=m===7,reachA=meal&&T0<806?soft(118,150,cyc)*(cyc<160?1:0)+(T0>=160?1-soft(0,16,cyc):0):0,full=meal&&T0>=160&&T0<960?soft(4,18,cyc)*(1-soft(96,118,cyc)):0,chew=full*Math.sin(T0*.19),idle=awake*(1-walk)*k*(s.wide?.4:1);
      const hy=abed>.6?.12:s.wide?0:g.x*.36+wave(t,.31,.53,.97)*.05*idle,hx=abed>.6?.15:-.24*yawn+(s.wide?-.07:sneeze-g.y*.22+(meal?.02+.16*reachA+chew*.045-.05*full:0)+(m===5?.10:0)+nod*.26+(m===17?-.05:0)+(m===18?.13:0))+wave(t,.37,.83,1.21)*.02*idle,hz=abed>.6?.13:huh*.34+(m===16?.14:0)+(m===5?.12+Math.sin(t*1.7)*.04:0)+Math.sin(fond*12)*.17*fond*k+(dance?Math.sin(beat*.5+.7)*.24*k:0)-step*.035*amp+wave(t,.29,.61,1.07)*.03*idle;
      const H=bones.head,HY=spring("hy",clamp(hy,-.42,.42),2.1,.72,dt),HX=spring("hx",clamp(hx,-.36,.34),s.mood===4?6:2.4,.62,dt),HZ=spring("hz",clamp(hz,-.38,.38),2.3,.58,dt);
      H.rotation.set(clamp(HX,-.4,.36),clamp(HY,-.45,.45),clamp(HZ,-.42,.42));H.scale.set(1/(1+br),1/(1+br*.8),1/(1+br*.6));
      place("head",0,breath*(slow?.012:.006)+Math.sin(jolt*Math.PI)*.10*k-Math.abs(Math.sin(ph-.6))*.03*amp-.05*press*k,(m===6?.16:0)+.03*lie+.10*reachA*k);

      // Ears hang on springs, so they trail behind every turn, hop and stop.
      const perk=spring("perk",s.listen||joy?1:abed>.5||m===18||m===8?-1:clamp(s.hear*1.5)+(m===3?.3:0),3,.6,dt);
      flick-=dt;flickAt+=dt;if(flick<0){flick=2.5+Math.random()*6;flickOf=Math.random()<.5?-1:1;if(awake>.5||Math.random()<.2)flickAt=0}
      const pull=spring("earPull",0,3.4,.22,dt);springs.earPull.v+=(-push*4.5-(springs.hx.v*.35))*Math.min(1,dt*22);
      for(const[q,S]of[[-1,"L"],[1,"R"]]){const f=flickOf===q&&flickAt<.45?Math.sin(flickAt/.45*Math.PI*3)*(1-flickAt/.45)*k:0,side=springs.hz.v*.05*q+springs.hy.v*.03;const lift=.24*perk+pull*.20+.018*Math.sin(t*2.1+q)-(huh&&q>0?.24*Math.abs(huh):0)+(s.wide?Math.max(0,Math.sin(t*3+q))*.08*k:0)+f*.10-side;
        bones["ear"+S].rotation.set(-.10*perk+f*.10-springs.hx.v*.03,-q*.10*perk,q*clamp(lift,-.42,.36));bones["tip"+S].rotation.set(.16*(1-perk)-.04+clamp(-springs.hx.v*.07-pull*.35,-.35,.35),0,q*clamp(lift*.55+f*.35+pull*.25-side,-.4,.4))}
      bones.tuft.rotation.set(clamp(-springs.hx.v*.05-pull*.3,-.25,.25)+.02*Math.sin(t*1.7),0,clamp(-springs.hz.v*.06-springs.hy.v*.03,-.25,.25)+.02*Math.sin(t*1.3));

      // The nose twitches now and then, and pushes out when Blood says so.
      twitch-=dt;twitchAt+=dt;if(twitch<0){twitch=1.8+Math.random()*5;twitchAt=0}const tw=(twitchAt<.6?Math.sin(twitchAt*26)*(1-twitchAt/.6):0)*k*awake+(m===3?Math.sin(t*19)*.9*k:0),out=spring("nose",s.snout/255,7,.5,dt);
      place("snout",0,out*.10*k+tw*.012,out*.16*k);bones.snout.rotation.set(-out*.10-tw*.05,0,s.snout?Math.sin(t*24)*.045*k:tw*.02);bones.snout.scale.set(1+tw*.018-out*.03,1-tw*.022+out*.02,1);
      wag-=dt;wagAt+=dt;if(wag<0){wag=3+Math.random()*7;wagAt=0}const wg=joy||dance||fond>.1||m===5?1:wagAt<1.3?.8*Math.sin(wagAt/1.3*Math.PI):.12;bones.tailA.rotation.set(-.12*lie,Math.sin(t*(wg>.5?17:3))*.42*wg*k*awake,Math.sin(t*(wg>.5?17:3)+.5)*.16*wg*k);bones.tailB.rotation.set(0,Math.sin(t*(wg>.5?17:3)-1)*.35*wg*k*awake,0);
      bones.tag.rotation.set(clamp(spring("tagx",0,1.9,.16,dt),-.05,.5),0,clamp(spring("tagz",-B.rotation.z*.9,1.7,.16,dt),-.35,.35));springs.tagx.v+=push*.9*Math.min(1,dt*30);

      // Feet stay where they stand; the legs reach for them.
      B.updateMatrix();inv.copy(B.matrix).invert();qx.setFromRotationMatrix(m4.extractRotation(B.matrix)).invert();
      for(const[n,sx,fr]of FEET){const L="leg"+n,F="foot"+n,h0=rest[L],f0=rest[F],pair=sx*fr<0?1:-1,c=ph+(pair>0?0:Math.PI),lift=Math.max(0,Math.sin(c+Math.PI/2));
        // A foot swings forward in the air and rides back with the ground.
        let x=f0.x,yy=f0.y,z=f0.z,pitch=0;z+=Math.sin(c)*.40*amp;yy+=lift*.17*amp;pitch-=Math.cos(c)*.0+Math.sin(c)*-.22*amp-lift*.18*amp;
        if(dance){const on=Math.max(0,Math.sin(beat+(sx*fr>0?0:Math.PI)))**.8*k*(fr>0?1:.45);yy+=on*.19;z+=on*.10*fr;pitch-=on*.30}
        if(tuck){yy+=(.16+.05*fr)*tuck*k;z+=(fr>0?.16:-.10)*tuck*k;pitch+=(fr>0?-.45:.5)*tuck*k}
        if(lie>.001){const lx=fr>0?f0.x*1.12:f0.x*1.5,lz=fr>0?.84:-.40,ly=.226;x+=(lx-x)*lie;z+=(lz-z)*lie;yy+=(ly-yy)*lie;pitch+=((fr>0?-.28:-.12)-pitch)*lie}
        yy+=.27*Math.abs(Math.sin(pitch));// a tilted hoof stands on its edge
        aim.set(x,yy,z).applyMatrix4(inv).sub(hip.copy(bones[L].position));const l=aim.length();quat.setFromUnitVectors(down,aim.multiplyScalar(1/l));const st=clamp(l/(h0.y-f0.y),.55,1.35);bones[L].quaternion.copy(quat);bones[L].scale.set(1,st,1);
        q2.setFromAxisAngle(aim.set(1,0,0),pitch);bones[F].quaternion.copy(quat).invert().multiply(qx).multiply(q2);bones[F].scale.set(1,1+(1/st-1)*Math.abs(Math.cos(pitch)),1+(1/st-1)*Math.abs(Math.sin(pitch)))}

      // Eyes: small darts, blinks that sometimes come in twos, a lower lid that rises with a smile.
      dart-=dt;if(dart<0){dart=.5+Math.random()*2.2;dx=(Math.random()-.5)*.16;dy=(Math.random()-.5)*.10}
      const lx=near(gaze.value.x/Math.max(.2,gaze.value.z),m===17?0:g.x*.42+dx*idle,16,dt),ly=near(gaze.value.y/Math.max(.2,gaze.value.z),g.y*.30+dy*idle+(meal?-.22*(1-full):0),16,dt);gaze.value.set(lx,ly,1).normalize();wide.value=near(wide.value,s.wide||joy?1:0,6,dt);
      blink-=dt;if(blink<-.15){twice=!twice&&Math.random()<.25;blink=twice?.12:1.6+Math.random()*3.6}
      const smile=spring("smile",abed>.5?.25:joy||m===5||m===16||m===6?1:dance?1:m===10||m===18||m===8||m===17?0:s.wide?.35:.18+.12*Math.sin(t*.4),3,.8,dt);
      const close=s.sleep||m===6||m===5?1:m===4?(T0<75?.55+.45*soft(5,35,T0):.1):m===20?Math.max(yawn*.85,soft(150,500,T0)):m===21?.5:m===18?.40:blink<0?1:m===10?.6:s.wide?-.06:dance&&nod>.2?1:.0;shut=near(shut,close,blink<0?42:24,dt);
      eyes.forEach((e,i)=>{const own=m===21?(i?1:.42):m===16&&!i?1:shut,squint=(.13*smile+.42*full)*(1-Math.max(0,own)*.5);e.u.rotation.x=-1.27+own*1.65;e.l.rotation.x=-1.32+own*.96+squint*(1-Math.max(0,own));e.U.rotation.z=(m===18?e.k*.38:m===8||m===10?-e.k*.26:-e.k*.05)*(1-.6*Math.max(0,own))});spark.value=1;

      // Mouth: the lips are part of her skin.
      const talk=s.talk,o=meal?(cyc>=118&&T0<790?.85*soft(118,146,cyc):T0>=850?.42*(1-soft(975,1000,T0)):Math.max(0,.16*chew,T0>=160&&cyc<5?.4:0)):m===16?.62:m===17||m===18?0:Math.max(yawn,talk*(.55+.35*Math.sin(t*21)*Math.sin(t*13.7)),s.wide&&m!==21?.30:0,m===13?.6:0,dance?.12+.4*nod+(whirl>0&&whirl<1?.45:0):0,m===4&&T0<40?.35*soft(0,38,T0):0,s.sleep?.07+.05*breath:0);mouth=near(mouth,o,20,dt);
      const puff=spring("puff",m===17?1+.05*Math.sin(t*6):meal?.40*full+.08*chew:m===4&&s.snout?.4:0,4,.45,dt);
      shapes.open(clamp(mouth,0,1));shapes.puff(clamp(puff,0,1.08));shapes.smile(clamp(smile*(1-clamp(puff))));shapes.frown(spring("frown",m===18?1:m===10?.8:m===8?.55:0,3,.7,dt));
      const lips=meal&&T0>=850&&T0<975,lick=spring("lick",m===16?1:lips?.55:0,3.5,.5,dt);tongue.position.set(.0,1.29-HEAD.y-.105*mouth,1.36-HEAD.z-.06*mouth+.24*lick);tongue.rotation.set(.12+.55*lick,0,lick*Math.sin(t*5)*.06);if(lips){tongue.position.x=Math.sin((T0-850)*.1)*.13;tongue.rotation.x-=.35}else tongue.position.x=0;tongue.scale.set((.6+.4*mouth)*(1-.08*lick),1,1+.18*lick);tongue.visible=mouth>.14&&(!meal||lips);
      {const n=Math.floor(T0/160);apple.visible=meal&&T0<800;APPLE.forEach((a,i)=>a.visible=i===Math.min(4,n));
        // It comes up to meet her mouth, jerks as she bites, and sinks back while she chews.
        const jerk=n>0?Math.exp(-cyc*.09)*Math.sin(cyc*.45):0;apple.position.set(.02*jerk,1.02-HEAD.y+.19*reachA+.012*Math.sin(t*2),2.0-HEAD.z-.09*reachA);apple.rotation.set(.15+.25*reachA+.2*jerk,.35*Math.sin(T0*.01),.10*jerk);apple.scale.setScalar(soft(0,22,T0)*(1+.10*Math.exp(-(((T0-24)/9)**2)))*.96+.001)}
      const c=s.light?0x18e07a:s.sleep?0x331122:s.dance?0xff9a2e:0xff3366;lit=near(lit,s.light?1:0,9,dt);lens.material.emissive.setHex(c);lens.material.color.setHex(c).multiplyScalar(.45);lens.material.emissiveIntensity=s.light?1.2+.35*Math.sin(t*7):s.sleep?.15:.75;shine.material.color.setHex(c);shine.material.opacity=(s.sleep?0:.12)+lit*(.55+.15*Math.sin(t*7));
      root.updateMatrixWorld(true);
    }
  };
};
