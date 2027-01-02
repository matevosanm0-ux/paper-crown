"""Ролик 4. Тихий вальс в ля миноре: бас на раз, щипки на два и три. Ровно 20 тактов по три доли, поэтому повтор не слышно.
Ферзь встаёт на первую долю девятого такта, ладья съедает его на первую долю тринадцатого. Конец — вопрос: аккорд не разрешается, его разрешает начало."""
import sys, json; sys.path.insert(0, '../kit')
from synth import *
V = json.load(open('voice.json')); DUR = V['dur']; T = {k: v[0] for k, v in V['T'].items()}; E = {k: v[1] for k, v in V['T'].items()}; b = DUR / 60
LAND, TAKE = 24 * b, 36 * b; HOP = next(w[1] for w in V['words'] if w[0] == 'jump' and w[1] >= T['jump'])
mus, sfx = start(DUR); WALK['Gm'] = ('G2', 'D3', ['G3', 'Bb3', 'D4'])
def waltz(bar, c, g=1, q=0):  # такт: бас и два щипка; q=1 — бас на квинте
    r, v, ns = WALK[c]; n = bar * 3; put(mus, n * b, bass(v if q else r, .7), .3 * g)
    for k in (1, 2):
        for j, x in enumerate(ns): put(mus, (n + k) * b, pizz(x, .36), (.1 if k == 1 else .08) * g, -.3 + .3 * j)
def line(bar, ns, ins=mar, g=.14, pan=-.1): tune(b, bar * 3, ns, ins, g, pan)
def brick(t, n, step=.085, g=.16):
    for i in range(n): put(sfx, t + i * step, wood(200 + 22 * (i % 4)), g, -.1 + .1 * (i % 3))
def click(t, g=1): put(sfx, t, tick(1500), .2 * g, .25); put(sfx, t + .05, wood(300), .3 * g, .25)

# вопрос: один ферзь, потом два чужих
waltz(0, 'Am', .85); line(0, [(0, 'A4'), (1, 'C5'), (2, 'E5')]); waltz(1, 'Am', .8, 1); line(1, [(0, 'D5'), (1, 'C5')], g=.12)
for t, n, p in ((T['two'] + .3, 'D3', -.35), (T['two'] + .72, 'F3', -.1)): put(mus, t, mar(n, 1), .26, p); put(sfx, t + .22, wood(150), .2, p)
put(mus, 6 * b, bass('F2', .8), .24); put(sfx, T['two'] - .5, whoosh(.9), .05)
# «доверься мне»: теплеет
put(mus, T['trust'] - .25, pad(['F3', 'C4', 'A4'], 1.9, 0, .5), .2); put(sfx, E['trust'] - .02, glock('E6', 1.2), .05, .1); put(sfx, E['trust'] + .12, glock('A6', 1.2), .035, .1)
put(sfx, T['look'] - .95, whoosh(1), .05); waltz(3, 'E7', .75)
# король, стена, пустая клетка
waltz(4, 'Am', .75); brick(T['wall'] + .78, 9); waltz(5, 'Dm', .75); line(5, [(1.3, 'F4'), (2, 'D4')], pizz, .15, 0)
put(mus, 18 * b, bass('E2', .8), .24); put(mus, T['empty'] - .1, pad(['E3', 'B3', 'D4'], 2.5, 0, .5), .2)
for i in range(3): put(sfx, T['empty'] + .12 + i * 2 * b / 2, glock('B5', .8), .04 - .008 * i, .25)
# ферзь едет: шаг за шагом вверх
line(7, [(.3, 'A3'), (1, 'B3'), (1.5, 'C4'), (2, 'D4'), (2.5, 'E4')], pizz, .2, 0); put(mus, 21 * b, bass('D3', .6), .2); put(sfx, LAND - .95, whoosh(.9), .07)
put(sfx, LAND, wood(105), .3, .2); put(sfx, LAND, pop(330), .05, .2); waltz(8, 'F', .8); arp(['A4', 'C5', 'F5'], LAND + .02, .07, .07, 'mus', mar); put(sfx, T['check'] - .03, glock('C6', 1.1), .05)
# король тянется и не может, конь защищает
waltz(9, 'Dm', .8); put(sfx, T['cant'] + .28, wood(170), .2, .2); put(sfx, T['cant'] + .52, pop(230), .13, .2)
waltz(10, 'C', .85); put(sfx, T['guard'] + .02, whoosh(.6), .05, .2); put(mus, T['guard'] + .6, glock('G5', 1.1), .05, .1); line(10, [(1.8, 'E5'), (2.3, 'G5')], g=.1)
# ладье приходится: напряжение и облако
waltz(11, 'E7', .85); line(11, [(1, 'Ab4'), (1.5, 'B4'), (2, 'D5')], pizz, .15, 0); put(sfx, TAKE - .52, whoosh(.5), .07, .1); put(sfx, TAKE, poof(.5), .24, .1); put(sfx, TAKE, wood(115), .38, .1)
# король обрадовался — и понял
line(12, [(.6, 'C5'), (1, 'E5'), (1.4, 'C5')], g=.15); put(mus, 36 * b, bass('C3', .6), .2)
put(mus, T['locked'], pad(['D3', 'F3', 'Ab3'], 2.6, 0, .4), .2); put(mus, T['locked'] + .02, bass('D3', .8), .22); brick(T['locked'] + .28, 6, .09, .15); put(sfx, T['locked'] + 1.06, wood(160), .22, .2); put(sfx, T['locked'] + 1.72, wood(140), .22, .2)
put(mus, 42 * b - .02, bass('A2', .8), .2); click(E['locked'] - .08)
# прыгает только одна: музыка снова легко идёт
waltz(15, 'F', .8); line(15, [(0, 'C5'), (1, 'A4'), (2, 'C5')], g=.11); put(sfx, HOP - .1, pop(360), .12, .2); put(sfx, HOP + .43, wood(210), .26, .2); waltz(16, 'G7', .8); line(16, [(1, 'D5'), (2, 'B4')], g=.11)
# вопрос зрителю: три буквы — три ноты вверх, последняя повисает
waltz(17, 'Dm', .75)
for i in range(3): put(sfx, T['which'] + .5 + i * .15, tick(1100), .07, .1)
put(mus, 54 * b - .1, pad(['E3', 'B3', 'D4'], 3.8, 0, .5), .15); put(mus, 54 * b, bass('E2', .9), .22)
for t, n in ((T['a'] + .2, 'E5'), (T['b'], 'Ab5'), (T['c'] + .15, 'B5')): put(mus, t, mar(n), .12); put(sfx, t, glock(n[:-1] + '6', 1), .025); put(sfx, t + .02, pop(420), .06)
put(mus, 57 * b, bass('E2', .9), .22); line(19, [(1, 'B4'), (1.5, 'D5'), (2, 'E5'), (2.5, 'Ab4')], g=.11); put(sfx, DUR - .95, whoosh(.9), .05)
finish('vo.wav')
