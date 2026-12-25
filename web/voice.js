// Dendi's voice: recorded lines from clips/. All other sounds and the music are samples from sound.blood;
// this only plays them, quietly, and makes room for the child's voice.
window.DendiVoice=function(){
  // What she may say at each moment. With several lines she takes turns.
  const LINES={come:["come_1","come_2"],dance:["dance_1","dance_2"],sneeze:["sneeze_1"],kiss:["kiss_1","kiss_2"],eat:["eat_1","eat_2"],beg:["beg_1","beg_2"],ouch:["ouch_1"],joy:["joy_1","joy_2"],
    name:["name_1","name_2"],stop:["name_3"],huh:["huh_1","huh_2"],first:["first_name"],jump:["jump_1","jump_2"],flip:["flip_1","flip_2"],tongue:["face_tongue"],puff:["face_puff"],grump:["face_grump"],hug:["hug_1"],butterfly:["idle_butterfly"],bubble:["idle_bubble"],ladybird:["idle_ladybird"],hiccup:["idle_hiccup"],hum:["idle_hum"],giggle:["idle_giggle"],night:["sleep_1","sleep_3"],tired:["sleep_2"],wake:["wake_1","wake_2"],
    say1:["say_dendi"],say2:["say_dance"],say3:["say_come"],say4:["say_jump"],say5:["say_flip"],say6:["say_face"],say7:["say_eat"],say8:["say_wake"],say9:["say_sleep"],star:["learn_star"],word:["learn_word"],all:["learn_all"],quiet:["learn_quiet"]};
  // In these she says words that she obeys, so nobody listens to them.
  const GUARDED=/^(say_|joy_1|first_name)/;let guard=0;
  let ac,out,all,bus,busy=0,files={},turn={},on=true,talking=null;const ready=new Map();
  const listed=fetch("clips/manifest.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{files=m&&typeof m==="object"?m:{}});
  async function load(){
    await listed;
    for(const[id,file]of Object.entries(files))if(!ready.has(id)&&typeof file==="string")
      fetch("clips/"+encodeURIComponent(file)).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>ac.decodeAudioData(b)).then(b=>ready.set(id,b)).catch(()=>{});
  }
  function open(context){
    if(ac)return;ac=context;const low=ac.createBiquadFilter(),high=ac.createBiquadFilter(),calm=ac.createDynamicsCompressor();
    low.type="lowpass";low.frequency.value=3800;high.type="highpass";high.frequency.value=200;calm.threshold.value=-20;calm.ratio.value=6;
    out=ac.createGain();out.gain.value=.42;high.connect(low).connect(calm).connect(out);all=ac.createGain();out.connect(all);all.connect(ac.destination);out.first=high;song=ac.createGain();song.gain.value=0;song.connect(all);load();
  }
  function fresh(){bus?.disconnect();bus=ac.createGain();bus.connect(out.first);return bus}
  // Every sound that is not a recorded line comes from sound.blood. All of them are ready before they are needed.
  const sounds=new Map(),asked=new Map(),CODES=[24,18,19,2,14,7,8,15,16,17,9,10,3,4,5,6,11,12,13,20,21,22,23,25,30,31,32,33,34,35,36,37,38,39,40,41,42,43];let maker,ids=0;
  const make=q=>new Promise(ok=>{q.id=++ids;asked.set(q.id,ok);maker.postMessage(q)});
  const buffer=x=>{const b=new AudioBuffer({length:Math.max(1,x.length),sampleRate:48000});b.copyToChannel(x,0);return b};
  /// Give it the core once; the page may go on.
  function core(wasm){
    try{maker=new Worker("sound.js")}catch{return}
    maker.onmessage=({data})=>{asked.get(data.id)?.(data);asked.delete(data.id)};maker.postMessage({wasm});
    for(const c of CODES)make({clip:c}).then(({x})=>{if(x.length)sounds.set(c,buffer(x))});
  }
  // Music: bars made one ahead and laid end to end. Changing the tune waits for the end of a bar.
  const seed=Math.random()*1e9|0;let song,tune=null,bar=0,nextAt=0,making=false,tunes=true,pause=true,voiced=false;const bars=new Set();
  const MUSIC=.34;
  function volume(quick){if(song)song.gain.setTargetAtTime(tune===null||!tunes||!on||pause?0:voiced?MUSIC*.12:MUSIC,ac.currentTime,quick?.05:voiced?.06:.7)}
  async function compose(){
    if(!ac||!maker||making||tune===null||!tunes||!on||pause||nextAt>ac.currentTime+1.2)return;
    making=true;const{x,beat}=await make({tune,bar:bar++,seed});making=false;if(tune===null||pause)return;
    const n=ac.createBufferSource();n.buffer=buffer(x);n.connect(song);nextAt=Math.max(nextAt,ac.currentTime+.1);n.start(nextAt);nextAt+=beat;bars.add(n);n.onended=()=>bars.delete(n);
  }
  // The dance tune and the lullaby belong to a mood, not to a moment: they have a way of their own to the
  // speaker, so nothing she says cuts them off, and they are not background music, so its button leaves them be.
  const TUNE=.75;let air=null;
  const airGain=()=>TUNE*(talking?.4:voiced?.3:1);
  function ends2(fade=.25){if(!air)return;const{n,g}=air;air=null;g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,fade/3);try{n.stop(ac.currentTime+fade)}catch{}}
  const later=s=>{busy=Math.max(busy,ac.currentTime+s)};
  let ends=0;
  function quiet(){ends=0;if(talking){try{talking.stop()}catch{}talking=null}bus?.disconnect();bus=null;busy=0}
  return{
    LINES,open,quiet,ready,
    /// Everything that goes to the speaker, for the ear to take out of what it hears.
    get all(){return all},
    set on(v){on=v;if(!v&&ac)quiet()},get on(){return on},
    /// True while she makes any sound of her own but music, so that the microphone can wait.
    get speaking(){return!!ac&&(!!talking||ac.currentTime<busy)},
    get guarded(){return!!ac&&ac.currentTime<guard},
    /// Any sound of her own, music too.
    get sounding(){return!!ac&&(!!talking||ac.currentTime<Math.max(busy,ends)||!!air)},
    /// Quieter while somebody speaks.
    duck(yes,listening=false){if(!ac||!out)return;out.gain.setTargetAtTime(yes?.1:.42,ac.currentTime,yes?.03:.4);if((yes||listening)!==voiced){voiced=yes||listening;volume()}},
    get talking(){return!!talking},
    /// The tune that belongs to this very moment (10 the dance, 22 the lullaby, 0 none) and how many seconds
    /// of it have passed. Call it all the time: it starts, or joins in later when sound was not allowed yet.
    tuneFor(c,at){
      if(!ac||ac.state!=="running")return;const b=c&&on?sounds.get(c):null;
      if(air&&(!b||air.c!==c)){ends2()}
      if(b&&!air&&at<b.duration-.3){const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=0;n.connect(g).connect(all);n.start(0,Math.max(0,at));air={c,n,g};n.onended=()=>{if(air?.n===n)air=null}}
      if(air)air.g.gain.setTargetAtTime(airGain(),ac.currentTime,.06);
    },
    core,
    /// The music that fits now: 0 calm, 1 happy, 2 night, or null for none. Call it often.
    music(t,stop=false){if(!ac)return;if(t!==tune||stop!==pause){if(tune===null&&t!==null)bar=0;tune=t;pause=stop;volume(stop);if(stop)for(const n of bars){try{n.stop(ac.currentTime+.3)}catch{}}if(stop)nextAt=0}compose()},
    get tunes(){return tunes},set tunes(v){tunes=v;if(ac)volume(true)},
    get tune(){return tunes&&on&&!pause?tune:null},
    clip(c){if(c===10||c===22)return 0;const b=sounds.get(c);if(!ac||!on||!b||talking)return 0;fresh();const n=ac.createBufferSource();n.buffer=b;n.connect(bus);n.start();const s=b.duration;later(s);ends=ac.currentTime+s;return s},
    /// Says one of the recorded lines for a moment. False when there is no recording.
    say(moment,then){
      const have=(LINES[moment]||[]).filter(id=>ready.has(id));if(!ac||!on||!have.length)return false;
      quiet();turn[moment]=((turn[moment]??-1)+1)%have.length;
      const n=ac.createBufferSource(),g=ac.createGain();g.gain.value=1.6;n.buffer=ready.get(have[turn[moment]]);n.connect(g).connect(out);talking=n;const guarded=GUARDED.test(have[turn[moment]]);if(guarded)guard=1/0;
      n.onended=()=>{if(guarded)guard=ac.currentTime+.45;if(talking===n){talking=null;busy=ac.currentTime+.05}then?.()};n.start();return true;
    },
    sounds,
  };
};
