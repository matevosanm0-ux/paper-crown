"""Ролик 5. До мажор, 100 ударов в минуту: ровно 17 тактов по четыре доли, поэтому повтор не слышно.
Пока ладья крадётся, ноты ползут вверх. Когда король и ладья бегают по кругу, играет «мельница»: шесть нот вверх и вниз, и с каждым кругом она на ступень выше, пока не приходит домой вместе с ферзём.
«Москва, 1925» — музыкальная шкатулка. Конец — вопрос: аккорд не разрешается, его разрешает начало."""
import sys, json; sys.path.insert(0, '../kit')
from synth import *
V = json.load(open('voice.json')); DUR = V['dur']; T = {k: v[0] for k, v in V['T'].items()}; E = {k: v[1] for k, v in V['T'].items()}; b = DUR / 68
mus, sfx = start(DUR); K1 = T['runs'] + .47
def line(beat, ns, ins=mar, g=.14, pan=-.1): tune(b, beat, ns, ins, g, pan)
def soft(ns, t, d, g=.16): put(mus, t, pad(ns, d, 0, .5), g)
def nom(t, g=1, c=1):  # откусила и жуёт
    put(sfx, t, wood(128), .22 * g); put(sfx, t + .015, pop(210), .12 * g); put(sfx, t, poof(.4), .07 * g)
    for i in range(3): put(sfx, t + .2 + i * .17, wood(205 - 14 * i), .1 * g * c, .08 * (-1) ** i); put(sfx, t + .21 + i * .17, pop(170 - 8 * i), .055 * g * c)
def hopp(t, pan=.3): put(sfx, t, pop(330), .08, pan); put(sfx, t + .42, wood(190), .17, pan)  # король перескочил
def mill(beat, n, ns, g=.1):
    for i in range(n * 2): k = i % 6; put(mus, (beat + i / 2) * b, pizz(ns[[0, 1, 2, 3, 2, 1][k]], .34), g * (1.15 if k == 0 else .85), -.35 + .14 * k)

# крадётся к первой пешке
put(mus, 0, bass('C3', .8), .24); line(0, [(1, 'E4'), (1.5, 'F4'), (2, 'Gb4'), (2.5, 'G4'), (3, 'Ab4'), (3.5, 'A4')], pizz, .17, -.1); put(mus, 2 * b, bass('G2', .7), .2); put(sfx, 1.9 * b, whoosh(1.2), .07)
nom(4 * b); put(mus, 4 * b, bass('C3', .9), .28); arp(['C5', 'E5', 'G5'], 4 * b + .02, .07, .07, 'mus', mar)
# королю нельзя её взять: слон защищает
walk(b, 5, 'F', .62, 0); put(sfx, T['cant'] + .55, whoosh(.5), .04, .2); put(sfx, T['cant'] + 1.02, wood(150), .2, .15); put(sfx, T['cant'] + 1.04, pop(230), .08, .15)
put(mus, 9 * b, bass('C3', .8), .22); soft(['E3', 'G3', 'C4'], T['guard'] - .1, 1.7, .15); put(mus, T['guard'] + .42, glock('G5', 1.2), .05, .1); put(mus, T['guard'] + .55, glock('C6', 1.2), .035, .1)
# прячется в угол: шажки вниз
put(mus, 12 * b, bass('A2', .8), .22); line(12.5, [(0, 'C5'), (.5, 'A4'), (1, 'E4')], pizz, .14, .15); hopp(T['hides'] + .35); put(mus, 14 * b, bass('E2', .7), .18)
# а теперь фокус: тихо тикает
put(mus, 15.5 * b, bass('G2', .9), .24); soft(['G3', 'B3', 'F4'], T['trick'] - .1, 3.4, .13)
for i in range(8): put(sfx, (15.5 + i / 2) * b, tick(1150 if i % 2 else 1500), .035, .25 * (-1) ** i)
line(17, [(.5, 'D4'), (1, 'Eb4'), (1.5, 'E4'), (2, 'F4'), (2.5, 'Gb4'), (3, 'G4'), (3.5, 'Ab4')], pizz, .15, -.1); put(sfx, 19.5 * b, whoosh(.9), .06)
nom(21 * b, 1, .4); put(mus, 21 * b, bass('C3', .9), .26); line(21, [(0, 'E5'), (.5, 'C5')], g=.075); soft(['C3', 'G3', 'E4'], 21 * b, 2.1, .15); line(23, [(0, 'G4'), (.5, 'E4')], pizz, .1, .1)
# и вдруг бьёт слон: напряжение, линия растёт
t0 = T['attack'] + .7; soft(['E3', 'Ab3', 'D4'], T['attack'] - .1, 3.3, .19); put(mus, T['attack'] - .05, bass('E2', 1.1), .26); put(sfx, t0, whoosh(.7), .06, .2)
for i, n in enumerate(['E4', 'Ab4', 'B4', 'D5', 'E5']): put(mus, t0 + i * .13, pizz(n, .5), .13, -.2 + .12 * i)
put(sfx, t0 + .62, wood(118), .22, .25)
# круг за кругом: мельница, каждый раз на ступень выше
put(mus, 29 * b, bass('A2', .8), .22); hopp(T['runs'] + .05, .2); line(29, [(.6, 'E5'), (1, 'C5'), (1.5, 'A4')], pizz, .12, .1)
soft(['A2', 'E3', 'A3', 'C4'], 30 * b, 2.3, .15); put(sfx, K1 + .05, whoosh(1.2), .045); line(31.5, [(0, 'E4'), (.5, 'F4'), (1, 'G4'), (1.5, 'A4'), (2, 'B4')], pizz, .12, .1)
for beat, n, ns, lo in ((34, 4, ['C4', 'E4', 'G4', 'C5'], 'C3'), (38, 4, ['D4', 'F4', 'A4', 'D5'], 'D3'), (42, 4, ['E4', 'G4', 'B4', 'E5'], 'E3'), (46, 4, ['F4', 'A4', 'C5', 'F5'], 'F3'), (50, 4, ['G4', 'B4', 'D5', 'G5'], 'G3')):
    mill(beat, n, ns); put(mus, beat * b, bass(lo, .8), .24)
    if n == 4: put(mus, (beat + 2) * b, bass(lo, .7), .17)
put(sfx, 34 * b, wood(125), .2); hopp(T['corner'], .3); put(sfx, 37.7 * b, whoosh(1.38), .055, -.2); nom(40 * b); hopp(T['back'] - .1, .2); put(sfx, 43.8 * b, whoosh(.7), .05, -.1); put(sfx, 45 * b, wood(125), .2); hopp(T['corner2'] + .05, .3)
put(sfx, 51 * b, wood(135), .2, .2); hopp(52.3 * b, .35); line(54, [(0, 'G4'), (.5, 'B4')], pizz, .1, .1)
# десерт: музыка приходит домой
put(sfx, 54 * b, whoosh(.6), .07, .2); nom(55 * b, 1.1); put(mus, 55 * b, bass('C3', 1.1), .27); arp(['C5', 'E5', 'G5', 'C6'], 55 * b + .03, .08, .09, 'mus', mar); soft(['C4', 'E4', 'G4'], 55 * b, 1.7, .16); put(sfx, 55.7 * b, whoosh(1.9), .04)
# щелчок фотоаппарата и музыкальная шкатулка: Москва, 1925
put(sfx, T['real'] - .24, tick(820), .07); put(sfx, T['real'] - .15, tick(640), .06)
for k, n in ((57.5, 'G5'), (58, 'E5'), (58.5, 'C5'), (59, 'E5'), (59.5, 'A5'), (60, 'F5'), (60.5, 'D5'), (61, 'F5'), (61.5, 'E5'), (62, 'C5'), (62.5, 'D5')): put(mus, k * b, glock(n, 1.5), .05, .1); put(mus, k * b + .004, glock(n[:-1] + '6', 1), .012, -.1)
for k, n in ((57.5, 'C3'), (59.5, 'F2'), (61.5, 'C3')): put(mus, k * b, bass(n, .9), .2)
# вопрос зрителю повисает
put(mus, 63.5 * b, bass('G2', .9), .24); soft(['G3', 'B3', 'F4'], 63.5 * b - .1, 2.6, .15); line(63.5, [(1.2, 'D5'), (2, 'F5'), (3, 'B4')], g=.12); put(sfx, DUR - .95, whoosh(.9), .05)
finish('vo.wav')
