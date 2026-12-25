const M=await import(process.argv[2]+'/model/shape.mjs');const{add,cross,unit,len}=M;
const rot=(p,[x,y,z])=>{let q=add(p,M.PIVOT.head,-1);const r=(q,i,j,a)=>{const c=Math.cos(-a),s=Math.sin(-a),A=q[i],B=q[j];q=[...q];q[i]=A*c-B*s;q[j]=A*s+B*c;return q};q=r(q,1,2,x);q=r(q,2,0,y);q=r(q,0,1,z);return add(q,M.PIVOT.head)};
const depth=(p,t)=>{const d=add(rot(p,t),M.HC,-1);return len(add(M.headAt(unit(d)),M.HC,-1))-len(d)};
const bodyR=(o,d)=>{let a=0,b=2.4;for(let i=0;i<20;i++){const m=(a+b)/2,q=add(add(o,d,m),M.BC,-1);if(len(q)<len(add(M.bodyAt(unit(q)),M.BC,-1)))a=m;else b=m}return a};
const T=[];for(const y of[-.4,0,.4])for(const x of[-.3,0,.34])for(const z of[-.36,0,.36])if(Math.abs(x)+Math.abs(y)+Math.abs(z)<.8)T.push([x,y,z]);
for(const by of[.62,.70])for(const bz of[.5,.6,.7])for(const tz of[-.2,-.45,-.7,-.95]){const B=[0,by,bz],Q=[0,1.88,tz],v=unit(add(Q,B,-1)),o=add(B,add(Q,B,-1),.5),n=[0,-v[2],v[1]];let rest=-9,all=-9,fy;for(let i=0;i<36;i++){const a=i/18*Math.PI,d=add([Math.cos(a),0,0],v,Math.sin(a)),R=bodyR(o,d);if(i===27)fy=add(o,d,R);for(const e of[-.08,.08]){const p=add(add(o,d,R+.07),n,e);rest=Math.max(rest,depth(p,[0,0,0]));for(const t of T)all=Math.max(all,depth(p,t))}}
 console.log('bottom',by,bz,'top z',tz,'rest',rest.toFixed(3),'turned',all.toFixed(3),'front point',fy.map(x=>x.toFixed(2)).join(' '))}
