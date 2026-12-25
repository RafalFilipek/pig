// Puts the picture together: the place (scene.js), Dendi (dendi.js), the camera, the glove and the signs that float up.
window.Dendi3D=function(canvas,skin){
  const T=THREE,calm=matchMedia("(prefers-reduced-motion:reduce)").matches,rad=Math.PI/180;
  const r=new T.WebGLRenderer({canvas,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);
  // Light, sky, meadow, hills and clouds are in scene.js.
  const place=DendiScene(T,r,scene,{calm});

  // Dendi herself is in dendi.js.
  const her=DendiModel(T,{skin,calm}),touch=her.touch;scene.add(her.root);
  const halo=new T.Sprite(new T.SpriteMaterial({map:(()=>{const k=document.createElement("canvas");k.width=k.height=256;const g=k.getContext("2d"),q=g.createRadialGradient(128,128,30,128,128,128);q.addColorStop(0,"#fff6c0");q.addColorStop(.5,"#ffe27acc");q.addColorStop(1,"#ffe27a00");g.fillStyle=q;g.fillRect(0,0,256,256);return new T.CanvasTexture(k)})(),transparent:true,opacity:0,depthWrite:false}));halo.position.set(0,1.9,-2.4);halo.scale.setScalar(8.5);scene.add(halo);

  // Little signs that float up.
  const signs=[],pics={};
  const pic=c=>pics[c]||(pics[c]=(()=>{const k=document.createElement("canvas");k.width=k.height=96;const g=k.getContext("2d");g.font="800 74px 'Baloo 2',sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineWidth=12;g.lineJoin="round";g.strokeStyle="#fff";g.strokeText(c,48,52);g.fillStyle=c==="♥"?"#ff3d6e":c==="z"?"#6a7bff":c==="★"||c==="✦"?"#ffb300":"#c21f55";g.fillText(c,48,52);return new T.CanvasTexture(k)})());
  const puff=(c,n=1,x=0,y=2.4,z=2,spread=n>1?1.6:.3)=>{if(calm)n=Math.min(n,3);for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:pic(c),transparent:true,depthTest:false}));s.position.set(x+(Math.random()-.5)*spread,y+Math.random()*.4,z);s.userData={v:.6+Math.random()*.6,t:0,w:Math.random()*6};s.scale.setScalar(.01);scene.add(s);signs.push(s)}};

  // A white glove that follows the hand in front of the camera.
  const skinned=Glove(T),glove=skinned.root,knots=[...Array(21)].map(()=>new T.Vector3());
  glove.visible=false;scene.add(glove);let palmWhen=0,lift=0;const wrist=new T.Vector3();const palmAt=new T.Vector3();
  let w=0,h=0,dark=0,last=0,slide=0,strip=0,glow=0,back=0,stand=0,gfx="auto",slow=0,frames=0,seen=0;const top=new T.Vector3();
  // The picture gets lighter by itself when a device cannot keep up: 90 frames in a row at under 40 a second.
  const lighter=on=>{r.setPixelRatio(Math.min(devicePixelRatio||1,on?1.25:2));place.lighter(on);w=h=0};
  const pace=at=>{const d=at-seen;seen=at;if(gfx!=="auto"||d>120||d<=0)return;slow+=d;if(++frames===90){if(slow/90>25){gfx="slow";lighter(true)}slow=frames=0}};
  const near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
  function size(){const c=canvas.clientWidth,d=canvas.clientHeight;if(c===w&&d===h)return;w=c;h=d;r.setSize(w,h,false);cam.aspect=w/h;const far=cam.aspect<1?9+3*(1-cam.aspect):9;cam.userData.far=far;cam.updateProjectionMatrix()}
  const ray=new T.Raycaster(),spot=new T.Vector3();
  return{
    puff,scene,cam,ready:her.ready,
    /// How rich the picture is: "auto", "full" or "light".
    quality(v){gfx=v;slow=frames=0;lighter(v==="light")},info:r.info,wet:place.wet,
    // Where her face is on the page, in pixels.
    where(){her.face(spot).project(cam);return{x:(spot.x+1)/2*canvas.clientWidth,y:(1-spot.y)/2*canvas.clientHeight}},cheer(){her.react("cheer");puff("♥",5)},
    // A small thank-you for a pat: hearts and a wriggle, whatever else she is doing.
    nuzzle(){her.react("wriggle");puff("♥",4)},
    // A hiccup: one little jolt. A giggle: a wriggle without hearts.
    hic(){her.react("hic")},wriggle(){her.react("wriggle")},
    /// The top of her nose, in the world.
    nose(v){return her.perch(v)},
    /// The top of her head, for whoever wants to sit there.
    crown(v){return her.crown(v)},
    hit(x,y){ray.setFromCamera(new T.Vector2(x,y),cam);const q=ray.intersectObjects(touch,false)[0];return q?{s:q.object.userData.s,at:q.point}:null},
    // `marks`: 21 points in mirrored picture coordinates, or null. Says what the hand is over.
    hand(marks){
      if(!marks){glove.visible=false;return null}
      const P=[0,5,9,13,17],cx=P.reduce((a,i)=>a+marks[i].x,0)/5,cy=P.reduce((a,i)=>a+marks[i].y,0)/5;
      // The reach is stretched, so that the edges of the screen are within an arm's length.
      const nx=T.MathUtils.clamp((cx*2-1)*1.45,-1.1,1.1),ny=T.MathUtils.clamp((1-cy*2)*1.45,-1.1,1.1);
      ray.setFromCamera(new T.Vector2(nx,ny),cam);const q=ray.intersectObjects(touch,false)[0];
      const z=q?q.point.z+.42:1.4,k=(z-ray.ray.origin.z)/ray.ray.direction.z,to=ray.ray.origin.clone().addScaledVector(ray.ray.direction,k);
      const at=performance.now(),soft=glove.visible?1-Math.exp((palmWhen-at)/24):1;palmAt.lerp(to,soft);palmWhen=at;glove.visible=true;
      const span=Math.hypot((marks[9].x-marks[0].x)*marks.aspect,marks[9].y-marks[0].y,(marks[9].z-marks[0].z)*marks.aspect)||.1,size=.62/span;
      knots.forEach((m,i)=>m.set(palmAt.x+(marks[i].x-cx)*marks.aspect*size,palmAt.y-(marks[i].y-cy)*size,0));
      // Through the glass, not in a mirror: what is closer to the camera is closer to Dendi.
      const deep=q?q.point.z+.14:-9;knots.forEach((m,i)=>{m.z=Math.max(deep,palmAt.z+marks[i].z*marks.aspect*size*.8)});
      // The cuff must not sink into her forehead: the whole glove comes nearer when something is under the wrist.
      ray.set(cam.position,wrist.copy(knots[0]).sub(cam.position).normalize());const u=ray.intersectObjects(touch,false)[0];
      lift+=((u?Math.max(0,u.point.z+.2-knots[0].z):0)-lift)*soft;for(const m of knots)m.z+=lift;
      const v=i=>knots[i].clone().sub(knots[0]),back=v(5).cross(v(17)).normalize().multiplyScalar(marks.right?-1:1);skinned.bend(knots,back,marks.right);
      // What is under the glove itself, which trails a little behind the hand: arriving in one quick move is not a stroke.
      ray.set(cam.position,wrist.copy(palmAt).sub(cam.position).normalize());const on=ray.intersectObjects(touch,false)[0];
      const nose=her.nose(new T.Vector3());
      return{s:on?on.object.userData.s:0,nose:Math.hypot(nose.x-palmAt.x,nose.y-palmAt.y),at:palmAt,back:back.z,x:nx,y:ny};
    },
    draw(s){ // s: mood, legs, snout, phase, light, sleep, bottle, gaze{x,y}, talk 0..1, listen
      size();const t=performance.now()/1000;pace(t*1000);const dt=Math.min(.05,t-last);last=t;const k=calm?.35:1;
      dark=near(dark,s.sleep?1:s.mood===20?Math.min(1,s.t/700):0,1.2,dt);
      const m=s.mood;
      // She stands back a little to make room for a somersault.
      back=near(back,m===15?.8:m===14?.4:0,4,dt);{const slim=Math.max(0,1.25-cam.aspect);const b=calm?0:1;cam.position.set(Math.sin(t*.31)*.05*b,2.35+back*.3+Math.sin(t*.47)*.025*b,cam.userData.far+back*(1.6+slim*6));cam.lookAt(0,1.72+back*.35,0);
        // During a lesson the sheet covers the lower part, so the picture slides until her face is in what is left.
        slide=near(slide,s.strip?1:0,6,dt);if(slide>.01){if(s.strip)strip=s.strip;cam.updateMatrixWorld();cam.clearViewOffset();const y=(1-spot.set(0,2.18,.8).project(cam).y)/2*h,zoom=Math.min(1,strip/(h*.62)),z=1+(zoom-1)*slide;cam.setViewOffset(w,h,(w-w/z)/2,y-(strip/2/z)*slide-y*(1-slide),w/z,h/z)}else if(cam.view)cam.clearViewOffset()}
      s.dark=dark;her.pose(s,t,dt);{const y=her.crown(top).y;if(!stand)stand=y;place.tick({t,dt,dark,phase:s.phase,lift:her.lift?her.lift():m===15?.8:(y-stand)*1.4})}glow=near(glow,s.wide&&m!==21?1:0,5,dt);halo.material.opacity=glow*.85;
      
      for(let i=signs.length;i--;){const q=signs[i],u=q.userData;u.t+=dt;q.position.y+=u.v*dt;q.position.x+=Math.sin(u.t*3+u.w)*dt*.3;q.scale.setScalar(Math.min(1,u.t*6)*.5);q.material.opacity=Math.min(1,(2-u.t)*1.5);if(u.t>2){scene.remove(q);q.material.dispose();signs.splice(i,1)}}
      r.render(scene,cam);
    }
  };
};
