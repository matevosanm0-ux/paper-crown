// Ролик 2 «Тень». Пешка прыгает через клетку и оставляет на ней тень. Тень живёт один ход, и поймать её может только пешка.
// Позиция из партии на Lichess (задача jObe5): у чёрных был один законный ход, g7-g5, и он проиграл сразу.
// Правило этого ролика: одна мысль за раз. Название хода нарочно не сказано: его спрашиваем у зрителя.
import { TT, W, C, S, PI, cl, lerp, seg, io, inn, back, ghost, puff, at, on, hop, keys, ramp, win, see, stage, reach, glow, bubble, txt, voice, player } from '../kit/kit.js';
const DUR = voice.dur, T = {}, E = {}; for (const k in voice.T) [T[k], E[k]] = voice.T[k];
const word = (id, w) => voice.words.find(x => x[1] >= T[id] - .05 && x[0].toLowerCase().startsWith(w))[1], bump = (t, a, d) => S(seg(t, a, a + d) * PI);
// язык цвета: светлая клетка — твоя фигура, фиолетовая — чужая, розовая — под ударом, сиреневая — тень
const RED = '#ff9f9f', YOURS = '#ffdf7a', THEIRS = '#a9a2ee', SHADE = '#e6e2ff';
const [H4, G5, G6, G7, F6] = ['h4', 'g5', 'g6', 'g7', 'f6'].map(at);

/* когда что происходит */
const A = { hop: .35, gone: 1.25, fall: word('mate', 'checkmate') + .1, back: E.mate + .5, rest: T.earlier + .1, jump: T.jumps + .75, arc: T.when + .2, shade: word('shadow', 'shadow') - .25, pip: T.steps + .8, poof: word('gone', 'gone') - .12, fall2: T.checkmate + .2, reset: E.checkmate + 1.35, ready: T.name - .1 };
const J = .48, land = A.pip + J;

/* камера: [x, y, масштаб, поворот, середина кадра]; до 930 по ширине, ниже 1336 начинаются субтитры */
const ACTION = (z = 2.1) => [565 + 518 / z, 625 - 436 / z, z, 0, 900], CLOSE = (z = 2.6) => [625 + 520 / z, 500 - 436 / z, z, 0, 900], MATE = (z = 1.04) => [125 + 518 / z, 750 - 436 / z, z, 0, 900];
// день — партия, ночь — разбираем правило: темно всё, кроме того, о чём речь
const NIGHT_ = [[A.back + .1, 0], [A.rest - .1, 1], [A.fall2 - .3, 1], [A.fall2 + .3, 0]];
// между переездами камера медленно приближается, чтобы кадр не замирал; в конце отъезжает ровно в первый кадр
const CAM = [[0, ...ACTION()], [A.fall + .6, ...ACTION(2.17)], [A.rest, ...ACTION()], [E.blocks + .15, ...ACTION(2.18)], [T.rule + .3, ...CLOSE()], [T.onemove - .85, ...CLOSE(2.72)], [T.onemove - .05, ...ACTION()], [T.sees - .95, ...ACTION(2.18)], [T.sees - .05, ...MATE()], [A.reset, ...MATE(1.07)], [A.ready, ...ACTION(2.16)], [DUR, ...ACTION()]];

const glide = (t, a, b, t0, t1, up = 24) => { const p = hop(t, a, b, t0, t1, up); return { ...p, sx: 1, sy: 1 }; };
const pipAt = t => t < A.back ? hop(t, 'h5', 'g6', A.hop, A.hop + J, 60) : t < A.pip - .2 ? glide(t, 'g6', 'h5', A.back + .1, A.rest - .2) : t < A.reset ? hop(t, 'h5', 'g6', A.pip, land, 60) : glide(t, 'g6', 'h5', A.reset + .1, A.ready);
const foeAt = t => t < A.back + .25 ? on('g5') : t < A.jump - .2 ? glide(t, 'g5', 'g7', A.back + .25, A.rest, 70) : hop(t, 'g7', 'g5', A.jump, A.jump + J, 84);
const foeOp = t => t < A.back ? 1 - seg(t, A.gone, A.gone + .12) : t < A.poof ? seg(t, A.back, A.back + .25) : t < A.reset + .3 ? 1 - seg(t, A.poof, A.poof + .12) : seg(t, A.reset + .3, A.reset + .65);
const fell = (t, a, b) => inn(seg(t, a, a + .42)) * (1 - io(seg(t, b, b + .5))), dust = (p, t, a) => puff(p[0], p[1] + 14, seg(t, a - .04, a + .6), 66, 11, SHADE);

function draw(t) {
  const p = pipAt(t), f = foeAt(t), fop = foeOp(t), hook = t < A.back + .3, end = t > A.reset + .3, fall = fell(t, A.fall, A.back + .1) + fell(t, A.fall2, A.reset), flies = q => q.k > 0 && q.k < 1;
  const show = t < A.back + .3 ? 1 - seg(t, A.back - .1, A.back + .25) : io(seg(t, A.reset + .1, A.reset + .6)), check = win(t, T.earlier - .15, E.jumps + .15), jump = win(t, T.jumps - .3, T.rule + .1), block = win(t, A.jump + J - .04, T.rule + .1, .2), close = win(t, T.rule - .2, T.onemove - .1);
  // тень живёт один ход: кольцо убывает, пока Пип до неё добирается
  const wait = win(t, T.onemove - .4, T.steps + .1), only = win(t, T.catch - .1, T.steps + .1), steps = win(t, T.steps - .2, T.sees - .15), mate = win(t, T.sees - .45, A.reset + .1), net = win(t, T.checkmate - .05, A.reset + .1);
  const shade = io(seg(t, A.shade, A.shade + .5)) * (1 - seg(t, land - .03, land));
  const inCheck = (t > A.fall - .6 && t < A.back + .1) || (t > T.earlier - .1 && t < A.jump + J) || t > T.sees + .1 && t < A.reset;
  const units = [
    // Пип и чёрная пешка
    { type: 'p', c: 'w', crown: true, big: .12, ...p, k: Math.max(only, steps, mate, show), lift: (p.lift || 0) + (only > .5 ? 26 * Math.abs(S(seg(t, T.catch + .1, T.catch + .95) * 2 * PI)) : 0), sx: p.sx ?? 1, sy: (p.sy ?? 1) + 1e-4, look: t < A.hop || only > .3 || (steps > .3 && t < land) || end ? [-.7, -.6] : [0, 0], mood: fall > .1 || (steps > .3 && t >= A.poof) ? 'joy' : hook && t > A.hop + J ? 'smug' : flies(p) || only > .3 ? 'joy' : 'smile' },
    ...(fop > 0 ? [{ type: 'p', c: 'b', big: .12, ...f, op: fop, k: Math.max(jump, close, wait, steps, show), sx: f.sx ?? 1, sy: (f.sy ?? 1) + 1e-4, lift: f.lift || 0, dx: t > T.gone + .1 && t < A.poof ? S(t * 42) * 2.5 : 0, mood: (hook && t > A.hop + J) || (t > land && t < A.poof + .2) ? 'shock' : 'smug', look: t > land - .2 && t < A.reset || (hook && t > A.hop) ? [0, -1] : close > .5 || wait > .5 ? [0, 0] : [0, .4] }] : []),
    // чёрный король
    { type: 'k', c: 'b', ...on('f6'), big: .12, k: Math.max(check, block, mate, show), rot: -80 * fall, op: 1, lift: 0, mood: inCheck ? 'shock' : block > .3 ? 'joy' : t > land && t < T.sees ? 'worry' : hook && t > A.gone ? 'worry' : 'smug', look: fall > .1 ? [0, -1] : inCheck ? see(on('f6'), on('h4')) : hook || end ? see(on('f6'), p) : [.8, .5] },
    // остальные белые
    { type: 'b', c: 'w', ...on('h4'), big: .12, k: Math.max(check, block, mate, show * (t < 5 ? seg(t, A.fall - .9, A.fall - .5) : 0)), mood: block > .5 && t > A.jump + J ? 'worry' : inCheck || fall > .1 ? 'joy' : 'smile', look: see(on('h4'), on('f6')) },
    ...[['r', 'b7'], ['b', 'f5'], ['k', 'f4']].map(([type, s]) => ({ type, c: 'w', ...on(s), k: net, mood: fall > .1 ? 'joy' : 'smile', look: see(on(s), on('f6')) })),
    ...['g4', 'f3'].map(s => ({ type: 'p', c: 'w', ...on(s), k: 0, mood: 'smile', look: [0, -1] })),
    ...[['p', 'h6'], ['p', 'b4'], ['b', 'a2'], ['r', 'b2'], ['n', 'c2']].map(([type, s]) => ({ type, c: 'b', ...on(s), k: 0, mood: hook && t > A.gone ? 'shock' : 'smile', look: (hook || end) && s === 'h6' ? [-1, .4] : [0, 0] })),
  ];
  // клетки на свету
  const tiles = {}, put = (s, k, c) => { if (k > 0 && !(tiles[s]?.[0] >= k)) tiles[s] = [k, c]; }, L1 = win(t, A.fall - .7, A.back + .1), L2 = check, L3 = mate;
  put(t > A.jump + J / 2 && t < A.back + 99 ? 'g5' : 'g7', Math.max(jump, close) * (flies(f) ? .0 : 1), THEIRS); put('g5', win(t, T.onemove - .4, A.poof + .25), THEIRS); put('g7', close * .4, THEIRS);
  put('h5', Math.max(only, steps * (t < land ? 1 : 0)), YOURS); put('g6', t > land - .05 && t < A.reset + .2 ? Math.max(steps, mate) : 0, YOURS); put('g6', shade, SHADE); if (hook && t > A.hop + J) put('g6', win(t, A.hop + J - .02, A.back + .1, .15), YOURS);
  put('h5', show * (hook && t > A.hop + J ? 0 : 1), YOURS); put('g5', show * (hook && t > A.gone + .1 ? 0 : 1), THEIRS); put('f6', show * (1 - L1), THEIRS); put('g5', L1, RED); put('h4', show * (t < 5 ? seg(t, A.fall - .9, A.fall - .5) : 0), YOURS);
  put('h4', Math.max(check, block, mate), YOURS); put('f6', Math.max(L1, L2 * (t < A.jump + J ? 1 : 0), L3), RED); put('f6', block, THEIRS);
  if (L2 > 0 && t < A.jump + J / 2) put('g5', L2 * io(seg(t, T.earlier + .1, T.earlier + .5)), RED);
  for (const s of ['g5', 'g7', 'f7', 'e7', 'e6', 'e5']) put(s, net, RED); put('g5', L3 * io(seg(t, T.sees + .1, T.sees + .5)), RED); for (const s of ['b7', 'f5', 'f4']) put(s, net, YOURS);
  // линия слона: до короля или до пешки, которая её закрыла
  const from = [H4[0] - 30, H4[1] - 30], toK = [F6[0] + 34, F6[1] + 34], toP = [G5[0] + 40, G5[1] + 40];
  const under = reach(from, toK, io(seg(t, A.fall - .7, A.fall - .3)), L1) + reach(from, t > A.jump + J * .6 ? [lerp(toK[0], toP[0], io(seg(t, A.jump + J * .6, A.jump + J))), lerp(toK[1], toP[1], io(seg(t, A.jump + J * .6, A.jump + J)))] : toK, io(seg(t, T.earlier + .1, T.earlier + .5)), Math.max(check, block)) + reach(from, toK, io(seg(t, T.sees + .1, T.sees + .5)), mate);
  // путь прыжка и тень
  const k = io(seg(t, A.arc, A.arc + 1.2)), arc = close > 0 && k > 0 ? `<g opacity="${close}"><path d="M${G7[0] + 30} ${G7[1]} Q${G6[0] + 112} ${G6[1]} ${G5[0] + 34} ${G5[1] - 12}" fill="none" stroke="#fffaf0" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 17" mask="url(#mArc)"/><mask id="mArc" maskUnits="userSpaceOnUse" x="600" y="0" width="500" height="700"><path d="M${G7[0] + 30} ${G7[1]} Q${G6[0] + 112} ${G6[1]} ${G5[0] + 34} ${G5[1] - 12}" fill="none" stroke="#fff" stroke-width="30" pathLength="1" stroke-dasharray="${k} 2"/></mask></g>` : '';
  const ring = win(t, T.onemove - .1, land + .15, .2), left = 1 - .86 * seg(t, T.onemove + .15, land), R = 62, timer = ring > 0 ? `<g opacity="${ring}"><circle cx="${G6[0]}" cy="${G6[1]}" r="${R}" fill="none" stroke="${C.ink}" stroke-width="15"/><circle cx="${G6[0]}" cy="${G6[1]}" r="${R}" fill="none" stroke="${C.sun}" stroke-width="8" pathLength="1" stroke-dasharray="${left} 2" transform="rotate(-90 ${G6[0]} ${G6[1]})"/></g>` : '';
  const spirit = shade > 0 ? ghost(t, G6[0], G6[1] + 52, lerp(96, 118, shade), { op: shade, look: only > .3 || steps > .3 ? [.8, .4] : [0, 0], mouth: wait > .3 || steps > .3 ? 'sad' : 'o', body: .72 }) : '';
  const over = arc + bubble(p.x, p.y - 70 - (p.lift || 0), 'PIP', only > 0 ? back(seg(t, T.catch - .1, T.catch + .1)) * (1 - seg(t, T.steps - .1, T.steps + .05)) : 0, { dx: 4, size: 34, fill: C.sun })
    + bubble(F6[0], F6[1] - 66, '?', back(seg(t, A.gone + .35, A.gone + .55)) * (1 - seg(t, A.fall - .75, A.fall - .62)), { size: 46, fill: '#4b4788', col: '#fff' }) + dust(G5, t, A.gone) + dust(G5, t, A.poof) + puff(G6[0], G6[1] + 20, seg(t, land - .04, land + .5), 62, 9, '#cfc8ff');
  const m = win(t, A.fall2 + .05, A.reset), big = m > 0 ? txt('CHECKMATE!', 477, 430, 122, { fill: C.sun, k: lerp(.75, 1, back(seg(t, A.fall2 + .05, A.fall2 + .33))), op: m }) : '';
  const qo = seg(t, T.name - .1, T.name + .02) * (1 - seg(t, DUR - .22, DUR - .08)), qk = lerp(.8, 1, back(seg(t, T.name - .1, T.name + .18)));
  const ask = qo > 0 ? `<g opacity="${qo}">${txt('CAN YOU NAME', 477, 290, 104, { fill: '#fffaf0', k: qk })}${txt('THIS MOVE?', 477, 405, 128, { fill: C.sun, k: qk })}${TT ? '' : `<text x="477" y="487" font-size="52" font-weight="700" fill="#fffaf0" stroke="${C.ink}" stroke-width="12" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">Play it free. See our profile</text>`}</g>` : '';
  return stage(t, keys(t, CAM), { dim: ramp(t, NIGHT_), fade: .74, units, tiles, under: under + timer + spirit, over }) + big + ask;
}
player({
  dur: DUR, draw, tt: [T.name - .1, DUR],
  cap: "This move/looks illegal.|But it's checkmate.|One move earlier,/the black king is in check.|So this pawn/jumps two squares,|and blocks/the bishop.|But chess has/a strange old rule.|When a pawn/jumps two squares,|it leaves a shadow/on the square it skipped.|For just one move,|another pawn/can catch it.|So Pip steps/on the shadow...|and the real pawn/is gone!|Now the bishop/sees the king.|~Checkmate.|~Can you name this move?",
});
