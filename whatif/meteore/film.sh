#!/bin/bash
# meteore/film.sh workdir part... : each part, with the shots drawn again put back in their place (workdir/rN/%04d.jpg), at the size of the finished film -> workdir/eN.mp4
# meteore/film.sh workdir join out.mp4 [parts, all by default] : the parts one after the other with workdir/mix.wav
W=$1;shift
if [ "$1" = join ];then o=$2;shift 2;L=${*:-1 2 3 4 5 6 7 8};: > "$W/l$$.txt";for c in $L;do echo "file 'e$c.mp4'" >> "$W/l$$.txt";done
 a=$(python3 -c "import json;print(json.load(open('$(dirname "$0")/voix.json'))['ch']['${L%% *}'])");ffmpeg -v error -y -f concat -safe 0 -i "$W/l$$.txt" -ss "$a" -i "$W/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$o";rm "$W/l$$.txt";ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames -of default=nw=1 "$o";exit;fi
for c in "$@";do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$W/p$c.mp4")
 python3 - "$W" $c > "$W/f$c.args" <<'P'
import os,sys,glob
W,c=sys.argv[1:];f=sorted(int(os.path.basename(x)[:-4]) for x in glob.glob(f'{W}/r{c}/*.jpg'));R=[]
for i in f:
    if R and i==R[-1][1]+1:R[-1][1]=i
    else:R.append([i,i])
I=[];F=['[0:v]null[v0]']
for k,(a,b) in enumerate(R):I+=['-framerate','30','-start_number',str(a),'-t',f'{(b-a+1)/30:.5f}','-i',f'{W}/r{c}/%04d.jpg'];F.append(f"[{k+1}:v]scale=in_range=pc:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS+{a}/30/TB[x{k}];[v{k}][x{k}]overlay=eof_action=pass:enable='between(t,{(a-.5)/30:.4f},{(b+.5)/30:.4f})'[v{k+1}]")
print('\n'.join(I+['-filter_complex',';'.join(F),'-map',f'[v{len(R)}]']))
P
 mapfile -t A < "$W/f$c.args"
 ffmpeg -v error -y -i "$W/p$c.mp4" "${A[@]}" -frames:v $n -c:v libx264 -preset ${X264:-medium} -tune animation -crf ${CRF:-21} -g 60 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -video_track_timescale 15360 "$W/e$c.mp4" || exit 1
 echo "part $c: $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$W/e$c.mp4") of $n frames, $(($(stat -c %s "$W/e$c.mp4")/1000000)) MB";done
