#!/bin/sh
# Builds only the simulator: out/index.html. Needs Blood 0.0.23 and a clang and wasm-ld for WebAssembly
# (WASI=/path/to/wasi-sdk, or WASI=/usr for the system's own).
set -eu
cd "$(dirname "$0")/.."
export WASI="${WASI:-/usr}"
mkdir -p out
BLOOD_CPU=-mno-simd128 BLOOD_CC="$WASI/bin/clang" BLOOD_WASM_LD="$PWD/mcu/wasm-ld.sh" \
  "${BLOOD:-blood}" build pig --target wasm32-unknown-unknown --emit cdylib -o out/pig.wasm
node -e 'const fs=require("fs"),b=f=>fs.readFileSync(f).toString("base64");fs.writeFileSync("out/core.js","window.DENDI="+JSON.stringify({wasm:b("out/pig.wasm"),trees:b("data/facefinder")})+";\n")'
rm -rf out/clips out/pics; cp -r web/pics out/; mkdir -p out/clips; cp web/clips/*.mp3 web/clips/manifest.json out/clips/
cp -r web/index.html web/app.js web/dendi.js web/dendi.glb web/land.js web/scene.js web/glove.js web/touch.js web/dendi3d.js web/pics.js web/voice.js web/sound.js web/clay.js web/surprises.js web/hand out/
echo "simulator:  out/index.html"
