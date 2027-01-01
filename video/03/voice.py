"""Голоса ролика 3: режет записи на фразы, ставит каждую в своё время, делает vo.wav, words.json и рты героев (mouth.json).
Записи: n_raw.wav (рассказчик, Charon, лучшие фразы из двух дублей), c_raw.wav и t_raw.wav (ладья Puck и король Algenib), сделаны tools/tts.py."""
import json, subprocess, sys, re, wave, numpy as np
SR = 48000; CUT = {n: a for n, a, *_ in json.load(open('cuts.json'))}; DUR = CUT['run'] + 3.5; RAW = {'n': 'n_raw.wav', 'c': 'c_raw.wav', 't': 't_raw.wav'}
# кто говорит, слова, запись, начало и конец куска в ней, когда звучит (сцена+секунды), во сколько раз быстрее
when = lambda t: CUT[t.split('+')[0]] + float(t.split('+')[1])
L = json.load(open('lines.json', encoding='utf-8'))
def cut(f, a, b, tempo, gain, eq=''):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={tempo},highpass=f=70,{eq}acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120', '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(x, np.float32).copy(); n = int(.006 * SR); r = np.linspace(0, 1, n); x[:n] *= r; x[-n:] *= r[::-1]
    v = x[np.abs(x) > .02]; return x * gain * .11 / np.sqrt((v ** 2).mean())
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
Y = np.zeros(int(DUR * SR)); W = []; M = {'rook': [0] * int(DUR * 30 + 1), 'king': [0] * int(DUR * 30 + 1)}; end = 0
for who, text, f, a, b, t, tempo in L:
    t = when(t); x = cut(RAW[f], a, b, tempo, 1 if who == 'narrator' else 1.12, 'equalizer=f=4200:t=q:w=1.1:g=-4,' if who == 'rook' else '');  # у ладьи убираем резкость
    i = int(t * SR); d = len(x) / SR
    if t < end - .02: print('  наезд:', text, 'на', round(end - t, 2))
    end = t + d; Y[i:i + len(x)] += x[:len(Y) - i]; w = text.split()
    q = np.concatenate([np.zeros(6400), np.interp(np.arange(0, len(x), 3), np.arange(len(x)), x), np.zeros(6400)]).astype(np.float32); s, _ = m.transcribe(q, word_timestamps=True, vad_filter=False, initial_prompt=text)
    h = [(z.word.strip(), z.start - .4, z.end - .4) for g in s for z in g.words]; norm = lambda z: re.sub(r'[^a-z]', '', z.lower()); ok = [norm(z[0]) for z in h] == [norm(z) for z in w]
    if not ok: e = np.cumsum([0] + [len(z) + 1 for z in w]) / sum(len(z) + 1 for z in w) * d; h = [(z, e[j], e[j + 1]) for j, z in enumerate(w)]
    print(f'{t:6.2f}-{t + d:5.2f}', who[:4], text, '' if ok else '  (слова разложены по длине)'); W += [[z, round(t + max(0, h[j][1]), 2), round(t + min(d, h[j][2]), 2)] for j, z in enumerate(w)]
    if who in M:
        for k in range(int(t * 30), min(len(M[who]), int((t + d) * 30) + 1)):
            p = x[max(0, int((k / 30 - t) * SR)):int(((k + 1) / 30 - t) * SR)]; M[who][k] = int(len(p) > 0 and np.sqrt((p ** 2).mean()) > .045)
for j in range(1, len(W)): W[j][1] = max(W[j][1], W[j - 1][1] + .01)
Y = Y / np.abs(Y).max() * .8; w = wave.open('vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((Y * 32767).astype('<i2').tobytes()); w.close()
json.dump(W, open('words.json', 'w')); json.dump(M, open('mouth.json', 'w')); print('слов', len(W))
