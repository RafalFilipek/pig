// Shows the surprises that surprise.blood decides about. One thing at a time, small, and it always leaves.
window.Surprises=function(D){
  const T=THREE,g=new T.Group(),mat=Toy(T);g.visible=false;D.scene.add(g);D.solid(g);
  const thing=f=>{const q=new T.Group();f(q);q.visible=false;g.add(q);return q},add=(to,geo,m,x=0,y=0,z=0)=>{const k=new T.Mesh(geo,m);k.position.set(x,y,z);to.add(k);return k};
  const wings=[];
  const butterfly=thing(q=>{
    const body=add(q,new T.CapsuleGeometry(.035,.2,6,12),mat(0x43162a));body.rotation.x=1.1;
    for(const k of[-1,1]){const w=new T.Group(),s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.05,.3,.42,.38,.4,.12);s.bezierCurveTo(.4,.02,.2,.0,0,0);s.bezierCurveTo(.2,-.02,.32,-.12,.25,-.24);s.bezierCurveTo(.16,-.32,.03,-.16,0,0);
      const m=add(w,new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:3,curveSegments:18}),mat(0x7d6bff,{side:2,emissive:0x5a48e0,emissiveIntensity:.25}));m.scale.x=k;for(const[x,y,r]of[[.24,.17,.06],[.18,-.13,.04]])add(w,new T.CylinderGeometry(r,r,.07,20).rotateX(Math.PI/2),mat(0xffd34d),x*k,y,.01);w.userData.k=k;q.add(w);wings.push(w);
      const a=add(q,new T.CylinderGeometry(.006,.006,.14,5),mat(0x43162a),k*.04,.15,.06);a.rotation.z=-k*.5}
    q.scale.setScalar(1.25)});
  const bubble=thing(q=>{
    add(q,new T.SphereGeometry(.42,40,28),new T.MeshPhysicalMaterial({color:0xbfe9ff,transparent:true,opacity:.28,roughness:.05,metalness:0,envMapIntensity:1.4,iridescence:1,iridescenceIOR:1.35,depthWrite:false}));
    const rim=add(q,new T.TorusGeometry(.415,.012,10,60),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.65}));rim.userData.rim=1;
    const a=add(q,new T.SphereGeometry(.07,14,10),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}),-.17,.2,.32);a.scale.set(1,.6,.4);a.rotation.z=.7});
  const shells=[];
  const ladybird=thing(q=>{
    const k=new T.Group();q.add(k);k.scale.setScalar(1.5);
    add(k,new T.SphereGeometry(.15,24,14,0,7,0,1.7),mat(0x2a1018)).scale.set(.95,.7,1.1);
    for(const s of[-1,1]){const w=new T.Group();const m=add(w,new T.SphereGeometry(.17,26,18,s<0?Math.PI/2:-Math.PI/2,Math.PI,0,Math.PI/2),mat(0xf0392f,{side:2,shiny:.7}));m.scale.set(1,.8,1.15);for(const[x,z]of[[.07,.07],[.09,-.06]]){const r=.17,y=Math.sqrt(Math.max(0,1-(x/r)**2-(z/r/1.15)**2))*r*.8;add(w,new T.SphereGeometry(.028,12,8),mat(0x2a1018),s*x,y,z)}w.userData.s=s;k.add(w);shells.push(w)}
    add(k,new T.SphereGeometry(.085,18,14),mat(0x2a1018),0,.05,.2);for(const s of[-1,1]){add(k,new T.SphereGeometry(.026,10,8),new T.MeshBasicMaterial({color:0xffffff}),s*.045,.085,.262);add(k,new T.SphereGeometry(.013,8,6),new T.MeshBasicMaterial({color:0x000000}),s*.045,.085,.286)}});
  const star=thing(q=>{const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d"),w=x.createLinearGradient(0,0,215,0);w.addColorStop(0,"#fff0");w.addColorStop(1,"#fff6c8dd");x.fillStyle=w;x.beginPath();x.moveTo(0,32);x.lineTo(215,20);x.lineTo(215,44);x.fill();x.fillStyle="#fff9d8";x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?12:30;x.lineTo(222+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill();
    add(q,new T.PlaneGeometry(4,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})).userData.thin=true});
  // The bigger events. Everything is fat, smooth and soft; Dendi's own model knows nothing of it.
  const ball=(to,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const k=add(to,new T.SphereGeometry(r,24,18),m,x,y,z);k.scale.set(sx,sy,sz);return k};
  // Eyes like hers: dark, wet, with two sparks of light.
  const wet=mat(0x1d0c10,{shiny:1}),spark=new T.MeshBasicMaterial({color:0xffffff}),eye=(to,x,y,z,r)=>{ball(to,r,wet,x,y,z);ball(to,r*.3,spark,x-r*.3,y+r*.36,z+r*.8,1,1,.5);ball(to,r*.14,spark,x+r*.34,y-r*.3,z+r*.86,1,1,.5)};
  const look2=(to,x,y,z,r,gap)=>{for(const s of[-1,1])eye(to,x+s*gap,y,z,r)};
  const flap=[];
  const bird=c=>{const q=new T.Group(),b=mat(c);ball(q,.2,b,0,0,0,1,.95,1.15);ball(q,.12,mat(0xfff3dc),0,-.05,.11,1,1,.9);look2(q,0,.08,.17,.05,.075);const k=add(q,new T.ConeGeometry(.045,.13,12),mat(0xff9a2e,{shiny:.4}),0,.01,.27);k.rotation.x=Math.PI/2;const l=ball(q,.09,b,0,.02,-.27,.7,.3,1.4);l.rotation.x=.4;
    for(const s of[-1,1]){const w=new T.Group();w.position.set(s*.16,.05,-.01);ball(w,.15,b,s*.12,0,0,1.1,.22,.75);w.userData.s=s;q.add(w);flap.push(w)}return q};
  let flock=[];
  const birds=thing(q=>{flock=[0x3fa9f5,0xffc93d,0xff7058].map(c=>{const k=bird(c);q.add(k);return k})});
  let drops,bow,pools=[];
  const rainbow=thing(q=>{drops=new T.InstancedMesh(new T.CapsuleGeometry(.018,.13,3,6),mat(0x69b7f0),70);drops.frustumCulled=false;drops.userData.thin=true;q.add(drops);bow=new T.Group();[0xf0483e,0xff9a2e,0xffd93d,0x5fc25a,0x3fa9f5,0x8a62e0].forEach((c,i)=>add(bow,new T.TorusGeometry(3.6-i*.2,.105,12,70,Math.PI),mat(c,{transparent:true})));q.add(bow);
    for(const[x,z,k]of[[-1.15,1.5,.42],[1.2,1.2,.5],[.2,2.3,.3]]){const m=add(q,new T.CylinderGeometry(k,k*1.05,.03,40),new T.MeshStandardMaterial({color:0x7cc4f2,roughness:.06,envMapIntensity:1.1}),x,Math.sqrt(64-x*x-z*z)-7.985,z);m.rotation.set(z/8,0,-x/8);pools.push(m)}});
  const balloon=thing(q=>{const m=mat(0xf0483e,{shiny:.7});ball(q,.4,m,0,0,0,1,1.15,1);const k=add(q,new T.ConeGeometry(.07,.1,14),m,0,-.49,0);const c=new T.CatmullRomCurve3([0,1,2,3,4,5].map(i=>new T.Vector3(Math.sin(i*1.7)*.05,-.53-i*.17,0)));add(q,new T.TubeGeometry(c,30,.012,6),mat(0xffffff));look2(q,0,.08,.36,.07,.12)});
  let legsF=[];
  const frog=thing(q=>{const g1=mat(0x43b649),k=new T.Group();q.add(k);k.scale.setScalar(1.15);ball(k,.2,g1,0,.17,0,1.15,.8,1);ball(k,.15,mat(0xd9f2a0),0,.13,.09,1,.75,.8);for(const s of[-1,1]){ball(k,.075,g1,s*.11,.33,.08);eye(k,s*.11,.345,.115,.058);const l=ball(k,.1,g1,s*.21,.08,-.06,.7,.7,1.25);legsF.push(l);ball(k,.05,g1,s*.17,.035,.16,1.2,.5,1.3)}const m=add(k,new T.TorusGeometry(.09,.02,8,20,Math.PI),mat(0xf0607a),0,.2,.165);m.rotation.z=Math.PI});
  // Twelve balls of cloud and where they sit in each shape: a cloud, a heart, a fish, a rabbit.
  const SHAPES=[[[-1.1,0,.5],[-.6,.2,.6],[0,.35,.72],[.6,.2,.62],[1.1,0,.5],[-.8,-.2,.45],[-.3,-.2,.5],[.3,-.2,.5],[.8,-.2,.45],[0,0,.6],[-.3,.3,.5],[.4,.35,.5]],
    [[-.55,.45,.46],[.55,.45,.46],[-.9,.2,.38],[.9,.2,.38],[0,.12,.46],[-.6,-.12,.42],[.6,-.12,.42],[-.3,-.45,.38],[.3,-.45,.38],[0,-.8,.32],[0,-.35,.42],[-.25,.4,.36]],
    [[-.8,0,.42],[-.4,.15,.5],[0,.18,.55],[.4,.1,.46],[-.4,-.15,.48],[0,-.18,.52],[.4,-.12,.42],[.75,0,.3],[1.1,.3,.28],[1.1,-.3,.28],[1.3,.42,.2],[0,.62,.24]],
    [[0,-.3,.62],[-.35,-.35,.45],[.35,-.35,.45],[0,-.65,.45],[-.25,.4,.24],[-.28,.68,.23],[-.3,.95,.2],[.25,.4,.24],[.28,.68,.23],[.3,.95,.2],[-.3,-.05,.4],[.3,-.05,.4]]];
  let lumps=[];
  const cloud=thing(q=>{const m=mat(0xffffff,{emissive:0x8899aa,emissiveIntensity:.3});lumps=SHAPES[0].map(()=>ball(q,1,m));look2(q,0,-.02,.72,.1,.2)});
  let sparks=[];
  const fireflies=thing(q=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),w=x.createRadialGradient(32,32,2,32,32,32);w.addColorStop(0,"#fffbd0");w.addColorStop(.25,"#f6f26acc");w.addColorStop(1,"#d9f24a00");x.fillStyle=w;x.fillRect(0,0,64,64);const map=new T.CanvasTexture(c);sparks=[...Array(11)].map((_,i)=>{const k=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));k.userData={a:i*2.4,b:i*1.3};q.add(k);return k})});
  let owlHead,owlLids=[];
  const owl=thing(q=>{const b=mat(0x9a6242);const w=add(q,new T.CapsuleGeometry(.09,3.2,6,14),mat(0x6d4730),1.35,-.52,0);w.rotation.z=Math.PI/2+.04;for(const[x,y]of[[.75,-.36],[1.25,-.7]])ball(q,.16,mat(0x4e9a48),x,y,.05,1.3,.6,.7);
    ball(q,.36,b,0,-.1,0,1,1.1,.9);ball(q,.25,mat(0xe9c79a),0,-.14,.16,1,1.15,.8);for(const s of[-1,1]){ball(q,.2,mat(0x7c4b31),s*.33,-.12,.02,.45,1.25,.9);ball(q,.06,mat(0xff9a2e),s*.12,-.47,.16,1.1,.7,1.3)}
    owlHead=new T.Group();owlHead.position.y=.36;q.add(owlHead);ball(owlHead,.31,b,0,0,0,1.1,.88,.95);for(const s of[-1,1]){ball(owlHead,.155,mat(0xe9c79a),s*.14,.01,.2,1,1,.5);ball(owlHead,.105,mat(0xffffff),s*.14,.01,.255,1,1,.7);{const p=new T.Group();p.position.set(s*.13,.01,.3);p.scale.z=.6;owlHead.add(p);eye(p,0,0,0,.07)}const l=ball(owlHead,.125,b,s*.14,.01,.255,1,1,.86);owlLids.push(l);const e=add(owlHead,new T.ConeGeometry(.08,.18,12),b,s*.22,.27,0);e.rotation.z=-s*.4}const k=add(owlHead,new T.ConeGeometry(.045,.11,12),mat(0xff9a2e,{shiny:.4}),0,-.08,.33);k.rotation.x=Math.PI-.3});
  let feet=[];
  const hedgehog=thing(q=>{const k=new T.Group();q.add(k);k.scale.setScalar(1.25);const p=mat(0x7a5238),f=mat(0xf0c79c);ball(k,.23,p,0,.21,-.05,1,.88,1.2);ball(k,.14,f,0,.15,.17,1,.9,1.15);ball(k,.035,wet,0,.17,.35);for(const s of[-1,1]){eye(k,s*.075,.225,.272,.036);ball(k,.045,f,s*.12,.27,.12);for(const z of[-.15,.12])feet.push(ball(k,.05,f,s*.12,.03,z,1,.7,1.3))}
    const n=new T.InstancedMesh(new T.ConeGeometry(.032,.12,7),mat(0x573725),70),o=new T.Object3D(),up=new T.Vector3(0,1,0),v=new T.Vector3();for(let i=0;i<70;i++){const y=1-(i+.5)/70*1.05,a=i*2.4,r=Math.sqrt(1-y*y);v.set(r*Math.cos(a),y,r*Math.sin(a));if(v.z>.55)v.z=-v.z;o.position.set(v.x*.235,.21+v.y*.21,-.05+v.z*.28);o.quaternion.setFromUnitVectors(up,v.normalize());o.updateMatrix();n.setMatrixAt(i,o.matrix)}k.add(n);
    ball(k,.11,mat(0xe5383f,{shiny:.7}),0,.52,-.06,1,.92,1);const s=add(k,new T.CylinderGeometry(.01,.012,.07,6),mat(0x6b3f22),0,.64,-.06);s.rotation.z=.2});
  let yawn,moonLids=[];
  const moon=thing(q=>{const m=mat(0xffe28a,{emissive:0xb08a30,emissiveIntensity:.45});ball(q,.8,m);for(const[x,y,r]of[[-.42,.25,.1],[.45,-.38,.13],[-.3,-.5,.08]])ball(q,r,mat(0xf0c860,{emissive:0x8a6a20,emissiveIntensity:.4}),x,y,Math.sqrt(.62-x*x-y*y),1,1,.35);
    for(const s of[-1,1]){const l=add(q,new T.TorusGeometry(.11,.022,8,20,Math.PI),mat(0x6b4524),s*.27,.1,.75);l.rotation.z=Math.PI;moonLids.push(l);ball(q,.09,mat(0xffa98a),s*.43,-.12,.66,1,.7,.35)}yawn=ball(q,.13,mat(0x8a3345),0,-.2,.74,1,1,.4);
    const c=mat(0x5a62d8),h=new T.Group();h.position.set(.12,.62,.05);h.rotation.z=-.35;q.add(h);const r=add(h,new T.TorusGeometry(.5,.11,12,36),mat(0xffffff));r.rotation.x=Math.PI/2;const tip=new T.CatmullRomCurve3([[0,0],[0,.35],[.12,.65],[.4,.8],[.66,.66]].map(([x,y])=>new T.Vector3(x,y,0)));for(let i=0;i<=16;i++){const u=i/16,p=tip.getPoint(u);ball(h,.47*(1-u)+.09,c,p.x,p.y,0,1,.8,1)}ball(h,.15,mat(0xffffff),.7,.58,0)});
  // A spot on the screen, from -1 to 1, on the plane that lies `z` deep.
  const spotAt=(v,x,y,z)=>{v.set(x,y,.5).unproject(D.cam).sub(D.cam.position);const k=(z-D.cam.position.z)/v.z;return v.multiplyScalar(k).add(D.cam.position)};
  const ground=(x,z)=>Math.sqrt(64-x*x-z*z)-8,crown=new T.Vector3(),tmp=new T.Object3D(),TAPS={1:.2,2:.24,3:.2,8:.22,10:.26,11:.22,12:.3,13:.5,14:.3,15:.24,16:.34};
  const all=[null,butterfly,bubble,ladybird,null,null,null,star,birds,rainbow,balloon,frog,cloud,fireflies,owl,hedgehog,moon],ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},at=new T.Vector3(),nose=new T.Vector3(),was=new T.Vector3(),ray=new T.Raycaster(),flat=new T.Vector3();
  let kind=0,gone=0,side=1,burst=false;
  return{
    /// `s` comes straight from surprise_tick: what, tapped, leaving, ticks.
    draw(s,dt){
      const tall=D.cam.aspect<1,k=s&255,tapped=!!(s>>8&1),leaving=!!(s>>9&1),t=(s>>>16)/100,now=performance.now()/1000;
      if(k!==kind){kind=k;D.wet(0);gone=0;burst=false;side=Math.random()<.5?-1:1;for(const q of all)if(q)q.visible=false;if(all[k]){all[k].visible=true;all[k].userData.fresh=true}}
      const q=all[k];g.visible=!!q;if(!q)return null;
      gone=Math.max(0,gone+(leaving||(tapped&&k!==2)?dt:0));
      if(k===1){
        D.nose(nose);const u=ease(t/2.6),away=gone*gone*3.2;
        at.set(side*(2.6-2.6*u)+Math.sin(t*2.3)*.5*(1-u)*side,1.8*(1-u)+Math.sin(t*4)*.12*(1-u),.6*(1-u)).add(nose);at.y+=.05;at.x+=side*away*.8;at.y+=away+Math.sin(gone*9)*.08;at.z+=gone*.3;
        const calm=u>=1&&!gone,flap=calm?.55+.4*Math.sin(now*3):Math.sin(now*22)*.95+.1;for(const w of wings)w.rotation.y=-w.userData.k*(.25+Math.max(0,flap));q.rotation.set(-.35,side*.25*(1-u),Math.sin(t*3)*.12*(1-u));
      }else if(k===2){
        const u=Math.min(1,t/9);at.set(side*(-1.5+u*2.6)+Math.sin(t*1.3)*.2,.7+u*3.4+Math.sin(t*2)*.06,2.1);
        const wob=1+.04*Math.sin(t*5);q.scale.set(wob,2-wob,wob).multiplyScalar(ease(t/.6));q.lookAt(D.cam.position);
        if(tapped&&!burst){burst=true;q.visible=false;D.puff("✦",8,at.x,at.y,at.z,.8)}if(leaving&&!burst)q.scale.multiplyScalar(Math.max(.01,1-gone*1.7));
      }else if(k===3){
        const u=Math.min(1,t/8.4),fly=gone;at.set(side*(-1.7+u*3.4),.02+fly*fly*4,2.0-Math.abs(u-.5)*.5);q.rotation.set(-Math.min(.5,fly),side*1.15,0);q.position.y=0;
        for(const w of shells)w.rotation.z=-w.userData.s*Math.min(1,fly*5)*(1.1+.25*Math.sin(now*50));if(!fly)at.y+=Math.abs(Math.sin(t*9))*.015;q.scale.setScalar(ease(t/.5));
      }else if(k===7){const u=Math.min(1,t/1.7);at.set(side*(-6+u*11),8.2-u*3.4,-12);q.rotation.set(0,0,-.3);q.scale.set(side,1,1).multiplyScalar(.9);if(side<0)q.rotation.z=.3;q.children[0].material.opacity=Math.min(1,u*5,(1-u)*4)}
      else if(k===8){
        // They cross the sky; the first one comes down to sit on her head and sing.
        for(const w of flap)w.rotation.z=w.userData.s*(Math.sin(now*17+w.parent.id)*.75+.1);
        flock.forEach((b,i)=>{if(!i)return;const u=(t-i*.7)/6.5;spotAt(b.position,side*(-1.35+u*2.7),.74+.1*Math.sin(t*1.7+i*2)-i*.1,-1.5);b.rotation.y=side*1.35;b.visible=u>0&&u<1});
        const b=flock[0],u=ease((t-1)/2.4),up=gone*gone*2.6;D.crown(crown);spotAt(at,-side*1.4,.9,0);at.lerp(crown,u);at.y+=.19*u+Math.sin(u*Math.PI)*.35+up;at.x+=side*up*.9;b.position.copy(at);
        const sat=u>=1&&!gone;if(sat){for(const w of b.children)if(w.userData.s)w.rotation.z=-w.userData.s*1.15;b.scale.setScalar(1+.05*Math.sin(t*12)*(Math.sin(t*1.6)>0?1:0));if(Math.floor(t*1.2)!==Math.floor((t-dt)*1.2))D.puff("♪",1,at.x+.3,at.y+.2,at.z,.2)}b.rotation.y=sat?Math.sin(t*1.3)*.5:side*1.2;
        q.position.set(0,0,0);was.copy(at);flat.copy(at).project(D.cam);return{x:flat.x,y:flat.y};
      }else if(k===9){
        const rain=ease(t/1)*(1-ease((t-6)/1.5)),bowIn=ease((t-6.5)/2.5)*(leaving?Math.max(0,1-gone*1.8):1-ease((t-18)/1.8));
        for(let i=0;i<70;i++){const x=((i*.618)%1)*2-1,y=1.1-(((i*.377)%1)+now*.75)%1*2;spotAt(tmp.position,x*1.05,y,(i%5)*.7-2.2);tmp.scale.setScalar(i/70<rain?1:.0001);tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)}drops.instanceMatrix.needsUpdate=true;
        bow.position.set(0,-.5,-36);bow.scale.setScalar(3.1*Math.min(1,.55+.35*D.cam.aspect));D.wet(ease((t-1)/4)*(leaving?Math.max(0,1-gone*1.8):1-ease((t-17)/2.5)));bow.visible=bowIn>.01;for(const m of bow.children)m.material.opacity=bowIn;
        const wet=ease((t-1)/4)*(leaving?Math.max(0,1-gone*1.8):1-ease((t-17)/2.5));for(const p of pools)p.scale.set(Math.max(.01,wet),1,Math.max(.01,wet)),p.visible=wet>.02;
        q.position.set(0,0,0);was.set(0,-99,0);return t>7?{x:0,y:.6}:null;
      }else if(k===10){const u=t/14;spotAt(at,side*(.7-.08*Math.sin(t*.9)),-1.25+u*2.7+gone*gone*.9,-1.6);q.rotation.set(0,gone*6,Math.sin(t*1.4)*.1);
      }else if(k===11){
        const hop=1.1,n=Math.floor(t/hop),f=Math.min(1,(t/hop-n)/.45),air=Math.sin(f*Math.PI),x=side*(-1.9+(n+ease(f))*.5);at.set(x,ground(x,1.45)+air*.42,1.45);if(gone){at.x+=side*gone*2;at.y+=Math.abs(Math.sin(gone*7))*.5}
        q.rotation.set(-air*.15,side*.9,0);const sq=1+air*.18-(f>=1?.06*Math.sin(t*6):0);q.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));for(const l of legsF)l.scale.z=1.25+air*.8;
      }else if(k===12){
        const step=Math.min(3,Math.floor(t/3.6)+(tapped?1:0))%4,go=1-Math.exp(-dt*3.2),kk=q.userData.fresh?1:go;q.userData.fresh=false;lumps.forEach((m,i)=>{const[x,y,r]=SHAPES[step][i];m.position.x+=(x-m.position.x)*kk;m.position.y+=(y-m.position.y)*kk;const s=m.scale.x+(r-m.scale.x)*kk;m.scale.set(s,s,s*.75)});
        /* In front of her ears and to one side, so that the shape can be guessed. */spotAt(at,side*(-1.6+1.05*ease(t/3)-(leaving?gone*3:0)),.66,1.5);q.scale.setScalar(.27+.13*Math.min(1,D.cam.aspect/1.6));q.rotation.z=Math.sin(t*.8)*.05;
      }else if(k===13){
        const on=ease(t/1.5)*(leaving?Math.max(0,1-gone*1.8):1);sparks.forEach((m,i)=>{const{a,b}=m.userData,far=1+(tapped?Math.min(1,gone)*.5:0);spotAt(m.position,Math.sin(now*.31+a)*.85*far,.12+Math.sin(now*.43+b)*.55*far,1.3+Math.sin(now*.5+a)*1.1);m.material.opacity=on*(.45+.55*Math.sin(now*2.2+a*3)**2);m.scale.setScalar(.26*(tapped?1.5:1))});q.position.set(0,0,0);spotAt(was,0,.1,1);return null;
      }else if(k===14){
        const u=ease(t/1.2)*(leaving?Math.max(0,1-gone*2):1);/* On a phone held upright her ears fill the picture, so the branch comes in front of her, lower. */if(tall)spotAt(at,1.5-.78*u,-.16,1.5);else spotAt(at,1.35-.72*u,.34,-.6);q.scale.setScalar(tall?.5:.95);owlHead.rotation.z=Math.sin(t*.8)*.35;owlHead.rotation.y=Math.sin(t*.5+1)*.6-.25;const w=Math.sin(t*1.9)>.93||tapped&&gone<.35;for(const l of owlLids){l.rotation.x=0;l.visible=w}
      }else if(k===15){const u=Math.min(1,t/12.6),x=side*(-2.1+u*4.2);at.set(x,ground(x,1.45)+(tapped?Math.abs(Math.sin(gone*8))*.1*Math.exp(-gone):0),1.45);q.rotation.set(0,side*(1.25-.35*ease(gone*2)*(tapped?1:0)),Math.sin(t*7)*.03);feet.forEach((f,i)=>f.position.z=(i%2?.12:-.15)+Math.sin(t*9+i*2.2)*.035);
      }else if(k===16){
        const u=ease(t/1.6)*(leaving?Math.max(0,1-gone*1.8):1);spotAt(at,tall?.06:.42,1.6-(tall?.9:1.02)*u,-4);q.rotation.set(0,-.12,Math.sin(t*.9)*.07);const y=Math.sin(Math.min(1,Math.max(0,(t-1.8)/2.6))*Math.PI);yawn.scale.set(.6+y*.9,.25+y*1.6,.4);q.scale.set(1-y*.05,1+y*.08,1);
      }
      q.position.copy(at);was.copy(at);flat.copy(at).project(D.cam);return{x:flat.x,y:flat.y};
    },
    /// Whether a finger at x, y (from -1 to 1) is on something that can be tapped. Generous: fingers are small, aim is poor.
    hit(x,y){if(!TAPS[kind]||!all[kind].visible)return false;flat.copy(was).project(D.cam);return Math.hypot((flat.x-x)*D.cam.aspect,flat.y-y)<TAPS[kind]},
  };
};
