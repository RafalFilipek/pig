// Dendi's body as surfaces that a skeleton can bend. The look follows shape.blood; the difference is the build:
// the head and the trunk are two closed skins, and ears, legs, snout, hair and tail grow out of them, their first
// ring lying on the skin itself, so there is no seam and nothing pokes through when a joint turns.
// Space as on the page: x to her left, y up, z towards the viewer, feet on y = 0.
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),soft=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const ball=(p,c,r)=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
const egg=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z),g=Math.hypot(x/r[0],y/r[1],z/r[2]);return k*(k-1)/Math.max(g,1e-4)};
const melt=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},carve=(a,b,k)=>-melt(-a,b,k);

export const PIVOT={head:[0,1.92,.62],body:[0,1.12,-.25]};
export const HC=[0,1.96,.82],BC=[0,1.18,-.25];
export const EYE={at:k=>[k*.45,2.12,1.655],turn:.30,r:.22,oval:[.94,1.14,.8]};
export const REST={open:0,puff:0,smile:0,frown:0};
export const SHAPES=['open','puff','smile','frown'];

// ---- the head without mouth, eyes, snout and ears
const headSolid=(p,s)=>{const q=[Math.abs(p[0]),p[1],p[2]];
  let d=egg(p,[0,0,0],[1.08,.97,.94]);
  d=melt(d,ball(q,[.58,-.34,.36],.43),.45);
  d=melt(d,egg(p,[0,-.30,.66],[.5,.38,.28]),.4);
  if(s.puff)d=melt(d,ball(q,[.66,-.36,.52],.30+.21*s.puff),.34);
  if(s.smile)d=melt(d,ball(q,[.6,-.2,.62],.24+.09*s.smile),.3);
  // A shallow bed for each eyeball; the skin comes up to it evenly all round, without brow or folds.
  const ex=q[0]-.45,ey=q[1]-.16,ez=q[2]-.835,c=Math.cos(.3),n=Math.sin(.3),f=[ex*c-ez*n,ey,ex*n+ez*c];// the eye's own frame
  d=melt(d,egg(f,[0,.03,-.17],[.40,.42,.225]),.34);
  return carve(d,ball(f,[0,0,.93],.90),.20)};
const reach=(f,d,far=2.6)=>{let a=0,b=far;for(let i=0;i<24;i++){const m=(a+b)/2;if(f(mul(d,m))<0)a=m;else b=m}return(a+b)/2};
export const headAt=(d,s=REST)=>add(HC,d,reach(p=>headSolid(p,s),d));
/// How far towards the viewer the head's skin lies at this x and y.
const skinZ=(x,y,s)=>{let z=.8;for(let i=0;i<10;i++){const q=[x,y-HC[1],z],l=len(q);z*=(len(add(headAt(unit(q),s),HC,-1))/l)**1.2}return HC[2]+z};
const bodySolid=p=>{const q=[Math.abs(p[0]),p[1],p[2]];let d=egg(p,[0,0,0],[.82,.74,.98]);
  d=melt(d,egg(p,[0,-.16,.02],[.8,.62,.82]),.3);d=melt(d,ball(q,[.42,-.26,-.52],.37),.32);d=melt(d,ball(q,[.4,-.26,.52],.33),.32);return melt(d,ball(p,[0,.3,.55],.5),.4)};
export const bodyAt=d=>add(BC,d,reach(bodySolid,d));
const HEAD={c:HC,at:headAt},BODY={c:BC,at:bodyAt};

// ---- colours, linear light
const hex=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
export const C={pink:hex('#ffbac3'),rose:hex('#f4808f'),deep:hex('#e85f74'),cream:hex('#ffd3d1'),hoof:hex('#8a4a56'),hoofLow:hex('#6b3340'),mouth:hex('#5c1426'),throat:hex('#2c0812'),nostril:hex('#8c3a4c'),line:hex('#8a2f42'),red:hex('#dd2748'),redDark:hex('#a81636'),gold:hex('#ffc24a')};
const headTint=(p)=>{const q=add(p,HC,-1),x=Math.abs(q[0]);let c=mix(C.pink,C.cream,clamp((-q[1]-.42)*1.3)*.8);c=mix(c,C.rose,.78*Math.exp(-((x-.74)**2+(q[1]+.24)**2*1.25+(q[2]-.6)**2*.5)/.055));return mix(c,C.rose,.18*soft(.5,1,q[1]))};
const bodyTint=p=>{const q=add(p,BC,-1);return mix(mix(C.pink,C.rose,.12*soft(0,.7,q[1])),C.cream,clamp((-q[1]-.1)*1.5)*.85)};

export function build(){
  const parts=[];
  /// `at(state)` gives every point for a face shape; weights are [bone, share] lists per point.
  const part=(mesh,name,make,faces,tint,weight)=>{const P=make(REST);parts.push({mesh,name,P,make,F:faces,color:P.map(tint),W:P.map(weight)})};
  const strip=(rows,n,F,flip)=>{for(let i=0;i+1<rows.length;i++)for(let j=0;j<n;j++){const a=rows[i]+j,b=rows[i]+(j+1)%n,c=rows[i+1]+(j+1)%n,d=rows[i+1]+j;F.push(flip?[a,d,c,b]:[a,b,c,d])}};

  // ---- head: rings run round the mouth and spread over the skull, so the lips are clean curves
  {const n=128,skin=78,bag=9,A=unit([0,-.63,.78]),E1=[1,0,0],E2=cross(A,E1),L=.158;
   const dirOf=(X,Y)=>{const h=Math.hypot(X,Y),th=2*Math.atan(h),s=h?Math.sin(th)/h:2;return unit(add(add(mul(A,Math.cos(th)),E1,X*s),E2,Y*s))};
   const make=s=>{const P=[],half=L*(1-.42*s.puff+.13*s.smile-.2*s.frown-.12*s.open),bend=3.1*(1-s.puff*.8)+1.1*s.smile-4.6*s.frown;
     const place=(ro,a,deep)=>{let X=L/2*(ro+1/ro)*Math.cos(a),Y=L/2*(ro-1/ro)*Math.sin(a);X*=1+(half/L-1)*Math.exp(-((Math.hypot(Math.max(0,Math.abs(X)-L),Y)/.16)**2));const u=clamp(X/half,-1,1),far=Math.hypot(Math.max(0,Math.abs(X)-half),Y);
       // Opening: the lower lip drops with the chin, the upper one lifts a little; the corners stay together.
       const gap=Math.sqrt(Math.max(0,1-u*u))*s.open,low=Math.sin(a)<0?1:0,side=ro===1?(low?-1:Math.sin(a)===0?0:1):Math.sign(Math.sin(a)),fall=Math.exp(-far*(side<0?3.2:9));
       Y+=side<0?-.155*gap*fall:.022*gap*fall;
       Y+=bend*.075*(1-Math.exp(-X*X/.075))*Math.exp(-far*2.4)-.018*(1-s.puff);
       const d=dirOf(X,Y);let p=headAt(d,s);
       // The crease of the mouth and a soft lower lip; dimples at the corners.
       const cd=far*2;p=add(p,d,-.052*Math.exp(-((cd/.034)**2))*(1-.45*gap)+(side<0?.009:.004)*Math.exp(-(((cd-.085)/.045)**2))*(1-Math.abs(u)**4)+.045*s.puff*Math.exp(-((cd/.1)**2)));
       const cor=Math.hypot(Math.abs(X)-half*1.12,Y-bend*.075*(1-Math.exp(-X*X/.075)))*2;p=add(p,d,-.006*(1-s.puff)*Math.exp(-((cor/.10)**2)));
       if(side<0)p=add(p,[0,-1,-.25],.05*s.open*Math.exp(-far*2.2));
       return deep?add(add(p,d,-deep*(.12+.34*s.open)),[0,1,0],(low?.05:-.02)*gap*deep):p};
     P.push(headAt(mul(A,-1),s));
     for(let i=skin;i>=0;i--){const ro=Math.exp(6.1*(i/skin)**1.35*.93);for(let j=0;j<n;j++)P.push(place(i===0?1:ro,j/n*Math.PI*2,0))}
     for(let b=1;b<=bag;b++)for(let j=0;j<n;j++)P.push(place(1,j/n*Math.PI*2,b/bag));
     const o=P.length-n;P.push(mul(P.slice(o).reduce((a,p)=>add(a,p)),1/n));return P};
   const F=[],rows=[];for(let i=0;i<=skin+bag;i++)rows.push(1+i*n);strip(rows,n,F,false);const last=1+(skin+bag+1)*n;for(let j=0;j<n;j++){F.push([0,1+(j+1)%n,1+j]);F.push([last,last-n+j,last-n+(j+1)%n])}
   const edge=1+(skin)*n,near=1+(skin-5)*n;
   part('head','skull',make,F,(p,i)=>i>=edge?mix(C.mouth,C.throat,clamp((i-edge-n)/(n*bag)*1.6)):i>=near?mix(headTint(p),C.line,((Math.floor((i-1)/n)-skin+6)/6)**1.5*.95):headTint(p),()=>[['head',1]])}

  // ---- something that grows out of a skin. `ring(t,a)` is a point; `t` runs from 0 where it is free to 1 at the end
  const grow=(mesh,name,host,ring,{n=32,m=24,fil=7,flare=1.4,root,pull=1,tint,weight,cap=true})=>{
    const make=s=>{const P=[],Q0=[],Q1=[];for(let j=0;j<n;j++){const a=j/n*Math.PI*2;Q0.push(ring(0,a,s));Q1.push(ring(.02,a,s))}
      const mid=mul(Q0.reduce((a,p)=>add(a,p)),1/n),S=host.at(unit(add(root||mid,host.c,-1)),s);
      const foot=Q0.map(q=>{const f=typeof flare==='function'?flare(add(q,mid,-1)):flare;return host.at(unit(add(add(S,add(q,mid,-1),f),host.c,-1)),s)});
      for(let i=0;i<=fil;i++){const t=i/(fil+1);for(let j=0;j<n;j++){const p=foot[j],q=Q0[j],l=len(add(q,p,-1))*1.15*pull,N=unit(add(p,host.c,-1));let T0=add(S,p,-1);T0=mul(unit(add(T0,N,-dot(T0,N))),l);const T1=mul(unit(add(Q1[j],q,-1)),l),h=[2*t**3-3*t*t+1,t**3-2*t*t+t,-2*t**3+3*t*t,t**3-t*t];
        let x=add(add(add(mul(p,h[0]),T0,h[1]),q,h[2]),T1,h[3]);if(i===0)x=add(x,N,-.006);else{const v=unit(add(x,host.c,-1)),k=len(add(host.at(v,s),host.c,-1))+.004*t;if(len(add(x,host.c,-1))<k)x=add(host.c,v,k)}P.push(x)}}
      for(let i=0;i<=m;i++)for(let j=0;j<n;j++)P.push(ring(i/m,j/n*Math.PI*2,s));
      if(cap)P.push(mul(P.slice(-n).reduce((a,p)=>add(a,p)),1/n));return P};
    const F=[],rows=[];for(let i=0;i<=fil+1+m;i++)rows.push(i*n);
    // Which way round the rings run decides the outward side: the first strip lies on the skin and looks away from its middle.
    const P=make(REST),flip=dot(cross(add(P[1],P[0],-1),add(P[2*n],P[0],-1)),add(P[0],host.c,-1))<0;strip(rows,n,F,flip);if(cap){const l=P.length-1;for(let j=0;j<n;j++)F.push(flip?[l,l-n+(j+1)%n,l-n+j]:[l,l-n+j,l-n+(j+1)%n])}
    const T=i=>{const r=Math.min(fil+1+m,Math.floor(i/n));return r<=fil?-(1-r/(fil+1)):(r-fil-1)/m};
    const hostTint=host===HEAD?headTint:bodyTint;
    part(mesh,name,make,F,(p,i)=>tint(p,T(i),(i%n)/n*Math.PI*2,hostTint(p)),(p,i)=>weight(T(i)));
    // Near its root a part is lit like the skin it grows from, so the place where they meet cannot be seen.
    const e=.004,l=parts.at(-1);l.rows=n;l.lit=P.map((p,i)=>{const r=Math.floor(i/n);if(r>fil)return 0;const d=unit(add(p,host.c,-1)),a=unit(cross(Math.abs(d[1])<.9?[0,1,0]:[1,0,0],d)),b=cross(d,a),o=host.at(d),u=add(host.at(unit(add(d,a,e))),o,-1),v=add(host.at(unit(add(d,b,e))),o,-1);let N=unit(cross(u,v));if(dot(N,d)<0)N=mul(N,-1);return[N,1-soft(0,.75,r/(fil+1))]})};
  const curve=pts=>t=>{const x=clamp(t)*(pts.length-1),i=Math.min(pts.length-2,Math.floor(x)),u=x-i,g=k=>pts[clamp(k,0,pts.length-1)],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
  const frame=(f,t,side)=>{const T=unit(add(f(Math.min(1,t+.01)),f(Math.max(0,t-.01)),-1));const U=unit(add(side,T,-dot(side,T)));return[T,U,cross(T,U)]};
  /// Shares of a chain of bones along a limb: `stops` are [t, bone].
  const chain=(host,stops)=>t=>{const s=[[-1,host],...stops];if(t<=s[0][0])return[[host,1]];for(let i=0;i+1<s.length;i++)if(t<=s[i+1][0]){const u=soft(0,1,(t-s[i][0])/(s[i+1][0]-s[i][0]));return[[s[i][1],1-u],[s[i+1][1],u]].filter(w=>w[1]>.001)}return[[s.at(-1)[1],1]]};

  // ---- snout: a plump button with two real nostrils
  {const c=[0,1.785,1.74],hole=(x,y)=>Math.hypot((Math.abs(x)-.137+.12*(y-.0))/.058,(y+.0)/.098),R=a=>{const e=2.25;return 1/Math.pow(Math.pow(Math.abs(Math.cos(a))/.365,e)+Math.pow(Math.abs(Math.sin(a))/.282,e),1/e)};
   const ring=(t,a,s=REST)=>{const r=R(a),y=Math.sin(a),x=Math.cos(a);let k,z;if(t<.3){const u=t/.3;k=1.0+.027*soft(0,1,u);z=u*.2}else if(t<.55){const u=(t-.3)/.25*Math.PI/2,b=.105;k=1.027-b/r*(1-Math.cos(u))*1.02;z=.2+b*Math.sin(u)}else{const u=(t-.55)/.45,e=1.027-.105/r*1.02;k=e*(1-u*.97);z=.305+.028*(1-(1-u)**2)}
     const px=x*r*k,py=y*r*k;if(t>.5)z-=.125*Math.exp(-(hole(px,py)**4)*.9);const f=soft(0,.32,t),Z=c[2]+z;return[c[0]+px,c[1]+py+z*.05,f>=1?Z:lerp(skinZ(px,c[1]+py,s)+.05+.10*t/.3,Z,f)]};
   grow('head','snout',HEAD,ring,{n:80,m:46,fil:8,flare:1.13,root:[0,1.785,1.75],tint:(p,t,a,h)=>{const b=mix(h,C.rose,.62*soft(-1,.25,t)),q=t>.5?hole(p[0],p[1]-c[1]-.016):9;return mix(mix(b,C.deep,.16*soft(.3,.6,t)),C.nostril,1-soft(.45,1.12,q))},weight:t=>t<=-1?[['head',1]]:[['head',1-soft(-1,.12,t)],['snout',soft(-1,.12,t)]].filter(w=>w[1]>.001)})}

  for(const[k,S]of[[-1,'L'],[1,'R']]){
    // ---- ears: cupped leaves, thicker at the root, the tip bending forward
    {const f=curve([[k*.62,2.64,.80],[k*.80,2.86,.79],[k*1.01,3.10,.83],[k*1.2,3.27,.95],[k*1.31,3.34,1.07]]),side=unit([k*-.30,.12,1]),w=t=>(.13+.215*Math.sin(Math.PI*(.12+.66*t)))*Math.sqrt(Math.max(.02,1-t**5))*(1-.42*t*t),th=t=>.105-.055*t;
     const ring=(t,a)=>{const o=f(t),[,U,V]=frame(f,t,side),x=Math.cos(a),y=Math.sin(a),W=w(t),cup=.30*W*soft(0,.35,t);return add(add(o,V,x*W),U,y*th(t)*Math.sqrt(Math.max(.02,1-t**7))-(y>0?1:.55)*cup*(1-x*x)*(1+0*y)+cup*.45)};
     grow('head','ear'+S,HEAD,ring,{n:40,m:26,fil:7,flare:1.25,pull:.8,tint:(p,t,a,h)=>{const inn=soft(.12,.75,Math.sin(a))*soft(-.35,.12,t)*(1-soft(.9,1,t)*.5);return mix(mix(h,C.pink,soft(-1,0,t)),C.deep,inn*.72)},weight:chain('head',[[.08,'ear'+S],[.45,'ear'+S],[.85,'tip'+S]])})}
    // ---- eye rims: a fold of skin that hugs the eyeball
    {const e=EYE.at(k),cy=Math.cos(k*EYE.turn),sy=Math.sin(k*EYE.turn),out=(x,y,z)=>[e[0]+x*cy+z*sy,e[1]+y,e[2]-x*sy+z*cy],[ox,oy,oz]=EYE.oval;
     // The skin runs flat up to the eye, rounds over once and goes in behind the ball.
     const ring=(t,a,s=REST)=>{const u=soft(0,1,t),R=lerp(.272,.2475,Math.min(1,t*1.25)),p=out(Math.cos(a)*R*ox,Math.sin(a)*R*oy,0),z=skinZ(p[0],p[1],s);p[2]=z+.005+.006*Math.sin(Math.min(1,t*1.6)*Math.PI/2)-.10*soft(.45,1,t);return p};
     grow('head','rim'+S,HEAD,ring,{n:64,m:12,fil:7,flare:1.32,root:e,pull:.75,cap:false,tint:(p,t,a,h)=>mix(h,C.rose,.0),weight:()=>[['head',1]]})}
    // ---- legs with a cloven hoof
    for(const[q,x,z]of[['F',k*.45,.40],['B',k*.47,-.78]]){const f=curve([[x,.50,z],[x*1.005,.34,z+.012],[x*1.01,.17,z+.03],[x*1.01,.0,z+.045]]),hoof=.60;
      const ring=(t,a)=>{const s=Math.sin(a),c_=Math.cos(a);// a = 90 degrees looks forward
        let y,r;if(t<hoof){const u=t/hoof;y=lerp(.47,.195,u);r=lerp(.262,.232,soft(0,.8,u))+.012*Math.sin(u*Math.PI)}else if(t<.66){const u=(t-hoof)/.06;y=lerp(.195,.178,u);r=.232+.022*soft(0,1,u)}else if(t<.86){const u=(t-.66)/.2;y=lerp(.178,.045,u);r=lerp(.254,.272,u)}else{const u=(t-.86)/.14*Math.PI/2;y=.045*(1-Math.sin(u));r=.272-.05*(1-Math.cos(u))-(t>.985?.1:0)}
        const low=soft(.6,.72,t),cl=low*Math.exp(-(((a-Math.PI/2)/.13)**2));const rr=r*(1-.26*cl)*(1+.05*low*Math.max(0,s));return[x*1.0+c_*rr,y,z+.03*(1-y/.5)+s*rr*(1+.06*low)]};
      grow('body','leg'+q+S,BODY,ring,{n:56,m:44,fil:7,flare:1.22,root:[x*1.02,.62,z],pull:.8,tint:(p,t,a,h)=>t<.605?mix(h,C.rose,.12*soft(0,.6,t)):mix(mix(C.hoof,C.hoofLow,soft(.6,.95,t)),C.hoofLow,Math.exp(-(((a-Math.PI/2)/.12)**2))),weight:chain('body',[[-.05,'leg'+q+S],[.42,'leg'+q+S],[.66,'foot'+q+S]])})}
  }
  // ---- a tuft of five soft locks
  [[0,.05,.27,.125,.10],[-.17,.0,.20,.11,-.10],[.18,.0,.19,.11,.15]].forEach(([x,z,h,r,b],i)=>{
    const s=headAt(unit(add([x,2.94,.98+z],HC,-1))),up=unit([b*1.3+x*.55,1,.22]),f=curve([add(s,up,.02),add(add(s,up,h*.45),[b*.12,0,.02]),add(add(s,up,h*.8),[b*.42,0,.07]),add(add(s,up,h),[b*.85,-.005,.125])]);
    grow('head','lock'+i,HEAD,(t,a)=>{const o=f(t),[,U,V]=frame(f,t,[0,0,1]),R=r*.80*Math.sqrt(Math.max(0,1-t*t))*(1-.45*t)+.004;return add(add(o,V,Math.cos(a)*R),U,Math.sin(a)*R*.85)},{n:18,m:12,fil:5,flare:1.75,root:s,pull:1,tint:(p,t,a,H)=>mix(H,C.rose,.7*soft(-.9,.7,t)),weight:chain('head',[[.1,'tuft'],[1,'tuft']])})});

  // ---- trunk
  {const n=64,m=44,make=()=>{const P=[];P.push(bodyAt([0,0,1]));for(let i=1;i<m;i++)for(let j=0;j<n;j++){const a=i/m*Math.PI,b=j/n*Math.PI*2;P.push(bodyAt([Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)]))}P.push(bodyAt([0,0,-1]));return P},F=[],rows=[];for(let i=0;i<m-1;i++)rows.push(1+i*n);strip(rows,n,F,true);const l=1+(m-1)*n;for(let j=0;j<n;j++){F.push([0,1+j,1+(j+1)%n]);F.push([l,l-n+(j+1)%n,l-n+j])}
   part('body','trunk',make,F,bodyTint,()=>[['body',1]])}
  // ---- a curl of a tail
  {const pts=[[0,1.36,-1.2],[0,1.41,-1.3]];for(let i=0;i<=22;i++){const t=i/22,a=t*9.2;pts.push([Math.sin(a)*.155*(1-.35*t),1.43+(1-Math.cos(a))*.135*(1-.35*t),-1.38-t*.34])}const f=curve(pts);
   grow('body','tail',BODY,(t,a)=>{const o=f(t),[,U,V]=frame(f,t,[.2,.3,-1]),R=.072*(1-.55*t)*Math.sqrt(Math.max(.03,1-t**9));return add(add(o,V,Math.cos(a)*R),U,Math.sin(a)*R)},{n:18,m:90,fil:6,flare:1.9,root:[0,1.36,-1.2],tint:(p,t,a,h)=>mix(h,C.rose,.75*soft(-.6,.6,t)),weight:chain('body',[[.02,'tailA'],[.3,'tailA'],[.55,'tailB'],[1,'tailB']])})}

  // ---- collar: a strap round the shoulders, over the legs and behind the head, so a turning head clears it; and a button on a loop
  {const o=[0,1.29,.125],nn=unit([0,1.15,1.18]),v=cross(nn,[1,0,0]),n=112,raw=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;raw.push(reach(p=>bodySolid(add(add(p,o),BC,-1)),add(mul([1,0,0],Math.cos(a)),v,Math.sin(a)))+.03)}
   let R=raw;for(let k=0;k<4;k++)R=R.map((_,i)=>Math.max(raw[i],(R[(i+n-1)%n]+R[i]*2+R[(i+1)%n])/4));
   const m=20,ringP=[],F=[],col=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,d=add(mul([1,0,0],Math.cos(a)),v,Math.sin(a));for(let j=0;j<m;j++){const b=j/m*Math.PI*2,c=Math.cos(b),s=Math.sin(b),e=2.8,k=1/Math.pow(Math.abs(c)**e+Math.abs(s)**e,1/e);ringP.push(add(add(o,d,R[i]+.012+c*k*.038),nn,s*k*.085));col.push(Math.abs(s*k)>.84?C.redDark:C.red)}}
   const rows=[];for(let i=0;i<n;i++)rows.push(i*m);rows.push(0);strip(rows,m,F,true);part('hard','collar',()=>ringP,F,(p,i)=>col[i],()=>[['body',1]]);
   let lowest=ringP.reduce((a,b)=>b[1]<a[1]?b:a);const c=[0,lowest[1]-.095,lowest[2]+.055];parts.tag=c;
   // The button is turned on a lathe: rim, groove, dish for the light.
   const prof=[[0,-.045],[.12,-.045],[.165,-.038],[.188,-.015],[.192,.012],[.18,.038],[.16,.047],[.14,.042],[.128,.028],[.118,.026],[0,.026]],N=48,P=[],G=[],rr=[];
   for(const[r,z]of prof){rr.push(P.length);for(let j=0;j<N;j++){const a=j/N*Math.PI*2;P.push([c[0]+Math.cos(a)*Math.max(r,.001),c[1]+Math.sin(a)*Math.max(r,.001),c[2]+z])}}strip(rr,N,G,false);part('hard','button',()=>P,G,()=>C.gold,()=>[['tag',1]]);
   const lp=[],lf=[],lr=[];for(let i=0;i<=24;i++){lr.push(lp.length);const a=i/24*Math.PI*2;for(let j=0;j<10;j++){const b=j/10*Math.PI*2,r=.062+.016*Math.cos(b);lp.push([.016*Math.sin(b),c[1]+.205+Math.cos(a)*r*1.0,c[2]-.02+Math.sin(a)*r])}}strip(lr,10,lf,true);part('hard','loop',()=>lp,lf,()=>C.gold,()=>[['tag',1]])}
  return parts;
}
export const bones=tag=>[['root',null,[0,0,0]],['body','root',PIVOT.body],['head','body',PIVOT.head],['snout','head',[0,1.785,1.70]],['tuft','head',[0,2.92,.98]],
  ...[[-1,'L'],[1,'R']].flatMap(([k,S])=>[['ear'+S,'head',[k*.62,2.64,.80]],['tip'+S,'ear'+S,[k*.97,3.05,.82]],...[['F',.40,.45],['B',-.78,.47]].flatMap(([q,z,x])=>[['leg'+q+S,'body',[k*x,.74,z]],['foot'+q+S,'leg'+q+S,[k*x,.2,z+.02]]])]),
  ['tailA','body',[0,1.38,-1.22]],['tailB','tailA',[0,1.56,-1.52]],['tag','body',[0,tag[1]+.24,tag[2]-.02]]];
