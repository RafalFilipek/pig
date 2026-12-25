// Draws Dendi. Her body comes from shape.blood as triangles; here it only gets light and movement.
window.Dendi3D=function(canvas,skin){
  const T=THREE,calm=matchMedia("(prefers-reduced-motion:reduce)").matches,rad=Math.PI/180;
  const r=new T.WebGLRenderer({canvas,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.LinearToneMapping;r.toneMappingExposure=.9;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);
  // A soft studio to reflect in the eyes and on the skin.
  {const s=new T.Scene();s.background=new T.Color(0xcfd8e6);const box=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
   box(0xffffff,6,-4,5,5,4,4);box(0xffd9c0,3,6,2,3,3,5);box(0x8ec07a,1,0,-5,0,14,14);
   const p=new T.PMREMGenerator(r);scene.environment=p.fromScene(s,.04).texture}
  const day={top:new T.Color(0x6ec3f5),low:new T.Color(0xffe6d2)},night={top:new T.Color(0x141a4a),low:new T.Color(0x5a3f7e)};
  const sky=new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:day.top.clone()},b:{value:day.low.clone()},n:{value:0}},
    vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"uniform vec3 a,b;uniform float n;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);}void main(){vec3 d=normalize(p);vec3 c=mix(b,a,smoothstep(-.02,.42,d.y));vec3 g=d*70.;vec3 f=fract(g)-.5;float s=step(.985,h(floor(g)))*smoothstep(.28,.05,length(f));gl_FragColor=vec4(c+s*n*smoothstep(.0,.2,d.y),1.);\n#include <colorspace_fragment>\n}"}));scene.add(sky);
  const hemi=new T.HemisphereLight(0xffffff,0xffc9b0,.75),sun=new T.DirectionalLight(0xfff0dc,2.2);sun.position.set(-3.5,7,5.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=6;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});
  const rim=new T.DirectionalLight(0xffb7d0,1.6);rim.position.set(4,4,-5);scene.add(hemi,sun,rim);

  // A small round world that turns under her feet.
  const R=8,world=new T.Group();world.position.y=-R;scene.add(world);
  const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.95,envMapIntensity:.35,...o});
  {const g=new T.SphereGeometry(R,96,64),m=new T.Mesh(g,mat(0x8fcf63));m.receiveShadow=true;world.add(m);
   let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
   const put=(geo,color,n,min,max,size,lift,shade)=>{const im=new T.InstancedMesh(geo,mat(color),n),o=new T.Object3D(),up=new T.Vector3(0,1,0);
     for(let i=0;i<n;i++){const x=(rnd()<.5?-1:1)*(min+rnd()*(max-min)),a=rnd()*6.283,k=Math.sqrt(1-(x/R)**2),v=new T.Vector3(x/R,Math.cos(a)*k,Math.sin(a)*k),s=size*(.7+rnd()*.7);
       o.position.copy(v).multiplyScalar(R+lift*s);o.quaternion.setFromUnitVectors(up,v);o.rotateY(rnd()*6);o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(i,o.matrix)}
     im.castShadow=!!shade;im.receiveShadow=true;world.add(im);return seed};
   put(new T.ConeGeometry(.05,.28,5),0x6fb648,900,.2,6.5,1,.12);
   const both=(parts)=>{for(const[g,c,l]of parts){const s=seed;put(g,c,parts.n,parts.a,parts.b,parts.s,l,true);if(parts.at(-1)[0]!==g)seed=s}};
   const flower=(c)=>both(Object.assign([[new T.CylinderGeometry(.02,.02,.34,5),0x4f9a3a,.17],[(()=>{const g=new T.TorusGeometry(.09,.055,6,5);g.rotateX(Math.PI/2);return g})(),c,.36],[new T.SphereGeometry(.06,8,6),0xffd34d,.38]],{n:46,a:1.1,b:5.5,s:1}));
   flower(0xffffff);flower(0xff7fa8);flower(0xb18cff);
   both(Object.assign([[new T.CylinderGeometry(.12,.17,.9,7),0x9a6b4a,.45],[new T.IcosahedronGeometry(.75,2),0x5fae57,1.35]],{n:16,a:3,b:6.4,s:1.15}));
   both(Object.assign([[new T.CylinderGeometry(.06,.08,.2,8),0xfff1dc,.1],[new T.SphereGeometry(.17,12,8,0,7,0,1.6),0xf0574f,.17]],{n:22,a:1.3,b:4,s:1.2}))}
  const clouds=new T.Group();scene.add(clouds);
  for(const[x,y,z,s]of[[-6,5.6,-13,1.3],[5,6.6,-15,1.6],[1,7.8,-18,1.2]]){const c=new T.Group();for(const[a,b,k]of[[0,0,1],[1,-.15,.75],[-1,-.2,.7],[.4,.45,.7]]){const m=new T.Mesh(new T.SphereGeometry(k,20,14),mat(0xffffff,{emissive:0x8899aa,emissiveIntensity:.35}));m.position.set(a,b,0);m.scale.z=.6;c.add(m)}c.position.set(x,y,z);c.scale.setScalar(s);clouds.add(c)}

  // Dendi.
  const flesh=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.52,sheen:.5,sheenColor:new T.Color(0xff9db4),sheenRoughness:.4,clearcoat:.18,clearcoatRoughness:.5,envMapIntensity:.4});
  const geo=skin.map(([v,t])=>{const g=new T.BufferGeometry(),b=new T.InterleavedBuffer(v,9);for(const[n,o]of[["position",0],["normal",3],["color",6]])g.setAttribute(n,new T.InterleavedBufferAttribute(b,3,o));g.setIndex(new T.BufferAttribute(t,1));return g});
  const touch=[],part=(i,s,to,x,y,z)=>{const m=new T.Mesh(geo[i],flesh);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.userData.s=s;touch.push(m);to.add(m);return m};
  const pig=new T.Group(),body=new T.Group(),head=new T.Group();scene.add(pig);pig.add(body);body.position.y=1.18;
  const trunk=part(0,1,body,0,0,-.25),tail=part(5,1,body,0,.15,-1.12);
  head.position.set(0,.78,.72);body.add(head);part(1,1,head,0,0,.1);
  const snout=part(2,6,head,0,-.2,1.2);
  const ears=[-1,1].map(k=>{const p=new T.Group();p.position.set(k*.66,.62,.12);const m=part(3,1,p,0,0,0);p.userData.k=k;head.add(p);return p});
  const legs=[[-.45,.42],[.45,.42],[-.45,-.75],[.45,-.75]].map(([x,z])=>part(4,32,pig,x,.75,z));
  const gloss=new T.MeshPhysicalMaterial({color:0x1c070f,roughness:.12,clearcoat:.6,envMapIntensity:.35}),white=new T.MeshBasicMaterial({color:0xffffff}),lidMat=new T.MeshStandardMaterial({color:new T.Color(1,.33,.41),roughness:.55,envMapIntensity:.4}),hair=new T.MeshStandardMaterial({color:0x5a1c30,roughness:.6});
  const eyes=[-1,1].map(k=>{const e=new T.Group();e.position.set(k*.45,.15,.86);e.rotation.y=k*.28;head.add(e);
    const b=new T.Mesh(new T.SphereGeometry(.215,32,24),gloss);b.scale.set(.92,1.12,.8);e.add(b);
    const a=new T.Mesh(new T.SphereGeometry(.062,14,10),white),c=new T.Mesh(new T.SphereGeometry(.03,10,8),white);const glint=new T.Group();a.position.set(-.06,.1,.155);c.position.set(.07,-.07,.165);glint.add(a,c);e.add(glint);
    const lid=new T.Mesh(new T.SphereGeometry(.243,32,16,0,Math.PI*2,0,Math.PI/2),lidMat);const cover=new T.Group();cover.scale.set(.95,1.13,.85);cover.add(lid);e.add(cover);
    const glow=new T.Mesh(new T.CircleGeometry(.11,28),new T.MeshBasicMaterial({color:0x9a5236,transparent:true,opacity:.5}));glow.position.set(0,-.09,.158);glow.rotation.x=.42;glow.scale.y=.75;e.add(glow);
    const lash=new T.Mesh(new T.TorusGeometry(.17,.019,8,28,2.5),hair);lash.rotation.z=Math.PI+.32;lash.position.set(0,.02,.215);lash.scale.y=.6;e.add(lash);
    return{lid,glint,glow,lash}});
  const mouth=new T.Group();mouth.position.set(0,-.52,1.0);head.add(mouth);
  {const m=new T.Mesh(new T.SphereGeometry(.17,24,16),new T.MeshStandardMaterial({color:0x7a1f35,roughness:.6}));m.scale.z=.5;const t=new T.Mesh(new T.SphereGeometry(.12,20,12),new T.MeshStandardMaterial({color:0xff7f95,roughness:.4}));t.position.set(0,-.07,.05);t.scale.set(1,.6,.5);mouth.add(m,t)}
  const red=new T.MeshPhysicalMaterial({color:0xd3204f,roughness:.35,clearcoat:.6});
  const collar=new T.Mesh(new T.TorusGeometry(.66,.075,14,48),red);collar.position.set(0,.22,.5);collar.rotation.x=-.5;collar.scale.set(1,1.05,1);collar.castShadow=true;body.add(collar);
  const tag=new T.Group();tag.position.set(0,-.36,.98);body.add(tag);
  const gold=new T.Mesh(new T.CylinderGeometry(.17,.17,.07,32),new T.MeshPhysicalMaterial({color:0xffc247,metalness:.7,roughness:.25}));gold.rotation.x=Math.PI/2;gold.castShadow=true;gold.userData.s=16;touch.push(gold);tag.add(gold);
  const led=new T.Mesh(new T.SphereGeometry(.09,20,14),new T.MeshPhysicalMaterial({color:0xffffff,emissive:0xff3366,emissiveIntensity:1,roughness:.2}));led.scale.z=.5;led.position.z=.04;tag.add(led);
  const bottle=new T.Group();{const pts=[[0,0],[.2,0],[.22,.05],[.22,.5],[.17,.6],[0,.6]].map(p=>new T.Vector2(...p));const b=new T.Mesh(new T.LatheGeometry(pts,28),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.15,clearcoat:1}));const c=new T.Mesh(new T.CylinderGeometry(.2,.2,.12,28),red);c.position.y=.64;const n=new T.Mesh(new T.SphereGeometry(.1,20,14),mat(0xf6c98a,{roughness:.4}));n.position.y=.76;n.scale.y=1.5;bottle.add(b,c,n)}
  bottle.position.set(.32,-1.12,1.55);bottle.rotation.set(-.55,0,.45);head.add(bottle);

  // Little signs that float up.
  const signs=[],pics={};
  const pic=c=>pics[c]||(pics[c]=(()=>{const k=document.createElement("canvas");k.width=k.height=96;const g=k.getContext("2d");g.font="800 74px 'Baloo 2',sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineWidth=12;g.lineJoin="round";g.strokeStyle="#fff";g.strokeText(c,48,52);g.fillStyle=c==="♥"?"#ff3d6e":c==="z"?"#6a7bff":"#c21f55";g.fillText(c,48,52);return new T.CanvasTexture(k)})());
  const puff=(c,n=1,x=0,y=2.4,z=2)=>{for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:pic(c),transparent:true,depthTest:false}));s.position.set(x+(Math.random()-.5)*(n>1?1.6:.3),y+Math.random()*.4,z);s.userData={v:.6+Math.random()*.6,t:0,w:Math.random()*6};s.scale.setScalar(.01);scene.add(s);signs.push(s)}};

  // A white glove that follows the hand in front of the camera.
  const glove=new T.Group(),cloth=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.6,sheen:.6,envMapIntensity:.5}),BONES=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17],[1,5]];
  const knots=[...Array(21)].map((_,i)=>{const m=new T.Mesh(new T.SphereGeometry(1,16,12),cloth);m.castShadow=true;m.scale.setScalar(i===0?.19:i%4===0?.115:i>4&&i%4===1?.15:.12);glove.add(m);return m});
  const rods=BONES.map(([a,b])=>{const palm=a===0||b-a===4,m=new T.Mesh(new T.CylinderGeometry(palm?.16:.118,palm?.19:.122,1,14),cloth);m.castShadow=true;glove.add(m);return[m,knots[a],knots[b]]});
  const cuff=new T.Mesh(new T.TorusGeometry(.2,.075,12,28),red);glove.add(cuff);
  // Three seams mark the back of the hand.
  const seams=[5,9,13].map(i=>{const m=new T.Mesh(new T.CapsuleGeometry(.022,.2,4,8),new T.MeshStandardMaterial({color:0x5a1c30}));glove.add(m);return[m,i]});
  glove.visible=false;scene.add(glove);const palmAt=new T.Vector3(),Y=new T.Vector3(0,1,0);
  let w=0,h=0,blink=2,dark=0,look={x:0,y:0},sit=0,shut=0,open=0,perk=0,hop=0,last=0,walk=0,lean=0;
  const near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
  function size(){const c=canvas.clientWidth,d=canvas.clientHeight;if(c===w&&d===h)return;w=c;h=d;r.setSize(w,h,false);cam.aspect=w/h;const far=cam.aspect<1?9+3*(1-cam.aspect):9;cam.position.set(0,2.35,far);cam.lookAt(0,1.72,0);cam.updateProjectionMatrix()}
  const ray=new T.Raycaster();
  return{
    puff,pig,head,scene,cam,touch,cheer(){hop=1;puff("♥",5)},
    hit(x,y){ray.setFromCamera(new T.Vector2(x,y),cam);const q=ray.intersectObjects(touch,false)[0];return q?{s:q.object.userData.s,at:q.point}:null},
    // `marks`: 21 points in mirrored picture coordinates, or null. Says what the hand is over.
    hand(marks){
      if(!marks){glove.visible=false;return null}
      const P=[0,5,9,13,17],cx=P.reduce((a,i)=>a+marks[i].x,0)/5,cy=P.reduce((a,i)=>a+marks[i].y,0)/5;
      // The reach is stretched, so that the edges of the screen are within an arm's length.
      const nx=T.MathUtils.clamp((cx*2-1)*1.45,-1.1,1.1),ny=T.MathUtils.clamp((1-cy*2)*1.45,-1.1,1.1);
      ray.setFromCamera(new T.Vector2(nx,ny),cam);const q=ray.intersectObjects(touch,false)[0];
      const z=q?q.point.z+.42:1.4,k=(z-ray.ray.origin.z)/ray.ray.direction.z,to=ray.ray.origin.clone().addScaledVector(ray.ray.direction,k);
      if(!glove.visible)palmAt.copy(to);else palmAt.lerp(to,.5);glove.visible=true;
      const span=Math.hypot((marks[9].x-marks[0].x)*marks.aspect,marks[9].y-marks[0].y,(marks[9].z-marks[0].z)*marks.aspect)||.1,size=.62/span;
      knots.forEach((m,i)=>m.position.set(palmAt.x+(marks[i].x-cx)*marks.aspect*size,palmAt.y-(marks[i].y-cy)*size,0));
      // Through the glass, not in a mirror: what is closer to the camera is closer to Dendi.
      const deep=q?q.point.z+.14:-9;knots.forEach((m,i)=>{m.position.z=Math.max(deep,palmAt.z+marks[i].z*marks.aspect*size*.8)});
      for(const[m,a,b]of rods){const d=b.position.clone().sub(a.position),l=d.length()||.001;m.position.copy(a.position).addScaledVector(d,.5);m.scale.y=l;m.quaternion.setFromUnitVectors(Y,d.divideScalar(l))}
      const v=i=>knots[i].position.clone().sub(knots[0].position),back=v(5).cross(v(17)).normalize().multiplyScalar(marks.right?-1:1);
      for(const[m,i]of seams){const a=knots[0].position,b=knots[i].position.clone().add(knots[i+4].position).multiplyScalar(.5);m.position.copy(a).lerp(b,.68).addScaledVector(back,.165);m.quaternion.setFromUnitVectors(Y,b.sub(a).normalize())}
      cuff.position.copy(knots[0].position);cuff.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),knots[9].position.clone().sub(knots[0].position).normalize());
      const nose=snout.getWorldPosition(new T.Vector3());
      return{s:q?q.object.userData.s:0,nose:Math.hypot(nose.x-palmAt.x,nose.y-palmAt.y),at:palmAt,back:back.z,x:nx,y:ny};
    },
    draw(s){ // s: mood, legs, snout, phase, light, sleep, bottle, gaze{x,y}, talk 0..1, listen
      size();const t=performance.now()/1000,dt=Math.min(.05,t-last);last=t;const k=calm?.35:1;
      dark=near(dark,s.sleep?1:0,1.2,dt);sky.material.uniforms.a.value.lerpColors(day.top,night.top,dark);sky.material.uniforms.b.value.lerpColors(day.low,night.low,dark);sky.material.uniforms.n.value=dark;
      sun.intensity=2.2-1.6*dark;sun.color.setRGB(1-.45*dark,.93-.35*dark,.84+.16*dark);hemi.intensity=.75-.45*dark;r.toneMappingExposure=.9-.15*dark;flesh.envMapIntensity=.4-.2*dark;gloss.envMapIntensity=.35-.2*dark;
      world.rotation.x=-s.phase*.055;clouds.position.x=Math.sin(t*.05)*1.5;
      const move=s.legs!==0,st=Math.sin(s.phase),amp=near(walk,move?1:0,10,dt);walk=amp;
      sit=near(sit,s.sleep?1:0,3,dt);
      legs.forEach((l,i)=>{const p=(i===0||i===3?1:-1)*st*amp*k;l.rotation.x=p*.55+(i<2?-1.15:1.1)*sit;l.position.y=.75-.42*sit+Math.max(0,p)*.1;l.position.z=(i<2?.42:-.75)+(i<2?.2:-.1)*sit});
      hop=Math.max(0,hop-dt*1.3);const jump=Math.abs(Math.sin(hop*Math.PI*2))*.35*hop+(s.mood===13?Math.abs(Math.sin(t*9))*.22*k:0);
      const breath=Math.sin(t*(s.sleep?1.4:2.6))*(s.sleep?.02:.009);
      pig.position.y=jump;pig.rotation.y=near(pig.rotation.y,s.mood===2?Math.sin(t*4)*.28*k:s.gaze.x*.22-.12,5,dt);pig.rotation.z=s.mood===2?Math.sin(t*6.5)*.06*k:0;
      body.position.y=1.18-.42*sit+Math.abs(st)*.07*amp*k;body.rotation.z=st*.045*amp*k;trunk.scale.set(1+breath,1+breath*1.4,1+breath);tail.rotation.z=Math.sin(t*(s.mood===13||s.mood===2?16:3))*.35;
      look.x=near(look.x,s.gaze.x,7,dt);look.y=near(look.y,s.gaze.y,7,dt);lean=near(lean,s.mood===12?.2:0,6,dt);
      const jerk=s.mood===4?(s.snout?.42:-.22):0;
      head.rotation.y=near(head.rotation.y,s.sleep?.12:look.x*.42,8,dt);head.rotation.x=near(head.rotation.x,s.sleep?.34:jerk-look.y*.26+(s.mood===7?-.12:0),jerk?26:8,dt);head.rotation.z=near(head.rotation.z,(s.sleep?.16:lean)+(s.mood===2?Math.sin(t*6.5+1)*.13*k:0),7,dt);
      head.position.z=.72+(s.mood===6?.18:0);head.position.y=.78-.12*sit+breath*2;
      snout.position.z=1.2+s.snout*.0011*k;snout.position.y=-.2+s.snout*.0007*k;snout.rotation.z=s.snout?Math.sin(t*30)*.05*k:0;
      perk=near(perk,s.listen||s.mood===13?1:s.sleep?-1:0,8,dt);
      ears.forEach(e=>{const q=e.userData.k;e.rotation.z=-q*(.62-.34*perk+Math.sin(t*2.2+q)*.03+(move?st*.08*k:0));e.rotation.x=.12-.18*perk;e.rotation.y=q*.3});
      blink-=dt;if(blink<-.13)blink=1.6+Math.random()*3.5;const close=s.sleep||s.mood===6||s.mood===5||s.mood===4?1:blink<0?1:s.mood===10?.55:0;shut=near(shut,close,blink<0?45:14,dt);
      eyes.forEach(e=>{e.lid.rotation.x=-1.45+shut*2.95;e.lash.visible=shut>.7;e.glow.visible=shut<.6;e.glint.visible=shut<.6;e.glint.position.set(look.x*.03,look.y*.03,0)});
      open=near(open,s.mood===7?.35:s.talk,18,dt);mouth.scale.set(.75+open*.4,.05+open*.95,1);mouth.visible=open>.06;
      led.material.emissive.setHex(s.light?0x18e07a:s.sleep?0x331122:s.dance?0xff9a2e:0xff3366);led.material.emissiveIntensity=s.light?1.6+Math.sin(t*8):s.sleep?.2:1;
      bottle.visible=s.bottle;
      for(let i=signs.length;i--;){const q=signs[i],u=q.userData;u.t+=dt;q.position.y+=u.v*dt;q.position.x+=Math.sin(u.t*3+u.w)*dt*.3;q.scale.setScalar(Math.min(1,u.t*6)*.5);q.material.opacity=Math.min(1,(2-u.t)*1.5);if(u.t>2){scene.remove(q);q.material.dispose();signs.splice(i,1)}}
      r.render(scene,cam);
    }
  };
};
