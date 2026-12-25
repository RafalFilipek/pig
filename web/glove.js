// A white cotton glove in one piece. Its skin is grown once around an open hand and then bent with the 21 hand points.
// `Glove(THREE)` returns `{root, bend(points, back, right)}`; `back` points out of the back of the hand.
window.Glove=function(T){
  const OPEN=[[0,1],[-.33,.78],[-.6,.5],[-.78,.25],[-.93,.02],[-.32,.02],[-.4,-.42],[-.44,-.7],[-.47,-.95],[0,-.05],[0,-.55],[0,-.86],[0,-1.12],[.27,.02],[.34,-.42],[.38,-.7],[.41,-.94],[.5,.17],[.64,-.13],[.71,-.34],[.77,-.54]];
  const V=(x,y,z)=>new T.Vector3(x,y,z),K=.62/1.05,rest=OPEN.map(([x,y])=>V(x*K,-y*K,0));
  // Bones: from, to, radius at both ends, finger (0 thumb to 4 little), and whether it lies in the palm.
  const bones=[];for(let f=0;f<5;f++){const q=f*4+1,r=f?.1:.108;bones.push([0,q,.125,f?.13:.115,f,true]);for(let j=0;j<3;j++)bones.push([q+j,q+j+1,(j?r:r+.012),r-.004*(j===2),f,false])}
  const a=V(),b=V(),p=V();
  const far=([i,j,r,s],x,y,z)=>{a.copy(rest[i]);b.copy(rest[j]).sub(a);p.set(x,y,z).sub(a);const u=Math.min(1,Math.max(0,p.dot(b)/b.lengthSq()));return p.addScaledVector(b,-u).length()-(r+(s-r)*u)};
  const melt=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25};
  const skin=(x,y,z)=>{let palm=9,out=9;for(const q of bones)if(q[5])palm=melt(palm,far(q,x,y,z),.1);palm=melt(palm,far([5,17,.12,.12],x,y,z),.1);
    for(let f=0;f<5;f++){let d=9;for(const q of bones)if(!q[5]&&q[4]===f)d=melt(d,far(q,x,y,z),.03);out=Math.min(out,melt(palm,d,.09))}return out};
  // Surface nets: one corner in every cell that the skin passes through, pulled onto the skin afterwards.
  const S=.03,lo=[-.72,-.78,-.21],n=[49,52,15],at=(i,j,k)=>i+n[0]*(j+n[1]*k),F=new Float32Array(n[0]*n[1]*n[2]),id=new Int32Array(F.length).fill(-1),P=[],I=[];
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)F[at(i,j,k)]=skin(lo[0]+i*S,lo[1]+j*S,lo[2]+k*S);
  const grad=(x,y,z,o)=>{const e=.004;return o.set(skin(x+e,y,z)-skin(x-e,y,z),skin(x,y+e,z)-skin(x,y-e,z),skin(x,y,z+e)-skin(x,y,z-e)).normalize()},g=V();
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let m=0,c=0,x=0,y=0,z=0;for(let q=0;q<8;q++)if(F[at(i+(q&1),j+(q>>1&1),k+(q>>2))]<0)m|=1<<q;if(!m||m===255)continue;
    for(let q=0;q<8;q++)for(const s of[1,2,4])if(!(q&s)&&((m>>q^m>>(q|s))&1)){const u=F[at(i+(q&1),j+(q>>1&1),k+(q>>2))],w=F[at(i+((q|s)&1),j+((q|s)>>1&1),k+((q|s)>>2))],t=u/(u-w);x+=(q&1)+(s===1)*t;y+=(q>>1&1)+(s===2)*t;z+=(q>>2)+(s===4)*t;c++}
    const v=V(lo[0]+(i+x/c)*S,lo[1]+(j+y/c)*S,lo[2]+(k+z/c)*S);for(let q=0;q<2;q++){const d=skin(v.x,v.y,v.z);v.addScaledVector(grad(v.x,v.y,v.z,g),-d)}id[at(i,j,k)]=P.length;P.push(v)}
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const o=F[at(i,j,k)]<0;
    for(const[e,q]of[[[1,0,0],[[0,0,0],[0,-1,0],[0,-1,-1],[0,0,-1]]],[[0,1,0],[[0,0,0],[0,0,-1],[-1,0,-1],[-1,0,0]]],[[0,0,1],[[0,0,0],[-1,0,0],[-1,-1,0],[0,-1,0]]]]){if(o===F[at(i+e[0],j+e[1],k+e[2])]<0)continue;
      const w=q.map(([x,y,z])=>id[at(i+x,j+y,k+z)]);if(!o)w.reverse();I.push(w[0],w[1],w[2],w[0],w[2],w[3])}}
  // Which bones carry each corner, and where it sits in their frames: along, to the side, out of the back.
  const hold=P.map(v=>{const d=bones.map(q=>far(q,v.x,v.y,v.z)),m=Math.min(...d),near=bones[d.indexOf(m)],nrm=grad(v.x,v.y,v.z,V()),L=[];let sum=0;
    bones.forEach((q,i)=>{if(q[4]!==near[4]&&!(q[5]&&near[5]))return;const w=Math.max(0,1-(d[i]-m)/.06)**2;if(w>.01){L.push([i,w]);sum+=w}});
    return L.map(([i,w])=>{const q=bones[i],o=rest[q[0]],u=rest[q[1]].clone().sub(o),l=u.length();u.divideScalar(l);const s=V(u.y,-u.x,0),r=v.clone().sub(o),t=r.dot(u);return[i,w/sum,t<0?0:t>l?1:t/l,t<0?t:t>l?t-l:0,r.dot(s),r.z,nrm.dot(u),nrm.dot(s),nrm.z]})});
  const geo=new T.BufferGeometry(),pos=new Float32Array(P.length*3),nor=new Float32Array(P.length*3);geo.setAttribute("position",new T.BufferAttribute(pos,3));geo.setAttribute("normal",new T.BufferAttribute(nor,3));const faces=[new T.BufferAttribute(new Uint32Array(I),1),new T.BufferAttribute(new Uint32Array(I).reverse(),1)];geo.setIndex(faces[0]); // the other hand is a mirror image, so its triangles turn the other way
  const cloth=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.8,envMapIntensity:.6,emissive:0xdfe6ff,emissiveIntensity:.07}),hand=new T.Mesh(geo,cloth);hand.castShadow=hand.receiveShadow=true;hand.frustumCulled=false;
  const root=new T.Group();root.add(hand);
  const cuff=new T.Mesh(new T.TorusGeometry(.155,.07,16,36),new T.MeshPhysicalMaterial({color:0xe0335f,roughness:.5,clearcoat:.3,envMapIntensity:.6}));cuff.castShadow=true;cuff.add(new T.Mesh(new T.CircleGeometry(.16,36),new T.MeshPhysicalMaterial({color:0x9c1f40,roughness:.8,side:2})));root.add(cuff); // the disc closes it: nobody is inside
  const thread=new T.MeshStandardMaterial({color:0x5a2436,roughness:.8}),seams=[5,9,13].map(i=>{const m=new T.Mesh(new T.CapsuleGeometry(.017,.17,6,10),thread);root.add(m);return[m,i]});
  const fr=bones.map(()=>({o:V(),u:V(),s:V(),n:V(),l:1})),Y=V(0,1,0),Z=V(0,0,1),q=V(),across=V();
  const bend=(pt,back,right)=>{const sg=right?1:-1;across.crossVectors(q.copy(pt[9]).sub(pt[0]).normalize(),back).normalize(); // fingers bend around this axis, also in a closed fist
    bones.forEach(([i,j],k)=>{const f=fr[k];f.o.copy(pt[i]);f.u.copy(pt[j]).sub(pt[i]);f.l=f.u.length()||.001;f.u.divideScalar(f.l);if(bones[k][4])f.s.copy(across).addScaledVector(f.u,-across.dot(f.u));else f.s.crossVectors(f.u,back);f.s.normalize();f.n.crossVectors(f.s,f.u);f.s.multiplyScalar(sg)});
    for(let v=0;v<hold.length;v++){let x=0,y=0,z=0,a=0,b=0,c=0;for(const[k,w,t,e,s,n,nu,ns,nn]of hold[v]){const f=fr[k],m=t*f.l+e;
        x+=w*(f.o.x+f.u.x*m+f.s.x*s+f.n.x*n);y+=w*(f.o.y+f.u.y*m+f.s.y*s+f.n.y*n);z+=w*(f.o.z+f.u.z*m+f.s.z*s+f.n.z*n);
        a+=w*(f.u.x*nu+f.s.x*ns+f.n.x*nn);b+=w*(f.u.y*nu+f.s.y*ns+f.n.y*nn);c+=w*(f.u.z*nu+f.s.z*ns+f.n.z*nn)}
      pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;nor[v*3]=a;nor[v*3+1]=b;nor[v*3+2]=c}
    geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true;geo.setIndex(faces[right?0:1]);
    q.copy(pt[9]).sub(pt[0]).normalize();cuff.position.copy(pt[0]).addScaledVector(q,-.08);cuff.quaternion.setFromUnitVectors(Z,q);
    for(const[m,i]of seams){m.position.copy(pt[0]).lerp(pt[i],.8).addScaledVector(back,.146);m.quaternion.setFromUnitVectors(Y,q.copy(pt[i]).sub(pt[0]).normalize())}};
  return{root,bend,corners:P.length};
};
