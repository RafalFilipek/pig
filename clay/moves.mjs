// How a mood bends the clay. Blood gives the mood and its time in ticks of 10 ms; this only shows it.
const step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},line=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
export const REST={high:0,tall:1,ball:0,turn:0,eyes:1,lift:0,back:0,ears:0};
/// Somersault, 170 ticks: pancake, spring, rolled into a ball in the air, bounce, pop back into shape.
export function flip(t){
  const p={...REST};
  const flat=step(0,16,t)*(1-step(22,29,t)),spring=step(23,30,t)*(1-step(34,46,t));
  p.tall=1-.66*flat+.26*spring;p.eyes=1+.12*flat;p.lift=.2*flat;p.back=.3*flat;
  p.ball=step(32,48,t)*(1-step(124,136,t));
  const f=line(27,108,t);p.high=1.2*4*f*(1-f);
  p.turn=Math.PI*2*(.15*line(34,118,t)+.85*step(34,118,t));
  // Two bounces of the ball: it gives way, then the pop overshoots and settles.
  p.tall-=.34*Math.exp(-(((t-112)/6)**2));p.high+=.22*Math.max(0,Math.sin(Math.PI*line(116,128,t)));
  if(t>126){const a=t-126;p.tall+=.3*Math.exp(-a/13)*Math.sin(a/4.6);p.eyes+=.35*Math.exp(-a/12)*Math.sin(a/4.6);p.ears=.5*Math.exp(-a/16)*Math.sin(a/4)}
  // Her eyes never grow into each other, however narrow she is.
  p.eyes=Math.min(p.eyes,1.08/Math.sqrt(p.tall));
  return p;
}
