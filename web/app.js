// The page plays the hardware: it reads the "sensors", calls the pig every 10 ms and moves the "motors".
{
const $=i=>document.getElementById(i),bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const KEYS=[[1,"Pogłaszcz"],[2,"Ręka przy nosku"],[6,"Dotknij noska"],[8,"Butelka"],[16,"Przycisk na obroży"],[32,"Zablokuj nóżki"]],WORDS=[[1,"Dendi!"],[2,"Tańcz!"],[3,"Chodź!"]],NAMES=["Dendi","Tańcz","Chodź"];
const MOODS=[["Dendi","Pogłaszcz ją albo dotknij noska."],["Idzie!","Głaskanie zaczyna spacer."],["Tańczy!","W przód, w tył, w rytmie."],["Wącha","Trzymaj rękę dalej, zaraz kichnie."],["A psik!","Na zdrowie!"],["Przytula się","Nie puszczaj noska."],["Buziak!","Należał się."],["Je","Mniam, mniam."],["Nudzi się","Zostawiona sama w końcu zaśnie."],["Śpi","Obudzi ją przycisk na obroży."],["Au!","Nóżki stanęły w 30 ms."],["Zmiana!","Głaskanie zaczyna teraz"],["Słucha Cię","Powiedz „tańcz” albo „chodź”."],["Cieszy się!","Miło Cię widzieć."]];
const SIGN={2:"♪",3:"?",4:"z",5:"~",6:"✦",7:"♥",8:"♥",10:"♪",11:"!",14:"♥"},VOICE={2:.4,3:.9,4:1,6:.75,11:.5,14:.7};
// Where things live in the core's memory; the pig's own page comes first.
const PIG=65280,EAR=65536,SOUND=0x40000,TREES=0x42000,GREY=0x80000,SPOTS=0x88000,GRID=0x100000,SLOTS=0x400000,CORNERS=0x700000,TRIS=0x880000,END=0x9a0000,KNOWN=18*6252,KEY="dendi-ear-2";
let e,D,ac,bus,down=new Map(),power="ON",speed=1,held=0,least=0,legs=0,snout=0,phase=0,now=0,off=false,mood=0,sound=true,face=0,camFace=0,hand=0,ears=false,eyes=false,light=false,heard="",heardAt=0,lesson=false,talkTill=0,talkFrom=0;
const said=[],trace=[],gaze={x:0,y:0,till:0};

function tone(at,f,to,len,type,vol){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(bus);o.start(t);o.stop(t+len)}
function hiss(at,len,f,vol){const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0),q=ac.createBiquadFilter(),g=ac.createGain();for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);n.buffer=b;q.type="bandpass";q.frequency.value=f;g.gain.value=vol;n.connect(q).connect(g).connect(bus);n.start(ac.currentTime+at)}
function play(c){
  if(!ac||!sound)return;
  if(bus)bus.disconnect();bus=ac.createGain();bus.gain.value=.5;bus.connect(ac.destination);
  if(c===2){tone(0,190,120,.16,"sawtooth",.3);tone(.2,230,130,.2,"sawtooth",.3)}
  if(c===3){tone(0,420,900,.35,"sawtooth",.2);tone(.4,800,380,.45,"sawtooth",.2)}
  if(c===4){tone(0,70,95,1,"sawtooth",.3);tone(1.3,300,180,.8,"sine",.12)}
  if(c===5){hiss(0,.12,1800,.7);hiss(.2,.12,2000,.7);hiss(.4,.12,2200,.7)}
  if(c===6){tone(0,300,520,.35,"sawtooth",.15);hiss(.42,.3,1400,1.4);tone(.42,600,150,.25,"square",.15)}
  if(c===7)for(let i=0;i<8;i++)tone(i*.12,130,115,.1,"triangle",.4);
  if(c===8){tone(0,500,1300,.12,"sine",.5);hiss(.12,.05,3000,.8)}
  if(c===9)for(let i=0;i<3;i++)tone(i*.35,260,520,.18,"sine",.4);
  if(c===10){const m=[523,659,784,659,587,698,880,698];for(let i=0;i<24;i++){tone(i*.48,m[i%8],m[i%8],.3,"triangle",.35);tone(i*.48+.24,131,131,.14,"square",.1)}}
  if(c===11)tone(0,900,250,.5,"sawtooth",.35);
  if(c===12){tone(0,392,392,.15,"triangle",.5);tone(.18,523,523,.3,"triangle",.5)}
  if(c===14){tone(0,300,620,.14,"sawtooth",.2);tone(.18,360,740,.14,"sawtooth",.2);tone(.36,420,900,.25,"sawtooth",.2)}
  if(c===13){tone(0,523,523,.12,"triangle",.5);tone(.14,659,659,.12,"triangle",.5);tone(.28,784,784,.3,"triangle",.5)}
}
function route(type){try{if(navigator.audioSession)navigator.audioSession.type=type}catch{}}
function wake(){if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{}ac?.resume();if(!mic)route("playback")}

// Her words come from the device's own Polish voice, raised to a piglet's.
const LINES={1:["Idę do ciebie!","Hop, hop, hop!"],2:["Tańczymy!","Lubię tańczyć!"],4:["A psik!"],6:["Kocham cię!","Buziaczek!"],7:["Mniam, mniam!","Pyszne mleczko!"],8:["Pobaw się ze mną!","Halo, jest tu ktoś?"],10:["Au! Moje nóżki!"],13:["Cześć! To ja, Dendi!","Hura, jesteś!"]};
const SY=window.speechSynthesis;let voiced=0,spoke=-1;
function speak(text){
  if(!sound||!SY||!ac)return;const v=SY.getVoices().find(v=>/^pl/i.test(v.lang));if(!v)return;
  SY.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.pitch=1.8;u.rate=1.05;SY.speak(u);
}
function tick(){
  if(lesson){legs=snout=0;return} // Quiet in class: she would hear herself.
  now++;
  if(power==="OFF"){legs=snout=0}
  else if(off&&(held|hand)&16)off=false; // Only the collar button reaches a chip in deep sleep.
  const on=power!=="OFF"&&!off,word=said.length&&now%5===0?said.shift():0;
  if(word){heard=!(ears&&on)?"Teraz nie słucha.":word>1&&mood!==12?"Najpierw powiedz „Dendi”.":"";heardAt=now}
  if(on){
    const a=e.pig_tick(PIG,held|hand|face|camFace|word<<8|(power==="SKLEP"?64:0));
    legs=a<<24>>24;snout=a>>>8&255;const c=a>>>16&255;
    if(c>1){play(c);if(SIGN[c])D.puff(SIGN[c],c===8||c===14?6:1,c===4?.9:c===6?0:.8,c===6?1.6:2.5);talkFrom=now;talkTill=now+(VOICE[c]||0)*100}else if(c===1&&bus){bus.disconnect();bus=null}
    if(mood===2&&now%48===0)D.puff("♪",1,Math.random()*2-1);
    const m=e.pig_mood(PIG)&255;if(m!==spoke){spoke=m;const l=LINES[m];if(l)speak(l[voiced++%l.length])}
    off=(a>>>24&1)===1;ears=(a>>>25&1)===1;eyes=(a>>>26&1)===1;light=(a>>>27&1)===1;
  }
  if(least>0&&--least===0)gather();
  phase+=legs/60*.12;trace.push([legs,snout]);if(trace.length>800)trace.shift();
}
function gather(){held=0;for(const s of down.values())held|=s;for(const b of $("keys").children)b.classList.toggle("on",(held&b.dataset.s)==b.dataset.s)}
function press(id,s){wake();down.set(id,s);least=0;gather()}
function release(id){if(down.delete(id))least=8*speed}

let last=0,debt=0,shown="";
function frame(t){debt=Math.min(debt+(t-last)/10*speed,60*speed);last=t;while(debt>=1){tick();debt--}draw(t);requestAnimationFrame(frame)}
function draw(t){
  const m=e.pig_mood(PIG),dance=m>>8&1;mood=m&255;const sleep=mood===9||off||power==="OFF",on=power!=="OFF"&&!off;
  let[h,s]=MOODS[mood];if(mood===11)s+=dance?" taniec.":" spacer.";if(off)[h,s]=["Śpi głęboko","Obudzi ją przycisk na obroży."];if(power==="OFF")[h,s]=["Wyłączona","Włącz ją przełącznikiem ON."];
  if(now-heardAt<250*speed&&heard)s=heard;if(lesson)[h,s]=["Uczy się",""];
  if(h+s!==shown){shown=h+s;$("mood").textContent=h;$("say").textContent=s}$("top").classList.toggle("night",sleep&&!lesson);
  if(performance.now()>gaze.till){gaze.x=Math.sin(t/2300)*.35;gaze.y=Math.sin(t/3100)*.15}
  const talk=now<talkTill||SY?.speaking?.45+.55*Math.abs(Math.sin((now-talkFrom)/7)):0;
  D.draw({mood:lesson?12:mood,legs,snout,phase,light:light||lesson,sleep:sleep&&!lesson,bottle:!!(held&8),gaze,talk,listen:mood===12||lesson,dance});
  if(document.querySelector("details").open)chart(on);
}
function chart(on){
  $("senses").textContent="Mikrofon "+(on&&ears?"słucha":"wyłączony")+", kamera "+(on&&eyes?"patrzy":"wyłączona")+".";
  const c=$("trace"),d=devicePixelRatio||1,w=c.clientWidth,H=150;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=H*d}
  const g=c.getContext("2d"),ink=getComputedStyle(document.body).color,hot=getComputedStyle($("hotc")).color;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,H);
  g.font="500 14px 'Baloo 2',sans-serif";g.fillStyle=ink;g.fillText("Nóżki "+legs+"%",0,14);g.fillText("Nosek "+snout+"%",0,112);
  const line=(j,y,q)=>{g.strokeStyle=hot;g.lineWidth=2.5;g.beginPath();trace.forEach((v,i)=>{const X=w-(trace.length-i)*w/800,Y=y-v[j]*q;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke()};
  line(0,56,.55);line(1,146,.27);
}

// Fingers on Dendi herself.
const view=$("view"),spot=v=>{const b=view.getBoundingClientRect();return[(v.clientX-b.left)/b.width*2-1,1-(v.clientY-b.top)/b.height*2]};
view.addEventListener("pointerdown",v=>{const q=D.hit(...spot(v));if(q){press(v.pointerId,q.s);view.setPointerCapture(v.pointerId)}});
view.addEventListener("pointermove",v=>{const[x,y]=spot(v);if(!camFace)Object.assign(gaze,{x,y,till:performance.now()+1500})});
for(const n of["pointerup","pointercancel","lostpointercapture"])view.addEventListener(n,v=>release(v.pointerId));
view.addEventListener("contextmenu",v=>v.preventDefault());

$("keys").innerHTML=KEYS.map(([s,n])=>`<button data-s="${s}">${n}</button>`).join("");
$("talk").innerHTML=WORDS.map(([w,n])=>`<button data-w="${w}">${n}</button>`).join("")+`<button id="face" aria-pressed="false">Pokaż twarz</button>`;
for(const b of $("talk").querySelectorAll("[data-w]"))b.onclick=()=>{wake();said.push(+b.dataset.w)};
$("face").onclick=()=>{wake();face=face?0:128;$("face").setAttribute("aria-pressed",!!face)};
for(const el of $("keys").children){
  const s=+el.dataset.s;
  el.addEventListener("pointerdown",v=>{press(v.pointerId,s);el.setPointerCapture?.(v.pointerId)});
  for(const n of["pointerup","pointercancel","lostpointercapture"])el.addEventListener(n,v=>release(v.pointerId));
  el.addEventListener("contextmenu",v=>v.preventDefault());
  el.addEventListener("keydown",v=>{if((v.key===" "||v.key==="Enter")&&!v.repeat){v.preventDefault();press("k"+s,s)}});
  for(const n of["keyup","blur"])el.addEventListener(n,()=>release("k"+s));
}
addEventListener("blur",()=>{for(const id of[...down.keys()])release(id)});
function choose(id,opts,cur,fn){const b=$(id);b.innerHTML=opts.map(o=>`<button aria-pressed="${o[0]==cur}">${o[1]}</button>`).join("");[...b.children].forEach((x,i)=>x.onclick=()=>{for(const y of b.children)y.setAttribute("aria-pressed",y===x);fn(opts[i][0])})}
choose("power",[["ON","ON"],["OFF","OFF"],["SKLEP","TRY ME"]],"ON",v=>{if(v==="OFF"&&bus){bus.disconnect();bus=null}if(power==="OFF"&&v!=="OFF"){new Uint8Array(e.memory.buffer,PIG,256).fill(0);off=false}power=v});
choose("speed",[[1,"Czas ×1"],[10,"×10"]],1,v=>speed=v);
$("sound").onclick=v=>{sound=!sound;v.currentTarget.setAttribute("aria-pressed",sound);if(!sound){SY?.cancel();if(bus){bus.disconnect();bus=null}}};

// Microphone. Every 20 ms of sound goes to ear.blood, which knows only the words taught here.
let mic,rest=[],lag=0,tape=[],state="ready",who=0,word=0,waited=0,played;
const count=(w,p)=>{let n=0;for(let k=0;k<3;k++)n+=new DataView(e.memory.buffer).getUint32(EAR+(p*9+w*3+k)*6252+8,true)>0;return n};
const taught=()=>[0,1].some(p=>[0,1,2].every(w=>count(w,p)===3));
const hint=t=>{$("hint").textContent=t};
const blocked=x=>x?.name==="NotFoundError"?"Nie widzę tu takiego urządzenia.":"Brak zgody. Jeśli właśnie ją dajesz, stuknij jeszcze raz. W aplikacji Claude strony jej nie dostaną: skopiuj link i wklej go w Safari lub Chrome.";
function listen(chunk){
  if(lesson?state!=="rec":!(ears&&power!=="OFF"&&!off)||SY?.speaking){lag=15;e.ear_deafen(EAR);tape=[];return}
  if(lag>0){lag--;return}
  tape.push(chunk);if(tape.length>90)tape.shift();
  new Float32Array(e.memory.buffer,SOUND,320).set(chunk);
  const got=e.ear_hear(EAR,SOUND,320),l=Math.max(0,Math.min(1,e.ear_level(EAR)/45));
  $("meter").style.transform=`scaleX(${l})`;$("rec").style.setProperty("--ring",l*34+"px");
  if(lesson){if(got){played=tape;show("heard");replay()}else if(++waited===400)$("say2").textContent="Nic nie słyszę. Powiedzcie to głośniej, jedno słowo."}
  else if(got>1)said.push(got-1);
}
function stopMic(){mic?.stream.getTracks().forEach(t=>t.stop());mic?.node.disconnect();mic=null;rest=[];$("mic").setAttribute("aria-pressed","false");$("meter").style.transform="scaleX(0)";route("playback")}
async function startMic(){
  wake();if(mic)return true;route("play-and-record");
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}})}catch(x){route("playback");hint(blocked(x));return false}
  const src=ac.createMediaStreamSource(stream),node=ac.createScriptProcessor(2048,1,1),step=ac.sampleRate/16000;let at=0,sum=0,n=0;
  node.onaudioprocess=v=>{for(const x of v.inputBuffer.getChannelData(0)){sum+=x;n++;at++;if(at>=step){at-=step;rest.push(sum/n);sum=n=0;if(rest.length===320){listen(rest);rest=[]}}}};
  src.connect(node);node.connect(ac.destination);mic={stream,node};$("mic").setAttribute("aria-pressed","true");return true;
}
$("mic").onclick=async()=>{if(mic){stopMic();hint("Mikrofon wyłączony.");return}if(!taught()){openLesson();return}if(await startMic())hint("Powiedz „Dendi”. Gdy zaświeci się medalik, powiedz „tańcz” albo „chodź”.")};

// The lesson. Nothing moves on by itself: a person starts every recording and accepts every one.
function saveEar(){try{const m=new Uint8Array(e.memory.buffer,EAR,KNOWN);let t="";for(let i=0;i<m.length;i+=8192)t+=String.fromCharCode(...m.subarray(i,i+8192));localStorage.setItem(KEY,btoa(t))}catch{}}
function show(s){
  state=s;waited=0;const n=count(word,who),done=n===3;
  $("word").textContent=NAMES[word];$("rec").hidden=s==="heard";$("judge").hidden=s!=="heard";
  $("rec").textContent=s==="rec"?"Słucham…":done?"Nagraj od nowa":"Dotknij i powiedz";$("rec").setAttribute("aria-pressed",s==="rec");$("rec").style.setProperty("--ring","0px");
  $("say2").textContent=s==="rec"?`Teraz! Powiedz „${NAMES[word]}”.`:s==="heard"?"Tak to słyszałam. Dobrze?":done?"To słowo już umiem. Wybierz następne albo zamknij.":["Kiedy będziecie gotowi, dotknij kółka.","Świetnie! Jeszcze dwa razy to samo słowo.","I ostatni raz to słowo."][n];
  $("steps").innerHTML=NAMES.map((x,i)=>`<button aria-pressed="${i===word}">${x}<span aria-label="${count(i,who)} z 3">${"●".repeat(count(i,who))+"○".repeat(3-count(i,who))}</span></button>`).join("");
  [...$("steps").children].forEach((b,i)=>b.onclick=()=>{word=i;show("ready")});
}
function replay(){if(!played||!ac)return;const a=Float32Array.from(played.flat()),b=ac.createBuffer(1,a.length,16000);let top=.02;for(const x of a)top=Math.max(top,Math.abs(x));b.getChannelData(0).set(a.map(x=>x/top*.8));const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start()}
async function openLesson(){if(!await startMic())return;SY?.cancel();bus?.disconnect();bus=null;lesson=true;$("lesson").hidden=false;scrollTo({top:0});word=Math.max(0,[0,1,2].findIndex(w=>count(w,who)<3));show("ready");$("rec").focus()}
function closeLesson(){lesson=false;$("lesson").hidden=true;hint(taught()?"Powiedz „Dendi”. Gdy zaświeci się medalik, powiedz „tańcz” albo „chodź”.":"Dendi potrzebuje trzech nagrań każdego słowa od jednej osoby. To, co już umie, pamięta.")}
choose("who",[[0,"Dorosły"],[1,"Dziecko"]],0,v=>{who=v;word=Math.max(0,[0,1,2].findIndex(w=>count(w,who)<3));show("ready")});
$("teach").onclick=openLesson;$("close").onclick=closeLesson;$("replay").onclick=replay;$("again").onclick=()=>show("ready");
$("rec").onclick=()=>{if(state==="rec"){show("ready");return}if(count(word,who)===3){for(let k=0;k<3;k++)new Uint8Array(e.memory.buffer,EAR+(who*9+word*3+k)*6252,12).fill(0)}show("rec");lag=12;e.ear_deafen(EAR);tape=[]};
$("ok").onclick=()=>{
  e.ear_learn(EAR,word+1,who,count(word,who));saveEar();D.cheer();
  if(count(word,who)===3){const next=[0,1,2].find(w=>count(w,who)<3);if(next===undefined){show("ready");$("say2").textContent=who?"Umiem wszystko! Zamknij i zawołaj mnie.":"Umiem wszystko! Teraz może uczyć dziecko, albo zamknij i zawołaj mnie.";return}word=next}
  show("ready");
};

// Camera: eye.blood looks for a face, but only when Dendi wants to look.
let film,small=document.createElement("canvas"),twice=0;
async function startFilm(){
  if(film)return true;wake();
  try{film=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:640},height:{ideal:480}}})}catch(x){hint(blocked(x));return false}
  const v=$("cam");v.srcObject=film;v.hidden=false;await v.play().catch(()=>{});$("camera").setAttribute("aria-pressed","true");see();return true;
}
function stopFilm(){film?.getTracks().forEach(t=>t.stop());film=null;$("cam").hidden=true;camFace=0;$("camera").setAttribute("aria-pressed","false");dropHand();handOn=false;$("palm").setAttribute("aria-pressed","false")}
$("camera").onclick=async()=>{if(film){stopFilm();hint("Kamera wyłączona.")}else if(await startFilm())hint("Dendi Cię szuka. Popatrz na nią.")};

// The hand. MediaPipe finds its joints in the picture; the glove then touches Dendi for real:
// it presses the same sensors as a finger on the screen.
let tracker,handOn=false,stroke=0,over=0,before=null,nap=0,onNose=false;
const dropHand=()=>{hand=0;stroke=over=0;onNose=false;before=null;D?.hand(null)};
function felt(r){
  const m=r.multiHandLandmarks?.[0];if(!handOn||!m){dropHand();return}
  const v=$("cam"),p=m.map(q=>({x:1-q.x,y:q.y,z:q.z}));p.aspect=v.videoWidth/v.videoHeight;p.right=r.multiHandedness?.[0]?.label==="Left"; // The names assume a mirrored picture; ours is not.
  const q=D.hand(p),t=performance.now();
  if(before)stroke=q.s===1&&!onNose?stroke*.94+Math.hypot(q.at.x-before.x,q.at.y-before.y):0;before={x:q.at.x,y:q.at.y};
  over=q.s===16?over+1:0;
  // On the nose, or close to it; letting go takes more distance than coming, so that it does not flicker.
  onNose=q.nose<(onNose?1:.5);let s=onNose?6:q.nose<(hand&2?1.25:.95)?2:0;
  if(stroke>.9){nap=t+200;stroke=0}if(t<nap)s|=1; // Resting a hand is not stroking.
  if(over>8)s|=16;
  hand=s;Object.assign(gaze,{x:q.x*.9,y:q.y*.8,till:t+400});
}
async function follow(){if(!handOn)return;const v=$("cam");try{if(v.videoWidth&&!document.hidden)await tracker.send({image:v})}catch{handOn=false;dropHand();$("palm").setAttribute("aria-pressed","false");hint("Śledzenie ręki przestało działać. Włącz je jeszcze raz.");return}setTimeout(follow,15)}
$("palm").onclick=async()=>{
  if(handOn){handOn=false;dropHand();$("palm").setAttribute("aria-pressed","false");hint("Ręka schowana.");return}
  if(!await startFilm())return;
  if(!tracker){
    hint("Uczę się widzieć ręce. Za pierwszym razem to 12 MB, chwilę potrwa…");$("palm").disabled=true;
    try{
      await new Promise((ok,no)=>{const s=document.createElement("script");s.src="hand/hands.js";s.onload=ok;s.onerror=no;document.head.append(s)});
      const h=new Hands({locateFile:f=>"hand/"+f});h.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.5});h.onResults(felt);await h.initialize();tracker=h;
    }catch(x){console.warn(x);hint("Nie udało się włączyć śledzenia ręki w tej przeglądarce.");$("palm").disabled=false;return}
    $("palm").disabled=false;
  }
  handOn=true;$("palm").setAttribute("aria-pressed","true");hint("Pokaż dłoń do kamery. Pogłaszcz Dendi po głowie albo przytrzymaj rękę przy nosku.");follow();
};
function see(){
  if(!film)return;const v=$("cam");
  if(v.videoWidth&&(eyes||lesson)&&power!=="OFF"&&!off){
    const tall=v.videoHeight>v.videoWidth,W=tall?120:160,H=tall?160:120;small.width=W;small.height=H;const g=small.getContext("2d",{willReadFrequently:true}),k=Math.max(W/v.videoWidth,H/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;g.drawImage(v,(W-w)/2,(H-h)/2,w,h);
    const d=g.getImageData(0,0,W,H).data,m=new Uint8Array(e.memory.buffer,GREY,W*H);for(let i=0;i<m.length;i++)m[i]=(d[i*4]*2+d[i*4+1]*7+d[i*4+2])/10;
    const got=e.eye_find(TREES,TREE_BYTES,GREY,W*H,W,SPOTS,800);twice=got?twice+1:0;
    if(twice>1){camFace=128;const f=new Float32Array(e.memory.buffer,SPOTS,4);if(!before)Object.assign(gaze,{x:(.5-f[0])*2.4,y:(.45-f[1])*2,till:performance.now()+1200})}else if(!got)camFace=0;
  }
  setTimeout(see,110);
}

let TREE_BYTES=0;
(async()=>{
  if(!window.THREE){$("mood").textContent="Brak połączenia";$("say").textContent="Nie wczytała się biblioteka 3D. Odśwież stronę.";return}
  e=(await WebAssembly.instantiate(bytes(DENDI.wasm),{})).instance.exports;
  e.memory.grow(Math.ceil((END-e.memory.buffer.byteLength)/65536));
  const trees=bytes(DENDI.trees);TREE_BYTES=trees.length;new Uint8Array(e.memory.buffer,TREES,TREE_BYTES).set(trees);
  try{const b=localStorage.getItem(KEY);if(b)new Uint8Array(e.memory.buffer,EAR,KNOWN).set(bytes(b))}catch{}
  const skin=[0,1,2,3,4,5].map(i=>{const n=[56,90,50,50,44,44][i],r=e.shape_skin(i,n,GRID,n**3,SLOTS,n**3,CORNERS,42000*9,TRIS,262144),v=Number(r&0xffffffffn),t=Number(r>>32n);
    const a=new Float32Array(e.memory.buffer,CORNERS,v*9).slice();for(let k=0;k<a.length;k+=9)for(let c=6;c<9;c++)a[k+c]=Math.max(0,a[k+c])**2.2;return[a,new Uint32Array(e.memory.buffer,TRIS,t).slice()]});
  try{D=Dendi3D(view,skin)}catch{$("mood").textContent="Brak WebGL";$("say").textContent="Ta przeglądarka nie pokaże Dendi w 3D.";return}
  if(taught())$("teach").textContent="Lekcje słów";
  requestAnimationFrame(t=>{last=t;frame(t)});
})();
}
