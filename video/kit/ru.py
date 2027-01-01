"""ru.py <выпуск> <папка>: из ru.txt (строки «английский|русский») делает ru.json, субтитры .srt и фильтр для превью."""
import json, sys
ep, R = sys.argv[1:3]; G = [l.rstrip('\n').split('|') for l in open(f'{ep}/ru.txt', encoding='utf-8') if l.strip()]
w = json.load(open(f'{ep}/voice.json'))['words']; n = 0; o = []
for en, ru in G: c = len(en.split()); o.append([ru, w[n][1], w[n + c - 1][2]]); n += c
assert n == len(w), f'слов в ru.txt {n}, в озвучке {len(w)}'
for i, x in enumerate(o): x[2] = round(min(x[2] + .5, o[i + 1][1] if i + 1 < len(o) else x[2] + .5), 2)
json.dump(o, open(f'{ep}/ru.json', 'w'), ensure_ascii=False)
ts = lambda t: f'{int(t//3600):02}:{int(t%3600//60):02}:{int(t%60):02},{int(round(t%1*1000))%1000:03}'
open(f'{ep}/out/paper-crown-{ep}-ru.srt', 'w', encoding='utf-8').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(b)}\n{r}\n' for i, (r, a, b) in enumerate(o)))
f = '[0:v]null[v0];' + ''.join(f"[v{i}][{i+2}:v]overlay=-40:1560:enable='between(t,{a},{b-.01:.2f})'[v{i+1}];" for i, (r, a, b) in enumerate(o))
open(R + '/f.txt', 'w').write(f + f'[v{len(o)}]scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p[vo]'); print('русских строк', len(o))
