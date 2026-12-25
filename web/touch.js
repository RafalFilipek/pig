// Lays the glove on Dendi, the same way for a mouse and for a camera. Whoever moves the hand only says where it should be
// and how its fingers are bent; here it is tilted to her, its fingers give way, and what is left moves it towards the camera.
// The rule that nothing goes through anything is not smoothed: it holds in every picture, also when she jumps into the hand.
//
// All of it happens in the space of the camera. `h` is height towards it, so depth is -h, and a place on the
// picture is x/depth, y/depth. A ball of the glove lies in front of her when its `h` is above a field made of her real skin.
//
// `Touch(THREE, glove)` returns `{solid(root, skip), aim(target), draw(cam, dt)}`.
window.Touch=function(T,glove){
  const V=()=>new T.Vector3(),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),soft=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

  // ---- what is solid: a few points of every mesh, close enough together that no part of the glove fits between them
  const APART=.055,solids=[],points=new WeakMap();
  const sample=m=>{let s=points.get(m);const g=m.geometry,p=g.attributes.position,skin=m.isSkinnedMesh,by=new Map(),e=m.matrixWorld.elements,k=skin?1:Math.hypot(e[0],e[1],e[2])||1;if(s&&s.k*1.3>k)return s; // it may have grown since
    if(m.isInstancedMesh){const v=V(),t=new T.Matrix4();s={n:m.count,P:new Float32Array(m.count*3),shapes:[],k:1e9};for(let i=0;i<m.count;i++){m.getMatrixAt(i,t);v.fromBufferAttribute(p,0).applyMatrix4(t).toArray(s.P,i*3)}points.set(m,s);return s} // only the tips
    for(let i=0;i<p.count;i++){const id=Math.round(p.getX(i)*k/APART)+","+Math.round(p.getY(i)*k/APART)+","+Math.round(p.getZ(i)*k/APART);if(!by.has(id))by.set(id,i)}
    const at=[...by.values()],n=at.length;s={n,k,P:new Float32Array(n*3),shapes:[]};at.forEach((i,j)=>{s.P[j*3]=p.getX(i);s.P[j*3+1]=p.getY(i);s.P[j*3+2]=p.getZ(i)});
    if(skin){const I=g.attributes.skinIndex,W=g.attributes.skinWeight;s.I=new Uint8Array(n*2);s.W=new Float32Array(n);at.forEach((i,j)=>{s.I[j*2]=I.getX(i);s.I[j*2+1]=I.getY(i);s.W[j]=W.getX(i)});
      s.Q=new Float32Array(n*3);for(const a of g.morphAttributes.position||[]){const d=[];at.forEach((i,j)=>{const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(Math.abs(x)+Math.abs(y)+Math.abs(z)>1e-4)d.push(j,x,y,z)});s.shapes.push(d)}}
    points.set(m,s);return s};

  // ---- the field: how high a ball must be at each place of the picture, for balls of one size
  const NX=92,NY=92,CELL=.05,SLOPE=1.25,FLOOR=.6,TURF=.14,BALL=.133,LOW=-99;
  const nearest=new Float32Array(NX*NY),px=new Float32Array(NX*NY),py=new Float32Array(NX*NY),field=new Float32Array(NX*NY),view=new T.Matrix4(),mv=new T.Matrix4();
  let far=9,step=CELL/9,u0=0,v0=0,lowest=-12,eye=null;
  const drop=(x,y,z)=>{const e=view.elements,w=-(e[2]*x+e[6]*y+e[10]*z+e[14]);if(w<.5)return;const u=(e[0]*x+e[4]*y+e[8]*z+e[12])/w,v=(e[1]*x+e[5]*y+e[9]*z+e[13])/w,i=Math.round((u-u0)/step),j=Math.round((v-v0)/step);if(i<0||j<0||i>=NX||j>=NY)return;const k=i+NX*j;if(-w>nearest[k]){nearest[k]=-w;px[k]=u;py[k]=v}};
  const collect=o=>{if(!o.visible)return;if(o.isMesh&&!o.userData.thin&&(o.isSkinnedMesh||o.matrixWorld.elements[14]>-2.5)){const s=sample(o),{P,n}=s;
      if(o.isSkinnedMesh){const Q=s.Q;Q.set(P);s.shapes.forEach((d,a)=>{const k=o.morphTargetInfluences[a];if(k)for(let q=0;q<d.length;q+=4){const j=d[q]*3;Q[j]+=k*d[q+1];Q[j+1]+=k*d[q+2];Q[j+2]+=k*d[q+3]}});
        o.skeleton.update();const B=o.skeleton.boneMatrices;for(let j=0;j<n;j++){const x=Q[j*3],y=Q[j*3+1],z=Q[j*3+2],a=s.I[j*2]*16,b=s.I[j*2+1]*16,w=s.W[j],c=1-w;
          drop(w*(B[a]*x+B[a+4]*y+B[a+8]*z+B[a+12])+c*(B[b]*x+B[b+4]*y+B[b+8]*z+B[b+12]),w*(B[a+1]*x+B[a+5]*y+B[a+9]*z+B[a+13])+c*(B[b+1]*x+B[b+5]*y+B[b+9]*z+B[b+13]),w*(B[a+2]*x+B[a+6]*y+B[a+10]*z+B[a+14])+c*(B[b+2]*x+B[b+6]*y+B[b+10]*z+B[b+14]))}}
      else{const e=o.matrixWorld.elements;for(let j=0;j<n;j++){const x=P[j*3],y=P[j*3+1],z=P[j*3+2];drop(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}}}
    for(const c of o.children)if(!skipped.has(c))collect(c)};
  const skipped=new Set();
  // Every point raises a round cap; away from it the field falls no faster than SLOPE, so that the hand slides off an edge and never drops behind it.
  const RIM=BALL*SLOPE/Math.hypot(1,SLOPE),raise=()=>{const F=field;F.fill(LOW);
    for(let k=0;k<nearest.length;k++){const h=nearest[k];if(h===LOW)continue;const w=-h*.97,i=k%NX,j=(k-i)/NX,R=Math.floor(RIM/(step*w)+.5);
      for(let b=Math.max(0,j-R);b<=Math.min(NY-1,j+R);b++)for(let a=Math.max(0,i-R);a<=Math.min(NX-1,i+R);a++){const x=(u0+a*step-px[k])*w,y=(v0+b*step-py[k])*w,d=x*x+y*y;if(d>RIM*RIM)continue;const t=h+Math.sqrt(BALL*BALL-d),q=a+NX*b;if(t>F[q])F[q]=t}}
    const one=SLOPE*step*far*.9,two=one*Math.SQRT2;let q,m;
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){q=i+NX*j;m=F[q];if(i)m=Math.max(m,F[q-1]-one);if(j){m=Math.max(m,F[q-NX]-one);if(i)m=Math.max(m,F[q-NX-1]-two);if(i<NX-1)m=Math.max(m,F[q-NX+1]-two)}F[q]=m}
    for(let j=NY-1;j>=0;j--)for(let i=NX-1;i>=0;i--){q=i+NX*j;m=F[q];if(i<NX-1)m=Math.max(m,F[q+1]-one);if(j<NY-1){m=Math.max(m,F[q+NX]-one);if(i)m=Math.max(m,F[q+NX-1]-two);if(i<NX-1)m=Math.max(m,F[q+NX+1]-two)}F[q]=m}};
  const survey=(cam,cu,cv)=>{cam.updateMatrixWorld();view.copy(cam.matrixWorldInverse);eye=cam.matrixWorld.elements;far=Math.hypot(eye[12],eye[14]);step=CELL/far;u0=cu-NX/2*step;v0=cv-NY/2*step; // it goes with the hand, and is wide enough for her nose to be felt from her ears
    nearest.fill(LOW);for(const s of solids){s.updateWorldMatrix(true,true);collect(s)}raise()};
  const read=(u,v)=>{const x=clamp((u-u0)/step,0,NX-1.001),y=clamp((v-v0)/step,0,NY-1.001),i=x|0,j=y|0,a=x-i,b=y-j,q=i+NX*j;const F=field;return(F[q]*(1-a)+F[q+1]*a)*(1-b)+(F[q+NX]*(1-a)+F[q+NX+1]*a)*b};
  // The meadow is a plane here, and in front of nothing the hand rests on a pane of glass before her chest.
  const over=(u,v,glass)=>{let h=read(u,v);const y=eye[1]*u+eye[5]*v-eye[9],z=eye[2]*u+eye[6]*v-eye[10];if(y<-.01)h=Math.max(h,(eye[13]-TURF-BALL)/y);if(glass&&z<-.01)h=Math.max(h,(eye[14]-FLOOR)/z);return h};

  // ---- the glove as balls: [from, to, how far, how much higher] in the palm, some along each finger, and a ring of them in the cuff, a little behind the wrist.
  const palm=[];for(const q of[1,5,9,13,17])for(const t of[.35,.7,1])palm.push([0,q,t,t===1?.075:.035]); // the skin bulges at the knuckles, so these balls are a little bigger
  for(const[a,b]of[[5,9],[9,13],[13,17],[1,5]])palm.push([a,b,.5,.05]);palm.push([0,0,0,.02]);
  const cuff=(P,f)=>{const g=ring[0].copy(P[9]).sub(P[0]).normalize(),a=ring[1].crossVectors(g,back).normalize(),b=ring[2].crossVectors(g,a);for(let i=0;i<8;i++){const t=i*Math.PI/4;f(q.copy(P[0]).addScaledVector(g,-.08).addScaledVector(a,Math.cos(t)*.115).addScaledVector(b,Math.sin(t)*.115))}};
  const fingers=[1,5,9,13,17],at=[...Array(21)].map(V),turned=[...Array(21)].map(V),local=[...Array(21)].map(V),out=[...Array(21)].map(V),bent=[0,0,0,0,0],q=V(),axis=V(),back=V(),dir=V(),n=V(),Z=new T.Vector3(0,0,1),tilt=new T.Quaternion(),sheets=[],ring=[V(),V(),V()];
  let want=null,shown=0,lost=9,cu=0,cv=0,gx=0,gy=0,h=0,boop=0,fresh=true,right=true;
  glove.root.traverse(o=>{if(o.isMesh&&!sheets.includes(o.material))sheets.push(o.material)});
  const tip=V();
  // One finger with its joints turned by `a` towards the palm (or away from it, when `a` is below zero, and then only at the knuckle).
  const curl=(f,a)=>{const s=fingers[f];at[s].copy(turned[s]);dir.copy(turned[s+1]).sub(turned[s]).normalize();axis.crossVectors(dir,back).negate().normalize();let sum=0;for(let j=0;j<3;j++){sum+=a*(a<0?(j?0:1):[1,1.1,.7][j]);at[s+j+1].copy(turned[s+j+1]).sub(turned[s+j]).applyAxisAngle(axis,sum).add(at[s+j])}};
  const lack=(p,glass)=>{const w=Math.max(1,-(h+p.z));return over(cu+p.x/w,cv+p.y/w,glass)-p.z}; // how high the middle of the palm must be for this ball
  const fingerLack=f=>{const s=fingers[f];let m=-1e9;for(let j=0;j<3;j++){m=Math.max(m,lack(q.lerpVectors(at[s+j],at[s+j+1],.5),false),lack(at[s+j+1],false))}return m};
  const palmLack=()=>{let m=-1e9;for(const[a,b,t,e]of palm)m=Math.max(m,lack(q.lerpVectors(turned[a],turned[b],t),true)+e);cuff(turned,p=>{m=Math.max(m,lack(p,true))});return m};
  const place=(p,k,o)=>{const w=-(h+p.z);o.set(p.x+cu*-h,p.y+cv*-h,-w).multiplyScalar(k)};

  return{
    /// Something the glove must not go through. `skip` are helpers inside it that are never drawn.
    solid(root,skip=[]){solids.push(root);for(const s of skip)skipped.add(s)},
    /// The hand that is wanted, or null: `at` in the world, 21 `points` around the middle of the palm, `right`, `mouse`, and `nose`, where hers is.
    aim(t){want=t},
    /// Once in a picture, after she has moved.
    draw(cam,dt){
      lost=want?0:lost+dt;const show=want||lost<.25;shown=near(shown,show?1:0,show?18:11,dt);
      if(!show&&shown<.02){shown=0;fresh=true;glove.root.visible=false;return}
      glove.root.visible=true;for(const m of sheets){m.transparent=shown<.97;m.opacity=m.transparent?shown:1}
      cam.updateMatrixWorld();view.copy(cam.matrixWorldInverse);if(want&&fresh){q.copy(want.at).applyMatrix4(view);cu=q.x/-q.z;cv=q.y/-q.z}survey(cam,cu,cv);
      // Where it should be. Only this and the pose are smoothed.
      if(want){if(want.right!==right){right=want.right;fresh=true}
        q.copy(want.at).applyMatrix4(view);const u=q.x/-q.z,v=q.y/-q.z;n.copy(want.nose).applyMatrix4(view);const w=-n.z;n.set(n.x/w,n.y/w,0);
        // With a mouse she is booped on the nose with one finger, from below, so that her eyes can be seen.
        const by=want.mouse?1-soft(.4,1,Math.hypot(u-n.x,v-n.y)*w):0;boop=fresh?by:near(boop,by,9,dt);
        // Where the palm has to be for the tip of that finger to be under the mouse, as the finger was in the last picture.
        if(fresh){h=-far+FLOOR;tip.copy(want.points[8])}else tip.copy(at[8]);const far1=-(h+tip.z),tu=u+(-(u*far1-tip.x)/h-u)*boop,tv=v+(-((v-.03/w)*far1-tip.y)/h-v)*boop;
        cu=fresh?tu:near(cu,tu,38,dt);cv=fresh?tv:near(cv,tv,38,dt);local.forEach((p,i)=>fresh?p.copy(want.points[i]):p.lerp(want.points[i],1-Math.exp(-32*dt)));
        if(fresh){h=Math.max(-far+FLOOR,over(cu,cv,true));bent.fill(0)}}
      const mouse=!want||want.mouse,grip=mouse?.8:.35;
      // Tilt with her surface under the palm.
      {const r=.3/-h,a=x=>clamp(x,-1,1)*grip,x=a((over(cu+r,cv,true)-over(cu-r,cv,true))/.6),y=a((over(cu,cv+r,true)-over(cu,cv-r,true))/.6),tx=x*(1-boop),ty=y+(-.75-y)*boop;gx=fresh?tx:near(gx,tx,12,dt);gy=fresh?ty:near(gy,ty,12,dt)}
      tilt.setFromUnitVectors(Z,n.set(-gx,-gy,1).normalize());local.forEach((p,i)=>{turned[i].copy(p).applyQuaternion(tilt);at[i].copy(turned[i])});
      back.copy(turned[5]).sub(turned[0]).cross(q.copy(turned[17]).sub(turned[0])).normalize().multiplyScalar(right?-1:1);
      // The palm first, then each finger bends as far as she lets it.
      const old=h;for(let i=0;i<3;i++)h=palmLack();
      const lies=soft(.05,.5,h+far-FLOOR);
      for(let f=0;f<5;f++){const free=f?.18+.6*lies:.1+.2*lies,fist=[.55,.05,1.3,1.4,1.45][f],hi=mouse?free+(fist-free)*boop:0,open=f?-.45:-.25,lo=mouse?open+(hi-open)*boop:open;let a=hi,ok=false;
        for(let i=0;i<=8;i++){a=hi+(lo-hi)*i/8;curl(f,a);if(fingerLack(f)<=h){ok=true;if(i){let bad=a+(hi-lo)/8;for(let k=0;k<4;k++){const c=(a+bad)/2;curl(f,c);if(fingerLack(f)<=h)a=c;else bad=c}}break}}
        bent[f]=fresh?a:near(bent[f],a,16,dt);curl(f,bent[f])}
      // What the fingers could not give way to moves the whole hand: at once towards the camera, slowly back.
      for(let i=0;i<3;i++){let m=palmLack();for(let f=0;f<5;f++)m=Math.max(m,fingerLack(f));h=m}
      if(!fresh&&h<old)h=near(old,h,11,dt);fresh=false;
      // The last word: drawn nearer along the lines of sight, the picture of the hand stays and only its depth changes, so this always works.
      let k=1;const tell=(p,e)=>{const w=-(h+p.z),u=(p.x-cu*h)/w,v=(p.y-cv*h)/w;k=Math.min(k,-(over(u,v,false)+e)/w)};
      for(const[a,b,t,e]of palm)tell(q.lerpVectors(at[a],at[b],t),e);for(let f=0;f<5;f++)for(let j=0,s=fingers[f];j<3;j++){tell(q.lerpVectors(at[s+j],at[s+j+1],.5),0);tell(at[s+j+1],0)}
      cuff(at,p=>tell(p,0));
      at.forEach((p,i)=>{place(p,k,out[i]);out[i].applyMatrix4(cam.matrixWorld)});back.transformDirection(cam.matrixWorld);
      glove.bend(out,back,right);
    }
  };
};
