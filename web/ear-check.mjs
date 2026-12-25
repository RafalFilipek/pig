// Teaches Dendi all nine words in synthetic Polish voices (espeak-ng) and counts what she gets right.
// Usage: node web/ear-check.mjs out/pig.wasm
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const { instance: { exports: e } } = await WebAssembly.instantiate(fs.readFileSync(process.argv[2]), {});
e.memory.grow(16);
const EAR = 65536, SOUND = 0xa8000, SIZE = SOUND - EAR;
let seed = 7;
const rnd = () => (seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6d2b79f5 | 0, (seed >>> 0) / 2 ** 32);
const cache = new Map();
function say(text, voice, speed, pitch) {
  const key = [text, voice, speed, pitch].join();
  if (!cache.has(key)) {
    const wav = execFileSync("espeak-ng", ["-v", "pl" + voice, "-s", speed, "-p", pitch, "--stdout", text]);
    const raw = execFileSync("ffmpeg", ["-v", "error", "-i", "-", "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], { input: wav });
    cache.set(key, new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)));
  }
  return cache.get(key);
}
function hear(speech, gain, noise) {
  const n = 9600 + speech.length + 8000; let got = 0;
  for (let at = 0; at < n; at += 320) {
    const b = new Float32Array(e.memory.buffer, SOUND, 320);
    for (let i = 0; i < 320; i++) b[i] = (speech[at + i - 9600] || 0) * gain + (rnd() - .5) * noise;
    got = e.ear_hear(EAR, SOUND, 320) || got;
  }
  return got;
}
const WORDS = ["dendi", "tańcz", "chodź", "skok", "salto", "mina", "jedz", "wstawaj", "pora spać"], OTHERS = ["mama", "tata", "świnka", "obiad", "daj", "nie chcę", "telewizor", "kocham cię", "będzie", "dzień", "kończ", "chodnik"];
const tally = { right: 0, wrong: 0, missed: 0, fooled: 0, words: 0, others: 0 }, foolers = {};
for (const voice of ["", "+m1", "+m3", "+m5", "+f1", "+f2", "+f3", "+f4", "+f5"]) {
  new Uint8Array(e.memory.buffer, EAR, SIZE).fill(0);
  WORDS.forEach((w, i) => [[150, 50], [165, 58], [135, 45]].forEach(([s, p], n) => { if (!hear(say(w, voice, s, p), .4, .002)) console.log("not heard:", w, voice); e.ear_learn(EAR, i + 1, 0, n); }));
  for (const [s, p, g, n] of [[158, 54, .3, .002], [142, 40, .15, .002], [175, 65, .4, .01], [128, 50, .6, .02], [150, 70, .2, .01]]) {
    hear(new Float32Array(48000), 0, n); // three seconds to get used to the room
    WORDS.forEach((w, i) => { const r = hear(say(w, voice, s, p), g, n); tally.words++; r === i + 2 ? tally.right++ : r < 2 ? tally.missed++ : tally.wrong++; if (process.argv[3]) { const k = e.ear_score(EAR); console.log(voice, w, s, p, n, "->", r, k & 65535, k >>> 16); } });
    for (const w of OTHERS) { const r = hear(say(w, voice, s, p), g, n); tally.others++; if (r > 1) { tally.fooled++; foolers[w + ">" + WORDS[r - 2]] = (foolers[w + ">" + WORDS[r - 2]] || 0) + 1; } }
  }
}
console.log(JSON.stringify(tally), JSON.stringify(foolers));
if (tally.right < tally.words * .75 || tally.wrong > 1 || tally.fooled > tally.others * .1) process.exit(1);
