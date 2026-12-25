// Runs beside the page: asks sound.blood for samples, so that Dendi never stutters while music is made.
let ready;
onmessage=async m=>{
  if(m.data.wasm){ready=WebAssembly.instantiate(m.data.wasm,{}).then(({instance:{exports:e}})=>{const at=e.memory.buffer.byteLength,room=48000*13;e.memory.grow(Math.ceil(room*4/65536));return{e,at,room}});return}
  const{id,clip,tune,bar,seed}=m.data,{e,at,room}=await ready,n=clip?e.sound_clip(clip,at,room):e.sound_bar(tune,bar,seed,at,room);
  const x=new Float32Array(e.memory.buffer,at,n).slice();postMessage({id,x,beat:clip?0:e.sound_beat(tune)/48000},[x.buffer]);
};
