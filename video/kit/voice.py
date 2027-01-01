"""python3 kit/voice.py <выпуск>: ставит записанные фразы на свои места.
Берёт <выпуск>/lines.json: длина ролика и фразы {id, who, text, file, cut: [с, по], at: секунда в ролике, tempo}.
Пишет vo.wav и voice.json: T (начало и конец каждой фразы по id), words (слова для субтитров), mouth (когда герой открывает рот).
Сцены и звук берут время фраз из voice.json, поэтому сдвинуть фразу можно в одном месте."""
import json, os, subprocess, sys, re, wave, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', sys.argv[1]))
SR = 48000; J = json.load(open('lines.json', encoding='utf-8')); DUR = J['dur']; L = J['lines']
def cut(f, a, b, tempo):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={tempo},highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120', '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(x, np.float32).copy(); n = int(.012 * SR); r = np.linspace(0, 1, n); x[:n] *= r; x[-n:] *= r[::-1]
    # громкость всех фраз одна: меряем без низов и без пауз, как слышит ухо
    q = np.fft.rfftfreq(len(x), 1 / SR); k = np.fft.irfft(np.fft.rfft(x) * q ** 2 / (q ** 2 + 300 ** 2), len(x)); k = k[:len(k) // 2400 * 2400].reshape(-1, 2400); e = (k ** 2).mean(1); return x * .075 / np.sqrt(e[e > .1 * e.mean()].mean())
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4); norm = lambda z: re.sub(r'[^a-z]', '', z.lower())
Y = np.zeros(int(DUR * SR)); W = []; T = {}; M = {}; end = 0
for l in L:
    t, w = l['at'], l['text'].split(); x = cut(l['file'], *l['cut'], l.get('tempo', 1)) * l.get('gain', 1); d = len(x) / SR; i = int(t * SR)
    if t < end - .02: print('  наезд:', l['text'], 'на', round(end - t, 2))
    end = t + d; Y[i:i + len(x)] += x[:len(Y) - i]; T[l['id']] = [t, round(end, 2)]
    q = np.concatenate([np.zeros(6400), np.interp(np.arange(0, len(x), 3), np.arange(len(x)), x), np.zeros(6400)]).astype(np.float32); s, _ = m.transcribe(q, word_timestamps=True, vad_filter=False, initial_prompt=l['text'])
    h = [(z.word.strip(), z.start - .4, z.end - .4) for g in s for z in g.words]; ok = [norm(z[0]) for z in h] == [norm(z) for z in w]
    if not ok: print('   услышано:', ' '.join(z[0] for z in h)); e = np.cumsum([0] + [len(z) + 1 for z in w]) / sum(len(z) + 1 for z in w) * d; h = [(z, e[j], e[j + 1]) for j, z in enumerate(w)]
    print(f'{t:6.2f}-{end:5.2f} {len(w) / d:4.1f} сл/с', l['who'][:4], l['text'], '' if ok else '  (слова разложены по длине)'); W += [[z, round(t + max(0, h[j][1]), 2), round(t + min(d, h[j][2]), 2)] for j, z in enumerate(w)]
    if l['who'] != 'narrator':
        r = M.setdefault(l['who'], [])
        for k in range(int(t * 30), int(end * 30) + 1):
            p = x[max(0, int((k / 30 - t) * SR)):int(((k + 1) / 30 - t) * SR)]
            if len(p) and np.sqrt((p ** 2).mean()) > .045: r.append(k)
for j in range(1, len(W)): W[j][1] = max(W[j][1], W[j - 1][1] + .01)
Y = Y / np.abs(Y).max() * .8; w = wave.open('vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((Y * 32767).astype('<i2').tobytes()); w.close()
json.dump({'dur': DUR, 'T': T, 'mouth': M, 'words': W}, open('voice.json', 'w')); say = sum(b - a for a, b in T.values())
print(f'слов {len(W)}, ролик {DUR} с: {len(W) / DUR:.2f} слова в секунду, речь занимает {100 * say / DUR:.0f}%'); win = max((sum(a <= z[1] < a + 4 for z in W) / 4, a) for a in np.arange(0, DUR - 4, .5)); print(f'самые плотные 4 секунды: {win[0]:.2f} слова в секунду с {win[1]} с')
