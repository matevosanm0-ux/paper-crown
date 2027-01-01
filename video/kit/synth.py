"""Общие инструменты и сведение для роликов. Всё синтезируется здесь, чужих записей нет.

В выпуске: from synth import *; mus, sfx = start(32.5); put(mus, 1.0, mar('C5'), .3); finish('vo.wav')
"""
import numpy as np, wave, subprocess
SR = 48000; rng = np.random.default_rng(7); BUS = {}
NOTE = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
f = lambda n: 440 * 2 ** ((NOTE[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR

def start(dur):
    n = int(dur * SR); BUS.update(n=n, dur=dur, mus=np.zeros((n + SR * 3, 2)), sfx=np.zeros((n + SR * 3, 2))); return BUS['mus'], BUS['sfx']
def within(a=0, i=0, r=1): BUS['map'] = a, i, r  # дальше время идёт внутри сцены: в ролике она начинается на секунде a, её своё время считается с i и бежит в r раз быстрее
def put(bus, t, x, g=1, pan=0):
    a, i, r = BUS.get('map', (0, 0, 1)); i = int((a + (t - i) / r) * SR)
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
def brass(n, d, bend=0):
    t = T(d); ph = glide(f(n) * (1 + bend * (t / d) ** 2) * (1 + .006 * np.sin(2 * np.pi * 5.5 * t)))
    return ease(sum(np.sin(ph * k) / k ** 1.1 * (1 - np.exp(-t * (26 / k))) for k in range(1, 8)) * .35, .02, .09)
def ghost(seq, vib=.011, rate=5.6):  # «голос» тени: одна скользящая нота; seq = [(время, нота, громкость), ...]
    ts = [s[0] for s in seq]; t = T(ts[-1] - ts[0]); q = t + ts[0]
    h = np.exp(np.interp(q, ts, [np.log(f(s[1])) for s in seq])); g = np.interp(q, ts, [s[2] for s in seq])
    ph = glide(h * (1 + vib * np.sin(2 * np.pi * rate * t) * np.minimum(1, t / .25))); return ease((np.sin(ph) + .16 * np.sin(2 * ph) + .07 * np.sin(3 * ph)) * g, .02, .06)

# ---------- ударные и шумы ----------
def noise(d, lo, hi):
    n = int(d * SR); X = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / SR); X *= 1 / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4); x = np.fft.irfft(X, n); return x / np.abs(x).max()
def kick(): t = T(.32); return ease(np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)) * .55)) * np.exp(-t * 11), .001)
def snap(): return noise(.13, 1500, 7000) * np.exp(-T(.13) * 42)
def shk(): return noise(.07, 5000, 14000) * np.exp(-T(.07) * 60)
def tick(h=1800): t = T(.09); return ease(np.sin(2 * np.pi * h * t) * np.exp(-t * 75) + .5 * np.sin(2 * np.pi * h * 1.5 * t) * np.exp(-t * 110), .0005, .01)
def wood(h=210): t = T(.2); return ease(np.sin(2 * np.pi * h * t) * np.exp(-t * 30) + .6 * np.sin(2 * np.pi * h * 2.4 * t) * np.exp(-t * 50), .0008) + .35 * noise(.2, 400, 3500) * np.exp(-t * 90)
def whoosh(d=.4, up=1): t = T(d); return noise(d, 400, 3500) * np.sin(np.pi * (t / d) ** (1.8 if up else .6)) ** 2
def boom(d=1.3): t = T(d); return ease(np.sin(2 * np.pi * (38 * t + 16 * (1 - np.exp(-t * 9)) * .6)) * np.exp(-t * 3.2) + .3 * noise(d, 40, 300) * np.exp(-t * 7), .001)
def pop(h=520): t = T(.14); return ease(np.sin(2 * np.pi * (h * t + h * 2.2 * t * t)) * np.exp(-t * 24), .001)

# ---------- мультяшные звуки ----------
def boing(h=170, d=.5): t = T(d); return ease(np.sin(glide(h * (1 + .9 * t / d) * (1 + .22 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 5)))) * np.exp(-t * 6.5) * (1 + .4 * np.sin(2 * np.pi * 17 * t)), .004, .05)
def poof(d=.5): t = T(d); return ease(noise(d, 250, 2600) * np.exp(-t * 9) * np.minimum(1, t / .012) + .55 * np.sin(glide(190 * np.exp(-t * 9) + 55)) * np.exp(-t * 12), .002, .08)
def zap(d=.24, h0=420, h1=1700): t = T(d); ph = glide(h0 * (h1 / h0) ** (t / d)); return ease((np.sin(ph + 1.6 * np.sin(ph * 2.01)) * .6 + .25 * noise(d, 3000, 9000)) * np.sin(np.pi * (t / d) ** .55) ** .7, .004, .05)
def hum(d, h=196): t = T(d); return ease(sum(np.sin(2 * np.pi * h * k * t + k) / k for k in (1, 2, 3, 5)) * (.75 + .25 * np.sin(2 * np.pi * 21 * t)) * .4, .03, .08)
def clang(h=620, d=.9): t = T(d); return ease(sum(a * np.sin(2 * np.pi * h * r * t) * np.exp(-t * q) for r, a, q in ((1, 1, 6), (2.32, .6, 9), (3.85, .4, 13), (5.27, .25, 19))) * .5 + .3 * noise(d, 2000, 8000) * np.exp(-t * 40), .0008)
def sizzle(d): n = int(d * SR); return noise(d, 3200, 11000) * np.repeat(rng.random(n // 420 + 1), 420)[:n] * np.sin(np.pi * T(d) / d) ** .4
def slidew(d, h0, h1): t = T(d); ph = glide(h0 * (h1 / h0) ** (t / d) * (1 + .012 * np.sin(2 * np.pi * 7 * t))); return ease(np.sin(ph) + .12 * np.sin(2 * ph) + .05 * noise(d, 900, 4000), .02, .05) * .6
def buzz(d=.24, h=118): t = T(d); return ease(sum(np.sin(2 * np.pi * h * q * k * t) / k for k in range(1, 9) for q in (1, 1.06)) * .3, .006, .03)
def scratch(src, at, d=.34, w=.11):  # пластинку дёрнули рукой: кусок музыки туда и обратно
    t = T(d); p = at + w * np.sin(2 * np.pi * 1.5 * t / d) * (1 - .35 * t / d); m = src.mean(1); return ease(np.interp(p * SR, np.arange(len(m)), m) * (.4 + .6 * np.abs(np.cos(2 * np.pi * 1.5 * t / d))), .004, .03) + .12 * noise(d, 1200, 6000) * np.abs(np.cos(2 * np.pi * 1.5 * t / d)) ** 2
def rewind(a, b, t0, d, g=.55):  # звук отрезка a..b задом наперёд
    m, s = BUS['mus'], BUS['sfx']; seg = (m + s)[int(a * SR):int(b * SR)][::-1].copy(); idx = np.linspace(0, len(seg) - 1, int(d * SR)); rv = np.stack([np.interp(idx, np.arange(len(seg)), seg[:, c]) for c in (0, 1)], 1)
    e = np.minimum(1, np.minimum(np.arange(len(rv)), len(rv) - np.arange(len(rv))) / (.03 * SR))[:, None]; i = int(t0 * SR); m[i:i + len(rv)] *= .25; s[i:i + len(rv)] += rv * e * g
    t = T(d - .02); put(s, t0, ease(np.sin(2 * np.pi * (500 * t + 900 * t * t)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 22 * t))), .02, .05), .06)

# ---------- аккомпанемент ----------
C = {'C': ['E4', 'G4', 'C5'], 'F': ['F4', 'A4', 'C5'], 'G': ['D4', 'G4', 'B4'], 'Am': ['E4', 'A4', 'C5'], 'Dm': ['F4', 'A4', 'D5'], 'G7': ['F4', 'G4', 'B4'], 'E7': ['E4', 'Ab4', 'D5'], 'Gs': ['F4', 'G4', 'C5']}
R = {'C': ('C3', 'G2'), 'F': ('F2', 'C3'), 'G': ('G2', 'D3'), 'Am': ('A2', 'E3'), 'Dm': ('D3', 'A2'), 'G7': ('G2', 'D3'), 'E7': ('E2', 'B2'), 'Gs': ('G2', 'D3')}
def oom(t0, chs, beat=.5, g=.3, drums=0, bars=2):
    m = BUS['mus']
    for i, c in enumerate(chs):
        for b in range(bars):
            t = t0 + (i * bars + b) * beat; put(m, t, bass(R[c][b % 2]), g * 1.15)
            for j, n in enumerate(C[c]): put(m, t + beat / 2, pizz(n, .3), g * .42, -.35 + .35 * j)
            if drums: put(m, t, kick(), g * 1.2 * drums); put(m, t + beat / 2, snap(), g * .5 * drums, .2)
            for s in range(4): put(m, t + s * beat / 4, shk(), g * (.10 if s % 2 else .17), .45)
def mel(seq, ins=mar, g=.24, pan=0):
    for t, n in seq: put(BUS['mus'], t, ins(n), g, pan)
def chord(ns, t, ins, g, d=None):
    for j, n in enumerate(ns): put(BUS['mus'], t, ins(n, d) if d else ins(n), g, -.4 + .8 * j / max(1, len(ns) - 1))
def arp(ns, t, step, g, bus='sfx', ins=glock):
    for i, n in enumerate(ns): put(BUS[bus], t + i * step, ins(n), g, -.5 + i / max(1, len(ns) - 1))

# ---------- сведение ----------
def rev(x, g):
    n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7.5)[:, None]; L = 2 ** 21; y = np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(x)]; return x + y * g / np.sqrt(n) * 3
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
