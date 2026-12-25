#!/bin/sh
# Her own lines as 16 kHz wav for the ear tests (cl16/ is not kept in git).
cd "$(dirname "$0")"; mkdir -p cl16; for f in ../web/clips/*.mp3; do ffmpeg -v error -y -i "$f" -ar 16000 -ac 1 -c:a pcm_s16le "cl16/$(basename "$f" .mp3).wav"; done
