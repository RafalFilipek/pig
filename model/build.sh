#!/bin/sh
# Models Dendi in Blender through Baku (https://github.com/anomalyco/baku), on the processor only.
set -eu
cd "$(dirname "$0")"; mkdir -p out

: "${BLEND:=$PWD/out/dendi.blend}"
BAKU_GPU=false ba --session dendi script build.js --root "$PWD" --module_paths "$PWD" --params "{\"blend\":\"$BLEND\"}"
node pack.mjs
