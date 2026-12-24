#!/bin/sh
# One clip from shot.js's frames: sh docs/concepts/burst/join.sh <frames dir> <out.mp4>. Real speed (30 a second), then the burst at a quarter of it.
T="drawtext=fontsize=22:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=8:x=w-tw-20:y=20:text"
ffmpeg -v error -y -framerate 30 -i "$1/f%03d.png" -filter_complex "[0]split=2[a][b];[a]select='lt(n,14)+gte(n,114)+between(n,14,113)*not(mod(n-14,4))',setpts=N/30/TB,$T='real speed'[r];[b]select='between(n,8,113)',setpts=N/30/TB,$T='slow'[s];[r][s]concat=n=2[v]" -map "[v]" -r 30 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -an -movflags +faststart "$2"
