#!/bin/bash
# join.sh picturesdir sound.wav out.mp4 : pictures + sound -> the finished film
set -e
n=$(ls "$1"/f?????.jpg | wc -l); [ "$n" = 1440 ] || { echo "only $n pictures of 1440"; exit 1; }
ffmpeg -y -v error -framerate 24 -i "$1/f%05d.jpg" -i "$2" -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart "$3"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate -show_entries format=duration,size -of compact "$3"
