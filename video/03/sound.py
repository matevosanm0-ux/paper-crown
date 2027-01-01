"""Ролик 3. Крадущийся мотив в ля миноре: бас, щипки и маримба, без резких ударов. Ровно 59 долей, поэтому повтор не слышно.
Три «не может ходить» — одна и та же фигура, каждый раз ниже. Ничья — первый мажор. Ладья приземляется на долю."""
import sys, json; sys.path.insert(0, '../kit')
from synth import *
V = json.load(open('voice.json')); DUR = V['dur']; T = {k: v[0] for k, v in V['T'].items()}; E = {k: v[1] for k, v in V['T'].items()}; b = DUR / 59
mus, sfx = start(DUR)
def rook(t, g=1): put(sfx, t, wood(105), .42 * g, .15); put(sfx, t, pop(330), .09 * g, .15); put(sfx, t - .4, whoosh(.36), .05 * g, .15)
def king(t, g=1): put(sfx, t + .44, wood(170), .26 * g, -.2); put(sfx, t + .05, whoosh(.32), .05 * g, -.2)
def click(t, g=1): put(sfx, t, tick(1500), .2 * g, .2); put(sfx, t + .05, wood(300), .3 * g, .2)

A = [(0, 'A4'), (.5, 'C5'), (1, 'E5'), (2, 'D5'), (2.5, 'C5'), (3, 'B4')]; G = [(0, 'Ab4'), (.5, 'B4'), (1, 'D5'), (2, 'C5'), (2.5, 'B4'), (3, 'Ab4')]
# погоня и вопрос
walk(b, 0, 'Am', .8); tune(b, 0, A, g=.13); walk(b, 4, 'E7', .85); tune(b, 4, G, g=.12)
rook(0, .36); king(T['no'] + .36); rook(5 * b); king(3.62)
# это ловушка: остался один крадущийся бас
put(mus, 8 * b, pad(['E3', 'Ab3', 'D4'], 2.6, 0, .5), .16); tune(b, 8, [(0, 'E3'), (1, 'F3'), (2, 'E3')], pizz, .3, 0); put(sfx, T['trap'] - .12, glock('B5', .9), .05)
# ты за белых и проигрываешь
put(sfx, T['losing'] - .6, whoosh(.7), .05); put(mus, 11.4 * b, pad(['A2', 'E3', 'C4'], 2.9, 0, .5), .24); tune(b, 12, [(0, 'A4'), (1, 'G4'), (2, 'F4'), (3, 'E4')], pizz, .2); put(mus, 12 * b, bass('A2', .8), .24); put(mus, 14 * b, bass('D3', .8), .2); put(sfx, T['losing'] - .08, pop(420), .1)
# король, слон, пешка: бас перед фразой, две ноты и щелчок замка — ответ после неё, каждый раз ниже
for id, nx, lk, ns, r in (('king', 'bishop', E['king'] - .1, ('E4', 'A4'), 'A2'), ('bishop', 'pawn', E['bishop'] + .12, ('D4', 'G4'), 'G2'), ('pawn', 'only', E['pawn'] - .12, ('C4', 'F4'), 'F2')):
    t, e = T[id] - .32, E[id] + .14; put(mus, t, bass(r, .8), .24); put(mus, t, pad([r[:-1] + '3', ns[0]], T[nx] - T[id] + .1, 0, .35), .15); put(mus, e, mar(ns[0]), .17, -.1); put(mus, e + b / 2, mar(ns[1]), .17, .1); click(lk, .9)
put(sfx, T['king'] + .5, wood(210), .14); put(sfx, T['bishop'] + .55, wood(210), .14); put(sfx, T['pawn'] + .6, wood(260), .3)
# ходит только ладья
put(sfx, T['only'] - .55, whoosh(.6), .05); walk(b, 29.5, 'C', .9, 0); tune(b, 29.5, [(0, 'C5'), (.5, 'E5'), (1, 'G5'), (2, 'E5'), (2.5, 'G5')], g=.15); rook(T['only'] + .7, .5); rook(T['only'] + 1.15, .5)
# а если король её съест: на цыпочках вверх
tune(b, 33, [(0, 'A3'), (.5, 'B3'), (1, 'C4'), (1.5, 'D4'), (2, 'E4'), (2.5, 'F4')], pizz, .2, 0); put(mus, 33 * b, pad(['A2', 'E3', 'B3'], 2.3, 0, .5), .2); rook(T['if'] + .5, .8)
put(sfx, E['if'] - .36, whoosh(.34), .07); put(sfx, E['if'] + .08, poof(.4), .2); put(sfx, E['if'] + .08, wood(120), .34); put(sfx, E['if'] + .42, pop(240), .14)
# ходов не осталось
put(sfx, E['if'] + .5, whoosh(.7), .05); put(mus, T['nomoves'] - .1, pad(['D3', 'A3', 'F4'], 2.3, 0, .4), .22); put(mus, T['nomoves'], bass('D3', .9), .24)
for i in range(3): click(E['nomoves'] + .1 + i * .09, .7)
# нет ходов, нет шаха, это пат: каждая строка — нота выше
for t, n, r in ((T['nocheck'], 'E4', 'E2'), (T['nocheck'] + 1.1, 'Ab4', 'E2'), (T['stale'], 'B4', 'E2')): put(mus, t - .14, mar(n), .19); put(mus, t - .14, glock(n[:-1] + '5', 1), .04); put(mus, t - .14, bass(r, .9), .2); put(sfx, t, pop(400), .05)
put(mus, T['nocheck'] - .1, pad(['E3', 'Ab3', 'B3', 'D4'], T['draw'] - T['nocheck'] + .3, 0, .6), .22)
# ничья: мажор
t = T['draw'] + .2; n = t / b; walk(b, n, 'C', .8); put(mus, (n + 4) * b, bass('E2', .6), .2); arp(['C5', 'E5', 'G5', 'C6', 'E6'], t, .09, .08, 'mus'); tune(b, n, [(1, 'E5'), (1.5, 'G5'), (2, 'C6'), (3, 'G5'), (3.5, 'E5')], g=.13)
for i, x in enumerate(('E6', 'G6', 'C7')): put(sfx, E['saved'] + .05 + i * .14, glock(x, .9), .05, -.2 + .2 * i); put(sfx, T['saved'] + .1 + i * .13, tick(1200), .06, .2)
# погоня продолжается и приходит в начало
put(sfx, T['runs'] - .45, whoosh(.6), .05); walk(b, 54, 'Dm', .75); tune(b, 54, [(0, 'D5'), (.5, 'F5'), (1, 'A5'), (2, 'Ab5'), (2.5, 'B4'), (3, 'D5'), (3.5, 'C5'), (4, 'B4')], g=.14); put(mus, 58 * b, bass('E2', .5), .24)
rook(54 * b); king(54 * b + .55); rook(56.5 * b); king(56.5 * b + .5)
finish('vo.wav')
