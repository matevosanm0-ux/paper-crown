// Ролик 2 «Тень». Взятие на проходе: пропущенная клетка хранит тень пешки ровно один ход.
// Позиция из партии на Lichess (задача jObe5): у чёрных был один законный ход, g7-g5, и он проиграл сразу.
import { C, S, PI, cl, lerp, seg, io, out, inn, back, ch, ghost, trail, at, fit, keys, board, table, hop, on, unit, beam, puff, spokes, arrow, cross, tick, badge, dizzy, hall, txt, stamp, pill, rays, flash, red, shake, vhs, player } from '../kit/kit.js';
const DUR = 32.5;
const POS = { b7: 'rw', f6: 'kb', h6: 'pb', f5: 'bw', b4: 'pb', f4: 'kw', g4: 'pw', h4: 'bw', f3: 'pw', a2: 'bb', b2: 'rb', c2: 'nb' }; // без Пипа (h5) и прыгуна (g7 -> g5)
const [F6, G7, G6, G5, H5, H4, F4] = ['f6', 'g7', 'g6', 'g5', 'h5', 'h4', 'f4'].map(at);
const B = (t, cam, o = {}) => table() + board(t, cam, { pos: POS, ...o });
const pip = (t, p, o) => unit(t, 'p', 'w', p, { crown: true, ...o }), foe = (t, p, o) => unit(t, 'p', 'b', p, { mood: 'smug', ...o });
const NET = Object.fromEntries(['f7', 'g7', 'g5', 'e5', 'e6', 'e7'].map(s => [s, '#ff9f9f']));
const K = (x, z, cy, line, rot = 0) => [x, fit(z, cy, line), z, rot, cy]; // камера, при которой субтитры ложатся на границу рядов
const START = K(812, 2.86, 900, 4), WIDE = K(812, 2.6, 900, 5), MATE = K(702, 3.15, 900, 4, -2.5); // START: первый и последний кадр
const last = (t, ...h) => [.03, .06, .09, .12].map(d => hop(t - d, ...h)); // где прыгун был мгновение назад

function sHook(t, bare) { // 0–2.6: взял пустую клетку, и это мат
  const J = ['h5', 'g6', .06, .37, 70], p = hop(t, ...J), g = seg(t, .46, .56), hit = t >= 1.72, fall = inn(seg(t, 1.84, 2.14)), bump = seg(t, 2.14, 2.34);
  const cam = { ...keys(t, [[0, ...START], [.06, ...START], [.6, ...K(812, 3.0, 900, 4)], [1.38, ...K(812, 3.06, 900, 4)], [1.66, ...K(806, 2.98, 900, 4)], [1.9, ...MATE], [2.6, ...K(694, 3.3, 900, 4, -4)]]), s: hit ? shake(t, 1.72, .45, 26) : shake(t, .64, .22, 12) };
  return B(t, cam, {
    tint: t > .37 ? { ...(hit ? NET : {}), g6: '#fff0a0' } : {}, look: t < .5 ? G6 : t < 1.5 ? [812, 300] : F6,
    under: beam(t, H4, F6, io(seg(t, 1.4, 1.62))) + (hit ? rays(...F6, t * 2, .4, 900, 60) : ''),
    mood: { f6: { mood: t > .5 ? 'shock' : 'smug', rot: hit ? -84 * fall + 7 * S(bump * PI) : t > 1.5 ? S(t * 60) * 3 : 0, look: hit ? [0, -1] : [.9, .2] }, h4: { mood: t > 1.36 ? 'joy' : 'smile' }, f4: { mood: t > 1.8 ? 'joy' : 'smile' }, f5: { mood: hit ? 'joy' : 'smile' } },
    extra: [...(t > .06 && t < .5 ? [[0, trail(last(t, ...J))]] : []), pip(t, p, { mood: t < .37 ? 'smile' : t < 1.8 ? 'smug' : 'joy', look: t < .37 ? [-.7, -.6] : [0, 0], ...(t > 1.9 ? { lift: Math.abs(S((t - 1.9) * 9)) * 22 } : {}) }), ...(g < 1 ? [foe(t, on('g5'), { mood: t > .3 ? 'shock' : 'smug', look: t > .2 ? [0, -1] : [1, -.2], sx: 1 + .25 * g, sy: 1 + .25 * g, op: 1 - g })] : [])],
    over: puff(...G5, seg(t, .5, 1.1), 78) + spokes(...G6, seg(t, .37, .62), 66) + (fall === 1 ? dizzy(F6[0] - 96, F6[1] + 6, t) : ''),
  }) + (bare ? '' : stamp('ILLEGAL?', t, .64, 1.5, 372, 186, '#ff5d6c') + stamp('CHECKMATE', t, 1.72, 9, 372, 142, C.sun));
}
function sRewind(t) { // 2.6–3.62
  const k = io(seg(t, 2.62, 3.24)), j = io(seg(t, 3.24, 3.56));
  const inner = t < 3.24 ? sHook(lerp(2.4, 0, k), 1) : B(t, keys(t, [[3.24, ...START], [3.62, ...WIDE]]), { extra: [pip(t, on('h5')), foe(t, { ...hop(lerp(1, 0, j), 'g7', 'g5', 0, 1, 90), sx: 1, sy: 1 })] });
  return `<g transform="translate(${S(t * 70) * 8} 0)">${inner}</g>${vhs(t)}`;
}
const TRY = [['f7', 4.34], ['g6', 4.5], ['g5', 4.66], ['f5', 4.8], ['e5', 4.94], ['e6', 5.07], ['e7', 5.2]];
function sCheck(t) { // 3.62–5.5: шах, бежать некуда
  const now = TRY.filter(x => t >= x[1]).at(-1), d = now ? at(now[0]).map((v, i) => Math.sign(v - F6[i])) : [0, 0], j = now ? S(cl((t - now[1]) / .14) * PI) : 0, off = d.map(v => v * 15 * j);
  const cam = { ...keys(t, [[3.62, ...WIDE], [4.12, ...K(806, 2.68, 900, 5)], [4.42, ...K(690, 3.2, 900, 4)], [5.5, ...K(688, 3.32, 900, 4)]]), s: shake(t, 3.74, .4, 22) };
  return B(t, cam, {
    tint: Object.fromEntries(TRY.filter(x => t >= x[1]).map(x => [x[0], '#ff9f9f'])), look: F6, under: beam(t, H4, [F6[0] + off[0], F6[1] + off[1]], io(seg(t, 3.62, 3.76))),
    mood: { f6: { mood: 'shock', look: d, dx: off[0], dy: off[1], rot: d[0] * 7 * j + (now ? 0 : S(t * 55) * 3) }, h4: { mood: 'angry' } },
    extra: [pip(t, on('h5'), { look: [-1, -.6] }), foe(t, on('g7'), { mood: 'worry', look: [-1, .8] })],
    over: TRY.map(x => { const [a, b] = at(x[0]), c = x[0] === 'f5' ? [a + 42, b - 40, .3] : [a, b, .44]; return cross(...c, back(seg(t, x[1], x[1] + .14))); }).join(''),
  }) + red(.8 * (1 - seg(t, 4.0, 4.4)) + .15) + stamp('CHECK!', t, 3.73, 4.34, 1540, 196, '#ff5d6c') + pill('From a real game', seg(t, 4.4, 4.6));
}
const JUMP = ['g7', 'g5', 6.38, 6.94, 105]; // прыжок через клетку
function sJump(t) { // 5.5–7.62
  const p = hop(t, ...JUMP), ld = t >= JUMP[3], mid = seg(t, 6.6, 6.7), bye = 1 - seg(t, 7.35, 7.5);
  const cam = { ...keys(t, [[5.5, ...K(802, 3.7, 880, 3)], [6.24, ...K(808, 3.9, 880, 3)], [6.42, ...K(810, 3.8, 880, 3)], [6.98, ...K(818, 2.95, 880, 5)], [7.62, ...K(832, 3.02, 880, 5)]]), s: shake(t, JUMP[3], .42, 26) };
  return B(t, cam, {
    under: beam(t, H4, ld ? [G5[0] + 34, G5[1] + 34] : F6, 1), look: [p.x, p.y], mood: { f6: { mood: ld ? 'joy' : 'shock' }, h4: { mood: ld ? 'shock' : 'angry' } },
    extra: [[G6[1], ghost(t, G6[0], G6[1] + 55, 122, { op: mid * .5 * (1 - seg(t, 7.0, 7.5)), open: 0 })], ...(t > 6.4 && t < 7.04 ? [[0, trail(last(t, ...JUMP), '#4b4788', .4)]] : []), pip(t, on('h5'), { mood: ld ? 'shock' : 'smile', look: ld ? [-1, .1] : [-.7, -.9] }), foe(t, p, { mood: t < 6.1 ? 'worry' : t < 6.94 ? 'angry' : 'smug', look: t < 5.95 ? [-1, .7] : [0, 1] })],
    over: badge(G6[0] - 50, G6[1] - 44, 25, '1', back(seg(t, 6.64, 6.8)) * bye, C.ink) + badge(G5[0] - 50, G5[1] - 44, 25, '2', back(seg(t, 6.94, 7.1)) * bye, C.ink) + puff(G5[0] - 54, G5[1] + 56, seg(t, 6.94, 7.4), 36, 6) + puff(G5[0] + 54, G5[1] + 56, seg(t, 6.94, 7.4), 36, 6),
  }) + pill('From a real game', 1 - seg(t, 6.1, 6.3));
}
function sBlock(t) { // 7.62–8.8: закрыл короля от слона
  const push = t < 8.7 ? S(t * 46) * 2.5 : 0, hit = [G5[0] + 36, G5[1] + 36];
  return B(t, { ...keys(t, [[7.62, ...K(818, 2.86, 870, 5, 2)], [8.8, ...K(822, 3.0, 870, 5, 3.5)]]), s: shake(t, 7.84, .3, 14) }, {
    dim: .5 * seg(t, 7.62, 7.8), focus: ['g5', 'h4', 'f6'], under: beam(t, H4, hit, 1), look: G5, mood: { h4: { mood: 'angry', dx: push, rot: -6 }, f4: { mood: 'worry' }, f6: { mood: 'joy' } },
    extra: [foe(t, on('g5'), { mood: 'smug', look: [1, 1], dx: push })], pos: { ...POS, h5: 'pw' },
    over: [0, 1, 2, 3].map(i => spokes(...hit, (t * 3.1 + i * .25) % 1, 34, 7, i % 2 ? '#fff' : C.sun, 7)).join(''),
  });
}
function sYours(t) { // 8.8–10.7: теперь шах твоему королю
  const a = io(seg(t, 9.12, 9.4)), hit = t >= 9.5;
  return B(t, { ...keys(t, [[8.8, ...K(822, 3.0, 870, 5, 3.5)], [9.14, ...K(752, 3.25, 870, 5, -2)], [10.7, ...K(746, 3.5, 870, 5, -3)]]), s: shake(t, 9.46, .4, 24) }, {
    dim: .5, focus: ['g5', 'f4'], tint: hit ? { f4: '#ff8f96' } : {}, look: F4, pos: { ...POS, h5: 'pw' },
    mood: { f4: { mood: hit ? 'shock' : 'worry', look: [.8, -.7], rot: hit ? S(t * 42) * 3.5 : 0 }, h4: { mood: 'worry', look: [-1, .2] }, f6: { mood: 'joy' }, g4: { mood: 'shock' } },
    extra: [foe(t, on('g5'), { mood: 'joy', lift: Math.abs(S(t * 11)) * 12, rot: S(t * 22) * 3 })],
    over: arrow([G5[0] - 26, G5[1] + 40], [F4[0] + 44, F4[1] - 26], a) + txt('YOU', F4[0], F4[1] - 76, 46, { fill: C.sun, k: back(seg(t, 9.04, 9.22)) }),
  }) + red(hit ? .5 + .25 * S(t * 12) : 0);
}
function sBrilliant(t) { // 10.7–11.34
  return B(t, keys(t, [[10.7, ...K(812, 4.2, 880, 4)], [11.34, ...K(812, 4.6, 880, 4)]]), {
    dim: .45, focus: ['g5'], pos: { ...POS, h5: 'pw' }, under: rays(...G5, t * 3, .8, 700, 44), mood: { h5: { crown: true } },
    extra: [foe(t, on('g5'), { mood: 'joy', sx: 1.06 + .04 * S(t * 20), sy: 1.06 - .04 * S(t * 20), rot: S(t * 14) * 5 })], over: badge(G5[0] + 48, G5[1] - 52, 28, '!!', back(seg(t, 10.82, 11.0))),
  }) + flash(t, 10.7, .16);
}
function sPast(t) { // 11.34–14.25: но он пролетел мимо Пипа
  const w = t > 12.95;
  return B(t, keys(t, [[11.34, ...K(812, 4.6, 880, 4)], [12.36, ...K(814, 4.5, 880, 4)], [13.2, ...K(880, 4.0, 880, 4)], [14.25, ...K(882, 4.12, 880, 4)]]), {
    dim: .45, focus: ['g5', ...(t > 12.4 ? ['h5'] : [])], pos: POS,
    extra: [pip(t, on('h5'), { mood: t > 13.45 ? 'smug' : 'smile', look: t > 13.62 ? [0, 0] : [-1, 0], lift: t > 13.5 ? S(seg(t, 13.5, 13.78) * PI) * 22 : 0 }), foe(t, on('g5'), { mood: t < 11.5 ? 'joy' : t < 11.9 ? 'flat' : w ? 'shock' : 'worry', look: t < 11.9 ? [0, 0] : [1, 0], blink: t > 11.62 && t < 11.74, rot: w ? S(t * 40) * 1.6 : 0 })],
    over: badge(G5[0] + 48, G5[1] - 52 + 190 * inn(seg(t, 11.5, 11.9)), 28, '!!', 1 - seg(t, 11.75, 11.9)) + txt('PIP', H5[0], H5[1] - 56, 48, { fill: C.sun, k: back(seg(t, 13.5, 13.72)) }),
  });
}
function sShadow(t) { // 14.25–18.3: правило. Доска приглушена, остаётся одна вертикаль
  const J = ['g7', 'g5', 14.78, 15.5, 100], p = hop(t, ...J), born = back(seg(t, 16.28, 16.62)), trace = seg(t, 15.08, 15.2) * (1 - seg(t, 16.2, 16.3)), op = seg(t, 16.96, 17.3), pu = .5 + .5 * S(t * 7), way = seg(t, 14.8, 15.5);
  const under = t > 16.3 ? `<rect x="757" y="257" width="111" height="111" rx="10" fill="#cfc4ff" opacity="${.95 * seg(t, 16.3, 16.6)}"/><rect x="757" y="257" width="111" height="111" rx="10" fill="none" stroke="#fff" stroke-width="${5 + 5 * pu * op}" opacity="${op}"/>` : '';
  const dots = [...Array(15)].map((_, i) => { const k = i / 14, a = [G7[0] + 60, G7[1] + 12], b = [G7[0] + 132, G6[1] + 4], c = [G5[0] + 60, G5[1] - 2], q = j => (1 - k) ** 2 * a[j] + 2 * k * (1 - k) * b[j] + k * k * c[j]; const r = 4.6 * cl((way * 1.12 - k) * 9); return r > .4 ? `<circle cx="${q(0)}" cy="${q(1)}" r="${r}" fill="#fff"/>` : ''; }).join('');
  return B(t, { ...keys(t, [[14.25, ...K(812, 3.35, 850, 4)], [16.2, ...K(812, 3.5, 850, 4)], [16.7, ...K(812, 3.95, 850, 4)], [18.3, ...K(812, 4.15, 850, 4)]]), s: shake(t, 15.5, .3, 12) }, {
    dim: .74, focus: ['g7', 'g6', 'g5'], under, pos: { ...POS, h5: 'pw' }, extra: [
      ...(t > 14.8 && t < 15.6 ? [[0, trail(last(t, ...J), '#4b4788', .35)]] : []),
      [G6[1], ghost(t, G6[0], G6[1] + 55, 122 * (t < 16.28 ? 1 : lerp(.8, 1, born)), { op: t < 16.28 ? trace * .4 : 1, open: t < 16.28 ? 0 : cl((t - 16.52) / .14), look: t < 17.1 ? [0, 0] : t < 17.6 ? [-1, -.2] : t < 18 ? [1, -.2] : [0, 0] })],
      foe(t, p, { mood: t < 15.5 ? 'smile' : t < 16.9 ? 'smug' : 'shock', look: t < 15.5 ? [0, 1] : t < 16.9 ? [0, 0] : [0, -1] })],
    over: dots + spokes(...G6, seg(t, 16.5, 16.85), 74, 12, '#cfc4ff'),
  }) + flash(t, 14.25, .14, '#04262c', .8);
}
function sCatch(t) { // 18.3–21.72: ни ферзь, ни король тень не поймают
  const X = 540, Y = 1330, jump = (a, x0, dir) => { const k = seg(t, a, a + .4), l = seg(t, a + .4, a + .58); return { x: lerp(x0, X, k), lift: S(k * PI) * 330, sy: k < 1 ? 1.07 : 1 - .16 * S(l * PI), sx: k < 1 ? .95 : 1 + .12 * S(l * PI), rot: dir * 13 * (1 - k), k }; };
  let g = hall(t, 0, { beam: 540 }), who = '', over = '', wob = 0, look = [0, -.6];
  const big = (type, a, x0, dir, b) => { const j = jump(a, x0, dir), away = inn(seg(t, b - .22, b)), miss = t > a + .62; wob = Math.max(wob, S(seg(t, a + .4, a + .66) * PI)); look = [dir * -.9 * (1 - j.k), -.8]; who = ch(type, 'w', j.x + away * dir * -900, Y - 6, 860, { mood: j.k < 1 ? 'joy' : miss ? 'worry' : 'smile', look: miss ? [0, 1] : [0, .6], lift: j.lift + away * 60, sx: j.sx, sy: j.sy, rot: j.rot + away * dir * -14, blink: false }); over = cross(X + 262, Y - 690, 1.6, back(seg(t, a + .6, a + .76)) * (1 - seg(t, b - .2, b - .08)), 8); };
  if (t < 19.47) big('q', 18.42, -260, -1, 19.47); else if (t < 20.62) big('k', 19.52, 1340, 1, 20.62);
  const j = jump(20.74, 1240, 1), got = t >= 21.14, sq = seg(t, 21.14, 21.34);
  if (!got) g += who + ghost(t, X, Y, 640, { fill: '#a99cff', line: '#f1edff', body: .62, sx: 1 + .16 * wob, sy: 1 - .2 * wob, look, mouth: t > 19 && t < 20.7 ? 'smile' : 'o' }) + over;
  else g += rays(X, Y - 280, t * 3, .5 * seg(t, 21.14, 21.3), 1500, 120) + `<ellipse cx="${X}" cy="${Y - 10}" rx="${240 + 560 * out(sq)}" ry="${52 + 120 * out(sq)}" fill="none" stroke="#a99cff" stroke-width="${46 * (1 - sq)}" opacity="${1 - sq}"/>`;
  if (t >= 20.74) g += ch('p', 'w', j.x, Y - (got ? 0 : 6), 660, { crown: true, mood: got ? 'joy' : 'smile', look: [-.8, .4], lift: got && t > 21.36 ? Math.abs(S((t - 21.36) * 10)) * 40 : j.lift, sx: j.sx, sy: j.sy, rot: j.rot, blink: false }) + tick(X + 250, Y - 640, 1.6, back(seg(t, 21.24, 21.42)), -6);
  return g + flash(t, 18.3, .1);
}
function sStep(t) { // 21.72–23.2: Пип наступает на тень
  const J = ['h5', 'g6', 22.34, 22.8, 80], p = hop(t, ...J), got = t >= 22.8, sq = seg(t, 22.8, 23.05);
  return B(t, { ...keys(t, [[21.72, ...K(888, 3.7, 880, 4)], [22.3, ...K(882, 3.8, 880, 4)], [22.82, ...K(838, 3.7, 880, 4)], [23.2, ...K(830, 3.9, 880, 4)]]), s: shake(t, 22.8, .25, 12) }, {
    dim: .42, focus: ['g6', 'h5', 'g5'], tint: { g6: '#cfc4ff' }, under: got ? rays(...G6, t * 3, .55 * (1 - .4 * sq), 420, 34) : '',
    extra: [...(t > 22.36 && t < 22.92 ? [[0, trail(last(t, ...J))]] : []), ...(got ? [] : [[G6[1] - 1, ghost(t, G6[0], G6[1] + 55, 122, { look: t > 22.3 ? [.9, .4] : [.6, .5], sy: 1 - .1 * seg(t, 22.6, 22.8) })]]), pip(t, p, { mood: got ? 'joy' : t > 21.95 ? 'smug' : 'smile', look: [-.8, -.7] }), foe(t, on('g5'), { mood: got ? 'shock' : 'smug', look: got ? [0, -1] : [-.6, .4], blink: !got && t > 21.9 && t < 22.5 })],
    over: `<circle cx="${G6[0]}" cy="${G6[1] + 20}" r="${40 + 90 * out(sq)}" fill="none" stroke="#7b6fe8" stroke-width="${22 * (1 - sq)}" opacity="${got ? 1 - sq : 0}"/>` + spokes(...G6, seg(t, 22.8, 23.1), 78, 12),
  });
}
function sGone(t) { // 23.2–24.86: настоящая пешка исчезает, последними гаснут глаза
  const fl = t > 23.62 && t < 24.2 ? (Math.floor(t * 16) % 2 ? .28 : .9) : 1, pop = t >= 24.2, ey = 1 - seg(t, 24.72, 24.84), bl = (t > 24.5 && t < 24.56) || (t > 24.62 && t < 24.67);
  const eyes = pop && ey > 0 ? [-8.5, 8.5].map(d => `<ellipse cx="${G5[0] + d}" cy="${G5[1] - 7}" rx="${6.4 * ey}" ry="${bl ? 1.2 : 8 * ey}" fill="#fff" stroke="${C.ink}" stroke-width="2.4"/>` + (bl ? '' : `<circle cx="${G5[0] + d}" cy="${G5[1] - 7}" r="${3.2 * ey}" fill="${C.ink}"/>`)).join('') : '';
  return B(t, { ...keys(t, [[23.2, ...K(830, 3.9, 880, 4)], [23.5, ...K(814, 4.4, 880, 4)], [24.86, ...K(812, 4.8, 880, 4)]]), s: shake(t, 24.2, .3, 16) }, {
    dim: .42, focus: ['g6', 'g5'], extra: [pip(t, on('g6'), { mood: 'smug', look: [0, 1] }), ...(pop ? [] : [foe(t, on('g5'), { mood: 'shock', look: t < 23.6 ? [0, -1] : [S(t * 9) * .6, .9], op: fl, rot: S(t * 44) * 2.4, sx: 1 + .1 * seg(t, 24.05, 24.2), sy: 1 + .1 * seg(t, 24.05, 24.2), blink: false })])],
    over: (t > 24.36 ? eyes : '') + puff(G5[0], G5[1], seg(t, 24.12, 24.7), 80, 12) + (t <= 24.36 ? eyes : ''),
  });
}
function sSees(t) { // 24.86–26.02: слон видит короля
  const k = io(seg(t, 25.26, 25.56));
  return B(t, keys(t, [[24.86, ...K(880, 3.3, 880, 5)], [25.24, ...K(872, 3.4, 880, 5)], [25.6, ...K(790, 2.9, 890, 5)], [26.02, ...K(784, 3.0, 890, 5)]]), {
    dim: .42, focus: ['h4', 'f6', 'g5', 'g6'], under: beam(t, H4, F6, k), look: F6, mood: { h4: { mood: t < 25.2 ? 'shock' : 'joy', look: [-.7, -.7] }, f6: { mood: k > .9 ? 'shock' : 'worry', look: [.9, .9], rot: k > .9 ? S(t * 55) * 4 : 0 }, f4: { mood: 'smile' } },
    extra: [pip(t, on('g6'), { mood: 'smug', look: t < 25.3 ? [.6, .9] : [-1, 0] })],
  });
}
function sMate(t) { // 26.02–27.2
  const fall = inn(seg(t, 26.2, 26.52)), b = seg(t, 26.52, 26.74);
  return B(t, { ...keys(t, [[26.02, ...K(784, 3.0, 890, 5)], [26.12, ...MATE], [27.2, ...K(694, 3.35, 900, 4, -4)]]), s: shake(t, 26.08, .5, 30) }, {
    tint: NET, under: rays(...F6, t * 2, .55, 900, 60) + beam(t, H4, F6, 1), look: F6, mood: { f6: { mood: 'shock', rot: -84 * fall + 7 * S(b * PI), look: [0, -1] }, f5: { mood: 'joy' }, h4: { mood: 'joy' }, f4: { mood: 'joy' } },
    extra: [pip(t, on('g6'), { mood: 'joy', lift: t > 26.4 ? Math.abs(S((t - 26.4) * 9)) * 26 : 0 })], over: fall === 1 ? puff(F6[0] - 116, F6[1] + 52, seg(t, 26.52, 26.86), 30, 6) + dizzy(F6[0] - 96, F6[1] + 6, t) : '',
  }) + stamp('CHECKMATE', t, 26.07, 99, 372, 142, C.sun) + flash(t, 26.07, .16);
}
function sQuick(t) { // 27.2–29.86: тень живёт один ход
  const left = 1 - io(seg(t, 27.4, 28.92)), late = t >= 28.98, k = hop(t, 'f4', 'g3', 28.6, 28.94, 50), melt = seg(t, 28.98, 29.45), R = 72, c = 2 * PI * R;
  const drops = late && melt < 1 ? [...Array(12)].map((_, i) => { const m = cl((melt - hash3(i) * .35) * 1.6); return m > 0 && m < 1 ? `<circle cx="${G6[0] + (hash3(i + 9) - .5) * 84 + S(t * 6 + i) * 5}" cy="${G6[1] + 44 - hash3(i + 4) * 70 - m * 74}" r="${(5 + 6 * hash3(i + 2)) * (1 - m)}" fill="#7b6fe8" opacity="${.85 * (1 - m * .6)}"/>` : ''; }).join('') : '';
  return B(t, keys(t, [[27.2, ...K(814, 4.0, 860, 4)], [27.98, ...K(814, 3.9, 860, 4)], [28.42, ...K(834, 2.5, 850, 6)], [29.86, ...K(838, 2.62, 850, 6)]]), {
    dim: .42, focus: ['g6', 'g5', 'h5', ...(t > 28.3 ? ['f4', 'g3'] : [])], hide: t > 28.44 ? ['f4'] : [], look: t < 28.5 || late ? G6 : [k.x, k.y], tint: late ? { g3: '#f7c948', f4: '#f7c948' } : { g6: '#cfc4ff' }, mood: { f6: { mood: late ? 'joy' : 'worry' }, h4: { mood: late ? 'worry' : 'smile' } },
    extra: [...(t > 28.44 ? [unit(t, 'k', 'w', k, { mood: late ? 'worry' : 'smile', look: [0, late ? -1 : 0] })] : []), ...(melt < 1 ? [[G6[1], ghost(t, G6[0], G6[1] + 55, 122, { op: 1 - melt, sy: 1 + .3 * melt, sx: 1 - .25 * melt, look: t < 28 ? [S(t * 8) * .8, -.6] : [.3, 1], mouth: 'sad' })]] : []), pip(t, on('h5'), { mood: late ? (t > 29.3 ? 'sad' : 'shock') : 'worry', look: [-.9, -.8] }), foe(t, on('g5'), { mood: late ? 'joy' : 'smug', look: [0, -1] })],
    over: (late ? '' : `<circle cx="${G6[0]}" cy="${G6[1]}" r="${R}" fill="none" stroke="${C.ink}" stroke-width="19" opacity=".9"/><circle cx="${G6[0]}" cy="${G6[1]}" r="${R}" fill="none" stroke="${left < .35 ? '#ff5d6c' : C.sun}" stroke-width="11" stroke-dasharray="${c * left} ${c}" transform="rotate(-90 ${G6[0]} ${G6[1]})"/>`) + drops + txt('1 MOVE', 930, 704, 37, { fill: C.sun, k: back(seg(t, 28.94, 29.12)), rot: -5 }),
  }) + flash(t, 27.2, .14, '#04262c', .35);
}
const hash3 = n => { const x = S(n * 91.7 + 3) * 43758.5453; return x - Math.floor(x); };
function sEnd(t) { // 29.86–32.5: вопрос, затем первый кадр ролика
  const o = 1 - seg(t, 32.12, 32.3), pre = seg(t, 32.36, 32.5), p = .5 + .5 * S(t * 7), calm = seg(t, 32.0, 32.3);
  return B(t, keys(t, [[29.86, ...K(876, 4.0, 900, 4)], [30.36, ...K(874, 3.9, 900, 4)], [30.9, ...START], [32.5, ...START]]), {
    dim: .42 * (1 - calm), focus: ['g5', 'h5'], look: G6, mood: { f6: { look: [.9, .2] } },
    extra: [pip(t, { ...on('h5'), lift: t < 32.2 ? Math.abs(S((t - 29.86) * 5)) * 8 : 0, sx: 1 + .15 * pre, sy: 1 - .22 * pre + 1e-4 }, { mood: t < 32.2 ? 'smug' : 'smile', look: t < 32.2 ? [0, 0] : [-.7, -.6], ...(t < 30.6 || t > 32.1 ? { blink: false } : {}) }), foe(t, on('g5'), { mood: 'smug', look: t < 31 ? [0, 0] : [1, -.2], ...(t < 30.6 || t > 32.1 ? { blink: false } : {}) })],
  }) + (t > 30.4 ? `<g opacity="${o}">` + txt('NAME THIS', 540, 300, 146, { k: back(seg(t, 30.42, 30.66)) }) + txt('MOVE', 540, 456, 172, { fill: C.sun, k: back(seg(t, 30.86, 31.1)) + .025 * p * seg(t, 31.1, 31.2) }) + `<text x="540" y="552" font-size="50" font-weight="700" fill="#fffaf0" stroke="${C.ink}" stroke-width="11" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" opacity="${seg(t, 31.0, 31.2)}">Play it free. Link in profile</text></g>` : '');
}
player({
  dur: DUR, cuts: [[0, sHook], [2.6, sRewind], [3.62, sCheck], [5.5, sJump], [7.62, sBlock], [8.8, sYours], [10.7, sBrilliant], [11.34, sPast], [14.25, sShadow], [18.3, sCatch], [21.72, sStep], [23.2, sGone], [24.86, sSees], [26.02, sMate], [27.2, sQuick], [29.86, sEnd]],
  cap: "This move|looks illegal.|But it's|checkmate.|One move|earlier...|Check!|The black king|can't run.|So this pawn|jumps two squares.|He blocks|the bishop.|And now|YOUR king|is in check!|Brilliant.|Except...|he jumped|right past Pip.|When a pawn|jumps two squares,|it leaves|a shadow|on the square|it skipped.|The queen|can't catch it.|The king|can't catch it.|Only a pawn can.|So Pip takes|one step...|and the real pawn|is gone!|The bishop|sees the king.|Checkmate.|But be quick.|The shadow lasts|only one move.|So...|can you|name this move?",
  hide: /^(checkmate|check!|name this move)/i,
});
