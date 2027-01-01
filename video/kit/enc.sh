# enc.sh <выпуск> <рабочая папка>: кадры и звук -> ролик для YouTube, ролик для TikTok и превью с русским текстом
EP=$1; T=$2; D=$(python3 -c "print($(cat "$T/n")/30)"); O="$EP/out/paper-crown-$EP"
V="-pix_fmt yuv420p -c:v libx264 -movflags +faststart -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -t $D -threads 2"
one() { ffmpeg -v error -y -framerate 30 -i "$T/$1/%04d.jpg" -i "$EP/mix.wav" -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" $V -preset medium -crf 17 "$O-$2.mp4"; }
one frames en & A=$!; one tt tiktok & C=$!
ffmpeg -v error -y -framerate 30 -i "$T/frames/%04d.jpg" -i "$EP/mix.wav" $(for i in "$T"/ru/*.png; do echo "-loop 1 -framerate 30 -t $D -i $i"; done) -filter_complex_script "$T/ru/f.txt" -map "[vo]" -map 1:a $V -preset fast -crf 22 "$O-ru-preview.mp4" & B=$!
wait $A && wait $B && wait $C
