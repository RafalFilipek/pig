#!/bin/sh
# Models Dendi in Blender through Baku (https://github.com/anomalyco/baku), on the processor only.
set -eu
cd "$(dirname "$0")"; mkdir -p out
[ -f out/three.min.js ] || curl -fsS https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js -o out/three.min.js
: "${BLEND:=$PWD/out/dendi.blend}"
BAKU_GPU=false ba --session clay script build.js --root "$PWD" --module_paths "$PWD" --params "{\"blend\":\"$BLEND\"}"
