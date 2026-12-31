"""Ролик 2. Пешка прыгает через ноту: до, ми, а ре между ними пропущена. Тень поёт эту самую ре.
Пип наступает на тень и играет ре, потом звучит мат в до мажоре. В конце мелодия снова останавливается перед ре: её играет прыжок Пипа в начале повтора."""
import sys; sys.path.insert(0, '../kit')
from synth import *
mus, sfx = start(32.5)
def hit(t, g=1): put(sfx, t, boom(1.3), .85 * g); put(sfx, t, noise(.45, 200, 4000) * np.exp(-T(.45) * 12), .26 * g)
def fall(t, d, land): put(sfx, t, slidew(d, 1150, 260), .16); put(sfx, land, wood(95), .7); put(sfx, land + .13, wood(120), .28); put(sfx, land + .22, wood(140), .16)
def beam(t, d=.22): put(sfx, t, zap(d), .3, .2); put(sfx, t + d, hum(.34), .1)
def roll(a, b, g=.2):
    n = int((b - a) / .0625)
    for i in range(n): put(mus, a + i * .0625, snap(), g * (.25 + .75 * i / n), .15 * (-1) ** i)

# 1 зацепка 0-2.6: ре звучит на приземлении
put(sfx, .05, whoosh(.3), .22); put(mus, .0, bass('G2'), .34); put(mus, .0, kick(), .34); chord(['F4', 'G4', 'B4'], .0, pizz, .13, .3)
put(mus, .37, mar('D5'), .4); put(mus, .37, glock('D6'), .13); put(sfx, .37, wood(190), .5); put(sfx, .5, poof(), .5); put(sfx, .5, pop(300), .3)
put(sfx, .64, buzz(.3), .2); put(mus, .64, brass('Gb3', .3), .16, -.3); put(mus, .64, brass('C3', .3), .2, .3); put(sfx, .64, wood(120), .4)
put(mus, .95, pad(['G3', 'B3', 'D4', 'F4'], .85, 12, .5), .4); roll(1.0, 1.7, .2); beam(1.4)
hit(1.72); chord(['C4', 'E4', 'G4'], 1.72, brass, .2, .55); put(mus, 1.72, bass('C3', .7), .4); arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 1.74, .045, .17, 'mus'); fall(1.86, .28, 2.14)
# 2 перемотка
rewind(.2, 2.5, 2.62, .95); put(sfx, 3.58, wood(160), .4)
# 3 шах, бежать некуда
beam(3.62, .14); hit(3.73, .8); chord(['A2', 'Eb3', 'A3'], 3.73, brass, .24, .5); put(mus, 3.8, pad(['A2', 'E3', 'C4', 'Eb4'], 2.5, 11, .6, 6), .42)
for i, (t, n) in enumerate(zip([4.34, 4.5, 4.66, 4.8, 4.94, 5.07, 5.2], ['A5', 'Ab5', 'G5', 'Gb5', 'F5', 'E5', 'Eb5'])): put(mus, t, mar(n, .3), .2, (-.4, .4)[i % 2]); put(sfx, t, wood(150 + 12 * i), .3, (.4, -.4)[i % 2])
for i in range(4): put(mus, 4.35 + i * .25, bass(['A2', 'E3'][i % 2], .22), .24)
# 4 прыжок через клетку: до ... ми
mel([(5.56, 'A4'), (5.75, 'C5'), (5.95, 'A4')], pizz, .3); put(sfx, 6.1, wood(240), .18); roll(6.12, 6.38, .16)
put(sfx, 6.38, boing(150, .5), .34); put(sfx, 6.36, whoosh(.5), .2); put(mus, 6.4, mar('C5'), .4); put(sfx, 6.65, tick(1500), .22)
put(mus, 6.94, mar('E5'), .4); put(mus, 6.94, glock('E6'), .1); hit(6.94, .7); put(sfx, 6.94, wood(100), .7); put(sfx, 6.98, pop(480), .24)
# 5 закрыл короля
put(sfx, 7.0, clang(), .2, .3); put(sfx, 7.84, clang(560), .24, .3); put(sfx, 7.1, sizzle(.5), .09, .3); put(sfx, 7.7, sizzle(1.05), .12, .3)
oom(7.44, ['Am'], .5, .27, .7); mel([(7.44, 'A4'), (7.69, 'C5'), (7.94, 'E5'), (8.19, 'C5'), (8.44, 'A4'), (8.69, 'B4')]); put(mus, 8.44, bass('E3'), .3)
# 6 шах твоему королю
put(sfx, 8.86, whoosh(.32), .16); put(sfx, 9.12, whoosh(.3), .2); hit(9.46, .75); chord(['F2', 'B2', 'F3'], 9.46, brass, .23, .5); put(mus, 9.5, pad(['F3', 'Ab3', 'B3', 'D4'], 1.2, 10, .3, 6), .4)
for i in range(5): put(mus, 9.46 + i * .25, kick(), .4 if i % 2 == 0 else .22)
hit(10.06, .4); roll(10.3, 10.7, .2)
# 7 гениально
chord(['C4', 'E4', 'G4'], 10.72, brass, .16, .6); mel([(10.72, 'G4'), (10.8, 'C5'), (10.88, 'E5'), (10.96, 'G5')], lambda n: brass(n, .36), .16); arp(['C6', 'E6', 'G6', 'C7', 'E7'], 10.78, .06, .1); put(mus, 10.72, kick(), .4); put(mus, 10.72, bass('C3', .6), .36)
# 8 «но»: пластинку дёрнули, стало тихо
sc = scratch(mus, 11.0); cut = int(11.3 * SR); q = int(.012 * SR); e = np.concatenate([np.linspace(1, 0, q), np.zeros(len(mus) - cut - q)])[:, None]; mus[cut:] *= e; sfx[cut:] *= .15 + .85 * e; put(sfx, 11.28, sc, .75)
put(sfx, 11.52, slidew(.36, 900, 330), .13); put(sfx, 11.9, tick(2400), .2); put(sfx, 11.98, tick(2000), .12)
put(sfx, 12.4, whoosh(.75), .13); mel([(12.96, 'E3'), (13.12, 'Eb3')], pizz, .5); mel([(13.5, 'C5'), (13.58, 'E5'), (13.7, 'G5')], mar, .19); put(sfx, 13.5, pop(520), .2); arp(['C6', 'E6', 'G6'], 13.52, .06, .08)
# 9 тень: ноты до и ми, потом тень поёт ре
put(sfx, 14.2, whoosh(.3), .14); put(mus, 14.25, pad(['A2', 'E3', 'G3', 'C4'], 2.1, 0, .3), .36); put(mus, 16.15, pad(['G2', 'F3', 'G3', 'B3'], 2.3, 5, .4), .4)
for i, n in enumerate(['E6', 'C6', 'G5', 'C6'] * 2): put(mus, 14.3 + i * .25, glock(n, .7), .05, -.4 + .1 * i)
put(sfx, 14.78, whoosh(.6), .16); put(sfx, 14.78, boing(130, .6), .16); put(mus, 14.8, mar('C5'), .36); put(mus, 15.5, mar('E5'), .36); put(sfx, 15.5, wood(105), .6); put(sfx, 15.5, boom(.6), .3)
put(sfx, 16.12, whoosh(.45), .17); put(mus, 16.26, ghost([(16.26, 'A4', 0), (16.5, 'D5', .9), (17.7, 'D5', .8), (18.0, 'D5', .55), (18.28, 'B4', 0)]), .19); arp(['D6', 'F6', 'A6', 'D7'], 16.3, .07, .07)
for t in (16.96, 17.4, 17.86): put(mus, t, bass('G2', .4), .24); put(mus, t + .02, glock('D6', .8), .06)
# 10 ферзь, король, Пип
oom(18.3, ['C', 'Am', 'F'], .5, .27, .6); put(mus, 21.3, bass('C3'), .001)
for a, n, h in ((18.42, ('G4', 'C5'), 120), (19.52, ('E4', 'A4'), 105)):
    put(sfx, a, whoosh(.42), .24); put(mus, a + .02, mar(n[0]), .28); put(sfx, a + .4, wood(h), .6); put(sfx, a + .4, boom(.5), .35); put(mus, a + .42, ghost([(0, 'D5', .8), (.09, 'F5', .8), (.16, 'D5', .8), (.25, 'F5', .7), (.34, 'D5', 0)], .004), .13); put(sfx, a + .6, buzz(.24, h), .16)
    for i, (m, d) in enumerate((('Eb4', .15), ('C4', .26))): put(mus, a + .62 + i * .15, brass(m, d, -.03 * i), .2)
    put(sfx, a + .84, whoosh(.26), .16)
put(sfx, 20.74, whoosh(.4), .22); put(sfx, 20.74, boing(210, .42), .22); put(sfx, 21.14, wood(190), .55); chord(['C4', 'E4', 'G4'], 21.14, brass, .13, .45); put(mus, 21.14, kick(), .4); put(mus, 21.14, bass('C3', .5), .34); arp(['C5', 'E5', 'G5', 'C6'], 21.14, .05, .18, 'mus'); arp(['G6', 'C7'], 21.26, .08, .13)
# 11 один шаг: вот она, ре
mel([(21.8, 'C4'), (22.05, 'G3'), (22.3, 'C4')], pizz, .4); put(sfx, 22.34, whoosh(.45), .2); put(sfx, 22.34, boing(190, .45), .2)
put(mus, 22.8, mar('D5'), .46); arp(['D6', 'D7'], 22.8, .09, .13); put(sfx, 22.8, wood(200), .5); put(sfx, 22.82, poof(.4), .22); put(mus, 22.8, pad(['G2', 'F3', 'B3', 'D4'], 3.25, 9, .15, 6), .4); put(mus, 22.8, bass('G2', .8), .36)
# 12 настоящая пешка исчезла
for i in range(9): put(sfx, 23.62 + i * .0625, tick(900 + 170 * i), .16, (-.3, .3)[i % 2])
put(sfx, 23.62, slidew(.58, 420, 1300), .08); put(sfx, 24.2, poof(.6), .62); put(sfx, 24.2, pop(260), .4); put(mus, 24.2, bass('G2', .5), .3)
for t, n in ((24.5, 'B5'), (24.62, 'B5'), (24.76, 'F6')): put(sfx, t, pizz(n, .25), .26)
# 13 слон видит короля, мат
arp(['G5', 'B5', 'D6'], 25.18, .05, .1); beam(25.26, .3); roll(25.3, 26.02, .24); put(mus, 25.3, bass('G2', .4), .34); put(mus, 25.55, bass('G2', .4), .34); put(mus, 25.8, bass('G2', .3), .34)
hit(26.07, .7); chord(['C4', 'E4', 'G4', 'C5'], 26.07, brass, .2, .7); put(mus, 26.07, bass('C3', .8), .42); put(mus, 26.07, kick(), .4); arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 26.09, .045, .16, 'mus'); fall(26.22, .3, 26.52)
mel([(26.57, 'G5'), (26.7, 'E5'), (26.82, 'G5'), (26.95, 'C6')], mar, .28); put(mus, 26.82, bass('G2'), .3); put(mus, 26.82, kick(), .3)
# 14 но недолго
put(sfx, 27.14, whoosh(.25), .14); put(mus, 27.2, pad(['A2', 'E3', 'G3', 'C4'], 1.8, 6, .2), .34)
for i, t in enumerate(np.cumsum([0] + [.25] * 2 + [.22] * 2 + [.17] * 2 + [.12] * 2) + 27.38): put(mus, t, tick(2100 if i % 2 == 0 else 1600), .26, (-.3, .3)[i % 2]); put(mus, t, kick(), .14)
put(sfx, 28.6, whoosh(.32), .17); put(sfx, 28.94, wood(120), .55); put(sfx, 28.96, pop(420), .28); put(mus, 28.97, ghost([(28.97, 'D5', .9), (29.2, 'B4', .6), (29.5, 'E4', 0)], .02, 8), .2)
for i in range(6): put(sfx, 29.0 + i * .06, pop(700 + 110 * i), .09, -.4 + .16 * i)
for i, (n, d) in enumerate((('Bb3', .17), ('A3', .17), ('Ab3', .3))): put(mus, 29.24 + i * .18, brass(n, d, -.02 if i < 2 else -.09), .24)
# 15 вопрос: до, ми и тишина на месте ре
put(sfx, 29.84, whoosh(.25), .12); oom(29.98, ['F', 'G7'], .5, .28, .6); put(mus, 31.98, bass('G2', .4), .3); chord(['F4', 'G4', 'B4'], 31.98, pizz, .14, .4)
mel([(29.98, 'A4'), (30.23, 'C5'), (30.48, 'F5'), (30.73, 'E5'), (31.08, 'C5'), (31.23, 'E5'), (31.48, 'B4'), (31.73, 'C5'), (31.98, 'E5')], mar, .28); put(sfx, 30.42, pop(480), .24); put(sfx, 30.86, pop(620), .28); put(sfx, 32.1, whoosh(.36), .16)
finish('vo.wav', boost=[(26.03, 26.55, 1.4), (13.44, 13.78, 1.25)])
