// Ролик 4 «Отдай ферзя». У белых один ферзь, у чёрных два. Белый встаёт на последнюю пустую клетку возле короля, ладье приходится его съесть, и король заперт своими же. Дальше прыгает конь.
// Позиция из партии на Lichess (задача m5N2w). Любой другой ход белых проигрывает, проверено движком. Какой прыжок выигрывает, ролик не показывает: это вопрос зрителю.
// Правило: одна мысль за раз. Камера: крупно ферзь, вся доска, сторона короля, угол. Так видно, что доска всё время та же.
import { TT, C, S, PI, cl, lerp, seg, io, back, puff, cross, arc, bricks, at, on, keys, ramp, win, see, stage, lock, glow, bubble, txt, voice, player } from '../kit/kit.js';
const DUR = voice.dur, T = {}, E = {}; for (const k in voice.T) [T[k], E[k]] = voice.T[k];
const word = (w, a) => voice.words.find(x => x[0].toLowerCase().startsWith(w) && x[1] >= a - .01)[1];
const talk = (w, t) => !!voice.mouth[w]?.includes(Math.floor(t * 30)), say = (t, a, b) => t < a ? 0 : t < b - .12 ? back(seg(t, a, a + .16)) : 1 - seg(t, b - .12, b);
const bump = (t, a, d) => S(seg(t, a, a + d) * PI), RED = '#ff9f9f', YOURS = '#ffe9ae', THEIRS = '#a9a2ee', EMPTY = '#fff8e2';

/* где стоит камера: [x, y, масштаб, поворот, середина кадра] */
const b = DUR / 60, LAND = 24 * b, TAKE = 36 * b, GO = LAND - 1.05, BACK = DUR - .95; // ферзь встал, ладья съела, камера пошла назад; b — доля музыки
const FACE = (z = 1.86) => [440, 470, z, 0, 985], HOOK = (z = 1.04, c = 500) => [c, c, z, 0, 930], SIDE = (z = 1.42) => [712, 358, z, 0, 900], CORNER = (z = 1.95, cy = 900) => [792, 267, z, 0, cy];
const CAM = [[0, ...FACE()], [T.two - .5, ...FACE(1.94)], [T.two + .42, ...HOOK()], [T.look - 1, ...HOOK(1.08, 484)], [T.look + .45, ...SIDE()], [T.cant - .8, ...SIDE(1.46)], [T.cant + .15, ...CORNER()], [T.which - .7, ...CORNER(2)], [T.which + .1, ...CORNER(1.9, 915)], [BACK, ...CORNER(1.9, 915)], [DUR, ...FACE()]];
// вблизи лишние фигуры почти не видны, на общем плане бледнеют слабее: должно быть понятно, кто белый, а кто чёрный
const PALE = [[T.two - .5, .68], [T.two + .3, .33], [BACK + .2, .33], [DUR - .1, .68]];
const NIGHT = [[T.look - .35, 0], [T.look + .45, 1], [BACK + .05, 1], [DUR - .1, 0]];

/* прыжки коня на выбор: куда, изгиб дуги, конец дуги, буква и её место */
const H6 = at('h6'), OPT = [['g8', [872, 190], [843, 118], 'A', [722, 40]], ['f7', [728, 300], [697, 232], 'B', [687, 176]], ['f5', [730, 330], [697, 384], 'C', [687, 446]]];
const SAID = [T.a + .2, T.b, T.c + .15], HOP = word('jump', T.jump);

function draw(t) {
  const cam = keys(t, CAM), dim = ramp(t, NIGHT), home = seg(t, BACK + .4, BACK + .75), first = 1 - seg(t, T.look + .1, T.look + .6), quiz = win(t, T.which - .2, BACK + .2), stay = (a, z = BACK + .3) => win(t, a, z);
  // белый ферзь: стоит в центре, потом скользит на g8
  const go = io(seg(t, GO, LAND)), D5 = on('d5'), G8 = on('g8'), eaten = t >= TAKE - .04 && !home, q = home ? D5 : { x: lerp(D5.x, G8.x, go), y: lerp(D5.y, G8.y, go) }, settle = bump(t, LAND, .22);
  const kq = Math.max(first, home, stay(T.goes - .3, TAKE + 1)), two = [win(t, T.two + .2, T.trust - .1), win(t, T.two + .62, T.trust - .05)];
  // чёрный король: спокоен, потом видит, что бежать некуда
  const kk = stay(T.look - .3), check = t >= LAND - .04 && t < TAKE, a1 = bump(t, T.cant + .2, .62), a2 = bump(t, T.locked + .95, .44), a3 = bump(t, T.locked + 1.6, .44), relief = t > TAKE + .3 && t < T.locked + .55, caged = t > T.locked + .55;
  const H8 = on('h8'), kwall = stay(T.wall - .15), wall = seg(t, T.wall + .75, T.wall + 1.75), wall8 = seg(t, T.locked + .25, T.locked + 1);
  // ладья f8 съедает ферзя
  const F8 = on('f8'), rk = io(seg(t, TAKE - .5, TAKE)), krook = stay(T.rook - .3), rook = { x: lerp(F8.x, G8.x, rk), y: F8.y }, flat = bump(t, TAKE, .24);
  const kn = Math.max(stay(T.guard - .25, T.rook + .55), .5 * stay(T.rook + .1), stay(T.jump - .2)), hop = bump(t, HOP - .12, .55), ask = quiz > .2 ? SAID.filter(x => t >= x - .1).length : 0;
  const big = 1 + .16 * (1 - dim); // днём главные фигуры такие же крупные, как ночью
  const units = [
    { type: 'q', c: 'w', ...q, h: 130 * big, k: kq, op: eaten ? 0 : 1, open: talk('queen', t), rot: go > 0 && go < 1 ? 7 * S(go * PI) : 0, sy: 1 - .07 * settle + 1e-4, sx: 1 + .05 * settle, lift: go > 0 ? 0 : 14 * bump(t, T.give + .25, .5), wink: t > E.trust - .1 && t < E.trust + .6, mood: 'smile',
      look: t > T.two + .2 && t < T.trust - .2 ? [-.5, .8] : t > T.trust - .2 && t < T.look - .5 ? [0, .15] : go > 0 && go < 1 ? [.7, -.7] : t >= LAND && t < T.rook ? [.9, .1] : t >= T.rook && t < TAKE ? [-.8, .1] : [0, 0] },
    { type: 'p', c: 'w', ...on('d4'), h: 122 * (1 + (big - 1) * .75), crown: true, k: Math.max(first, home, stay(T.goes - .3, T.check + .6)), big: .12, lift: 16 * bump(t, word('queen', T.give) - .05, .42) + 12 * bump(t, T.two + .8, .4), mood: t > T.two + .2 && t < E.trust ? 'shock' : t < T.two || home ? 'worry' : t < T.look ? 'smile' : 'worry', look: go > .2 ? [.8, -.7] : [0, -1] },
    { type: 'q', c: 'b', ...on('a4'), h: 128 * big, k: two[0], mood: 'smug', look: see(on('a4'), D5), lift: 24 * bump(t, T.two + .3, .46) }, { type: 'q', c: 'b', ...on('c1'), h: 128 * big, k: two[1], mood: 'smug', look: see(on('c1'), D5), lift: 24 * bump(t, T.two + .72, .46) },
    { type: 'k', c: 'b', ...H8, h: 122, k: kk, dx: -34 * a1 - 20 * a2, dy: 20 * a3, lift: 12 * bump(t, LAND, .34),
      mood: caged ? (t > E.locked - .3 && t < T.jump ? 'sad' : t < E.locked ? 'shock' : 'worry') : relief ? 'joy' : check ? (a1 > .1 ? 'angry' : 'shock') : 'smug',
      look: check || a1 > .1 ? (t > T.guard && t < T.rook - .2 ? [0, .9] : [-.9, .1]) : t > T.empty && t < LAND ? [-.9, 0] : caged ? (a2 > .1 ? [-1, 0] : a3 > .1 || t > T.jump ? [-.1, .9] : [0, 0]) : [0, 0] },
    ...['g7', 'h7'].map(s => ({ type: 'p', c: 'b', ...on(s), k: kwall, mood: caged ? 'worry' : 'smug', look: caged ? see(on(s), H8) : [0, .4], dy: s === 'h7' ? 5 * a3 : 0 })),
    { type: 'r', c: 'b', ...rook, k: krook, rot: -6 * S(rk * PI), sy: 1 - .1 * flat + 1e-4, dx: -5 * a2, mood: caged ? 'shock' : rk > .1 ? 'smug' : 'worry', look: caged ? [.9, .1] : [.9, 0] },
    { type: 'n', c: 'w', ...on('h6'), k: kn, lift: 46 * hop + 12 * Math.abs(S(seg(t, T.which + .05, T.which + .8) * PI)), mood: hop > .05 ? 'joy' : t > T.jump ? 'smile' : 'smug', look: ask ? see(on('h6'), on(OPT[ask - 1][0])) : t < T.rook ? [-.4, -.9] : [-.6, 0] },
    ...[['n', 'b', 'g6'], ['p', 'b', 'a6'], ['b', 'b', 'b2'], ['p', 'w', 'e5'], ['p', 'w', 'g3'], ['p', 'w', 'h2'], ['n', 'w', 'f1'], ['k', 'w', 'g1']].map(([type, c, s]) => ({ type, c, ...on(s), k: 0 })),
  ];
  // язык цвета: светлая клетка — твоя фигура, фиолетовая — чужая, розовая — под ударом
  const empty = win(t, T.empty - .05, LAND - .1), tiles = { d5: [Math.max(first, home, t < GO + .25 ? stay(T.goes - .3) : 0), YOURS], a4: [two[0], THEIRS], c1: [two[1], THEIRS], h8: [kk, check ? RED : THEIRS], g7: [kwall, THEIRS], h7: [kwall, THEIRS], h6: [kn, YOURS],
    f8: [t < TAKE - .2 ? krook : 0, THEIRS], g8: t < LAND - .1 ? [empty, EMPTY] : t < TAKE - .05 ? [1, YOURS] : [stay(0), THEIRS], f7: [stay(T.which + .5), YOURS], f5: [stay(T.which + .65), YOURS] };
  const beat = .5 + .5 * S((t - T.empty) * 2 * PI / (2 * b)), frame = (s, k, c, dash = '') => { if (k <= 0) return ''; const [x, y] = at(s); return `<rect x="${x - 55}" y="${y - 55}" width="110" height="110" rx="12" fill="none" stroke="${c}" stroke-width="8" ${dash} opacity="${k}"/>`; };
  const under = glow(D5.x, D5.y + 10, 118, .85 * Math.max(first, home) * (1 - dim)) + bricks('g7', wall, kwall) + bricks('h7', wall, kwall) + bricks('g8', wall8, stay(0)) + glow(G8.x, G8.y, 92 + 10 * beat, empty * .9) + frame('g8', empty * (.55 + .45 * beat), C.ink, 'stroke-dasharray="20 14"')
    + OPT.map(([s], i) => frame(s, stay(T.which + .35 + .15 * i), C.sun)).join('') + (t < TAKE + .6 ? puff(G8.x, G8.y + 10, seg(t, TAKE - .06, TAKE + .58), 84, 12) : '');
  const badge = (s, [x, y], k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${k})"><circle r="33" fill="${C.sun}" stroke="${C.ink}" stroke-width="6"/><text y="16" font-size="46" font-weight="900" fill="${C.ink}" text-anchor="middle">${s}</text></g>`, gone = 1 - seg(t, BACK - .05, BACK + .2);
  const over = bubble(D5.x, D5.y - 76, 'TRUST ME.', say(t, T.trust - .06, E.trust + .8), { dx: -14, size: 50 })
    + cross(H8.x, H8.y - 122, .62, back(seg(t, T.cant + .5, T.cant + .72)) * (1 - seg(t, T.guard - .3, T.guard - .1)))
    + arc([922, 262], [872, 190], [843, 118], io(seg(t, T.guard + .05, T.guard + .6)), 1 - seg(t, T.rook + .2, T.rook + .5))
    + lock(H8.x + 4 * S(seg(t, E.locked + .05, E.locked + .5) * 6 * PI) * (1 - seg(t, E.locked + .05, E.locked + .5)), H8.y + 45, .74, back(seg(t, E.locked - .16, E.locked + .04)) * gone)
    + OPT.map(([s, c, e], i) => arc(i ? [890, i === 1 ? 296 : 330] : [922, 262], c, e, io(seg(t, SAID[i] - .18, SAID[i] + .22)), gone)).join('') + OPT.map(([, , , l, p], i) => badge(l, p, back(seg(t, SAID[i], SAID[i] + .22)) * gone)).join('');
  // надписи: одна за раз. Первый вопрос стоит сверху с самого первого кадра, чтобы было понятно и без звука
  const q1 = Math.max(1 - io(seg(t, T.two - .42, T.two - .2)), io(seg(t, DUR - .32, DUR - .04))), q2 = win(t, T.two + .1, T.trust - .1, .2), ask0 = (q1 > 0 ? `<g opacity="${q1}" transform="translate(0 430) scale(1 -1)"><rect width="1080" height="430" fill="url(#gC)"/></g>` + txt('GIVE AWAY', 500, 236, 126, { op: q1 }) + txt('YOUR ONLY QUEEN?', 500, 332, 80, { fill: C.sun, op: q1 }) : '') + (q2 > 0 ? txt('WHEN HE', 500, 220, 104, { op: q2 }) + txt('HAS TWO?', 500, 332, 104, { fill: C.sun, op: q2 }) : '');
  const chk = win(t, T.check - .05, T.cant - .3, .14), chkT = chk > 0 ? txt('CHECK!', 477, 300, 168, { fill: '#ffd02e', k: lerp(.75, 1, back(seg(t, T.check - .05, T.check + .17))), op: chk }) : '';
  const c0 = T.a - .12, c1 = win(t, c0, BACK + .15, .2), c2 = win(t, T.c + .3, BACK + .15, .25), abc = c1 > 0 ? txt('A, B OR C?', 500, 236, 122, { fill: C.sun, k: lerp(.8, 1, back(seg(t, c0, c0 + .22))), op: c1 }) + (TT ? txt('One jump wins', 500, 318, 60, { op: c2 }) : `<text x="500" y="314" font-size="52" font-weight="700" fill="#fffaf0" stroke="${C.ink}" stroke-width="12" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" opacity="${c2}">Play it free. See our profile</text>`) : '';
  return [stage(t, cam, { dim, fade: ramp(t, PALE), units, tiles, under, over }), ask0 + chkT + abc, ramp(t, [[T.look - .5, 0], [T.look - .05, 1], [BACK + .1, 1], [DUR - .2, 0]])];
}
player({
  dur: DUR, draw, tt: [T.c + .3, BACK + .15],
  cap: "~Would you give away your only queen...|~when he has two?|~Trust me.|Look at his king.|His own pawns/are like a wall.|There's only/one empty square.|So your queen/goes right there.|~Check!|He can't take her.|Your knight/is guarding her.|So his rook/has to do it.|Now his own army/has locked him in.|And only one piece/can jump over walls.|Which jump/wins the game?|~Is it A...|~B...|~or C?",
});
