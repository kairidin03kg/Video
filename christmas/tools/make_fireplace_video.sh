#!/bin/bash
# Build a long music video from a short AI fireplace clip:
#   stabilize camera drift -> seamless loop with crossfade -> pre-rolled 2-pass encode -> songs (loudnorm, gaps) -> mux.
# Usage: make_fireplace_video.sh WORKDIR CLIP.mp4 OUT.mp4 SONG1 [SONG2 ...]   (songs in play order)
set -e
W=$1; CLIP=$(realpath "$2"); OUT=$(realpath -m "$3"); shift 3
SONGS=(); for s in "$@"; do SONGS+=("$(realpath "$s")"); done; set -- "${SONGS[@]}"
PY=/tmp/claude-0/s/408450374207/scratchpad/venv/bin/python
TOOLS=$(dirname "$(realpath "$0")")
VB=${VB:-1000}; X=${X:-2}
mkdir -p "$W"; cd "$W"
TOOLS=$(realpath "$TOOLS")
if [ "${STAB:-1}" = 1 ]; then $PY "$TOOLS/stabilize.py" "$CLIP" stab.mp4 0.05 | tail -1
else ffmpeg -v error -y -i "$CLIP" -an -vf scale=1920:1080:flags=lanczos -c:v libx264 -crf 12 -preset slow stab.mp4; fi
FPS=$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of csv=p=0 stab.mp4)
NF=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 stab.mp4)
FR=$(python3 -c "a,b='$FPS'.split('/');print(round(int(a)/int(b)))")
XF=$((X*FR)); BODY_END=$((NF-XF)); N=$((NF-XF))          # loop length in frames
ffmpeg -v error -y -i stab.mp4 -filter_complex "[0:v]setsar=1,split=3[a][b][c];\
[a]trim=start_frame=$XF:end_frame=$BODY_END,setpts=PTS-STARTPTS[body];\
[b]trim=start_frame=$BODY_END:end_frame=$NF,setpts=PTS-STARTPTS[tail];\
[c]trim=start_frame=0:end_frame=$XF,setpts=PTS-STARTPTS[head];\
[tail][head]xfade=transition=fade:duration=$X:offset=0[blend];[body][blend]concat=n=2:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -an -c:v libx264 -crf 12 -preset slow -r $FR loopS.mp4
N=$(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 loopS.mp4)
ffmpeg -v error -y -stream_loop 2 -i loopS.mp4 -c copy loopS3.mp4
for p in 1 2; do
  ffmpeg -v error -y -i loopS3.mp4 -c:v libx264 -preset veryslow -tune film -b:v ${VB}k -maxrate $((VB*2))k -bufsize $((VB*4))k \
    -x264-params "keyint=$N:min-keyint=$N:scenecut=0" -force_key_frames "expr:eq(mod(n,$N),0)" -pass $p -passlogfile pS -an \
    $( [ $p = 1 ] && echo "-f mp4 /dev/null" || echo tS3.mp4 )
done
rm -f sS_*.mp4; ffmpeg -v error -y -i tS3.mp4 -c copy -f segment -segment_frames $N,$((2*N)) -reset_timestamps 1 sS_%d.mp4
ffmpeg -hide_banner -stream_loop 2 -i sS_1.mp4 -vf "scale=320:180,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=w.txt" -f null - 2>/dev/null
grep -o 'YAVG=[0-9.]*' w.txt | cut -d= -f2 | awk -v n=$N '{a[NR]=$1; if($1>m)m=$1; s+=$1} END{print "loop frames:",n,"seam:",a[n],"avg:",s/NR,"max:",m}'
# music
rm -f list.txt durs.txt; ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=stereo -t 1.2 -c:a pcm_s16le gap.wav
k=0; tot=$#
for s in "$@"; do k=$((k+1))
  ffmpeg -v error -y -i "$s" -map 0:a:0 -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -ar 48000 -ac 2 -c:a pcm_s16le n$k.wav
  echo "file 'n$k.wav'" >> list.txt; [ $k -lt $tot ] && echo "file 'gap.wav'" >> list.txt
  echo "$(basename "$s") $(ffprobe -v error -show_entries format=duration -of csv=p=0 n$k.wav)" >> durs.txt
done
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c:a pcm_s16le music.wav
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 music.wav)
ffmpeg -v error -y -stream_loop -1 -i sS_1.mp4 -i music.wav -map 0:v -map 1:a -c:v copy \
  -af "afade=t=out:st=$(echo "$D-4"|bc):d=4" -c:a aac -b:a 160k -t $D -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
awk 'BEGIN{t=0}{printf "%02d:%02d %s\n", int(t/60), int(t%60), $1; t+=$2+1.2}' durs.txt
