// The place where Dendi lives: light, sky, clouds and meadow; the country behind it is in land.js. She is drawn in dendi.js.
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
  const U={time:{value:0},dark:{value:0},under:{value:1},wet:{value:0},haze:{value:C(0)}};
  const NOISE=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`;
  // `sway`: how far a plant one unit tall bends. `under`: darkened where she stands.
  const mat=(o={},{sway=0,under=false,flutter=0,haze=false}={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:.4,...o});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.time,uU:U.under,uN:U.dark,uP:U.wet,uH:U.haze});
      if(sway)s.vertexShader="uniform float uT,uP;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{vec3 o=instanceMatrix[3].xyz;float w=uT*1.5+o.x*1.1+o.z*.8;float b=position.y*position.y*${sway.toFixed(3)}/(.25+position.y);transformed.x+=(sin(w)+.4*sin(w*2.3+o.y))*b;transformed.z+=cos(w*.8)*b*.6;
// Rain puddles (surprises.js) press the grass down.
vec2 g=(modelMatrix*instanceMatrix[3]).xz;float d=min(min(length(g-vec2(-1.15,1.5))-.42,length(g-vec2(1.2,1.2))-.5),length(g-vec2(.2,2.3))-.3);transformed.y*=1.-uP*(1.-smoothstep(.05,.2,d));}`);
      if(flutter)s.vertexShader="uniform float uT;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{float w=uT*1.3+position.x*1.7+position.y*1.1;transformed+=vec3(sin(w),.5*sin(w*1.7+position.z*2.),cos(w*.8))*${flutter.toFixed(3)}+vec3(sin(uT*.6)*.012*position.y,0.,0.);}`);
      if(haze)s.fragmentShader="uniform vec3 uH;\n"+s.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
gl_FragColor.rgb=mix(gl_FragColor.rgb,uH,.8*(1.-exp(-pow(max(0.,vViewPosition.z-15.)/34.,1.25))));`);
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
    m.customProgramCacheKey=()=>["meadow",sway,under,o.side||0,flutter,haze].join();return m};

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

  const HAZE=[0xd3ecf0,0x4d4690].map(C); // what far things fade into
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
  let tuft;{const P=[],N=[],K=[],I=[];for(let b=0;b<5;b++){const a=b*1.256+.3,h=.16+.07*((b*7)%5)/4,lean=.05+.022*((b*3)%5),q=P.length/3,dx=Math.cos(a),dz=Math.sin(a),wide=.021;
     for(let j=0;j<4;j++){const u=j/3,y=h*u*(1-.15*u),out=.018+lean*u*u,w=wide*(1-u*u*.92),k=.86+.3*u;for(const s of[-1,1]){P.push(dx*out-dz*w*s,y,dz*out+dx*w*s);N.push(dx*.35-dz*s*.3,.85,dz*.35+dx*s*.3);K.push(k,k,k)}if(j<3){const i=q+j*2;I.push(i,i+2,i+1,i+1,i+2,i+3)}}}
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setIndex(I);tuft=g;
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
   const stone=tint(blob([[0,0,0,.16],[.1,-.02,.03,.12],[-.09,-.03,-.02,.11]],.08,20,12),rise(0x8f9a94,0xd8ddd2,-.08,.14));strew(stone,mat(),34,aside(1.0,5.5),()=>.6+rnd()*.9,{few:.6});}

  const land=DendiLand(T,scene,{mat,join,blob,tint,rise,flat,rnd,U,tuft,glow:(()=>{const k=document.createElement("canvas");k.width=k.height=64;const g=k.getContext("2d"),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,"#fff");q.addColorStop(.25,"#ffffffa0");q.addColorStop(1,"#ffffff00");g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(k)})()},{calm});

  let light=false;
  const tick=({t,dt,dark,phase,lift})=>{
    U.time.value=calm?0:t%10000;U.dark.value=dark;U.under.value=mix(1,.25,clamp(lift,0,1))*mix(1,.8,dark);
    const pick=([a,b],l)=>{l.color.set(a[0]).lerp(tmp.set(b[0]),dark);l.intensity=mix(a.at(-1),b.at(-1),dark)};
    pick(LIGHT.sun,sun);pick(LIGHT.sky,hemi);hemi.groundColor.set(LIGHT.sky[0][1]).lerp(tmp.set(LIGHT.sky[1][1]),dark);pick(LIGHT.rim,rim);r.toneMappingExposure=mix(...LIGHT.exposure,dark);
    ["a","b","c"].forEach((k,i)=>sky.material.uniforms[k].value.copy(DAY[i]).lerp(NIGHT[i],dark));
    U.haze.value.copy(HAZE[0]).lerp(HAZE[1],dark);land.tick(t,dark);
    puffy.emissive.set(0xb9d2f2).lerp(tmp.set(0x5d5a94),dark);puffy.emissiveIntensity=mix(.34,.28,dark);puffy.color.set(0xffffff).lerp(tmp.set(0xa19fc6),dark);
    for(const m of clouds){const u=m.userData;if(!calm){u.x+=u.v*dt;if(u.x>u.w)u.x=-u.w;m.position.y=u.y+Math.sin(t*.25+u.w)*.08}m.position.x=u.x}
    world.rotation.x=-phase*.055;
  },tmp=C(0);
  // A lighter picture for slow devices: fewer plants, a smaller shadow, fewer pixels.
  const lighter=on=>{if(on===light)return;light=on;land.lighter(on);for(const[im,n,few]of plants)im.count=on?Math.round(n*few):n;sun.shadow.mapSize.setScalar(on?1024:2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}};
  return{tick,lighter,LIGHT,wet(v){U.wet.value=v}};
};
