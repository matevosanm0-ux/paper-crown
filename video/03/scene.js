// Ролик 3 «Съешь меня». Ладья просит, чтобы её взяли, а король убегает: если взять, белым станет нечем ходить, и это пат.
// Позиция из партии на Lichess (задача O9fK6). Погоня в конце приходит в первый кадр и правда не кончается, это проверено перебором.
// Правило этого ролика: одна мысль за раз. Камера бывает только в трёх местах: погоня, вся доска, угол белых.
import { TT, C, S, PI, cl, lerp, seg, io, back, puff, tick, at, on, hop, keys, ramp, win, see, stage, lock, reach, glow, bubble, sweat, txt, voice, player } from '../kit/kit.js';
const DUR = voice.dur, T = {}, E = {}; for (const k in voice.T) [T[k], E[k]] = voice.T[k];
const talk = (w, t) => !!voice.mouth[w]?.includes(Math.floor(t * 30)), say = (t, a, b) => t < a ? 0 : t < b - .12 ? back(seg(t, a, a + .16)) : 1 - seg(t, b - .12, b);
const bump = (t, a, d) => S(seg(t, a, a + d) * PI), RED = '#ff9f9f', YOURS = '#ffe9ae', THEIRS = '#a9a2ee', NIGHT = { fill: '#4b4788', col: '#fff' };

/* где стоит камера: [x, y, масштаб, поворот, середина кадра] */
const CHASE = (z = 2.5) => [160, 877 - 420 / z, z, 0, 900], FIT = (left, z) => [left + 518 / z, 1000 - 436 / z, z, 0, 900], ALL = (z = .9) => FIT(0, z), CORNER = (z = 1.21) => FIT(250, z);
const CAM = [[0, ...CHASE()], [T.trap - .2, ...CHASE(2.54)], [T.trap + .7, ...CHASE(2.66)], [T.losing - .7, ...CHASE(2.68)], [T.losing + .2, ...ALL()], [T.king - .75, ...ALL(.91)], [T.king + .1, ...CORNER()], [T.only - .7, ...CORNER(1.22)], [T.only + .15, ...CHASE()], [E.if + .5, ...CHASE(2.54)], [E.if + 1.3, ...CORNER()], [T.runs - .55, ...CORNER(1.22)], [T.runs + .3, ...CHASE(2.5)], [DUR, ...CHASE(2.5)]];

/* погоня: ладья приземляется, король отходит */
const J = .44, b = DUR / 59, NEXT = [[54 * b, 'b3', 'b2'], [56.5 * b, 'b2', 'b3'], [DUR, 'b3', 'b4']]; // последние три прыжка ладьи (момент приземления); b — доля музыки
const ROOK = [[0, 'b3', 'b4'], [5 * b, 'b4', 'b3'], ...NEXT], KING = [[T.no + .36, 'a4', 'a3'], [3.62, 'a3', 'a2'], [NEXT[0][0] + .55, 'a2', 'a3'], [NEXT[1][0] + .5, 'a3', 'a4']];
const IFR = [T.if + .5, 'b3', 'b2'], IFK = [E.if - .36, 'a2', 'b2'], WHATIF = t => t >= T.if - .1 && t < T.runs - .4;
const rookAt = t => { const m = ROOK.filter(x => t >= x[0] - J - .14).at(-1) || ROOK[0]; return hop(t, m[1], m[2], m[0] - J, m[0], 74); };
const kingAt = t => { const m = KING.filter(x => t >= x[0] - .14).at(-1); return m ? hop(t, m[1], m[2], m[0], m[0] + J, 46) : on('a4'); };
const checked = t => WHATIF(t) ? (t >= IFR[0] && t < IFK[0] ? 'a2' : '') : [['a4', 0, KING[0][0]], ['a3', 5 * b, KING[1][0]], ['a2', NEXT[0][0], KING[2][0]], ['a3', NEXT[1][0], KING[3][0]]].find(x => t >= x[1] && t < x[2])?.[0];

const NIGHT_ = [[T.trap - .3, 0], [T.trap + .2, 1], [E.only + .1, 1], [T.if + .15, 0], [E.if + .5, 0], [E.if + 1.1, 1], [T.runs - .45, 1], [T.runs + .1, 0]];
const TRY = { king: T.king + .28, bishop: T.bishop + .3, pawn: T.pawn + .34 }, LOCK = { h1: E.king - .1, g1: E.bishop + .12, h4: E.pawn - .12 };

function draw(t) {
  const if_ = WHATIF(t), eaten = if_ && t >= IFK[0] + J, r = if_ ? hop(t, IFR[1], IFR[2], IFR[0] - J, IFR[0], 74) : rookAt(t), k = if_ ? hop(t, IFK[1], IFK[2], IFK[0], IFK[0] + J, 60) : kingAt(t), flies = p => p.k > 0 && p.k < 1;
  const cam = keys(t, CAM), far = cl((2.35 - cam.z) / .6), dim = ramp(t, NIGHT_), last = t > T.runs - .3, trap = win(t, T.trap - .1, T.losing - .2), you = win(t, T.losing - .25, T.king - .4), them = win(t, T.losing + .62, T.king - .4), only = win(t, T.only - .1, T.if + .2), free = t >= T.saved, end = win(t, E.if + .6, T.runs - .15);
  const flat = if_ ? seg(t, IFK[0] + J - .1, IFK[0] + J) : 0, on1 = win(t, T.king - .25, T.bishop - .1), on2 = win(t, T.bishop - .3, T.pawn - .1), on3 = win(t, T.pawn - .3, T.only - .15), W1 = Math.max(you, end);
  const a1 = bump(t, TRY.king, .5), a2 = bump(t, TRY.bishop, .62), a3 = bump(t, TRY.pawn, .5), bonk = bump(t, TRY.pawn + .2, .3), pulse = bump(t, T.nomoves + .28, .5), glad = i => free ? Math.abs(S(seg(t, T.saved + .1 + i * .13, T.saved + .9 + i * .13) * 2 * PI)) * 20 : 0;
  const mad = t > T.losing + .7 && t < T.king, sad = t > T.losing + .8 && !free, calm = t > T.nocheck + .9 && !free, H1 = on('h1');
  // белые: король, слон и Пип
  const mood = (s, tries) => free ? 'joy' : calm ? 'smile' : tries > .15 ? 'shock' : sad ? (t > LOCK[s] ? 'sad' : 'worry') : 'smile', wob = pulse * S(t * 40) * 3;
  const units = [
    { type: 'k', c: 'w', ...H1, big: .24, k: Math.max(W1, on1, on2), mood: mood('h1', Math.max(a1, a2)), look: a2 > .1 ? [-1, 0] : a1 > .1 ? [0, -1] : calm ? [-.3, -.3] : [0, 0], dy: -36 * a1, dx: wob, lift: glad(0) },
    { type: 'b', c: 'w', ...on('g1'), big: .24, k: Math.max(W1, on2), mood: mood('g1', 0), look: a2 > .1 ? [-.8, -.8] : [0, 0], dx: -36 * a2 + wob, dy: -36 * a2, lift: glad(1) },
    { type: 'p', c: 'w', ...on('h4'), crown: true, big: .24, k: Math.max(W1, on3), mood: mood('h4', bonk), look: t > T.pawn && t < E.pawn ? [0, -1] : [0, 0], lift: 33 * a3 + glad(2), dx: wob, sy: 1 - .12 * bonk + 1e-4 },
    { type: 'p', c: 'b', ...on('h5'), k: Math.max(on3, them), mood: 'smug', look: [0, 1], dy: -9 * bonk },
    { type: 'r', c: 'b', ...on('e2'), k: Math.max(on1, them), mood: 'smug', look: [1, 0] }, { type: 'r', c: 'b', ...on('c1'), op: far, k: Math.max(on2, them), mood: 'smug', look: [1, 0] },
    ...[['b', 'e7'], ['p', 'g6'], ['p', 'd5'], ['p', 'g4']].map(([type, s]) => ({ type, c: 'b', ...on(s), k: them, mood: 'smug', look: mad ? see(on(s), H1) : [0, 0] })),
    // чёрный король
    { type: 'k', c: 'b', ...k, k: last ? 1 : them, open: talk('king', t), lift: k.lift || 0, sx: k.sx ?? 1, sy: (k.sy ?? 1) + 1e-4, look: eaten ? [0, 0] : trap > .2 ? see(k, r) : flies(k) ? [0, k.y > 600 && !last ? 1 : -1] : see(k, r),
      mood: eaten ? 'joy' : if_ ? (t > IFK[0] - .55 ? 'smug' : 'worry') : mad ? 'smug' : checked(t) || flies(k) ? 'shock' : 'worry' },
    // белая ладья
    ...(eaten ? [] : [{ type: 'r', c: 'w', ...r, k: Math.max(trap, you, only), open: talk('rook', t), lift: (r.lift || 0) + (only ? 34 * Math.abs(S(seg(t, T.only + .25, T.only + 1.15) * 2 * PI)) : 0), sx: (r.sx ?? 1) * (1 + .25 * flat), sy: (r.sy ?? 1) * (1 - .6 * flat) + 1e-4, look: trap > .3 || only > .3 ? [0, 0] : see(r, k),
      mood: trap > .3 ? 'smug' : only > .3 || flies(r) ? 'joy' : if_ ? 'beg' : t > T.no && t < 2.5 ? 'sad' : t > T.losing + .7 && t < T.only ? 'worry' : last ? 'joy' : 'beg' }]),
  ];
  const red = checked(t), tiles = {}; if (red) tiles[red] = [1, RED];
  // язык цвета: светлая клетка — твоя фигура, фиолетовая — чужая, розовая — под ударом
  const mine = { h1: Math.max(W1, on1, on2), g1: Math.max(W1, on2), h4: Math.max(W1, on3), b3: Math.max(you, only) }, his = { e2: Math.max(them, on1), c1: Math.max(them, on2), h5: Math.max(them, on3) };
  for (const s in mine) tiles[s] = [mine[s], YOURS]; for (const s of ['a2', 'c1', 'e2', 'g4', 'h5', 'd5', 'g6', 'e7']) tiles[s] ??= [his[s] ?? them, THEIRS];
  if (on1 > 0) for (const s of ['f2', 'g2', 'h2']) tiles[s] = [on1 * io(seg(t, T.king - .05, T.king + .25)), RED];
  if (on2 > 0) for (const s of ['d1', 'e1', 'f1']) tiles[s] = [on2 * io(seg(t, T.bishop - .05, T.bishop + .25)), RED];
  if (on2 > 0 && a2 > .3) tiles.h1 = [1, RED];
    const e2 = at('e2'), c1 = at('c1'), under = reach([e2[0] + 46, e2[1]], [992, e2[1]], io(seg(t, T.king - .05, T.king + .3)), on1) + reach([c1[0] + 46, c1[1]], [lerp(772, 898, cl(a2 * 1.6 - .3)), c1[1]], io(seg(t, T.bishop - .05, T.bishop + .3)), on2) + glow(r.x, r.y + 4, 112, only * .9) + (if_ ? puff(at('b2')[0], at('b2')[1] + 14, seg(t, IFK[0] + J - .05, IFK[0] + J + .55), 78, 11) : '');
  const over = [['h1', on1], ['g1', on2], ['h4', on3]].map(([s]) => { const p = on(s); return lock(p.x + (t > LOCK[s] ? wob : 0), p.y + 45, .74, back(seg(t, LOCK[s], LOCK[s] + .2)) * (1 + .3 * pulse), seg(t, T.saved + .05, T.saved + .6)); }).join('')
    + tick(H1.x, H1.y - 122, .62, back(seg(t, T.nocheck + 1.15, T.nocheck + 1.4)) * (1 - seg(t, T.draw - .25, T.draw - .05))) // короля никто не бьёт
    + (!if_ && !last && t < 3.9 ? sweat(k.x, k.y - 22 - (k.lift || 0), t * .5, 2) : '')
    + bubble(r.x, r.y - 52 - (r.lift || 0), 'TAKE ME!', t < 1 ? say(t, -.2, .98) : say(t, DUR - .1, 99), { dx: 14 }) + bubble(k.x, k.y - 62 - (k.lift || 0), 'NO!', say(t, T.no - .02, T.no + 1.1), { dx: 14, size: 38, ...NIGHT })
    + bubble(H1.x, H1.y - 62, 'YOU', say(t, T.losing - .1, T.king - .55), { dx: -22, size: 50, fill: C.sun });
  // надписи: каждая стоит достаточно долго, чтобы её спокойно прочитать
  const eq = (s, a, y, fill, size = 118) => txt(s, 477, y, size, { k: lerp(.8, 1, back(seg(t, a, a + .22))), op: seg(t, a, a + .12) * (1 - seg(t, T.draw - .25, T.draw - .05)), fill });
  const sums = t > T.nocheck - .1 && t < T.draw ? eq('NO MOVES', T.nocheck, 330) + eq('+ NO CHECK', T.nocheck + 1.1, 470) + eq('= STALEMATE', T.stale, 610, C.sun, 108) : '';
  const d0 = T.draw + .2, dr = win(t, d0, T.runs - .35, .2), big = dr > 0 ? txt('DRAW!', 477, 490, 230, { fill: C.sun, k: lerp(.7, 1, back(seg(t, d0, d0 + .28))), op: dr }) : '';
  const cta = win(t, T.runs + .3, KING.at(-1)[0] + .1, .2), turn = cta > 0 ? `<g opacity="${cta}">${TT ? txt('WOULD YOU', 477, 290, 104) + txt('TAKE IT?', 477, 405, 128, { fill: C.sun }) : txt('YOUR TURN!', 540, 290, 130, { fill: C.sun }) + `<text x="540" y="383" font-size="54" font-weight="700" fill="#fffaf0" stroke="${C.ink}" stroke-width="12" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">Play it free. See our profile</text>`}</g>` : '';
  return stage(t, cam, { dim, units, tiles, under, over }) + (if_ ? `<rect width="1080" height="1920" fill="#4a2fa8" opacity="${.12 * win(t, T.if - .1, T.runs - .4, .35)}"/>` : '') + sums + big + turn;
}
player({
  dur: DUR, draw, tt: [T.runs + .3, KING.at(-1)[0] + .1],
  cap: "~Take me!|~No!|Why is this king/running from a free rook?|It's a trap.|You're White,/and you're losing.|Your king/can't move.|Your bishop/can't move.|Your pawn/can't move.|Only your rook can.|So if the black king/takes it...|you have no moves left.|~No moves,/and no check?|~That's stalemate.|~The game is a draw.|And you're saved!|That's why/he keeps running...|and your rook/keeps asking.",
});
