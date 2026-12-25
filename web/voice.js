// Dendi's voice: recorded lines from clips/, and small piglet sounds made here for everything else.
// Everything is soft: no tone below 220 Hz, no sharp waves, one quiet master volume.
window.DendiVoice=function(){
  // What she may say at each moment. With several lines she takes turns.
  const LINES={come:["come_1","come_2"],dance:["dance_1","dance_2"],sneeze:["sneeze_1"],kiss:["kiss_1","kiss_2"],eat:["eat_1","eat_2"],beg:["beg_1","beg_2"],ouch:["ouch_1"],joy:["joy_1","joy_2"],
    name:["name_1","name_2"],stop:["name_3"],huh:["huh_1","huh_2"],first:["first_name"],jump:["jump_1","jump_2"],flip:["flip_1","flip_2"],tongue:["face_tongue"],puff:["face_puff"],grump:["face_grump"],hug:["hug_1"],night:["sleep_1","sleep_3"],tired:["sleep_2"],wake:["wake_1","wake_2"],
    say1:["say_dendi"],say2:["say_dance"],say3:["say_come"],say4:["say_jump"],say5:["say_flip"],say6:["say_face"],say7:["say_eat"],say8:["say_wake"],say9:["say_sleep"],star:["learn_star"],word:["learn_word"],all:["learn_all"],quiet:["learn_quiet"]};
  // In these she says words that she obeys, so nobody listens to them.
  const GUARDED=/^(say_|joy_1|first_name)/;let guard=0;
  let ac,out,bus,busy=0,files={},turn={},on=true,talking=null;const ready=new Map();
  const listed=fetch("clips/manifest.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{files=m&&typeof m==="object"?m:{}});
  async function load(){
    await listed;
    for(const[id,file]of Object.entries(files))if(!ready.has(id)&&typeof file==="string")
      fetch("clips/"+encodeURIComponent(file)).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>ac.decodeAudioData(b)).then(b=>ready.set(id,b)).catch(()=>{});
  }
  function open(context){
    if(ac)return;ac=context;const low=ac.createBiquadFilter(),high=ac.createBiquadFilter(),calm=ac.createDynamicsCompressor();
    low.type="lowpass";low.frequency.value=3800;high.type="highpass";high.frequency.value=200;calm.threshold.value=-20;calm.ratio.value=6;
    out=ac.createGain();out.gain.value=.42;high.connect(low).connect(calm).connect(out).connect(ac.destination);out.first=high;load();
  }
  function fresh(){bus?.disconnect();bus=ac.createGain();bus.connect(out.first);return bus}
  // One voiced syllable: `path` is its melody in Hz, spread over `len` seconds.
  function peep(at,len,path,vol,{wave="triangle",wobble=0}={}){
    const t=ac.currentTime+at+.01,o=ac.createOscillator(),g=ac.createGain();o.type=wave;
    o.frequency.setValueCurveAtTime(Float32Array.from({length:24},(_,i)=>{const x=i/23*(path.length-1),k=Math.min(path.length-2,x|0);return(path[k]+(path[k+1]-path[k])*(x-k))*(1+wobble*Math.sin(i*1.9))}),t,len);
    g.gain.setValueCurveAtTime(Float32Array.from({length:24},(_,i)=>vol*Math.sin(Math.PI*Math.pow(i/23,.6))**1.2||0),t,len);
    o.connect(g).connect(bus);o.start(t);o.stop(t+len+.02);return at+len;
  }
  // A soft puff of air, for the nose, the lips and chewing.
  function puff(at,len,f,vol){
    const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0),q=ac.createBiquadFilter(),g=ac.createGain();
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length)**2;n.buffer=b;q.type="bandpass";q.Q.value=1.2;q.frequency.value=f;g.gain.value=vol;n.connect(q).connect(g).connect(bus);n.start(ac.currentTime+at+.01);return at+len;
  }
  const oink=(at,up=1)=>{puff(at,.09,900,.25);return peep(at,.17,[430*up,720*up,520*up],.5)};
  const giggle=(at,n=4)=>{for(let i=0;i<n;i++)peep(at+i*.13,.1,[760+i*30,980+i*30,820],.38);return at+n*.13};
  // The numbers are the clips of body.blood. Each returns how long it lasts.
  const SOUNDS={
    2:()=>oink(oink(0)+.05,1.12),                                             // happy oink
    3:()=>{peep(0,.26,[560,780,640],.3);return peep(.3,.38,[640,880,700],.32,{wobble:.01})}, // a small plea
    4:()=>{peep(0,.9,[240,300,260],.22,{wave:"sine"});return peep(1.3,.7,[420,330,280],.13,{wave:"sine"})}, // sleepy breath
    5:()=>{puff(0,.11,1500,.5);puff(.2,.11,1700,.5);return puff(.4,.12,1900,.5)},
    6:()=>{peep(0,.3,[420,620],.25);puff(.42,.2,1800,.7);return peep(.42,.24,[900,480],.35)},
    7:()=>{let t=0;for(let i=0;i<5;i++)t=peep(i*.17,.15,[330,390,340],.3,{wave:"sine"});return t},
    8:()=>{peep(0,.13,[620,1250],.4,{wave:"sine"});return puff(.12,.06,2400,.4)},
    9:()=>{let t=0;for(let i=0;i<4;i++){puff(i*.28,.08,1100+i%2*300,.6);t=peep(i*.28+.06,.13,[420,560,400],.28)}return t}, // munching
    10:()=>{const m=[523,659,784,659,587,698,880,698];for(let i=0;i<24;i++){peep(i*.48,.34,[m[i%8],m[i%8]],.3);peep(i*.48+.24,.12,[262,262],.16,{wave:"sine"})}return 0},
    11:()=>{peep(0,.2,[880,640],.36);return peep(.24,.22,[620,480],.25)},
    12:()=>{peep(0,.15,[523,523],.36);return peep(.17,.26,[659,659],.36)},
    13:()=>{peep(0,.12,[523,523],.36);peep(.14,.12,[659,659],.36);return peep(.28,.26,[784,784],.36)},
    14:()=>giggle(oink(0,1.15)+.06,3),
    15:()=>peep(0,.42,[380,1000,620],.42,{wave:"sine"}),                       // boing
    16:()=>{peep(0,.8,[420,1150,480],.36,{wave:"sine",wobble:.015});return oink(.86,1.2)},
    17:()=>giggle(0,6),
    18:()=>{peep(0,.13,[620,860],.42);return peep(.13,.17,[820,1180],.42)},          // yes?
    19:()=>{peep(0,.14,[659,659],.34,{wave:"sine"});return peep(.13,.24,[988,988],.34,{wave:"sine"})},
    20:()=>peep(0,.34,[470,440,640],.32,{wave:"sine"}),                        // hm?
    21:()=>peep(.1,1.3,[420,700,640,300],.26,{wave:"sine"}),                    // a yawn
    22:()=>{[[0,392],[.6,523],[1.2,659],[2,587],[2.6,523],[3.2,440],[4,392],[4.8,440],[5.4,392],[6.2,330]].forEach(([t,f],i)=>peep(t,1.1,[f,f],.24*(1-i*.07),{wave:"sine"}));return 0}, // lullaby
    25:()=>giggle(.02,3),                                                       // a pat while eating
    24:()=>peep(0,.09,[700,1050],.3,{wave:"sine"}),                             // a tap
    23:()=>peep(0,.5,[330,420,360],.2,{wave:"sine"}),                          // hm, who is it?
  };
  const later=s=>{busy=Math.max(busy,ac.currentTime+s)};
  let tune=0;
  function quiet(){tune=0;if(talking){try{talking.stop()}catch{}talking=null}bus?.disconnect();bus=null;busy=0}
  return{
    LINES,open,quiet,ready,
    set on(v){on=v;if(!v&&ac)quiet()},get on(){return on},
    /// True while she makes any sound of her own but music, so that the microphone can wait.
    get speaking(){return!!ac&&(!!talking||ac.currentTime<busy)},
    get guarded(){return!!ac&&ac.currentTime<guard},
    /// Any sound of her own, music too.
    get sounding(){return!!ac&&(!!talking||ac.currentTime<Math.max(busy,tune))},
    /// Quieter while somebody speaks.
    duck(yes){if(ac&&out)out.gain.setTargetAtTime(yes?.1:.42,ac.currentTime,yes?.03:.4)},
    get talking(){return!!talking},
    clip(c){if(!ac||!on||!SOUNDS[c]||(talking&&c!==10))return 0;fresh();const s=SOUNDS[c]();later(s);tune=ac.currentTime+(c===10?12:c===22?9:0);if(talking)bus.gain.value=.35;return s},
    /// Says one of the recorded lines for a moment. False when there is no recording.
    say(moment,then){
      const have=(LINES[moment]||[]).filter(id=>ready.has(id));if(!ac||!on||!have.length)return false;
      quiet();turn[moment]=((turn[moment]??-1)+1)%have.length;
      const n=ac.createBufferSource(),g=ac.createGain();g.gain.value=1.6;n.buffer=ready.get(have[turn[moment]]);n.connect(g).connect(out);talking=n;const guarded=GUARDED.test(have[turn[moment]]);if(guarded)guard=1/0;
      n.onended=()=>{if(guarded)guard=ac.currentTime+.45;if(talking===n){talking=null;busy=ac.currentTime+.05}then?.()};n.start();return true;
    },
    SOUNDS,
  };
};
