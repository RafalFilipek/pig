// Minimal Chrome driver. usage: import {open} from './cdp.mjs'
import {spawn} from "node:child_process";import fs from "node:fs";import os from "node:os";import path from "node:path";
export async function open(url,{w=1100,h=900,dsf=1,flags=[]}={}){
  if(flags.some(f=>/vulkan/.test(f)))throw Error("Vulkan crashes the NVIDIA driver process in headless Chrome");
  const dir=fs.mkdtempSync(path.join(process.env.S||os.tmpdir(),"chr-"));
  const p=spawn(process.env.CHROME||"/opt/google/chrome/chrome",["--headless=new",...(process.env.CHROME_FLAGS||"").split(" ").filter(Boolean),"--remote-debugging-port=0","--user-data-dir="+dir,"--no-first-run","--no-default-browser-check",...((process.env.CHROME_FLAGS||"").includes("angle")||flags.some(f=>f.includes("angle"))?[]:["--use-angle=gl-egl","--ignore-gpu-blocklist"]),"--mute-audio","--hide-scrollbars",`--window-size=${w},${h}`,...flags,"about:blank"],{stdio:["ignore","ignore","pipe"]});
  const ws=await new Promise((ok,no)=>{let b="";p.stderr.on("data",d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)ok(m[0])});setTimeout(()=>no(Error("chrome: "+b)),20000)});
  const s=new WebSocket(ws);await new Promise(r=>s.onopen=r);let id=0;process.on("SIGTERM",()=>{p.kill();process.exit(1)});process.on("exit",()=>p.kill());const wait=new Map(),logs=[];let sid;
  s.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){const[ok,no]=wait.get(d.id);wait.delete(d.id);d.error?no(Error(JSON.stringify(d.error))):ok(d.result)}
    else if(d.method==="Runtime.consoleAPICalled")logs.push(d.params.type+": "+d.params.args.map(a=>a.value??a.description).join(" "));
    else if(d.method==="Runtime.exceptionThrown")logs.push("EXC: "+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text));
    else if(d.method==="Log.entryAdded")logs.push("log "+d.params.entry.level+": "+d.params.entry.text+" "+(d.params.entry.url||""));
    else if(d.method==="Network.responseReceived")logs.push("net "+d.params.response.status+" "+d.params.response.url.slice(0,120));
    else if(d.method==="Network.loadingFailed")logs.push("NETFAIL "+d.params.errorText)};
  const send=(method,params={},ss=sid)=>new Promise((ok,no)=>{const i=++id;wait.set(i,[ok,no]);s.send(JSON.stringify({id:i,method,params,sessionId:ss}))});
  const{targetId}=(await send("Target.getTargets")).targetInfos.find(t=>t.type==="page");sid=(await send("Target.attachToTarget",{targetId,flatten:true})).sessionId;
  for(const d of["Runtime","Log","Network","Page"])await send(d+".enable");
  await send("Emulation.setDeviceMetricsOverride",{width:w,height:h,deviceScaleFactor:dsf,mobile:false});
  await send("Emulation.setFocusEmulationEnabled",{enabled:true});
  // A machine without a graphics card is too slow to play in time: MUTE=1 draws nothing.
  if(process.env.MUTE)await send("Page.addScriptToEvaluateOnNewDocument",{source:"for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[k]=()=>{}"});
  if(/swiftshader/.test(process.env.CHROME_FLAGS))await send("Runtime.evaluate",{expression:"document.createElement('canvas').getContext('webgl2')?.finish()"}); // wake the software renderer first
  await send("Page.navigate",{url});
  const ev=async x=>{const r=await Promise.race([send("Runtime.evaluate",{expression:x,awaitPromise:true,returnByValue:true}),new Promise((_,no)=>setTimeout(()=>no(Error("ev timeout: "+x.slice(0,80))),+process.env.EV_MS||12000).unref())]);if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
  return{send,ev,logs,sleep:t=>new Promise(r=>setTimeout(r,t)),shot:async(f,clip)=>{await ev(`(()=>{const c=document.getElementById("view");(c&&(c.getContext("webgl2")||c.getContext("webgl")))?.finish()})()`).catch(()=>{});const r=await send("Page.captureScreenshot",{format:"png",...(clip?{clip:{...clip,scale:1}}:{})});fs.writeFileSync(f,Buffer.from(r.data,"base64"))},close:()=>{p.on("exit",()=>{setTimeout(()=>{fs.rmSync(dir,{recursive:true,force:true});process.exit()},300)});p.kill()}}
}
