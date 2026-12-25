#!/bin/sh
# One page test on a fresh copy of out/ with a pretend microphone: tools/run.sh node play.mjs 390,844,phone
# CHROME is the browser to use, CHROME_FLAGS more flags for it (a container needs --no-sandbox).
set -eu
cd "$(dirname "$0")"; rm -rf site; cp -r ../out site; cp -r words mic.js site/; mkdir -p shots
sed -i 's#<script src="core.js">#<script src="mic.js"></script>&#' site/index.html
ffmpeg -v error -y -i ../web/clips/idle_ladybird.mp3 -ar 16000 -ac 1 site/words/odd.wav
python3 -m http.server 8138 --bind 127.0.0.1 --directory site >/dev/null 2>&1 & P=$!; trap 'kill $P' EXIT; sleep .4; "$@"
