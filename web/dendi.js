// Dendi herself: her shape, her joints and how each mood looks. The scene around her, the camera and the
// glove are in dendi3d.js, and they know her only by what this returns. Another model replaces this file.
//
// Units: her head is about 2 wide. Origin on the ground between her feet, y up, she looks towards +z.
window.DendiModel=function(T,{skin,calm}){
  const near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.95,envMapIntensity:.35,...o});
  // Dendi.
  const flesh=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.52,sheen:.5,sheenColor:new T.Color(0xff9db4),sheenRoughness:.4,clearcoat:.18,clearcoatRoughness:.5,envMapIntensity:.4});
  const geo=skin.map(([v,t])=>{const g=new T.BufferGeometry(),b=new T.InterleavedBuffer(v,9);for(const[n,o]of[["position",0],["normal",3],["color",6]])g.setAttribute(n,new T.InterleavedBufferAttribute(b,3,o));g.setIndex(new T.BufferAttribute(t,1));return g});
  const touch=[],part=(i,s,to,x,y,z)=>{const m=new T.Mesh(geo[i],flesh);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.userData.s=s;touch.push(m);to.add(m);return m};
  const pig=new T.Group(),body=new T.Group(),head=new T.Group();pig.add(body);body.position.y=1.18;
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
  // An apple that gets smaller, a tongue, and a glow behind her when she has heard her name.
  const apple=new T.Group();{const a=new T.Mesh(new T.SphereGeometry(.26,28,20),new T.MeshPhysicalMaterial({color:0xe5383f,roughness:.3,clearcoat:.6})),b=new T.Mesh(new T.CylinderGeometry(.02,.025,.16,8),mat(0x6b3f22)),l=new T.Mesh(new T.SphereGeometry(.1,14,10),mat(0x5fae57));a.scale.y=.92;b.position.y=.28;l.position.set(.1,.32,0);l.scale.set(1,.3,.5);apple.add(a,b,l);apple.position.set(.02,-.74,1.5);head.add(apple)}
  const tongue=new T.Mesh(new T.SphereGeometry(.13,24,16),new T.MeshStandardMaterial({color:0xff5f7e,roughness:.45}));tongue.scale.set(1,1.9,.4);tongue.position.set(0,-.76,1.02);tongue.rotation.x=.35;head.add(tongue);
  const cheeks=[-1,1].map(k=>{const m=new T.Mesh(new T.SphereGeometry(.36,28,20),lidMat);m.position.set(k*.72,-.36,.68);head.add(m);return m});
  let blink=2,look={x:0,y:0},sit=0,shut=0,open=0,perk=0,hop=0,walk=0,lean=0,fond=0,jolt=0,air=0,turn=0;
  return{
    /// Resolves when she can be shown. Until then the scene stays empty.
    ready:Promise.resolve(),
    /// Everything of hers, to be put into the scene.
    root:pig,
    /// What a finger or the glove can touch. `userData.s`: 1 fur, 6 nose, 16 collar button, 32 legs.
    touch,
    /// Places on her, in the world. The nose is where a hand touches it, `perch` where a butterfly sits on it,
    /// the crown the top of her head, the face what the camera looks for.
    nose:v=>snout.getWorldPosition(v),perch:v=>snout.localToWorld(v.set(0,.3,.12)),crown:v=>head.localToWorld(v.set(0,1.0,.42)),face:v=>head.getWorldPosition(v),
    /// Small things on top of any mood: "cheer" a happy hop, "wriggle" a giggle, "hic" one jolt.
    react(what){if(what==="cheer")hop=1;else if(what==="hic")jolt=1;else fond=1},
    /// One picture. `s` is described in README.md; `t` is the time and `dt` the step, in seconds.
    pose(s,t,dt){
      const k=calm?.35:1,dark=s.dark;flesh.envMapIntensity=.4-.2*dark;gloss.envMapIntensity=.35-.2*dark;
      const m=s.mood,tau=Math.PI*2,flat=x=>x*x*(3-2*x),bed=m===20?Math.min(1,Math.max(0,(s.t-250)/300)):0,abed=s.sleep?1:bed;
      const move=s.legs!==0&&m!==14&&m!==15,st=Math.sin(s.phase),amp=near(walk,move?1:0,10,dt);walk=amp;
      sit=near(sit,abed,3,dt);
      legs.forEach((l,i)=>{const p=(i===0||i===3?1:-1)*st*amp*k;l.rotation.x=p*.55+(i<2?-1.15:1.1)*sit;l.position.y=.75-.42*sit+Math.max(0,p)*.1;l.position.z=(i<2?.42:-.75)+(i<2?.2:-.1)*sit});
      hop=Math.max(0,hop-dt*1.3);{const u=m===14?s.t/70%1:m===15?Math.min(1,Math.max(0,(s.t-15)/110)):0,up=m===14&&s.t<140||m===15?Math.sin(Math.PI*u)*(m===15?1.15:.75)*k:0;air=up>air?up:near(air,up,14,dt);turn=m===15?flat(u)*tau*(calm?0:1):turn>.01?near(turn,tau,8,dt)%6.27:0}
      const jump=air+Math.abs(Math.sin(hop*Math.PI*2))*.35*hop+(s.mood===13?Math.abs(Math.sin(t*9))*.22*k:0);
      const breath=Math.sin(t*(s.sleep?1.4:2.6))*(s.sleep?.02:.009);
      pig.rotation.x=turn;pig.position.y=jump+1.5-1.5*Math.cos(turn);pig.position.z=-1.5*Math.sin(turn);pig.rotation.y=near(pig.rotation.y,s.mood===2?Math.sin(t*4)*.28*k:(s.wide?0:s.gaze.x*.22-.12),5,dt);pig.rotation.z=s.mood===2?Math.sin(t*6.5)*.06*k:0;
      body.position.y=1.18-.42*sit+Math.abs(st)*.07*amp*k;body.rotation.z=st*.045*amp*k;trunk.scale.set(1+breath,1+breath*1.4,1+breath);tail.rotation.z=Math.sin(t*(s.mood===13||s.mood===2?16:3))*.35;
      look.x=near(look.x,s.gaze.x,7,dt);look.y=near(look.y,s.gaze.y,7,dt);
      // Puzzled: her head to one side, then to the other, as if to say "hm?".
      const huh=s.huh<1.7&&!s.sleep?Math.sin(Math.min(1,s.huh/.35)*1.57)*(s.huh<1?1:-.7)*(s.huh>1.4?(1.7-s.huh)/.3:1):0;lean=near(lean,huh*.42,9,dt);
      fond=Math.max(0,fond-dt*.9);jolt=Math.max(0,jolt-dt*3.5);
      const jerk=s.mood===4?(s.snout?.42:-.22):0;
      head.rotation.y=near(head.rotation.y,abed>.6?.12:s.wide?0:look.x*.42,8,dt);head.rotation.x=near(head.rotation.x,abed>.6?.34:m===20?-.2*Math.sin(Math.min(1,s.t/140)*Math.PI):s.wide?-.06:jerk-look.y*.26+(m===7?Math.sin(s.t*.2)*.05:0),jerk?26:8,dt);head.rotation.z=near(head.rotation.z,(abed>.6?.16:lean+(m===16?.16:0)+Math.sin(fond*12)*.2*fond*k)+(s.mood===2?Math.sin(t*6.5+1)*.13*k:0),7,dt);
      head.position.z=.72+(s.mood===6?.18:0);head.position.y=.78-.12*sit+breath*2+Math.sin(jolt*Math.PI)*.12*k;
      snout.position.z=1.2+s.snout*.0011*k;snout.position.y=-.2+s.snout*.0007*k;snout.rotation.z=s.snout?Math.sin(t*30)*.05*k:0;
      perk=near(perk,s.listen||m===13||m===19?1:abed>.5||m===18?-1:Math.min(1,s.hear*1.5),10,dt);
      ears.forEach(e=>{const q=e.userData.k;e.rotation.z=-q*(.62-.34*perk+Math.sin(t*2.2+q)*.03+(huh&&q>0?.35*Math.abs(huh):0)-(s.wide?Math.max(0,Math.sin(t*3+q))*.12*k:0)+(move?st*.08*k:0));e.rotation.x=.12-.18*perk;e.rotation.y=q*.3});
      blink-=dt;if(blink<-.13)blink=1.6+Math.random()*3.5;const close=s.sleep||m===6||m===5||m===4?1:m===20?Math.min(1,s.t/500):m===21?.5:m===18?.45:blink<0?1:s.mood===10?.55:0;shut=near(shut,close,blink<0?45:14,dt);
      eyes.forEach((e,i)=>{const own=m===21?(i?1:.35):m===16&&!i?1:shut;e.lid.rotation.x=-1.45+own*2.95;e.lid.parent.rotation.z=m===18?(i?1:-1)*.45:0;e.lash.visible=own>.7;e.glow.visible=own<.6;e.glint.visible=own<.6;e.glint.position.set(m===17?(i?-.07:.07):look.x*.03,look.y*.03,0)});
      const yawn=m===20?Math.sin(Math.min(1,s.t/150)*Math.PI):0;open=near(open,m===7?.25+.35*Math.abs(Math.sin(s.t*.17)):m===16?.5:m===17||m===18?0:Math.max(yawn,s.talk,s.wide&&m!==21?.6:0),18,dt);tongue.visible=m===16;cheeks.forEach(c=>{c.visible=m===17;c.scale.setScalar(.6+.4*Math.min(1,s.t/25)+Math.sin(t*5)*.02)});
      {const left=m===7?Math.max(0,1-s.t/950):0;apple.visible=m===7;apple.scale.setScalar(.35+.65*Math.ceil(left*4)/4);apple.position.z=1.5-.1*Math.abs(Math.sin(s.t*.085))}mouth.scale.set(.75+open*.4,.05+open*.95,1);mouth.visible=open>.06;
      led.material.emissive.setHex(s.light?0x18e07a:s.sleep?0x331122:s.dance?0xff9a2e:0xff3366);led.material.emissiveIntensity=s.light?1.6+Math.sin(t*8):s.sleep?.2:1;
    }
  };
};
