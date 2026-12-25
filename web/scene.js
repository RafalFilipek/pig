// The place where Dendi lives: light, sky, meadow, hills and clouds. She is lit here but drawn in dendi.js.
// `DendiScene(THREE, renderer, scene, {calm})` returns `tick({t, dt, dark, phase, lift})` and `lighter(on)`.
window.DendiScene=function(T,r,scene,{calm}){
  const R=8,C=c=>new T.Color(c),mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
  // Colours keep their hue up to the highlights: the Khronos neutral curve.
  T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",
   `vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;
    float n=1.-.0576/(p+.24-.76);c*=n/p;return mix(c,vec3(n),1.-1./(.15*(p-n)+1.));}`);
  r.toneMapping=T.CustomToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;

  // --- Light. Every number has a day and a night value; `dark` moves between them.
  const LIGHT={sun:[[0xffecd4,2.75],[0xd3d2ff,1.15]],sky:[[0xe2efff,0xe9cfae,.95],[0x9a92cc,0x6b5578,.95]],rim:[[0xfff0dc,1.8],[0xa9bcff,2.4]],exposure:[1.02,.98]};
  const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight(),rim=new T.DirectionalLight();
  sun.position.set(-3.5,7,5.5);rim.position.set(3.5,4.5,-5);scene.add(sun,hemi,rim);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=5;sun.shadow.normalBias=.06;sun.shadow.bias=-.0015;
  Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:18});
  {const s=new T.Scene();s.background=C(0xc3d6ea);const box=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C(c).multiplyScalar(k),side:2,toneMapped:false}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
   box(0xfff6ea,6,-4,5,5,4,4);box(0xffd9c0,2.4,6,2,3,3,5);box(0x9cc47e,.9,0,-5,0,14,14);
   const was=r.toneMapping;r.toneMapping=T.NoToneMapping;const p=new T.PMREMGenerator(r);scene.environment=p.fromScene(s,.04).texture;p.dispose();r.toneMapping=was}

  // --- Shared by the plants and the ground: wind, night, and the soft dark under her feet.
  const U={time:{value:0},dark:{value:0},under:{value:1},wet:{value:0}};
  const NOISE=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`;
  // `sway`: how far a plant one unit tall bends. `under`: darkened where she stands.
  const mat=(o={},{sway=0,under=false}={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:.4,...o});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.time,uU:U.under,uN:U.dark,uP:U.wet});
      if(sway)s.vertexShader="uniform float uT,uP;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{vec3 o=instanceMatrix[3].xyz;float w=uT*1.5+o.x*1.1+o.z*.8;float b=position.y*position.y*${sway.toFixed(3)}/(.25+position.y);transformed.x+=(sin(w)+.4*sin(w*2.3+o.y))*b;transformed.z+=cos(w*.8)*b*.6;
// Rain puddles (surprises.js) press the grass down.
vec2 g=(modelMatrix*instanceMatrix[3]).xz;float d=min(min(length(g-vec2(-1.15,1.5))-.42,length(g-vec2(1.2,1.2))-.5),length(g-vec2(.2,2.3))-.3);transformed.y*=1.-uP*(1.-smoothstep(.05,.2,d));}`);
      if(o.side===2)s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>",T.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0","1.0"));
      s.fragmentShader="uniform float uN;\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vec3(.7,.62,.92),uN);");
      if(under){s.vertexShader="varying vec3 vW;\n"+s.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vW=(modelMatrix*q).xyz;}`);
       s.fragmentShader="varying vec3 vW;uniform float uU;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{vec2 q=(vW.xz-vec2(0.,-.1))/vec2(1.05,1.35);diffuseColor.rgb*=1.-.6*uU*exp(-dot(q,q)*1.7);}`)}};
    m.customProgramCacheKey=()=>"meadow"+sway+under+(o.side||0);return m};

  // --- Shapes. `join` makes one coloured geometry out of parts; `blob` one smooth lump out of balls.
  let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const tint=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3),c=C(0);for(let i=0;i<p.count;i++){f(c,p.getX(i),p.getY(i),p.getZ(i));a.set([c.r,c.g,c.b],i*3)}g.setAttribute("color",new T.BufferAttribute(a,3));return g};
  const flat=c=>{const k=C(c);return q=>q.copy(k)},rise=(a,b,lo,hi)=>{const p=C(a),q=C(b);return(c,x,y)=>c.copy(p).lerp(q,T.MathUtils.smoothstep(y,lo,hi))};
  const join=parts=>{const P=[],N=[],K=[],I=[];let base=0;for(const g of parts){const n=g.attributes.position.count;for(const[to,a]of[[P,"position"],[N,"normal"],[K,"color"]])for(const v of g.attributes[a].array)to.push(v);for(const i of g.index.array)I.push(i+base);base+=n}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setIndex(I);return g};
  const blob=(balls,k,w=40,h=26)=>{const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),e=.004;
    const far=(x,y,z)=>{let d=9;for(const[a,b,c,q]of balls){const f=Math.hypot(x-a,y-b,z-c)-q,m=clamp(.5+.5*(f-d)/k,0,1);d=mix(f,d,m)-k*m*(1-m)}return d};
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let s=4;for(let j=0;j<48;j++){const d=far(v.x*s,v.y*s,v.z*s);if(d<.002||s<.05)break;s-=d*.9}
      v.multiplyScalar(s);p.setXYZ(i,v.x,v.y,v.z);const d=far(v.x,v.y,v.z),x=far(v.x+e,v.y,v.z)-d,y=far(v.x,v.y+e,v.z)-d,z=far(v.x,v.y,v.z+e)-d,l=Math.hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)}return g};

  // --- Sky: a clear blue that warms towards the ground; at night indigo with stars.
  const DAY=[0x58b4ee,0xa9dcf5,0xfff0d8].map(C),NIGHT=[0x10163f,0x2b2c6b,0x6a5596].map(C);
  const sky=new T.Mesh(new T.SphereGeometry(50,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{a:{value:C(0)},b:{value:C(0)},c:{value:C(0)},n:U.dark,t:U.time},
    vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`uniform vec3 a,b,c;uniform float n,t;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);}
void main(){vec3 d=normalize(p);float y=d.y;vec3 k=mix(c,b,smoothstep(-.06,.13,y));k=mix(k,a,smoothstep(.08,.5,y));
k+=vec3(1.,.82,.55)*.16*(1.-n)*exp(-dot(d.xy-vec2(-.3,.16),d.xy-vec2(-.3,.16))*9.);
vec3 g=d*64.,q=floor(g);float s=step(.93,h(q)),z=h(q+7.);s*=smoothstep(.12+.26*z*z,.03,length(fract(g)-.5))*(.65+.35*sin(t*(.6+z)+z*40.));
gl_FragColor=vec4(k+s*n*smoothstep(.0,.2,y)*vec3(1.,.96,.86),1.);
gl_FragColor.rgb+=(h(gl_FragCoord.xyz)-.5)/255.;
#include <colorspace_fragment>
}`}));sky.renderOrder=-9;scene.add(sky);

  // --- Far away: rounded hills, each row paler than the one before it, and no detail that would pull the eye.
  const hills=[];
  const hill=(x,y,z,w,h,row)=>{const m=new T.Mesh(new T.SphereGeometry(1,48,24,0,7,0,1.6),row.m);m.position.set(x,y,z);m.scale.set(w,h,w*.5);row.g.add(m)};
  const row=(day,night,speed)=>{const m=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.25}),g=new T.Group();scene.add(g);const q={m,g,day:C(day),night:C(night),speed};hills.push(q);return q};
  {const a=row(0xc3e2e6,0x8d82b4,.12);hill(-11,-6,-30,11,9.4,a);hill(3,-6,-32,12,8.5,a);hill(15,-6,-30,11,10,a);
   const b=row(0xb4dcb4,0x75709f,.2);hill(-9,-6,-20,8.5,7.6,b);hill(5.5,-6,-21,9,7.1,b);hill(16,-6,-20,8,8.3,b);hill(-19,-6,-20,8,8.1,b);
   const c=row(0xa0d088,0x5c6390,.3);hill(-7.6,-6,-13,7.4,6.5,c);hill(7.8,-6,-13.5,7.8,6.8,c);
   // A few round trees on the nearest row give the distance a size.
   const crown=blob([[0,0,0,.6],[.42,-.12,.05,.42],[-.42,-.1,0,.44],[.05,.38,0,.42]],.22,24,16);
   for(const[x,y,z,s]of[[-8.6,.75,-12.4,.6],[-7.6,.85,-12.6,.8],[-5.2,.45,-12.2,.45],[6.6,1.0,-12.8,.62],[8.7,1.05,-12.8,.8],[9.7,.95,-12.6,.55]]){const m=new T.Mesh(crown,c.leaf||(c.leaf=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.25})));m.position.set(x,y,z);m.scale.setScalar(s);c.g.add(m)}
   c.leafDay=C(0x82bd74);c.leafNight=C(0x4a5680)}

  // --- Clouds: one soft body each, bright on top and cool below, in two depths that drift at different speeds.
  const puffy=new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.55,emissive:0xffffff}),clouds=[];
  {const shapes=[[[0,0,0,.8],[.95,-.12,.05,.6],[-.95,-.15,0,.58],[.35,.42,0,.62],[-.42,.3,.05,.55],[1.6,-.26,0,.34]],[[0,0,0,.72],[.8,-.1,0,.55],[-.85,-.16,.05,.5],[.1,.4,0,.55],[-1.4,-.24,0,.3]]].map(b=>{const g=blob(b,.2,56,34);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<-.3)p.setY(i,-.3+(y+.3)*.35)}return tint(g,rise(0xb9cdea,0xffffff,-.45,.3))});
   for(const[k,x,y,z,s,v]of[[0,-5.4,5.1,-12,1.05,.075],[1,5.8,5.6,-13,1.15,.06],[0,1.6,8.6,-19,1.25,.035],[1,-10,8.2,-21,1.4,.03],[0,11.5,7.2,-20,1.2,.032]]){const m=new T.Mesh(shapes[k],puffy);m.position.set(x,y,z);m.scale.set(s,s,s*.7);m.userData={x,y,v,w:-z*.75};clouds.push(m);scene.add(m)}}

  // --- The meadow: a small round world that turns under her feet, with a worn path where she walks.
  const world=new T.Group();world.position.y=-R;scene.add(world);
  const lump=(x,y,z)=>Math.sin(x*1.7+1.3*Math.sin(z*1.1))*.5+Math.sin(y*1.9+z*1.3)*.3+Math.sin((x+y)*3.7+z*2.9)*.2;
  const low=C(0x6fb552),high=C(0xa9d96a),worn=C(0xc6dd86),grass=(c,x,y,z)=>{const n=lump(x,y,z);c.copy(low).lerp(high,clamp(.5+n*.5,0,1)).lerp(worn,.6*(1-T.MathUtils.smoothstep(Math.abs(x+n*.16),.35,1.15)))};
  {const m=new T.Mesh(tint(new T.SphereGeometry(R,120,80),grass),mat({},{under:true}));m.receiveShadow=true;world.add(m)}
  const up=new T.Vector3(0,1,0),plants=[];
  const strew=(geo,material,n,place,size,{cast=true,colour,few=.45}={})=>{const im=new T.InstancedMesh(geo,material,n),o=new T.Object3D(),v=new T.Vector3(),c=C(0);
    for(let i=0;i<n;i++){const x=place(),a=rnd()*6.2832,k=Math.sqrt(1-(x/R)**2);v.set(x/R,Math.cos(a)*k,Math.sin(a)*k);const s=size(x);o.position.copy(v).multiplyScalar(R-.015);o.quaternion.setFromUnitVectors(up,v);o.rotateY(rnd()*6.28);o.scale.set(s,s*(.85+rnd()*.3),s);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(colour){colour(c,o.position);im.setColorAt(i,c)}}
    im.castShadow=cast;im.receiveShadow=true;im.frustumCulled=false;world.add(im);plants.push([im,n,few]);return im};
  const aside=(a,b)=>()=>(rnd()<.5?-1:1)*(a+rnd()*(b-a)),any=(a,b)=>()=>a+rnd()*(b-a);
  // One tuft is five curved blades.
  {const P=[],N=[],K=[],I=[];for(let b=0;b<5;b++){const a=b*1.256+.3,h=.16+.07*((b*7)%5)/4,lean=.05+.022*((b*3)%5),q=P.length/3,dx=Math.cos(a),dz=Math.sin(a),wide=.021;
     for(let j=0;j<4;j++){const u=j/3,y=h*u*(1-.15*u),out=.018+lean*u*u,w=wide*(1-u*u*.92),k=.86+.3*u;for(const s of[-1,1]){P.push(dx*out-dz*w*s,y,dz*out+dx*w*s);N.push(dx*.35-dz*s*.3,.85,dz*.35+dx*s*.3);K.push(k,k,k)}if(j<3){const i=q+j*2;I.push(i,i+2,i+1,i+1,i+2,i+3)}}}
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setIndex(I);
   strew(g,mat({side:2,roughness:.8},{sway:calm?.05:.22,under:true}),5200,any(-6.6,6.6),x=>(.55+.75*T.MathUtils.smoothstep(Math.abs(x),.5,2))*(.75+rnd()*.5),{cast:false,colour:(c,p)=>{grass(c,p.x,p.y,p.z);c.multiplyScalar(.95+rnd()*.2)},few:.35})}
  // Flowers with five round petals, on bent stems.
  const stalk=(h,c)=>{const g=new T.CylinderGeometry(.013,.02,h,6,4),p=g.attributes.position;g.translate(0,h/2,0);for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.05*Math.sin(p.getY(i)/h*1.6));return tint(g,rise(0x4c9440,c,0,h))};
  const flower=(petal,edge,heart)=>{const h=.36,parts=[stalk(h,0x7cbb55)];for(let i=0;i<5;i++){const a=i*1.2566,g=new T.SphereGeometry(.068,8,5);g.scale(1.15,.42,.85);g.rotateZ(.28);g.translate(.078,0,0);tint(g,(c,x)=>c.set(petal).lerp(C(edge),clamp(x/.15,0,1)));g.rotateY(a);g.rotateX(.35);g.translate(.05,h+.015,.0);parts.push(g)}
     const k=tint(new T.SphereGeometry(.045,8,5),flat(heart));k.scale(1,.7,1);k.translate(.05,h+.035,.012);parts.push(k);const leaf=tint(new T.SphereGeometry(.07,6,4),flat(0x5fa647));leaf.scale(1,.25,.45);leaf.rotateZ(.5);leaf.translate(.07,.1,0);parts.push(leaf);return join(parts)};
  const soft=mat({},{sway:calm?.02:.09});
  for(const[p,e,k]of[[0xfff3e2,0xffffff,0xffc93c],[0xff6f9c,0xffa9c4,0xffdc62],[0x9b7bf0,0xc7b0ff,0xffdc62]])strew(flower(p,e,k),soft,60,aside(1.15,5.6),()=>.85+rnd()*.5,{few:.7});
  // Mushrooms with dots, smooth stones, bushes and trees.
  {const cap=new T.SphereGeometry(.19,18,8,0,7,0,1.75);cap.scale(1,.85,1);cap.translate(0,.17,0);tint(cap,rise(0xc8322f,0xf4604f,.16,.33));const leg=new T.CylinderGeometry(.06,.085,.2,14,3);leg.translate(0,.1,0);tint(leg,rise(0xe6d3b4,0xfff6e6,0,.12));
   const dots=[[0,1.35],[1.2,.75],[2.5,.95],[3.7,.7],[4.9,.9]].map(([a,b])=>{const g=new T.SphereGeometry(.034,7,4);g.scale(1,.45,1);const v=new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)),q=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,v));g.applyMatrix4(q);g.translate(v.x*.188,v.y*.16+.17,v.z*.188);return tint(g,flat(0xfff6ea))});
   strew(join([leg,cap,...dots]),mat(),24,aside(1.4,4.4),()=>.9+rnd()*.6);
   const stone=tint(blob([[0,0,0,.16],[.1,-.02,.03,.12],[-.09,-.03,-.02,.11]],.08,20,12),rise(0x8f9a94,0xd8ddd2,-.08,.14));strew(stone,mat(),34,aside(1.0,5.5),()=>.6+rnd()*.9,{few:.6});
   const bush=tint(blob([[0,.12,0,.36],[.32,.05,.05,.27],[-.33,.04,0,.28],[.05,.3,-.02,.25]],.14,24,14),rise(0x3f8a45,0x8fcd62,-.1,.55));strew(bush,mat(),26,aside(2.3,6),()=>.8+rnd()*.6,{few:.7});
   const trunk=new T.CylinderGeometry(.1,.17,.9,12,4);trunk.translate(0,.45,0);tint(trunk,rise(0x7d5238,0xa97a55,0,.8));
   const top=blob([[0,0,0,.66],[.45,-.14,.12,.44],[-.46,-.1,.05,.46],[.08,.42,0,.46],[.05,-.12,.42,.4],[-.05,-.1,-.42,.4]],.13,32,20);tint(top,rise(0x3f8d48,0x97d368,-.5,.75));top.translate(0,1.4,0);
   strew(join([trunk,top]),mat({},{sway:calm?0:.012}),18,aside(3.3,5.4),()=>.62+rnd()*.3,{few:1})}

  let light=false;
  const tick=({t,dt,dark,phase,lift})=>{
    U.time.value=calm?0:t%10000;U.dark.value=dark;U.under.value=mix(1,.25,clamp(lift,0,1))*mix(1,.8,dark);
    const pick=([a,b],l)=>{l.color.set(a[0]).lerp(tmp.set(b[0]),dark);l.intensity=mix(a.at(-1),b.at(-1),dark)};
    pick(LIGHT.sun,sun);pick(LIGHT.sky,hemi);hemi.groundColor.set(LIGHT.sky[0][1]).lerp(tmp.set(LIGHT.sky[1][1]),dark);pick(LIGHT.rim,rim);r.toneMappingExposure=mix(...LIGHT.exposure,dark);
    ["a","b","c"].forEach((k,i)=>sky.material.uniforms[k].value.copy(DAY[i]).lerp(NIGHT[i],dark));
    for(const q of hills){q.m.color.copy(q.day).lerp(q.night,dark);if(q.leaf)q.leaf.color.copy(q.leafDay).lerp(q.leafNight,dark);q.g.position.y=calm?0:Math.sin(phase*.055)*q.speed*.3}
    puffy.emissive.set(0xb9d2f2).lerp(tmp.set(0x5d5a94),dark);puffy.emissiveIntensity=mix(.34,.28,dark);puffy.color.set(0xffffff).lerp(tmp.set(0xa19fc6),dark);
    for(const m of clouds){const u=m.userData;if(!calm){u.x+=u.v*dt;if(u.x>u.w)u.x=-u.w;m.position.y=u.y+Math.sin(t*.25+u.w)*.08}m.position.x=u.x}
    world.rotation.x=-phase*.055;
  },tmp=C(0);
  // A lighter picture for slow devices: fewer plants, a smaller shadow, fewer pixels.
  const lighter=on=>{if(on===light)return;light=on;for(const[im,n,few]of plants)im.count=on?Math.round(n*few):n;sun.shadow.mapSize.setScalar(on?1024:2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}};
  return{tick,lighter,LIGHT,wet(v){U.wet.value=v}};
};
