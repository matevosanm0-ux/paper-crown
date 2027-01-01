#!/usr/bin/env bash
# bash build.sh 02 : собирает выпуск из озвучки <выпуск>/vo.wav в <выпуск>/out/: -en для YouTube, -tiktok для TikTok, -ru-preview с русским переводом.
# Нужны ffmpeg, python3 с numpy и node с Playwright.
# Озвучка: kit/voice.py собирает vo.wav и voice.json (время фраз и слов, движения ртов) из дублей по разметке <выпуск>/lines.json.
set -euo pipefail
cd "$(dirname "$0")"; EP=${1:?укажи выпуск, например: bash build.sh 02}
. kit/serve.sh
T=$(mktemp -d); mkdir -p "$T/frames" "$T/tt" "$T/ru" "$EP/out"
python3 kit/ru.py "$EP" "$T/ru"
P=(); (cd "$EP" && OPENBLAS_NUM_THREADS=1 python3 sound.py) & P+=($!); node kit/ru.cjs "$EP" "$T/ru" & P+=($!)
for k in 0 1 2; do node kit/render.cjs "$EP" $k 3 "$T/frames" & P+=($!); done; node kit/render.cjs "$EP" 0 1 "$T/tt" tt & P+=($!)
for p in "${P[@]}"; do wait "$p"; done
[ "$(ls "$T/frames" | wc -l)" = "$(cat "$T/n")" ] || { echo "отрисованы не все кадры"; exit 1; }
cp -ln "$T/frames/"*.jpg "$T/tt/" # остальные кадры у версий общие
ffmpeg -v error -y -i "$EP/mix_raw.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=9:linear=false,aresample=48000" "$EP/mix.wav"
bash kit/enc.sh "$EP" "$T"
ls -la "$EP/out"
