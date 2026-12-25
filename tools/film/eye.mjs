const M=await import(process.argv[2]+'/model/shape.mjs');const p=M.build(),r=p.find(l=>l.name==='rimR'),e=M.EYE.at(1),c=Math.cos(.3),s=Math.sin(.3);
for(const row of[8,12,16,20])console.log(row,[0,8,16,24,32,40,48,56].map(j=>{const q=M.add(r.P[row*64+j],e,-1);return(q[0]*s+q[2]*c).toFixed(3)}).join(' '));
