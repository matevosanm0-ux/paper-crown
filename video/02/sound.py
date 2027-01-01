"""Ролик 2. Пешка прыгает через ноту: до, ми, а ре между ними пропущена. Тень тихо тянет эту самую ре.
Пип наступает на тень и играет ре, потом мат в до мажоре. В конце мелодия снова останавливается перед ре: её играет прыжок Пипа в начале повтора.
Всё тихо и мягко: щипки, маримба, дерево. Ровно 16 тактов, поэтому повтор не слышно."""
import sys, json; sys.path.insert(0, '../kit')
from synth import *
V = json.load(open('voice.json')); DUR = V['dur']; T = {k: v[0] for k, v in V['T'].items()}; E = {k: v[1] for k, v in V['T'].items()}; b = DUR / 64
word = lambda id, w: next(x[1] for x in V['words'] if x[1] >= T[id] - .05 and x[0].lower().startswith(w)); J = .48
mus, sfx = start(DUR)
def land(t, g=1, h=180): put(sfx, t, wood(h), .32 * g, .1); put(sfx, t, pop(380), .07 * g, .1); put(sfx, t - J, whoosh(.42), .05 * g, .1)
def gone(t): put(sfx, t, poof(.4), .15, .1); put(sfx, t + .05, pop(260), .1, .1)
def line(t): put(sfx, t, whoosh(.38), .06, .2)
def re(t, g=1): put(mus, t, mar('D5'), .24 * g); put(mus, t, glock('D6', 1), .05 * g)
def down(t): put(sfx, t, whoosh(.7, 0), .07); tune(b, t / b, [(.1, 'G4'), (.4, 'E4'), (.7, 'C4'), (1, 'G3')], pizz, .15, 0)
def mate(t): put(mus, t, bass('C3', .9), .28); arp(['C5', 'E5', 'G5', 'C6'], t + .12, .1, .065, 'mus'); put(sfx, t + .42, wood(95), .42); put(sfx, t + .55, wood(125), .16)

# зацепка: ре звучит на приземлении, пешка исчезла, мат
walk(b, 0, 'G7', .8); land(.83); re(.83); gone(1.25)
f1 = word('mate', 'checkmate') + .1; put(mus, 2.1, pad(['G3', 'B3', 'D4', 'F4'], 1.8, 0, .6), .17); line(f1 - .7); mate(f1); put(mus, f1, pad(['C3', 'G3', 'E4'], 1.4, 0, .2), .16)
# ход назад: шах
down(E['mate'] + .5); walk(b, 8, 'Am'); tune(b, 8, [(1, 'A4'), (1.5, 'C5'), (2, 'B4'), (3, 'A4')], pizz, .15); line(T['earlier'] + .1); walk(b, 12, 'E7', .8, 0)
# прыжок через клетку: до ... ми (ми приходится на начало такта), и слон закрыт
a = T['jumps'] + .75; put(mus, a, mar('C5'), .2); put(mus, a + J, mar('E5'), .22); land(a + J, 1.1, 110); walk(b, 16, 'C'); tune(b, 16, [(1.5, 'G4'), (2, 'C5'), (3, 'E5')], g=.12); put(sfx, T['blocks'] + .1, wood(300), .26, .2); put(sfx, T['blocks'] + .1, tick(1500), .1, .2)
# странное старое правило: шаг замирает
put(mus, T['rule'] - .3, pad(['D3', 'A3', 'C4', 'F4'], 2.7, 0, .6), .22); tune(b, E['rule'] / b, [(.2, 'A4'), (.7, 'F4')], pizz, .14)
# тень: снова до ... ми, а между ними кто-то тихо тянет ре
put(mus, T['when'] - .3, pad(['A2', 'E3', 'G3', 'C4'], 2.9, 0, .6), .25); put(mus, T['when'] + .2, mar('C5'), .18); put(mus, T['when'] + 1.35, mar('E5'), .18)
s = word('shadow', 'shadow') - .25; put(mus, s - .2, pad(['G2', 'D3', 'G3', 'B3'], 3.3, 0, .6), .24); put(mus, s, ghost([(0, 'B3', 0), (.4, 'D4', .8), (1.7, 'D4', .6), (2.4, 'B3', 0)], .005), .1); put(mus, s + .3, glock('D6', 1.2), .04)
# один ход: тихие часы, пока Пип не поймал тень
p = T['steps'] + .8 + J; c0 = T['onemove'] + .1; n = round((p - c0) / b)
for i in range(n): x = c0 + i * (p - c0) / n; put(sfx, x, wood((420, 330)[i % 2]), .13, (-.2, .2)[i % 2]); put(sfx, x, tick(1700), .04, (-.2, .2)[i % 2])
put(mus, T['onemove'] - .2, pad(['F2', 'C3', 'A3'], 2.2, 0, .5), .2); walk(b, 39, 'F', .85, 0); tune(b, 39, [(1, 'C5'), (1.5, 'F5'), (2, 'A5'), (3, 'G5')], g=.1); put(sfx, T['catch'], pop(480), .08); walk(b, 43, 'G7', .7, 0)
land(p); re(p); put(sfx, p, poof(.35), .08); gone(word('gone', 'gone') - .12)
# слон видит короля: мат
put(mus, E['gone'] - .1, pad(['G2', 'F3', 'B3', 'D4'], T['checkmate'] - E['gone'] + .2, 0, .5), .24); line(T['sees'] + .1); tune(b, T['sees'] / b, [(1, 'G4'), (2, 'A4'), (3, 'B4')], pizz, .18, 0)
f2 = T['checkmate'] + .2; mate(f2); walk(b, 56, 'C', .9); tune(b, 56, [(1, 'E5'), (1.5, 'G5'), (2, 'C6')], g=.13); down(E['checkmate'] + 1.35)
# вопрос: до, ми ... а ре сыграет прыжок в начале повтора
put(mus, 60 * b, bass('F2', .8), .24); tune(b, 60, [(.5, 'C5'), (1.5, 'E5')], g=.17)
for j, x in enumerate(['A3', 'C4', 'F4']): put(mus, 61 * b, pizz(x, .32), .09, -.3 + .3 * j)
put(mus, 62 * b, bass('G2', .8), .24)
for j, x in enumerate(['G3', 'B3', 'F4']): put(mus, 63 * b, pizz(x, .32), .09, -.3 + .3 * j)
finish('vo.wav')
