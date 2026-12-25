// Dendi as lumps of modelling clay. Plain maths, no Blender: the builder and the clipping check share it.
// Space as on the page: x to her left, y up, z towards the viewer. Sizes match the old model.
export const PINK='#fb7fa9',DEEP='#ff5a93',ROSE='#f5437f',LIPS='#7d3cc4',LAMP='#e4222f',TEAL='#12b5bd',SUN='#ffc61a',PLUM='#6b2f8f',WHITE='#fbfaf5',DARK='#241a30';
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export const vec={add,dot,cross,len,unit};

// Bones: name, parent, place at rest.
export const BONES=[['root',null,[0,0,0]],['body','root',[0,1.1,-.35]],['head','body',[0,1.7,.4]],['snout','head',[0,2.02,1.4]],['lips','head',[0,1.47,1.3]],
  ['earL','head',[-.6,2.68,.45]],['earR','head',[.6,2.68,.45]],['eyeL','head',[-.33,2.56,1.17]],['eyeR','head',[.34,2.6,1.15]],['tuft','head',[0,2.9,.5]],
  ['legFL','root',[-.47,.7,.32]],['legFR','root',[.47,.7,.32]],['legBL','root',[-.5,.7,-.85]],['legBR','root',[.5,.7,-.85]],['tail','body',[0,1.3,-1.3]]];

// Slow, smooth unevenness, as if shaped by hand.
const wob=(p,s)=>Math.sin(p[0]*2.9+s)*Math.sin(p[1]*3.3+s*1.7)*Math.sin(p[2]*3.1+s*2.3)+.5*Math.sin(p[0]*6.1+p[1]*4.7+s*3.1)*Math.sin(p[2]*5.3-p[1]*3.9+s);

export const HEAD={c:[0,2.0,.55],r:[1.08,.93,.88]},BODY={c:[0,1.1,-.38],r:[.9,.82,1.06]};
const headR=d=>{const low=Math.max(0,-d[1]);return 1+.1*low*(1-low)*2+.06*Math.max(0,Math.abs(d[0])-.5)*low*2};
const bodyR=d=>1+.07*Math.max(0,-d[2])+.05*Math.max(0,-d[1]);
/// Distance from the middle of an egg to its skin along `d`.
const reach=(e,f,o,d)=>{let a=0,b=4;for(let i=0;i<40;i++){const m=(a+b)/2,p=add(o,d,m),q=[(p[0]-e.c[0])/e.r[0],(p[1]-e.c[1])/e.r[1],(p[2]-e.c[2])/e.r[2]],l=len(q);if(l<f(unit(q)))a=m;else b=m}return a};
export const onHead=(x,y)=>{const o=[x,y,HEAD.c[2]];return HEAD.c[2]+reach(HEAD,headR,o,[0,0,1])};

export function maker(){
  const out=[];
  const push=(name,bone,color,P,F,tint)=>out.push({name,bone,color,P,F,tint});
  // A ball or an egg. Its poles lie on `axis`; `f` stretches it by direction, `g` moves single points.
  const egg=(name,bone,color,c,r,{n=36,axis='y',f=()=>1,g=p=>p,wobble=.012,rot=0,tint}={})=>{
    const m=Math.round(n*.62),P=[],F=[],s=name.length*1.3+c[0];
    const at=(i,j)=>{const a=i/m*Math.PI,b=j/n*Math.PI*2,u=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];const d=axis==='z'?[u[0],-u[2],u[1]]:axis==='x'?[u[1],u[0],-u[2]]:u;
      const k=f(d);let q=[d[0]*r[0]*k,d[1]*r[1]*k,d[2]*r[2]*k];q=g(q,d);if(rot){const C=Math.cos(rot),S=Math.sin(rot);q=[q[0]*C-q[1]*S,q[0]*S+q[1]*C,q[2]]}const p=add(c,q);return add(p,d,wobble*wob(p,s))};
    P.push(at(0,0));for(let i=1;i<m;i++)for(let j=0;j<n;j++)P.push(at(i,j));P.push(at(m,0));const v=(i,j)=>1+(i-1)*n+j%n,last=P.length-1;
    for(let j=0;j<n;j++){F.push([0,v(1,j+1),v(1,j)]);for(let i=1;i<m-1;i++)F.push([v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)]);F.push([last,v(m-1,j),v(m-1,j+1)])}
    push(name,bone,color,P,F,tint);
  };
  // A rolled sausage along points. `r(t)` is its thickness, `flat(t)` squeezes it towards `side`.
  const roll=(name,bone,color,pts,r,{n=20,m=40,flat=()=>1,side=[0,0,1],closed=false,wobble=.007,tint}={})=>{
    const N=pts.length,cr=t=>{const x=closed?t*N:t*(N-1),i=closed?Math.floor(x):Math.min(N-2,Math.floor(x)),u=x-i,p=k=>pts[closed?(k+N)%N:Math.max(0,Math.min(N-1,k))],[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];
      return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
    const P=[],F=[],s=name.length+pts[0][0],rows=[];const caps=closed?0:7,sidef=typeof side==='function'?side:()=>side;
    const T=t=>unit(add(cr(Math.min(1-1e-6,t+.004)),cr(Math.max(0,t-.004)),-1));
    const ring=(t,push_,k)=>{const o=cr(Math.min(t,1-1e-6)),tn=closed?unit(add(cr((t+.004)%1),cr((t+.996)%1),-1)):T(t);let u=sidef(t);u=unit(add(u,tn,-dot(u,tn)));const v=cross(tn,u),R=r(t)*k,q=add(o,tn,push_),row=[];
      for(let j=0;j<n;j++){const a=j/n*Math.PI*2,p=add(add(q,u,Math.cos(a)*R*flat(t)),v,Math.sin(a)*R);row.push(P.length);P.push(add(p,unit(add(p,o,-1)),wobble*wob(p,s)))}rows.push(row);return[o,tn]};
    if(closed){for(let i=0;i<m;i++)ring(i/m,0,1);rows.push(rows[0])}
    else{const cap=(t,sg)=>{for(let i=0;i<caps;i++){const a=(sg<0?i+1:caps-i)/(caps+1)*Math.PI/2;ring(t,sg*Math.cos(a)*r(t)*Math.min(1,flat(t)*1.6),Math.sin(a))}};
      cap(0,-1);for(let i=0;i<=m;i++)ring(i/m,0,1);cap(1,1)}
    for(let i=0;i+1<rows.length;i++)for(let j=0;j<n;j++)F.push([rows[i][j],rows[i][(j+1)%n],rows[i+1][(j+1)%n],rows[i+1][j]]);
    if(!closed){for(const[row,flip]of[[rows[0],true],[rows.at(-1),false]]){const c=[0,1,2].map(k=>row.reduce((a,i)=>a+P[i][k],0)/n);const id=P.length;P.push(c);for(let j=0;j<n;j++)F.push(flip?[id,row[(j+1)%n],row[j]]:[id,row[j],row[(j+1)%n]])}}
    push(name,bone,color,P,F,tint);
  };
  // A pad pressed flat on the head or the body.
  const pad=(name,bone,color,e,f,d,r,thick)=>{d=unit(d);const k=reach(e,f,e.c,d),c=add(e.c,d,k);const near=[-.03,0,.03];void near;
    const u=unit(cross(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d)),v=cross(d,u),P=[],F=[],n=28,m=9;
    // The pad follows the skin under it, so its rim lies flat all round.
    for(const s of[1,-1])for(let i=0;i<=m;i++)for(let j=0;j<n;j++){if(s<0&&i===m)continue;const a=(s>0?i/m:i/m)*Math.PI/2,b=j/n*Math.PI*2,q=add(add(c,u,Math.sin(a)*Math.cos(b)*r),v,Math.sin(a)*Math.sin(b)*r),w=unit(add(q,e.c,-1));P.push(add(e.c,w,reach(e,f,e.c,w)+.012+s*Math.cos(a)*thick))}
    const id=(s,i,j)=>s>0||i===m?i*n+j%n:(m+1+i)*n+j%n;
    for(const s of[1,-1])for(let i=0;i<m;i++)for(let j=0;j<n;j++){const q=[id(s,i,j),id(s,i+1,j),id(s,i+1,j+1),id(s,i,j+1)];F.push(s>0?q:q.reverse())}
    push(name,bone,color,P,F)};

  return{egg,roll,pad,out};
}

export function lumps(){
  const{egg,roll,pad,out}=maker();
  egg('body','body',PINK,BODY.c,BODY.r,{n:44,axis:'z',f:bodyR,wobble:.016});
  egg('head','head',PINK,HEAD.c,HEAD.r,{n:60,axis:'z',f:headR,wobble:.014});
  // The snout: a fat button with two holes poked by a thumb.
  const hole=(q)=>Math.min(Math.hypot((Math.abs(q[0])-.155)/.075,(q[1]-.015)/.115),9);
  egg('snout','snout',DEEP,[0,2.0,1.5],[.47,.36,.29],{n:72,axis:'z',wobble:.008,f:d=>{const p=3.1,a=Math.hypot(d[0],d[1]),b=Math.abs(d[2]);return 1/Math.pow(Math.pow(a,p)+Math.pow(b,p),1/p)},g:q=>{if(q[2]<=0)return q;const h=hole(q);return[q[0],q[1],q[2]-.17*Math.exp(-Math.pow(h,4))]},
    tint:p=>{const h=hole([p[0],p[1]-2.0]);return p[2]>1.5&&h<1.15?ROSE:null}});
  // Lips: two rolls in a crooked smile, one corner higher.
  const lip=(dy,w)=>[-1,-.7,-.35,0,.35,.7,1].map(t=>{const x=t*w+.02,y=1.425+dy*(1-t*t*t*t)+.13*t*t+.05*t;return[x,y,onHead(x,y)+.035]});
  roll('lipTop','lips',LIPS,lip(.06,.36),t=>.088+.012*Math.sin(Math.PI*t)-.012*Math.exp(-Math.pow((t-.5)/.09,2)),{m:46});
  roll('lipLow','lips',LIPS,lip(-.1,.33),t=>.082+.02*Math.sin(Math.PI*t),{m:46});
  for(const[k,s]of[[-1,'L'],[1,'R']]){
    const e=k<0?{c:[-.33,2.56,1.17],r:.315,look:[.42,.12,.9]}:{c:[.34,2.6,1.15],r:.275,look:[.1,.38,.92]},d=unit(e.look);
    egg('eye'+s,'eye'+s,WHITE,e.c,[e.r,e.r,e.r],{n:36,axis:'z',wobble:.006});
    egg('pupil'+s,'eye'+s,DARK,add(e.c,d,e.r-.012),[.1,.1,.055],{n:18,axis:'z',wobble:.002});
    pad('cheek'+s,'head',ROSE,HEAD,headR,[k*.86,-.3,.72],.2,.045);
    // The ear stands up and its tip flops forward; the lining is a thinner leaf pressed on its inside.
    const ear=[[k*.52,2.6,.4],[k*.74,2.98,.3],[k*.95,3.3,.36],[k*1.1,3.4,.66],[k*1.17,3.2,.92],[k*1.18,2.96,1.0]],w=t=>.2+.2*Math.sin(Math.PI*Math.min(1,.1+t*.8))-.12*t,lat=[1,k*-.42,0],fl=t=>.34-.04*t;
    const at=t=>{const x=t*(ear.length-1),i=Math.min(ear.length-2,Math.floor(x)),u=x-i,p=j=>ear[Math.max(0,Math.min(ear.length-1,j))],[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return[0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u))};
    const tn=t=>unit(add(at(Math.min(1,t+.01)),at(Math.max(0,t-.01)),-1)),face=t=>unit(cross(lat,tn(t)));
    roll('ear'+s,'ear'+s,PINK,ear,w,{n:28,m:40,flat:fl,side:face});
    const T0=.1,T1=.86,in_=t=>T0+(T1-T0)*t,lin=[];for(let i=0;i<=9;i++){const t=in_(i/9);lin.push(add(at(t),face(t),w(t)*fl(t)*.93))}
    roll('inner'+s,'ear'+s,ROSE,lin,t=>w(in_(t))*.6,{n:20,m:34,flat:()=>.17,side:t=>face(in_(t)),wobble:.003});
    for(const[z,q]of[[.32,'F'],[-.85,'B']]){const x=k*(q==='F'?.47:.5);
      roll('leg'+q+s,'leg'+q+s,PINK,[[x*.95,.72,z],[x,.45,z+.01],[x*1.04,.235,z+.03]],t=>.265-.02*t+.02*Math.sin(t*6),{n:24,m:12});
      for(const u of[-1,1])egg('toe'+q+s+(u<0?'a':'b'),'leg'+q+s,PLUM,[x*1.04+u*.115,.125,z+.2],[.128,.125,.15],{n:20,wobble:.004})}
  }
  // The collar lies in the crease between head and body.
  {const o=[0,1.52,.06],nn=unit([0,.62,.78]),u=[1,0,0],v=cross(nn,u),pts=[];for(let i=0;i<28;i++){const a=i/28*Math.PI*2,d=add([0,0,0].map((_,k)=>u[k]*Math.cos(a)),v,Math.sin(a));pts.push(add(o,d,Math.max(reach(HEAD,headR,o,d),reach(BODY,bodyR,o,d))+.035))}
   roll('collar','body',TEAL,pts,()=>.105,{closed:true,n:18,m:84,side:t=>{const a=t*Math.PI*2;return add([Math.cos(a),0,0],v,Math.sin(a))}});
   const low=pts.reduce((a,b)=>b[1]<a[1]?b:a),t=[0,low[1]-.13,low[2]+.1];
   egg('tag','body',SUN,t,[.19,.19,.085],{n:28,axis:'z',wobble:.004});egg('light','body',LAMP,add(t,[0,0,.075]),[.085,.085,.05],{n:20,axis:'z',wobble:0})}
  // A curl of hair and a curly tail.
  {const c=[];for(let i=0;i<=16;i++){const t=i/16,a=-1.2+t*6.6,R=.2*(1-.62*t);c.push([.1+Math.cos(a)*-R,3.14+Math.sin(a)*R,.52+t*.05])}roll('tuft','tuft',ROSE,[[-.02,2.82,.5],...c],t=>.075-.03*t,{n:16,m:56})}
  {const c=[[0,1.3,-1.36]];for(let i=0;i<=20;i++){const t=i/20,a=t*9.5;c.push([Math.sin(a)*.17*(1-.3*t),1.42+(1-Math.cos(a))*.15*(1-.3*t),-1.5-t*.4])}roll('tail','tail',DEEP,c,t=>.095-.045*t,{n:14,m:70})}
  // Two spots on her back.
  pad('spotA','body',DEEP,BODY,bodyR,[.8,.55,-.35],.24,.04);pad('spotB','body',DEEP,BODY,bodyR,[.95,.12,-.75],.15,.035);pad('spotC','body',DEEP,BODY,bodyR,[-.7,.7,-.6],.2,.04);
  return out;
}

// The ball: every point moves along its ray from the middle. On each ray the order of points stays,
// so nothing that was outside can end up inside.
export const BALL={c:[0,1.55,.15],r:1.22};
export function baller(all){
  const n=900,dirs=[],far=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.399963,s=Math.sqrt(1-y*y);dirs.push([s*Math.cos(a),y,s*Math.sin(a)]);far.push(0)}
  for(const l of all)for(const p of l.P){const q=add(p,BALL.c,-1),r=len(q),d=unit(q);for(let i=0;i<n;i++)if(dot(d,dirs[i])>.985&&r>far[i])far[i]=r}
  const hull=d=>{let a=0,b=0;for(let i=0;i<n;i++){const w=Math.exp((dot(d,dirs[i])-1)*22);a+=w*far[i];b+=w}return a/b};
  return p=>{const q=add(p,BALL.c,-1),r=len(q),d=unit(q),h=r-hull(d);return add(BALL.c,d,BALL.r+.22*Math.tanh(h/.42)+.02*h)};
}
/// The clay world around her: a mound, flat pebbles, curled grass.
export function props(){
  const{egg,roll,out}=maker(),G='#2c9a1d',S='#cfa983';
  const box=p=>d=>1/Math.pow(Math.pow(Math.hypot(d[0],d[2]),p)+Math.pow(Math.abs(d[1]),p),1/p);
  egg('mound','',G,[0,-.73,-.2],[2.75,.75,2.4],{n:88,f:box(2.45),wobble:.035});
  for(const[x,z,r,h]of[[-3.1,.9,.62,.2],[-2.5,1.75,.26,.12],[3.0,.4,.5,.18],[2.55,1.9,.22,.12],[3.7,1.35,.17,.1]])egg('stone'+x,'',S,[x,-1.5+h*.9,z],[r,h,r*.72],{n:32,wobble:.02});
  const blade=(x,z,k,h)=>{const p=[[x,-1.5,z],[x+.02*k,-1.5+h*.5,z],[x+.08*k,-1.5+h*.85,z]];for(let i=0;i<=8;i++){const a=i/8*4.6;p.push([x+k*(.26-.17*Math.cos(a)*(1-.07*i)),-1.5+h+.17*Math.sin(a)*(1-.07*i),z])}roll('grass'+x,'',G,p,t=>.115-.07*t,{n:14,m:46})};
  blade(-3.75,1.1,1,.95);blade(-3.5,1.3,-1,.6);blade(3.55,.8,-1,.85);blade(3.8,.65,1,.6);
  return out;
}
