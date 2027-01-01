"""Ролик 3. Погоня — быстрый галоп в ля миноре, шаг погони 1,25 секунды = четыре доли. Ладья приземляется на сильную долю.
В конце галоп доходит до ми-септаккорда и разрешается в первый такт ролика, поэтому повтор не слышно."""
import sys, json; sys.path.insert(0, '../kit')
from synth import *
CUT = {n: m for n, *m in json.load(open('cuts.json'))}; scene = lambda n: within(*CUT[n])  # время ниже своё у каждой сцены, как в scene.js
DUR, T0, Q = 26, 23.5, .3125  # Q — доля галопа
mus, sfx = start(CUT['run'][0] + 3.5)
def hit(t, g=1): put(sfx, t, boom(1.2), .8 * g); put(sfx, t, noise(.4, 200, 4000) * np.exp(-T(.4) * 12), .24 * g)
def zapline(t, d=.3): put(sfx, t, zap(d, 300, 1300), .26, -.3); put(sfx, t + d, hum(.5, 165), .1, .2)
def roll(a, b, g=.2):
    n = int((b - a) / .0625)
    for i in range(n): put(mus, a + i * .0625, snap(), g * (.25 + .75 * i / n), .15 * (-1) ** i)
def rook(t, g=1): put(sfx, t - .25, boing(185, .42), .25 * g, .2); put(sfx, t, wood(92), .75 * g, .15); put(sfx, t, boom(.5), .42 * g); put(sfx, t + .01, pop(430), .16 * g, .2)
def king(t, g=1): put(sfx, t, boing(300, .3), .15 * g, -.25); put(sfx, t, whoosh(.24), .13 * g, -.25); put(sfx, t + .24, wood(165), .4 * g, -.25)
GALOP = {'Am': ['A5', 'E5', 'C5', 'E5', 'A5', 'G5', 'F5', 'E5'], 'E7': ['Ab5', 'E5', 'D5', 'B4', 'D5', 'C5', 'B4', 'Ab4'], 'Dm': ['F5', 'D5', 'A4', 'D5', 'F5', 'E5', 'D5', 'A4']}
def galop(t, c, g=1): oom(t, [c], Q, .27 * g, .75 * g, 4); mel([(t + i * Q / 2, n) for i, n in enumerate(GALOP[c])], mar, .2 * g, -.1); mel([(t + i * Q / 2, n[:-1] + str(int(n[-1]) + 1)) for i, n in enumerate(GALOP[c]) if i % 2 == 0], glock, .045 * g, .3)

# 1 погоня 0-2.5: ля минор, ми-септаккорд
galop(0, 'Am'); galop(1.25, 'E7'); rook(0); king(.8); rook(1.25); king(2.05)
# 2 вопрос: почему не берёт
mel([(2.5, 'A4'), (2.81, 'C5'), (3.12, 'B4'), (3.43, 'A4'), (3.74, 'Ab4')], pizz, .3); put(mus, 2.5, bass('A2', .6), .34); put(mus, 3.12, bass('E3', .5), .28); put(mus, 3.74, bass('E2', .7), .32)
put(sfx, 3.95, pop(520), .28); arp(['E6', 'B6'], 3.97, .09, .22); put(sfx, 3.96, shk(), .5); put(sfx, 4.05, shk(), .5); put(mus, 4.06, pad(['E3', 'Ab3', 'B3', 'D4'], .8, 9, .2), .3)
# 2а ладья хитро смотрит, король кричит
scene('trap')
put(sfx, 4.78, whoosh(.24), .22); put(sfx, 4.95, tick(2600), .22); mel([(4.95, 'E4'), (5.08, 'Bb4')], pizz, .32); put(sfx, 5.2, whoosh(.12), .16); hit(5.25, .55)
for n, p in (('E3', -.3), ('Bb3', .3), ('Db4', 0)): put(mus, 5.25, brass(n, .3, -.02), .18, p)
put(mus, 5.3, pad(['A2', 'Eb3', 'Gb3', 'C4'], .9, 12, .15, 6), .4); hit(5.52, .5)
# 3 ты за белых и проигрываешь
scene('losing'); put(sfx, 4.8, whoosh(.3), .2); put(sfx, 5.42, whoosh(.4), .26); chord(['C4', 'E4', 'G4'], 4.98, pizz, .2, .6); put(mus, 4.98, bass('C3', .5), .34); arp(['G5', 'C6'], 5.0, .08, .12)
put(mus, 5.5, pad(['A2', 'C3', 'Eb3', 'A3'], 1.7, 7, .2, 6), .5); put(sfx, 5.75, slidew(.66, 1250, 240), .17)
for i, (n, d) in enumerate((('A2', .2), ('A2', .2), ('Ab2', .2), ('G2', .5))): put(mus, 5.5 + i * .25, brass(n, d, -.03 if i == 3 else 0), .3)
for i in range(6): put(mus, 5.5 + i * .25, kick(), .45 if i % 2 == 0 else .25)
hit(6.4, .5)
# 4 королю некуда
scene('king')
zapline(7.14, .32); put(mus, 7.05, pad(['A2', 'E3', 'C4'], 1.3, 0, .2), .3); mel([(7.1, 'A4'), (7.35, 'E4')], pizz, .28)
for t, n in ((7.62, 'C5'), (8.02, 'Eb5')): put(sfx, t, boing(260, .25), .14, .2); put(mus, t, mar(n), .2); put(sfx, t + .1, buzz(.22), .14); put(sfx, t + .1, wood(130), .42); put(sfx, t + .1, zap(.14, 900, 300), .12)
# 5 слон закрывает короля
scene('bishop')
zapline(8.84, .32); put(mus, 8.7, pad(['F2', 'C3', 'A3'], 1.3, 0, .2), .3); mel([(8.75, 'F4'), (9.0, 'A4')], pizz, .28)
put(sfx, 9.28, whoosh(.2), .18); put(sfx, 9.36, hum(.36, 233), .34); put(mus, 9.36, brass('Eb4', .32), .2); put(mus, 9.36, brass('A3', .32), .2)
for i in range(4): put(sfx, 9.36 + i * .085, tick(2300 if i % 2 else 1700), .22)
put(sfx, 9.8, clang(), .3); put(sfx, 9.8, wood(120), .6); put(mus, 9.82, mar('C5'), .24); put(sfx, 9.86, sizzle(.4), .1)
# 6 Пип упёрся
scene('pip')
mel([(10.27, 'D5'), (10.4, 'E5')], pizz, .15)
for t, h, n in ((10.48, .18, 'G4'), (10.98, .2, 'Eb4')): put(sfx, t, boing(230, .3), .26); put(sfx, t + h, wood(260), .75); put(sfx, t + h, pop(700), .2); put(mus, t + h, mar(n), .3)
for i, n in enumerate(['B6', 'G6', 'B6', 'G6', 'B6']): put(sfx, 11.36 + i * .075, glock(n, .5), .07, -.4 + .2 * i)
put(mus, 11.34, brass('Bb3', .16), .16); put(mus, 11.5, brass('Ab3', .24, -.05), .16)
# 7 свободна только ладья
scene('free')
put(mus, 11.76, kick(), .45); chord(['C4', 'E4', 'G4', 'C5'], 11.76, brass, .13, .5); put(mus, 11.76, bass('C3', .6), .36); arp(['C5', 'E5', 'G5', 'C6', 'E6'], 11.78, .05, .14, 'mus')
mel([(12.07, 'G4'), (12.22, 'C5'), (12.38, 'E5')], pizz, .26); put(sfx, 12.5, whoosh(.5), .28); put(sfx, 12.52, slidew(.4, 420, 1300), .1); put(sfx, 12.97, wood(95), .7); put(sfx, 12.97, boom(.5), .4); chord(['C4', 'E4', 'G4'], 12.97, pizz, .2, .4); put(mus, 12.97, bass('C3', .4), .34)
# 8 а если взять: арфа, барабанная дробь, хрум
scene('eat')
arp(['C5', 'D5', 'E5', 'Gb5', 'Ab5', 'Bb5', 'C6', 'D6'], 13.08, .045, .07); rook(13.85, .6); put(mus, 13.13, pad(['C3', 'E3', 'Ab3', 'D4'], 1.87, 5, .3), .26)
for i in range(3): put(sfx, 13.98 + i * .11, tick(1500 - 200 * i), .1)
put(sfx, 14.3, wood(150), .3); roll(14.4, 14.78, .2); put(sfx, 14.78, whoosh(.26), .24); put(sfx, 15.0, poof(.4), .38); put(sfx, 15.0, wood(80), .66); put(sfx, 15.0, boom(.6), .4)
for i in range(3): put(sfx, 15.06 + i * .1, noise(.07, 900, 5200) * np.exp(-T(.07) * 34), .3, (-.1, .1)[i % 2])
put(sfx, 15.43, slidew(.18, 640, 180), .34); put(sfx, 15.6, pop(300), .2)
# 9 ходов нет, шаха нет
scene('stuck')
put(mus, 15.4, pad(['A2', 'D3', 'F3'], 2.6, 4, .3), .36)
for t, h, n in ((15.72, 130, 'A4'), (15.96, 120, 'Ab4'), (16.2, 108, 'G4')): put(sfx, t, wood(h), .75); put(sfx, t, buzz(.16, h), .15); put(mus, t, mar(n), .26); put(mus, t, kick(), .3)
for t, n in ((16.6, ('D3', 'A3')), (17.28, ('E3', 'B3'))): hit(t, .45); chord(n, t, brass, .2, .36)
for i in range(4): put(mus, 17.5 + i * .14, tick(1900 if i % 2 == 0 else 1500), .12)
put(sfx, 17.98, whoosh(.14), .14); hit(18.08, .8); chord(['E3', 'B3', 'D4', 'Ab4'], 18.08, brass, .17, .55); roll(18.45, 18.92, .2)
# 10 ничья: грустный тромбон чёрного короля
scene('draw')
hit(18.95, 1); chord(['C4', 'E4', 'G4', 'C5'], 18.95, brass, .2, .36); put(mus, 18.95, bass('C3', .5), .4); arp(['C6', 'E6', 'G6', 'C7'], 18.97, .05, .13)
for i, (n, d) in enumerate((('G3', .17), ('Gb3', .17), ('F3', .17), ('E3', .4))): put(mus, 19.3 + i * .17, brass(n, d, -.015 if i < 3 else -.1), .26)
# 11 проигрывал, но спасся
scene('saved')
put(mus, 20.0, pad(['A2', 'E3', 'C4'], 1.3, 6, .2), .34); mel([(20.05, 'A4'), (20.3, 'G4'), (20.55, 'E4'), (20.8, 'D4')], pizz, .28); roll(20.85, 21.25, .18)
put(sfx, 21.05, slidew(.45, 300, 1500), .16); hit(21.3, .6)
chord(['F4', 'A4', 'C5'], 21.3, brass, .16, .4); chord(['G4', 'B4', 'D5'], 21.7, brass, .16, .4); chord(['G4', 'C5', 'E5'], 22.1, brass, .17, .42); arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 21.32, .05, .15, 'mus')
for t, b in ((21.3, 'F2'), (21.5, 'F2'), (21.7, 'G2'), (21.9, 'G2'), (22.1, 'C3'), (22.3, 'C3')): put(mus, t, bass(b, .3), .36); put(mus, t, kick(), .4); put(mus, t + .1, snap(), .16)
# 12 погоня идёт дальше и приходит к началу
scene('run')
put(sfx, 22.44, whoosh(.3), .22); mel([(22.56, 'E5'), (22.72, 'F5'), (22.88, 'Gb5'), (23.04, 'G5'), (23.2, 'Ab5')], mar, .24); roll(22.56, 23.25, .2)
for i in range(3): put(mus, 22.5625 + i * Q, bass('E2', .25), .34); put(mus, 22.5625 + i * Q, kick(), .36)
put(sfx, 22.9, pop(480), .22); put(sfx, 23.1, pop(620), .24)
galop(T0, 'Dm'); galop(T0 + 1.25, 'E7'); rook(T0); king(T0 + .8); rook(T0 + 1.25); king(T0 + 2.05)
for t in (T0, T0 + 1.25): put(mus, t, brass('A3', .2), .18, -.3); put(mus, t, brass('Eb4', .2), .18, .3)
put(sfx, DUR - .25, boing(185, .42), .25, .2)
# тихие фразы чуть громче, крик короля чуть тише
at = lambda n, a, z, g: (CUT[n][0] + a, CUT[n][0] + z, g)
finish('vo.wav', boost=(at('trap', .4, 1.45, .86), at('king', .06, 1.22, 1.22), at('pip', .04, 1.18, 1.12), at('eat', .03, 1.235, 1.4), at('stuck', .03, 1.24, 1.2), at('run', .02, 1.41, 1.12)))
