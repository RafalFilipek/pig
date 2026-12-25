// Shows the surprises that surprise.blood decides about. One thing at a time, small, and it always leaves.
window.Surprises=function(D){
  const T=THREE,g=new T.Group(),mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.5,envMapIntensity:.5,...o});g.visible=false;D.scene.add(g);
  const thing=f=>{const q=new T.Group();f(q);q.visible=false;g.add(q);return q},add=(to,geo,m,x=0,y=0,z=0)=>{const k=new T.Mesh(geo,m);k.position.set(x,y,z);to.add(k);return k};
  const wings=[];
  const butterfly=thing(q=>{
    const body=add(q,new T.CapsuleGeometry(.035,.2,6,12),mat(0x43162a));body.rotation.x=1.1;
    for(const k of[-1,1]){const w=new T.Group(),s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.05,.3,.42,.38,.4,.12);s.bezierCurveTo(.4,.02,.2,.0,0,0);s.bezierCurveTo(.2,-.02,.32,-.12,.25,-.24);s.bezierCurveTo(.16,-.32,.03,-.16,0,0);
      const m=add(w,new T.ShapeGeometry(s,18),new T.MeshStandardMaterial({color:0x7d6bff,side:2,roughness:.6,emissive:0x5a48e0,emissiveIntensity:.25}));m.scale.x=k;for(const[x,y,r]of[[.24,.17,.06],[.18,-.13,.04]])add(w,new T.CircleGeometry(r,18),new T.MeshBasicMaterial({color:0xffd34d,side:2}),x*k,y,.006);w.userData.k=k;q.add(w);wings.push(w);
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
    for(const s of[-1,1]){const w=new T.Group();const m=add(w,new T.SphereGeometry(.17,26,18,s<0?Math.PI/2:-Math.PI/2,Math.PI,0,Math.PI/2),mat(0xf0392f,{roughness:.25,side:2}));m.scale.set(1,.8,1.15);for(const[x,z]of[[.07,.07],[.09,-.06]]){const r=.17,y=Math.sqrt(Math.max(0,1-(x/r)**2-(z/r/1.15)**2))*r*.8;add(w,new T.SphereGeometry(.028,12,8),mat(0x2a1018),s*x,y,z)}w.userData.s=s;k.add(w);shells.push(w)}
    add(k,new T.SphereGeometry(.085,18,14),mat(0x2a1018),0,.05,.2);for(const s of[-1,1]){add(k,new T.SphereGeometry(.026,10,8),new T.MeshBasicMaterial({color:0xffffff}),s*.045,.085,.262);add(k,new T.SphereGeometry(.013,8,6),new T.MeshBasicMaterial({color:0x000000}),s*.045,.085,.286)}});
  const star=thing(q=>{const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d"),w=x.createLinearGradient(0,0,215,0);w.addColorStop(0,"#fff0");w.addColorStop(1,"#fff6c8dd");x.fillStyle=w;x.beginPath();x.moveTo(0,32);x.lineTo(215,20);x.lineTo(215,44);x.fill();x.fillStyle="#fff9d8";x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?12:30;x.lineTo(222+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill();
    add(q,new T.PlaneGeometry(4,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))});
  const all=[null,butterfly,bubble,ladybird,null,null,null,star],ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},at=new T.Vector3(),nose=new T.Vector3(),was=new T.Vector3(),ray=new T.Raycaster(),flat=new T.Vector3();
  let kind=0,gone=0,side=1,burst=false;
  return{
    /// `s` comes straight from surprise_tick: what, tapped, leaving, ticks.
    draw(s,dt){
      const k=s&255,tapped=!!(s>>8&1),leaving=!!(s>>9&1),t=(s>>>16)/100,now=performance.now()/1000;
      if(k!==kind){kind=k;gone=0;burst=false;side=Math.random()<.5?-1:1;for(const q of all)if(q)q.visible=false;if(all[k]){all[k].visible=true;all[k].userData.fresh=true}}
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
      q.position.copy(at);was.copy(at);flat.copy(at).project(D.cam);return{x:flat.x,y:flat.y};
    },
    /// Whether a finger at x, y (from -1 to 1) is on something that can be tapped. Generous: fingers are small, aim is poor.
    hit(x,y){if(kind<1||kind>3||!all[kind].visible)return false;flat.copy(was).project(D.cam);return Math.hypot((flat.x-x)*D.cam.aspect,flat.y-y)<(kind===2?.24:.2)},
  };
};
