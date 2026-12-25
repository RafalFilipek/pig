// Does any lump poke through another during a move? Compares every pose with the pig at rest: lumps are pressed
// together there on purpose, so what counts is a pair that was apart and now touches, or a crease that moved by more than `deep`.
import{lumps,baller,BONES,BALL}from'./shape.mjs';import*as moves from'./moves.mjs';
const all=lumps(),ball=baller(all),bone=Object.fromEntries(BONES.map(([n,,p])=>[n,p])),deep=.08;
for(const l of all){l.B=l.P.map(ball);l.T=l.F.flatMap(f=>f.slice(2).map((c,i)=>[f[0],f[i+1],c]))}
const bend=(l,p)=>{const wide=1/Math.sqrt(p.tall),k=1-p.ball,C=Math.cos(p.turn),S=Math.sin(p.turn),o=bone[l.bone],eye=l.bone.startsWith('eye')?[1+(p.eyes/wide-1)*k,1+(p.eyes/p.tall-1)*k,1+(p.eyes/wide-1)*k]:null,ear=l.bone==='earL'?p.ears*k:l.bone==='earR'?-p.ears*k:0;
  return l.P.map((a,i)=>{let q=a.map((x,j)=>x+(l.B[i][j]-x)*p.ball);if(eye)q=q.map((x,j)=>o[j]+(x-o[j])*eye[j]+[0,p.lift/p.tall*k,-p.back/wide*k][j]);if(ear){const c=Math.cos(ear),s=Math.sin(ear),x=q[0]-o[0],y=q[1]-o[1];q=[o[0]+x*c-y*s,o[1]+x*s+y*c,q[2]]}
    const y=q[1]-BALL.c[1],z=q[2]-BALL.c[2];q=[q[0],BALL.c[1]+y*C-z*S,BALL.c[2]+y*S+z*C];return[q[0]*wide,q[1]*p.tall+p.high-.27*p.ball*p.tall,q[2]*wide]})};
// The eyeballs slide over the head they are pressed into; everything else keeps its crease.
const rides=(a,b)=>a.name.startsWith('eye')&&b.name==='head';
const G=40;
function solid(l,P){const lo=[9,9,9],hi=[-9,-9,-9];for(const p of P)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  const sx=G/(hi[0]-lo[0]+1e-9),sy=G/(hi[1]-lo[1]+1e-9),g=Array.from({length:G*G},()=>[]);
  for(const t of l.T){const[a,b,c]=t.map(i=>P[i]),x=[a[0],b[0],c[0]],y=[a[1],b[1],c[1]],f=(v,l,s)=>Math.max(0,Math.min(G-1,Math.floor((v-l)*s)));for(let i=f(Math.min(...x),lo[0],sx);i<=f(Math.max(...x),lo[0],sx);i++)for(let j=f(Math.min(...y),lo[1],sy);j<=f(Math.max(...y),lo[1],sy);j++)g[j*G+i].push([a,b,c])}
  return{lo,hi,P,in(p){for(let k=0;k<3;k++)if(p[k]<lo[k]||p[k]>hi[k])return false;const px=p[0]+1.3e-6,py=p[1]+1.7e-6;let n=0;for(const[a,b,c]of g[Math.min(G-1,Math.floor((p[1]-lo[1])*sy))*G+Math.min(G-1,Math.floor((p[0]-lo[0])*sx))]){const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(!d)continue;const u=((px-a[0])*(c[1]-a[1])-(c[0]-a[0])*(py-a[1]))/d,v=((b[0]-a[0])*(py-a[1])-(px-a[0])*(b[1]-a[1]))/d;if(u<0||v<0||u+v>1)continue;if(a[2]+u*(b[2]-a[2])+v*(c[2]-a[2])>p[2])n++}return n%2===1},
    depth(p){let d=9;for(const q of P)d=Math.min(d,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));return d}}}
const look=p=>{const Ps=all.map(l=>bend(l,p)),S=all.map((l,i)=>solid(l,Ps[i]));return{Ps,S,hit:(i,j,v)=>S[j].in(Ps[i][v])}};
const rest=look(moves.REST),was=all.map((l,i)=>l.P.map((_,v)=>all.map((_,j)=>j!==i&&rest.hit(i,j,v))));
const touch=all.map((_,i)=>all.map((_,j)=>was[i].some(w=>w[j])||was[j].some(w=>w[i])));let worst=0;let bad=0,low=9;const from=process.argv[2]||'flip',end=+process.argv[3]||170;
for(let t=0;t<=end;t+=2){const now=look(moves[from](t)),found={};
  all.forEach((l,i)=>l.P.forEach((_,v)=>{low=Math.min(low,now.Ps[i][v][1]);all.forEach((m,j)=>{if(i===j||was[i][v][j]||rides(l,m)||rides(m,l)||!now.hit(i,j,v))return;const d=now.S[j].depth(now.Ps[i][v]);if(touch[i][j])worst=Math.max(worst,d);if(!touch[i][j]||d>deep){const k=l.name+' in '+m.name;found[k]=Math.max(found[k]||0,d)}})}));
  const e=Object.entries(found);if(e.length){bad++;console.log(t,e.map(([k,d])=>k+' '+d.toFixed(3)).join(', '))}}
console.log(bad?`${bad} poses with clipping`:'no clipping','creases move at most',worst.toFixed(3),'lowest point',low.toFixed(3));
