#!/usr/bin/env bash
# Собирает ролик из озвучки vo.wav в out/. Нужны ffmpeg, python3 с numpy, node с Playwright
# и сервер из корня репозитория: npx http-server . -p 8123 -c-1
# vo.wav получен из vo_raw.wav: python3 tighten.py, затем
#   ffmpeg -i vo_cut.wav -af "atempo=1.05,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000" vo.wav
# words.json: время слов из words.py, начало слова Because поправлено вручную.
set -euo pipefail
cd "$(dirname "$0")"
T=$(mktemp -d); mkdir -p "$T/frames" "$T/ru" out
python3 ru.py "$T/ru"
python3 sound.py & node ru.cjs "$T/ru" & for k in 0 1 2; do node render.cjs $k 3 "$T/frames" & done
wait
[ "$(ls "$T/frames" | wc -l)" = 1122 ] || { echo "отрисованы не все кадры"; exit 1; }
ffmpeg -v error -y -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.2:LRA=9:linear=false,aresample=48000" mix.wav
bash enc.sh "$T/frames" "$T/ru"
ls -la out
