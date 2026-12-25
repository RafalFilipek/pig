// The same random play as mcu/emulated.c, on the WebAssembly the simulator runs.
import fs from "node:fs";
const { instance: { exports: e } } = await WebAssembly.instantiate(fs.readFileSync(process.argv[2]), {});
const pig = 65536 - 256;
let seed = 1, sum = 0, raw = 0, left = 0;
for (let i = 0; i < 200000; i++) {
  if (left-- === 0) {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0;
    raw = seed & 0xffbf; left = (seed >>> 10) % 900;
  }
  sum = Math.imul(sum ^ e.pig_tick(pig, raw), 16777619) >>> 0;
}
console.log("sum " + sum.toString(16).padStart(8, "0"));
