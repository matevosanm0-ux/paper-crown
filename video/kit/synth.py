"""Общие инструменты и сведение для роликов. Всё синтезируется здесь, чужих записей нет. Звуки нарочно мягкие: без гудков, ударов и треска.

В выпуске: from synth import *; mus, sfx = start(32.5); put(mus, 1.0, mar('C5'), .3); finish('vo.wav')
"""
import numpy as np, wave, subprocess
SR = 48000; rng = np.random.default_rng(7); BUS = {}
NOTE = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
f = lambda n: 440 * 2 ** ((NOTE[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR

def start(dur):
    n = int(dur * SR); BUS.update(n=n, dur=dur, mus=np.zeros((n + SR * 3, 2)), sfx=np.zeros((n + SR * 3, 2))); return BUS['mus'], BUS['sfx']
def put(bus, t, x, g=1, pan=0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, len(bus) - i)]; bus[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.2; bus[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.2
def ease(x, a=.003, r=.02):
    n = int(a * SR); m = int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def glide(h, k=None): return 2 * np.pi * np.cumsum(h) / SR  # фаза по кривой частоты

# ---------- музыка ----------
def pizz(n, d=.55): t = T(d); h = f(n); return ease(sum(np.sin(2 * np.pi * h * k * (1 + .0004 * k * k) * t + k) * np.exp(-t * (5 + 3.2 * k)) / k ** 1.15 for k in range(1, 10)) * .5)
def mar(n, d=.8): t = T(d); h = f(n); return ease(np.sin(2 * np.pi * h * t) * np.exp(-t * 6) + .3 * np.sin(2 * np.pi * h * 3.93 * t) * np.exp(-t * 19) + .1 * np.sin(2 * np.pi * h * 9.5 * t) * np.exp(-t * 45), .001)
def glock(n, d=1.4): t = T(d); h = f(n); return ease(np.sin(2 * np.pi * h * t) * np.exp(-t * 3.4) + .4 * np.sin(2 * np.pi * h * 2.76 * t) * np.exp(-t * 8) + .18 * np.sin(2 * np.pi * h * 5.4 * t) * np.exp(-t * 16), .001)
def bass(n, d=.5): t = T(d); h = f(n); return ease((np.sin(2 * np.pi * h * t) + .35 * np.sin(4 * np.pi * h * t) + .12 * np.sin(6 * np.pi * h * t)) * np.exp(-t * 4.5), .004)
def pad(ns, d, trem=0, a=.4, bright=5):
    t = T(d); x = np.zeros(len(t))
    for n in ns:
        for det in (-.003, 0, .0035): x += sum(np.sin(2 * np.pi * f(n) * (1 + det) * k * t + k * det * 900) / k ** 1.5 for k in range(1, bright + 1))
    x *= np.minimum(1, t / a) * np.minimum(1, (d - t) / .25)
    if trem: x *= .62 + .38 * np.sin(2 * np.pi * trem * t)
    return x / len(ns) / 3
def ghost(seq, vib=.011, rate=5.6):  # «голос» тени: одна скользящая нота; seq = [(время, нота, громкость), ...]
    ts = [s[0] for s in seq]; t = T(ts[-1] - ts[0]); q = t + ts[0]
    h = np.exp(np.interp(q, ts, [np.log(f(s[1])) for s in seq])); g = np.interp(q, ts, [s[2] for s in seq])
    ph = glide(h * (1 + vib * np.sin(2 * np.pi * rate * t) * np.minimum(1, t / .25))); return ease((np.sin(ph) + .16 * np.sin(2 * ph) + .07 * np.sin(3 * ph)) * g, .02, .06)

# ---------- ударные и шумы ----------
def noise(d, lo, hi):
    n = int(d * SR); X = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / SR); X *= 1 / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4); x = np.fft.irfft(X, n); return x / np.abs(x).max()
def shk(): return noise(.07, 5000, 14000) * np.exp(-T(.07) * 60)
def tick(h=1800): t = T(.09); return ease(np.sin(2 * np.pi * h * t) * np.exp(-t * 75) + .5 * np.sin(2 * np.pi * h * 1.5 * t) * np.exp(-t * 110), .0005, .01)
def wood(h=210): t = T(.2); return ease(np.sin(2 * np.pi * h * t) * np.exp(-t * 30) + .6 * np.sin(2 * np.pi * h * 2.4 * t) * np.exp(-t * 50), .0008) + .35 * noise(.2, 400, 3500) * np.exp(-t * 90)
def whoosh(d=.4, up=1): t = T(d); return noise(d, 400, 3500) * np.sin(np.pi * (t / d) ** (1.8 if up else .6)) ** 2
def pop(h=520): t = T(.14); return ease(np.sin(2 * np.pi * (h * t + h * 2.2 * t * t)) * np.exp(-t * 24), .001)

def poof(d=.5): t = T(d); return ease(noise(d, 250, 2600) * np.exp(-t * 9) * np.minimum(1, t / .012) + .55 * np.sin(glide(190 * np.exp(-t * 9) + 55)) * np.exp(-t * 12), .002, .08)

# ---------- аккомпанемент ----------
# спокойный шаг на четыре доли с доли n: бас на первую и третью, щипок на вторую и четвёртую; b — длина доли в секундах
WALK = {'Am': ('A2', 'E2', ['A3', 'C4', 'E4']), 'E7': ('E2', 'B2', ['Ab3', 'B3', 'D4']), 'Dm': ('D3', 'A2', ['A3', 'D4', 'F4']), 'F': ('F2', 'C3', ['A3', 'C4', 'F4']), 'C': ('C3', 'G2', ['G3', 'C4', 'E4']), 'G7': ('G2', 'D3', ['G3', 'B3', 'F4'])}
def walk(b, n, c, g=1, sh=1):
    m = BUS['mus']; r, q, ns = WALK[c]; put(m, n * b, bass(r, .55), .3 * g); put(m, (n + 2) * b, bass(q, .5), .24 * g)
    for k in (1, 3):
        for j, x in enumerate(ns): put(m, (n + k) * b, pizz(x, .32), .1 * g, -.3 + .3 * j)
    for i in range(8 * sh): put(m, (n + i / 2) * b, shk(), g * (.05 if i % 2 else .08), .4)
def tune(b, n, seq, ins=None, g=.17, pan=-.1):  # мелодия: [(доля от начала, нота), ...]
    for k, x in seq: put(BUS['mus'], (n + k) * b, (ins or mar)(x), g, pan)
def arp(ns, t, step, g, bus='sfx', ins=glock):
    for i, n in enumerate(ns): put(BUS[bus], t + i * step, ins(n), g, -.5 + i / max(1, len(ns) - 1))

# ---------- сведение ----------
def rev(x, g):
    n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7.5)[:, None]; L = 2 ** max(21, int(np.ceil(np.log2(len(x) + n)))); y = np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(x)]; return x + y * g / np.sqrt(n) * 3
def tame(x, th): p = np.abs(x).max(1); return x * np.where(p > th, (th + (p - th) * .3) / np.maximum(p, 1e-9), 1)[:, None]
def save(p, x): w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def finish(voice='vo.wav', out='mix_raw.wav', boost=()):  # музыка и эффекты уступают голосу; хвост эха с конца переносится в начало, чтобы повтор был слитным
    N = BUS['n']; wrap = lambda x: x[:N] + np.pad(x[N:], ((0, max(0, 2 * N - len(x))), (0, 0)))[:N]
    mus = wrap(rev(BUS['mus'], .16)); sfx = wrap(rev(BUS['sfx'], .10))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; v = np.frombuffer(raw, np.float32).astype(float); v = np.pad(v, (0, max(0, N - len(v))))[:N]
    for a, z, g in boost: q = np.arange(N) / SR; v = v * (1 + (g - 1) * np.clip(np.minimum(q - a, z - q) / .03, 0, 1))  # поднять тихое слово
    b = int(.02 * SR); env = np.sqrt(np.convolve(v ** 2, np.ones(b) / b, 'same')); h = np.hanning(int(.22 * SR)); k = np.convolve((env > .02).astype(float), h / h.sum(), 'same')
    m = tame(mus, .5) * (1 - .52 * np.clip(k * 1.3, 0, 1))[:, None] * .62; s = tame(sfx, .6) * (1 - .3 * np.clip(k * 1.3, 0, 1))[:, None] * .62; mix = v[:, None] * 1.5 + m + s
    pk = np.abs(mix).max(); save(out, mix / pk * .95); rms = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); sp = k > .5
    print('пик', round(pk, 2), '| голос', rms(v[sp] * 1.5), 'музыка под голосом', rms(m[sp]), 'эффекты под голосом', rms(s[sp]))
    return v, m, s
