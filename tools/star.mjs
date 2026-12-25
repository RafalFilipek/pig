import {open} from "./cdp.mjs";const b=await open("http://127.0.0.1:8138/#test",{w:1280,h:900,flags:["--autoplay-policy=no-user-gesture-required"]});await b.sleep(2500);
await b.ev("document.querySelector('[data-p=sleep],[data-p=bed],[data-p=night]')?.click()");await b.sleep(13000);
await b.ev(`(()=>{const m=new Uint32Array(TEST.core.memory.buffer,TEST.CHANCE,7);m[2]=7;m[3]=255;m[4]=0;m[5]=2000;m[6]=0})()`);
for(let i=0;i<5;i++){await b.shot(`shots/star${i}.png`);console.log(i,await b.ev("TEST.event&255"));await b.sleep(180)}b.close();
