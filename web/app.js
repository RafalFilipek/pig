// The page plays the hardware: it reads the "sensors", calls the pig every 10 ms and moves the "motors".
{
const $=i=>document.getElementById(i),bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const KEYS=[[1,"Pogłaszcz"],[2,"Ręka przy nosku"],[6,"Dotknij noska"],[16,"Przycisk na obroży"],[32,"Zablokuj nóżki"]],NAMES=["Dendi","Tańcz","Chodź","Skok","Salto","Mina","Jedz","Wstawaj","Pora spać"],PICTURE=["name","dance","come","jump","flip","face","eat","wake","bed"],ORDER=[3,2,4,5,6,7,9,8],WAKE=8,BED=9,UNKNOWN=15;
const MOODS=[["Dendi","Pogłaszcz ją albo dotknij noska."],["Idzie!","Głaskanie zaczyna spacer."],["Tańczy!","W przód, w tył, w rytmie."],["Wącha","Trzymaj rękę dalej, zaraz kichnie."],["A psik!","Na zdrowie!"],["Przytula się","Nie puszczaj noska."],["Buziak!","Należał się."],["Je","Mniam, mniam."],["Nudzi się","Zostawiona sama w końcu zaśnie."],["Śpi","Obudzi ją „wstawaj” albo przycisk na obroży."],["Au!","Nóżki stanęły w 30 ms."],["Zmiana!","Głaskanie zaczyna teraz"],["Słucha Cię","Powiedz, co ma zrobić."],["Cieszy się!","Miło Cię widzieć."],["Hopsa!","Skacze wysoko."],["Salto!","Fikołek w powietrzu."],["Ble!","Jedna z trzech min."],["Balonik!","Jedna z trzech min."],["Foch!","Jedna z trzech min."],["Już wie!","Zaraz to zrobi."],["Pora spać","Ciii…"],["Kto tam?","Powiedz „wstawaj”."]];
const SIGN={2:"♪",3:"?",4:"z",5:"~",6:"✦",7:"♥",8:"♥",10:"♪",11:"!",14:"♥",18:"✦"},VOICE={2:.4,3:.9,4:1,6:.75,11:.5,14:.7};
// Where things live in the core's memory; the pig's own page comes first.
const PIG=65280,CHANCE=65472,HAND=65408,EAR=65536,SOUND=0xa8000,OWN=0xa8800,TREES=0xaa000,GREY=0xe8000,SPOTS=0xf0000,GRID=0x100000,SLOTS=0x400000,CORNERS=0x700000,TRIS=0x880000,END=0x9a0000,VOICE1=10412,OLD1=6252,KNOWN=54*VOICE1,KEY="dendi-ear-3",OLD="dendi-ear-2";
let deaf=true,e,D,ac,down=new Map(),power="ON",speed=1,held=0,least=0,legs=0,snout=0,phase=0,now=0,off=false,mood=0,sound=true,face=0,camFace=0,hand=0,ears=false,eyes=false,light=false,heard="",heardAt=0,left=0,level=0,again=false,plan=0,hearing=false,huhAt=-9e9,firstAt=-9e9,sleepy=false,lesson=false,talkTill=0,talkFrom=0;
const said=[],trace=[],gaze={x:0,y:0,till:0};

const V=DendiVoice();
function route(type){try{if(navigator.audioSession)navigator.audioSession.type=type}catch{}}
function wake(){if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{}ac?.resume();if(ac)V.open(ac);if(!mic)route("playback")}

// What she says when a mood begins. Without a recording the piglet sound of the clip does.
const LINES={1:"come",2:"dance",4:"sneeze",5:"hug",6:"kiss",7:"eat",8:"beg",9:"night",10:"ouch",13:"joy",14:"jump",15:"flip",16:"tongue",17:"puff",18:"grump",20:"tired"};let spoke=-1;
function tick(){
  if(lesson){legs=snout=0;chance();return} // Quiet in class: she would hear herself.
  now++;
  if(power==="OFF"){legs=snout=0}
  const on=power!=="OFF";
  if(timed&&now>=timed){timed=0;release("play")}
  const wish=wished;wished=0; // A finger on a picture; the core lets it through without her name.
  const word=said.length&&now%5===0?said.shift():0;
  if(on){
    hand=e.hand_tick(HAND,look?.x??0,look?.y??0,look?.nose??9,look?look.under:4);
    const a=e.pig_tick(PIG,held|hand|face|camFace|word<<8|wish<<12|(power==="SKLEP"?64:0));
    legs=a<<24>>24;snout=a>>>8&255;const c=a>>>16&255;
    if(c>1){V.clip(c);if(c===25)D.nuzzle();if(SIGN[c])D.puff(SIGN[c],c===8||c===14?6:1,c===4?.9:c===6?0:.8,c===6?1.6:2.5);talkFrom=now;talkTill=now+(VOICE[c]||0)*100}else if(c===1&&!V.talking)V.quiet()
    if(mood===2&&now%48===0)D.puff("♪",1,Math.random()*2-1);
    const took=e.pig_took(PIG),all=e.pig_mood(PIG),m=all&255;again=!!(all>>>9&1);plan=all>>>10&31;left=e.pig_patience(PIG,power==="SKLEP"?64:0);
    if(took===1){V.quiet();V.clip(m0(m)?23:18);D.puff("✦",10);D.cheer()}
    if(took>1)fly(took);
    if(a>>>28&1)puzzled(word);
    if(m===12&&(spoke!==12||(again&&(all>>>16)===0))){const busy=![0,8,12].includes(spoke);spoke=12;V.say(again?"huh":busy?"stop":"name")}
    if(m!==spoke){const was=spoke;spoke=m;if(was>=0){if(m===2&&mic)V.quiet();else V.say(m===11&&(was===9||was===21)?"wake":LINES[m])}} // with the microphone on she dances without a word, so that her name is heard from the first beat
    off=(a>>>24&1)===1;ears=(a>>>25&1)===1;eyes=(a>>>26&1)===1;light=(a>>>27&1)===1;
  }
  chance();
  if(least>0&&--least===0)gather();
  phase+=(mood===14||mood===15?0:legs)/60*.12;trace.push([legs,snout]);if(trace.length>800)trace.shift();
}
// Small surprises: surprise.blood says what and when, this gives them a sound and a moment for her line.
const EVENT=[,["butterfly",30],["bubble",31],["ladybird",32],["hiccup",33],["hum",34],["giggle",25],["star",35],["birds",36,36],["rainbow",37],["balloon",42,42],["frog",38,38],["cloud",43,43],["fireflies",41,41],["owl",39,39],["hedgehog",40,40],["moon",21,21]];let event=0,surprise=0,poked=false,shows=null,turns=0;
function chance(){
  const idle=mood===0||mood===8||mood===9,talk=level>.2&&!V.speaking,free=idle&&power==="ON"&&!lesson&&!light&&!talk&&!down.size&&!hand&&$("adult").hidden&&(event||!V.speaking);
  const s=e.surprise_tick(CHANCE,(free?1:0)|(mood===9||mood===20||mood===21?2:0)|(poked?4:0)),k=s&255,t=s>>>16;poked=false;event=s;
  if(k!==surprise){surprise=k;if(k){turns++;if(k===4)D.hic();if(k===6)D.wriggle();if(k!==2)V.clip(EVENT[k][1])}}
  if(k===4&&t===50)D.hic();if(k===5&&t%60===20)D.puff("♪",1,Math.random()-.5);
  // Every other time she says something about it, once it is there. Asleep she says nothing.
  if(k&&k<7&&t===(k===1?230:k<4?120:70)&&turns%2&&!(s>>8&3))V.say(EVENT[k][0]);
  if(s>>8&1&&!(shows>>8&1)){V.clip(EVENT[k][2]||(k===2?31:30));if(k!==2)D.puff("♥",3)}shows=s;
}
// The music that fits. Asleep, a last quarter of a minute of it, then only her breath.
let gladTill=0,sleptAt=0;
function music(){
  if(mood===9){if(!sleptAt)sleptAt=now||1}else sleptAt=0;
  if([1,3,5,6,11,13,14,15,16,17,18].includes(mood))gladTill=now+800*speed;
  // The dance is 12 s long, and in the shop she dances less. The lullaby comes when she has yawned.
  const t=(e.pig_mood(PIG)>>>16)/100;V.tuneFor(lesson||power==="OFF"?0:mood===2?10:mood===20&&t>=2?22:mood===9&&t<1.5?22:0,mood===20?t-2:mood===9?7+t:t);
  V.music(power!=="ON"||mood===2||mood===20||mood===21||(mood===9&&now-sleptAt>1500)||off?null:mood===9?2:now<gladTill?1:0,lesson||power!=="ON");
}
const KEEP="dendi-music",tunes=v=>{V.tunes=v;$("tunes").innerHTML=PICS[v?"notes":"hush"];$("tunes").setAttribute("aria-pressed",v)};
{let v=true;try{v=localStorage.getItem(KEEP)!=="0"}catch{}tunes(v)}
$("tunes").onclick=()=>{wake();tunes(!V.tunes);V.clip(24);try{localStorage.setItem(KEEP,V.tunes?"1":"0")}catch{}};
function gather(){held=0;for(const s of down.values())held|=s;for(const b of $("keys").querySelectorAll("[data-s]"))b.classList.toggle("on",(held&b.dataset.s)==b.dataset.s)}
function press(id,s){wake();down.set(id,s);least=0;gather()}
function release(id){if(down.delete(id))least=8*speed}

let last=0,debt=0,shown="",S,drawn=0;
function frame(t){debt=Math.min(debt+(t-last)/10*speed,60*speed);last=t;while(debt>=1){tick();debt--}draw(t);requestAnimationFrame(frame)}
function draw(t){
  const m=e.pig_mood(PIG),dance=m>>8&1;mood=m&255;const sleep=mood===9||mood===21||power==="OFF",on=power!=="OFF";
  let[h,s]=MOODS[mood];if(mood===11)s+=dance?" taniec.":" spacer.";if(off)[h,s]=["Śpi głęboko","Obudzi ją „wstawaj” albo przycisk na obroży."];if(power==="OFF")[h,s]=["Wyłączona","Włącz ją przełącznikiem ON."];
  if(now-heardAt<250*speed&&heard)s=heard;if(lesson)[h,s]=["Uczy się",""];sleepy=sleep;sign(on);
  if(h+s!==shown){shown=h+s;$("mood").textContent=h;$("say").textContent=s}$("top").classList.toggle("night",sleep&&!lesson);
  if(performance.now()>gaze.till){gaze.x=Math.sin(t/2300)*.35;gaze.y=Math.sin(t/3100)*.15}
  const talk=mood!==2&&(now<talkTill||V.speaking)?.45+.55*Math.abs(Math.sin((now-talkFrom)/7)):0;
  mouseHand();
  const seen=S.draw(event,Math.min(.05,(t-drawn)/1000));drawn=t;if(seen&&(surprise<4||surprise>7)&&!sleep)Object.assign(gaze,{x:seen.x,y:seen.y,till:performance.now()+120});music();
  D.draw({mood:lesson?12:mood,legs,snout,phase,light:light||lesson,sleep:sleep&&!lesson,t:m>>>16,plan,hear:hearing||(lesson&&live)?level:0,huh:(performance.now()-huhAt)/1000,wide:light&&!lesson,gaze,talk,strip:lesson?$("lesson").getBoundingClientRect().top-$("stage").getBoundingClientRect().top:0,listen:mood===12||lesson,dance});
  if(!$("adult").hidden&&document.querySelector("details").open)chart(on);
}

// The sign under her: what her ears are doing, taken from the core. A page without a microphone shows how to turn it on.
let shownSign="",live=false;
function sign(on){
  hearing=on&&ears&&!V.guarded&&!(light&&V.speaking)&&(!mic||lag===0)&&!lesson;
  const st=light&&on?"listen":sleepy?"sleep":!mic?"off":hearing?"wait":"busy",b=$("sign");
  if(st!==shownSign){shownSign=st;b.dataset.s=st;b.querySelector("b").innerHTML=PICS[{sleep:"sleep",listen:"ear",off:"mic",wait:"name",busy:"busy"}[st]];b.setAttribute("aria-label",{sleep:"Obudź Dendi",listen:"Słucha polecenia",off:"Włącz mikrofon",wait:"Czeka na imię",busy:"Teraz nie słucha"}[st])}
  board(on);
  b.classList.toggle("live",hearing&&!!mic);if(!hearing)level*=.8;
  $("stage").style.setProperty("--k",mic&&hearing?level.toFixed(2):0);
  if(st==="listen")b.querySelector(".left").setAttribute("stroke-dasharray",left+" 1000");
}
// Understood: the picture jumps out and flies to her, and then she does it.
function fly(w){
  const from=$("play").querySelector(`[data-w="${w}"]`).getBoundingClientRect(),box=$("stage").getBoundingClientRect(),to=D.where(),p=document.createElement("div");
  p.id="fly";p.innerHTML=PICS[PICTURE[w-1]];$("stage").append(p);const x=from.left-box.left,y=from.top-box.top;
  const at=(X,Y,s)=>`translate(${X}px,${Y}px) scale(${s})`,done=()=>{p.remove();D.puff("✦",6)};
  if(calm){p.style.transform=at(to.x-52,to.y-52,1);setTimeout(done,600)}
  else p.animate([{transform:at(x,y,1)},{transform:at(x,y-10,1.45),offset:.4,easing:"ease-in"},{transform:at(to.x-52,to.y-52,.35)}],{duration:680,fill:"forwards"}).onfinish=done;
}
// Heard, but not followed. She leans her head and lends an ear; a command alone points to her name.
function puzzled(word){
  huhAt=performance.now();const b=$("sign");b.classList.remove("puzzled");void b.offsetWidth;b.classList.add("puzzled");setTimeout(()=>b.classList.remove("puzzled"),1200);
  const named=word>1&&word<UNKNOWN&&!light;
  if(!light&&!named)return; // Talk around her is not meant for her: only a small tilt.
  if(named&&performance.now()-firstAt>15e3){firstAt=performance.now();V.say("first")}
  $("huh")?.remove();const p=document.createElement("div"),q=D.where();p.id="huh";p.innerHTML=PICS[named?"name":"ear"];p.style.left=Math.min(q.x+30,$("stage").clientWidth-124)+"px";p.style.top=Math.max(6,q.y-150)+"px";$("stage").append(p);setTimeout(()=>p.remove(),1900);
}
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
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
view.addEventListener("pointerdown",v=>{const p=spot(v);if(S.hit(...p)){wake();poked=true;return}const q=D.hit(...p);if(q){press(v.pointerId,q.s);view.setPointerCapture(v.pointerId)}});
view.addEventListener("pointermove",v=>{const[x,y]=spot(v);if(!camFace)Object.assign(gaze,{x,y,till:performance.now()+1500})});
for(const n of["pointerup","pointercancel","lostpointercapture"])view.addEventListener(n,v=>release(v.pointerId));
view.addEventListener("contextmenu",v=>v.preventDefault());

$("keys").innerHTML=KEYS.map(([s,n])=>`<button data-s="${s}">${n}</button>`).join("");
const m0=m=>m===21; // Stirring in her sleep.
// The play buttons, in the order a child sees them: [name, picture, colour, what it does]. A number is a
// word of the core, wished by a finger; a list is a sensor held for some hundredths of a second.
const PLAY=[["Pogłaszcz","pat","#ffd9a8",[1,20]],["Dotknij noska","nose","#ffc2d4",[6,60]],["Buziak","kiss","#ff9fb8",[6,230]],["Tańcz","dance","#d9c4ff",2],
  ["Chodź","come","#c4ecb0",3],["Skok","jump","#b5e0ff",4],["Salto","flip","#9fdfe0",5],["Mina","face","#ffe08a",6],
  ["Jedz","eat","#ffb59c",7],["Pora spać","bed","#aab4f5",9],["Wstawaj","wake","#fff0a6",8],["Moja ręka","glove","#e4dccf",0]];
// Which button stands for what she does now.
const DOES={1:"come",2:"dance",5:"nose",6:"kiss",7:"eat",9:"bed",14:"jump",15:"flip",16:"face",17:"face",18:"face",20:"bed"};
$("play").innerHTML=PLAY.map(([n,p,c,w],i)=>`<button data-p="${p}" aria-label="${n}" style="--c:${c};--i:${i}" ${w>1?`class="say" data-w="${w}"`:""}>${PICS[p]}</button>`).join("");
let wished=0,timed=0,lit="";
const want=w=>{wake();if(!V.talking)V.clip(24);wished=w};
for(const[i,b]of[...$("play").children].entries()){const w=PLAY[i][3];
  b.onclick=()=>{b.classList.add("down");setTimeout(()=>b.classList.remove("down"),160);
    if(w===0){wake();V.clip(24);$("palm").click()}else if(typeof w==="number")want(w);else{wake();V.clip(24);press("play",w[0]);timed=now+w[1]}}}
// Doing now, able to be said now, or resting.
function board(on){
  const m=mood===19?plan:mood,does=sleepy?"":DOES[m]||"",ask=light&&on&&!lesson,k=[does,sleepy,ask,mood===21,!!mic,handOn].join();if(k===lit)return;lit=k;
  $("play").classList.toggle("ask",ask&&mood!==21);$("play").classList.toggle("voice",!!mic);
  for(const b of $("play").children){const p=b.dataset.p;b.classList.toggle("now",p===does||(p==="glove"&&handOn));b.classList.toggle("dim",p==="wake"?!sleepy:sleepy&&p!=="glove")}
}
$("sign").querySelector(".hand").innerHTML=PICS.tap;$("gear").innerHTML=PICS.gear;
$("sign").onclick=()=>{if(sleepy)want(WAKE);else if(!mic)$("mic").click();else{wake();said.push(1)}};
// The door for grown-ups opens only when held for a second.
{let t;const g=$("gear"),stop=()=>{clearTimeout(t);g.classList.remove("held")},enter=()=>{stop();$("adult").hidden=false;$("back").focus()};
 g.addEventListener("pointerdown",v=>{v.preventDefault();g.classList.add("held");t=setTimeout(enter,1000)});for(const n of["pointerup","pointerleave","pointercancel"])g.addEventListener(n,stop);g.addEventListener("contextmenu",v=>v.preventDefault());
 g.addEventListener("keydown",v=>{if(v.key==="Enter"&&!v.repeat&&!g.classList.contains("held")){g.classList.add("held");t=setTimeout(enter,1000)}});g.addEventListener("keyup",stop);
 $("back").onclick=()=>{$("adult").hidden=true}}
$("keys").insertAdjacentHTML("beforeend",`<button id="face" aria-pressed="false">Pokaż twarz</button>`);
$("face").onclick=()=>{wake();face=face?0:128;$("face").setAttribute("aria-pressed",!!face)};
for(const el of $("keys").querySelectorAll("[data-s]")){
  const s=+el.dataset.s;
  el.addEventListener("pointerdown",v=>{press(v.pointerId,s);el.setPointerCapture?.(v.pointerId)});
  for(const n of["pointerup","pointercancel","lostpointercapture"])el.addEventListener(n,v=>release(v.pointerId));
  el.addEventListener("contextmenu",v=>v.preventDefault());
  el.addEventListener("keydown",v=>{if((v.key===" "||v.key==="Enter")&&!v.repeat){v.preventDefault();press("k"+s,s)}});
  for(const n of["keyup","blur"])el.addEventListener(n,()=>release("k"+s));
}
addEventListener("blur",()=>{for(const id of[...down.keys()])release(id)});
function choose(id,opts,cur,fn){const b=$(id);b.innerHTML=opts.map(o=>`<button aria-pressed="${o[0]==cur}">${o[1]}</button>`).join("");[...b.children].forEach((x,i)=>x.onclick=()=>{for(const y of b.children)y.setAttribute("aria-pressed",y===x);fn(opts[i][0])})}
choose("power",[["ON","ON"],["OFF","OFF"],["SKLEP","TRY ME"]],"ON",v=>{if(v==="OFF")V.quiet();if(power==="OFF"&&v!=="OFF"){new Uint8Array(e.memory.buffer,PIG,256).fill(0);off=false}power=v});
choose("speed",[[1,"Czas ×1"],[10,"×10"]],1,v=>speed=v);
$("sound").onclick=v=>{sound=!sound;V.on=sound;v.currentTarget.setAttribute("aria-pressed",sound)};

// Microphone. Every 20 ms of sound goes to ear.blood, which knows only the words taught here.
let mic,rest=[],lag=0,tape=[],state="ready",who=0,word=0,waited=0,played;
const count=(w,p)=>{let n=0;for(let k=0;k<3;k++)n+=new DataView(e.memory.buffer).getUint32(EAR+(p*27+w*3+k)*VOICE1+8,true)>0;return n};
const ALL=[0,1,2,3,4,5,6,7,8],knows=w=>[0,1].some(p=>count(w,p)===3);
// Her name and any one command are enough to talk to her.
const taught=()=>[0,1].some(p=>count(0,p)===3&&ALL.some(w=>w&&count(w,p)===3));
const marks=()=>{for(const b of $("play").querySelectorAll(".say"))b.classList.toggle("new",!knows(b.dataset.w-1))};
const hint=t=>{$("hint").textContent=t;heard=t;heardAt=now};
const blocked=x=>x?.name==="NotFoundError"?"Nie widzę tu takiego urządzenia.":"Brak zgody. Jeśli właśnie ją dajesz, stuknij jeszcze raz. W aplikacji Claude strony jej nie dostaną: skopiuj link i wklej go w Safari lub Chrome.";
function listen(chunk,own){
  // Her ears stay open over her own music and voice, but she is stricter then. They close for her own
  // answer, and for the recorded lines in which she says a word she knows herself.
  deaf=lesson?(state!=="rec"&&state!=="prep")||V.speaking:!(ears&&power!=="OFF")||V.guarded||(light&&V.speaking);e.ear_wary(EAR,V.sounding?1:0);if(deaf){lag=15;level=0;live=false;e.ear_deafen(EAR);tape=[];return}
  if(lag>0){lag--;return}
  if(lesson&&!live){live=true;show("rec")} // Only now is it the child's turn.
  tape.push(chunk);if(tape.length>90)tape.shift();
  new Float32Array(e.memory.buffer,SOUND,320).set(chunk);
  new Float32Array(e.memory.buffer,OWN,320).set(own);
  const got=e.ear_hear_over(EAR,SOUND,320,OWN,320),l=Math.max(0,Math.min(1,(e.ear_level(EAR)-6)/36));if(!lesson)V.duck(l>.2&&!V.speaking,light);level+=(l-level)*(l>level?.6:.12);
  $("meter").style.transform=`scaleX(${l})`;$("rec").style.setProperty("--k",level.toFixed(2));
  if(lesson){if(got){played=tape;show("heard");replay()}else if(++waited===300){waited=0;$("say2").textContent="Nic nie słyszę. Powiedzcie to głośniej, jedno słowo.";V.say("quiet")}}
  else if(got)said.push(got>1?got-1:UNKNOWN);
}
function stopMic(){mic?.stream.getTracks().forEach(t=>t.stop());mic?.node.disconnect();if(mic)V.all.disconnect(mic.both);mic=null;rest=[];$("mic").setAttribute("aria-pressed","false");$("meter").style.transform="scaleX(0)";route("playback")}
async function startMic(){
  wake();if(mic)return true;route("play-and-record");
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}})}catch(x){route("playback");hint(blocked(x));return false}
  const src=ac.createMediaStreamSource(stream),node=ac.createScriptProcessor(2048,2,1),both=ac.createChannelMerger(2),step=ac.sampleRate/16000;let at=0,sum=0,mine=0,n=0,own=[];
  // Left is the microphone, right is what she plays herself.
  node.onaudioprocess=v=>{const l=v.inputBuffer.getChannelData(0),r=v.inputBuffer.getChannelData(1);for(let i=0;i<l.length;i++){sum+=l[i];mine+=r[i];n++;at++;if(at>=step){at-=step;rest.push(sum/n);own.push(mine/n);sum=mine=n=0;if(rest.length===320){listen(rest,own);rest=[];own=[]}}}};
  src.connect(both,0,0);V.all.connect(both,0,1);both.connect(node);node.connect(ac.destination);mic={stream,node,both};$("mic").setAttribute("aria-pressed","true");return true;
}
$("mic").onclick=async()=>{if(mic){stopMic();hint("Mikrofon wyłączony.");return}if(!taught()){openLesson();return}if(await startMic())hint("Powiedz „Dendi”. Gdy pokaże obrazki, powiedz, co ma zrobić.")};

// The lesson. Nothing moves on by itself: a person starts every recording and accepts every one.
function saveEar(){try{const m=new Uint8Array(e.memory.buffer,EAR,KNOWN);let t="";for(let i=0;i<m.length;i+=8192)t+=String.fromCharCode(...m.subarray(i,i+8192));localStorage.setItem(KEY,btoa(t))}catch{}}
let from=-1;
function show(s){
  state=s;waited=0;const n=count(word,who),done=n===3,p=PICTURE[word];
  $("word").textContent=NAMES[word];$("card").innerHTML=PICS[p];
  $("stars").innerHTML=[0,1,2].map(i=>`<span class="${i<n?"full":""}">${PICS[i<n?"star":"hollow"]}</span>`).join("");$("stars").setAttribute("aria-label",n+" z 3");
  if(from===word*4+n)for(const x of $("stars").children)x.style.animation="none";else for(let i=0;i<n-1;i++)$("stars").children[i].style.animation="none";from=word*4+n;
  $("rec").hidden=s==="heard";$("judge").hidden=s!=="heard";$("rec").dataset.s=s;$("rec").style.setProperty("--k",0);
  $("rec").innerHTML=PICS[s==="rec"?"speak":s==="prep"?"ear":done?"again":"mic"];
  $("say2").textContent=s==="rec"?`Teraz! „${NAMES[word]}”.`:s==="prep"?"Poczekajcie na zielone kółko.":s==="heard"?"Posłuchaj, dobrze albo jeszcze raz.":done?"Umie to słowo. Wybierzcie następne albo wróćcie do zabawy.":"Dotknijcie mikrofonu.";
  $("steps").innerHTML=PICTURE.map((x,i)=>`<button aria-pressed="${i===word}" aria-label="${NAMES[i]}, ${count(i,who)} z 3">${PICS[x]}<span>${"★".repeat(count(i,who))+"☆".repeat(3-count(i,who))}</span></button>`).join("");
  [...$("steps").children].forEach((b,i)=>b.onclick=()=>{word=i;V.quiet();show("ready")});
}
function replay(){if(!played||!ac)return;const a=Float32Array.from(played.flat()),b=ac.createBuffer(1,a.length,16000);let top=.02;for(const x of a)top=Math.max(top,Math.abs(x));b.getChannelData(0).set(a.map(x=>x/top*.8));const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start()}
const next=()=>ALL.find(w=>count(w,who)<3);
async function openLesson(){if(!await startMic())return;V.quiet();$("adult").hidden=true;lesson=true;$("lesson").hidden=false;scrollTo({top:0});word=next()??0;show("ready");$("rec").focus({preventScroll:true})}
function closeLesson(){lesson=false;live=false;V.quiet();$("lesson").hidden=true;marks();hint(taught()?"Powiedz „Dendi”. Gdy pokaże obrazki, powiedz, co ma zrobić.":"Dendi potrzebuje po trzy nagrania imienia i choć jednego polecenia od tej samej osoby. To, co już umie, pamięta.")}
choose("who",[[0,PICS.adult+"Dorosły"],[1,PICS.child+"Dziecko"]],0,v=>{who=v;word=next()??0;show("ready")});
for(const[id,p]of[["replay","play"],["ok","good"],["again","again"]])$(id).innerHTML=PICS[p];$("close").innerHTML=PICS.home+"Wróć";
$("teach").onclick=openLesson;$("close").onclick=closeLesson;$("replay").onclick=replay;
// She asks for the word first. The green circle comes only when the microphone really hears.
function record(){live=false;show("prep");lag=12;e.ear_deafen(EAR);tape=[];V.say("say"+(word+1))}
$("again").onclick=record;
$("rec").onclick=()=>{if(state==="rec"||state==="prep"){V.quiet();show("ready");return}if(count(word,who)===3){for(let k=0;k<3;k++)new Uint8Array(e.memory.buffer,EAR+(who*27+word*3+k)*VOICE1,12).fill(0)}record()};
$("ok").onclick=()=>{
  e.ear_learn(EAR,word+1,who,count(word,who));saveEar();const whole=count(word,who)===3,more=next();show("ready");
  D.puff("★",whole?16:4,0,2,2.2);if(whole)D.cheer();
  if(!V.say(!whole?"star":more===undefined?"all":"word"))V.clip(whole?14:19);
  if(whole&&more!==undefined)setTimeout(()=>{if(lesson&&state==="ready"&&count(word,who)===3){word=more;show("ready")}},2600);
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
let tracker,handOn=false,look=null;
const dropHand=()=>{look=null;D?.hand(null)},UNDER={1:1,6:2,16:3};
// Where the hand is and what it covers. hand.blood makes touches of it, the same for a camera and a mouse.
function place(marks){const q=D.hand(marks);look={x:q.at.x,y:q.at.y,nose:q.nose,under:UNDER[q.s]||0};Object.assign(gaze,{x:q.x*.9,y:q.y*.8,till:performance.now()+400})}
function felt(r){
  const m=r.multiHandLandmarks?.[0];if(!handOn||!m){dropHand();return}
  const v=$("cam"),p=m.map(q=>({x:1-q.x,y:q.y,z:q.z}));p.aspect=v.videoWidth/v.videoHeight;p.right=r.multiHandedness?.[0]?.label==="Left"; // The names assume a mirrored picture; ours is not.
  place(p);
}
// Without a camera the glove goes with the mouse: an open right hand seen from its back, its palm to Dendi.
const OPEN=[[0,1],[-.33,.78],[-.6,.5],[-.78,.25],[-.93,.02],[-.32,.02],[-.4,-.42],[-.44,-.7],[-.47,-.95],[0,-.05],[0,-.55],[0,-.86],[0,-1.12],[.27,.02],[.34,-.42],[.38,-.7],[.41,-.94],[.5,.17],[.64,-.13],[.71,-.34],[.77,-.54]];
let mouse=null,mouseTill=0;
function mouseHand(){
  view.style.cursor=mouse&&!handOn&&!lesson?"none":"";
  if(!mouse||handOn)return;
  if(lesson||performance.now()>mouseTill){mouse=null;dropHand();return}
  const P=[0,5,9,13,17],cx=P.reduce((a,i)=>a+OPEN[i][0],0)/5,cy=P.reduce((a,i)=>a+OPEN[i][1],0)/5,k=.1,X=(mouse[0]/1.45+1)/2,Y=(1-mouse[1]/1.45)/2;
  const p=OPEN.map(([x,y],i)=>({x:X+(x-cx)*k,y:Y+(y-cy)*k,z:i&&i%4===0?-.03:0}));p.aspect=1;p.right=p.mouse=true;place(p);
}
view.addEventListener("pointermove",v=>{if(v.pointerType!=="mouse"||handOn)return;mouse=spot(v);mouseTill=performance.now()+8000});
view.addEventListener("pointerleave",v=>{if(v.pointerType==="mouse"&&mouse){mouse=null;if(!handOn)dropHand()}});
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
  if(v.videoWidth&&(eyes||lesson)&&power!=="OFF"){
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
  V.core(bytes(DENDI.wasm));e.surprise_seed(CHANCE,Math.random()*4294967295>>>0);
  e.memory.grow(Math.ceil((END-e.memory.buffer.byteLength)/65536));
  const trees=bytes(DENDI.trees);TREE_BYTES=trees.length;new Uint8Array(e.memory.buffer,TREES,TREE_BYTES).set(trees);
  try{
    const b=localStorage.getItem(KEY),o=!b&&localStorage.getItem(OLD),m=new Uint8Array(e.memory.buffer,EAR,KNOWN);
    if(b)m.set(bytes(b));
    // Words taught when she knew only three: the same recordings, in their new places. The old copy stays.
    if(o){const w=bytes(o);for(let p=0;p<2;p++)for(let k=0;k<9;k++)m.set(w.subarray((p*9+k)*OLD1,(p*9+k+1)*OLD1),(p*27+k)*VOICE1)}
  }catch{}
  const skin=[0,1,2,3,4,5].map(i=>{const n=[56,90,50,50,44,44][i],r=e.shape_skin(i,n,GRID,n**3,SLOTS,n**3,CORNERS,42000*9,TRIS,262144),v=Number(r&0xffffffffn),t=Number(r>>32n);
    const a=new Float32Array(e.memory.buffer,CORNERS,v*9).slice();for(let k=0;k<a.length;k+=9)for(let c=6;c<9;c++)a[k+c]=Math.max(0,a[k+c])**2.2;return[a,new Uint32Array(e.memory.buffer,TRIS,t).slice()]});
  try{D=Dendi3D(view,skin)}catch(x){console.error(x);$("mood").textContent="Brak WebGL";$("say").textContent="Ta przeglądarka nie pokaże Dendi w 3D.";return}
  {let v="auto";try{v=localStorage.getItem("dendi-gfx")||v}catch{}const set=v=>{D.quality(v);try{localStorage.setItem("dendi-gfx",v)}catch{}};D.quality(v);choose("gfx",[["auto","Grafika: auto"],["full","Ładna"],["light","Lekka"]],v,set)}
  S=Surprises(D);
  if(taught())$("teach").textContent="Lekcje słów";marks();
  if(location.hash==="#test")window.TEST={get look(){return look},get hand(){return hand},V,S,EAR,CHANCE,get event(){return event},said,D,core:e,show,startMic,get level(){return level},get hearing(){return hearing},get word(){return word},get left(){return left},get deaf(){return deaf},get lag(){return lag},get lesson(){return lesson},get state(){return state},get mic(){return!!mic}};
  requestAnimationFrame(t=>{last=t;frame(t)});
})();
}
