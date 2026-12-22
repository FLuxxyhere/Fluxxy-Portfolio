#!/bin/bash
# bash room-src/encode.sh <packed png dir>  -> assets/room/*.webp and push-in/out.mp4
set -e; P="$1"; O=assets/room
python - "$P" "$O" <<'PY'
import sys,glob,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def f(p): Image.open(p).save(f"{sys.argv[2]}/{os.path.basename(p)[:-4]}.webp",quality=94,method=5)
list(ThreadPoolExecutor(8).map(f,glob.glob(sys.argv[1]+"/[ab]-*.png")))
PY
V="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; C="-c:v libx264 -preset slow -crf 19 -profile:v high -g 10 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an"
ffmpeg -v error -y -framerate 30 -i "$P/t_%03d.png" -vf "$V" $C "$O/push-in.mp4" &
ffmpeg -v error -y -framerate 30 -i "$P/t_%03d.png" -vf "reverse,$V" $C "$O/push-out.mp4" & wait
ls -la "$O"
