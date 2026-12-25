// A microphone made of recordings: SAY(url) plays into it.
{const old=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);let c,d;
navigator.mediaDevices.getUserMedia=async q=>{if(!q.audio)return old(q);c=c||new AudioContext();d=d||c.createMediaStreamDestination();const n=c.createBufferSource(),b=c.createBuffer(1,c.sampleRate,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()-.5)*.001;n.buffer=b;n.loop=true;n.connect(d);n.start();return d.stream.clone()};
window.LEAK=(ac,all,g)=>{const o=ac.createMediaStreamDestination();all.connect(o);const k=c.createGain(),l=c.createDelay(1);l.delayTime.value=.06;k.gain.value=g;c.createMediaStreamSource(o.stream).connect(l).connect(k).connect(d)};
window.SAY=async(w,g=.5)=>{const b=await c.decodeAudioData(await(await fetch("words/"+w+".wav")).arrayBuffer()),n=c.createBufferSource(),k=c.createGain();k.gain.value=g;n.buffer=b;n.connect(k).connect(d);n.start();return b.duration}}
