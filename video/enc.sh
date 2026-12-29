F=$1; R=$2; V="-pix_fmt yuv420p -c:v libx264 -movflags +faststart -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -t 37.4 -threads 2"
ffmpeg -v error -y -framerate 30 -i $F/%04d.jpg -i mix.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" $V -preset medium -crf 17 out/pip-01-en.mp4 &
ffmpeg -v error -y -framerate 30 -i $F/%04d.jpg -i mix.wav $(for i in $(seq -w 0 20); do echo "-loop 1 -framerate 30 -t 38 -i $R/$i.png"; done) -filter_complex_script $R/f.txt -map "[vo]" -map 1:a $V -preset fast -crf 22 out/pip-01-ru-preview.mp4 &
wait
