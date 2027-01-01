// Ролик 3 «Съешь меня». Ладья ставит шах вплотную к королю, а взять её нельзя: белым станет нечем ходить, и это пат.
// Позиция из партии на Lichess (задача O9fK6): спасает только Rb4+, дальше король может лишь бегать. Ход короля и ход ладьи
// в конце ролика ведут в его первый кадр: погоня и правда не кончается, это проверено перебором.
import { C, S, PI, cl, lerp, seg, io, back, ch, trail, at, fit, keys, board, table, hop, on, unit, beam, puff, spokes, cross, dizzy, bubble, sweat, txt, stamp, rays, flash, red, shake, player } from '../kit/kit.js';
const CUT = await (await fetch('cuts.json')).json(); // сцена, её начало в ролике, её собственное время в этот момент, скорость
const DUR = 26, T0 = 23.5; // время внутри последней сцены: конец ролика и начало последнего круга погони (ладья встала на b2)
const M = await (await fetch('mouth.json')).json(), talk = w => !!M[w][Math.floor(NOW * 30)]; let NOW = 0; // время ролика: рты открываются по озвучке
const POS = { e7: 'bb', g6: 'pb', d5: 'pb', h5: 'pb', g4: 'pb', e2: 'rb', c1: 'rb', g1: 'bw', h1: 'kw' }; // без Пипа (h4), чёрного короля и белой ладьи
const [H1, G1, H4, H5, E2, C1, B2] = ['h1', 'g1', 'h4', 'h5', 'e2', 'c1', 'b2'].map(at);
const B = (t, cam, o = {}) => table() + board(t, cam, { pos: POS, ...o });
const K = (x, z, line, rot = 0, cy = 900) => [x, fit(z, cy, line), z, rot, cy];
const pip = (t, p, o) => unit(t, 'p', 'w', p, { crown: true, ...o });
const king = (t, p, o = {}) => unit(t, 'k', 'b', p, { mood: 'shock', open: talk('king', t), ...o });
const rook = (t, p, o = {}) => unit(t, 'r', 'w', p, { mood: 'beg', open: talk('rook', t), ...o });
const walk = (t, L) => hop(t, ...(L.filter(x => t >= x[2] - .14).at(-1) || L[0])), flies = p => p.k > 0 && p.k < 1;
const to = (a, b) => { const x = b.x - a.x, y = b.y - a.y, n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
const say = (t, a, b) => t < a ? 0 : t < b - .1 ? back(seg(t, a, a + .13)) : 1 - seg(t, b - .1, b); // облачко: появилось и лопнуло
const HK = (a, b, t) => [a, b, t, t + .24, 44], HR = (a, b, t) => [a, b, t - .25, t, 76]; // ход короля (с момента t) и ладьи (приземлилась в момент t)
const START = K(140, 3.3, 5, -2);
const SHADE = `<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04262c" stop-opacity=".85"/><stop offset=".6" stop-color="#04262c" stop-opacity=".6"/><stop offset="1" stop-color="#04262c" stop-opacity="0"/></linearGradient><rect width="1080" height="470" fill="url(#sh)"/>`; // тень под шкалой
const dust = (t, p, a) => puff(p[0] - 44, p[1] + 54, seg(t, a, a + .4), 30, 6) + puff(p[0] + 44, p[1] + 54, seg(t, a, a + .4), 30, 6);
const hot = s => s ? { [s]: '#ff9f9f' } : {};
// перетягивание: доля белых k и два короля по краям
const tug = (k, op, y = 236) => op <= 0 ? '' : `<g opacity="${op}"><rect x="182" y="${y}" width="716" height="72" rx="36" fill="${C.ink}"/><clipPath id="tg"><rect x="193" y="${y + 11}" width="694" height="50" rx="25"/></clipPath><g clip-path="url(#tg)"><rect x="193" y="${y + 11}" width="694" height="50" fill="#5a559f"/><rect x="193" y="${y + 11}" width="${694 * k}" height="50" fill="${C.ivory}"/><rect x="${193 + 694 * k - 6}" y="${y + 11}" width="12" height="50" fill="${C.sun}"/></g>${ch('k', 'w', 122, y + 116, 200, { sh: 0, mood: k < .3 ? 'worry' : 'joy', look: [1, .2] })}${ch('k', 'b', 958, y + 116, 200, { sh: 0, mood: k < .3 ? 'smug' : 'shock', look: [-1, .2] })}</g>`;

function sHook(t) { // 0–4.8: ладья просится, король убегает
  const RA = [HR('b3', 'b4', 0), HR('b4', 'b3', 1.25)], KA = [HK('a3', 'a4', -.45), HK('a4', 'a3', .8), HK('a3', 'a2', 2.05)];
  const r = walk(t, RA), k = walk(t, KA), ask = t > 2.5, free = t >= 3.95;
  const cam = { ...keys(t, [[0, ...START], [.72, ...K(140, 3.36, 5, -2)], [1.1, ...K(140, 3.3, 6, 1.5)], [1.98, ...K(140, 3.36, 6, 1.5)], [2.38, ...K(136, 3.2, 7, -1)], [4.8, ...K(136, 3.5, 7, -2.5)]]), s: t < .5 ? shake(t, 0, .25, 14) : shake(t, 1.25, .25, 14) };
  const beg = ask ? Math.abs(S((t - 2.5) * 5.2)) * 9 : t > .1 && t < .7 ? Math.abs(S((t - .1) * 10.5)) * 10 : 0;
  return B(t, cam, {
    tint: hot(t < .8 ? 'a4' : t < 1.2 ? '' : t < 2.05 ? 'a3' : t > 2.29 ? 'a2' : ''), look: [125, k.y],
    extra: [
      ...[[0, 'b4'], [1.25, 'b3']].map(([a, s]) => [at(s)[1] - 3, dust(t, at(s), a)]),
      ...(flies(k) ? [[0, trail([.04, .08, .12].map(d => walk(t - d, KA)), '#4b4788', .3)]] : []),
      king(t, k, { mood: t > 1.06 && t < 1.2 ? 'worry' : ask && !free && S(t * 3) > .6 ? 'worry' : 'shock', look: flies(k) ? [.5, 1] : to(k, r), rot: talk('king', t) ? S(t * 38) * 5 : S(t * 50) * 1.3 }),
      rook(t, { ...r, lift: r.lift || beg }, { mood: t > .78 && t < 1.0 || t > 2.0 && t < 2.5 ? 'sad' : flies(r) ? 'joy' : 'beg', look: ask && t > 4.2 ? [0, 0] : to(r, k), rot: ask ? -5 + S(t * 5.2) * 4 : flies(r) ? -6 : talk('rook', t) ? S(t * 24) * 4 : 0 })],
    over: (t < .74 || t > 1.2 ? sweat(k.x, k.y - 22, t) : '') + bubble(r.x, r.y - 50 - r.lift - beg, 'TAKE ME!', say(t, -.08, .74) + say(t, 1.25, 1.95), { dx: -34, rot: -3 }) + bubble(k.x, k.y - 62 - k.lift, 'NO!', say(t, .74, 1.24), { dx: 6, fill: '#4b4788', col: '#fff', size: 38 }) + bubble(k.x, k.y - 62 - k.lift, 'NO WAY!', say(t, 1.95, 2.72), { dx: 8, fill: '#4b4788', col: '#fff', size: 26 }),
  }) + stamp('FREE ROOK?', t, 3.95, 9, 372, 142, C.sun);
}
function sTrap(t) { // 4.8–6.25: невинные глаза становятся хитрыми, и король всё понял
  const r = on('b3'), k = on('a2'), sly = t > 4.95, cry = t >= 5.25;
  if (cry) return B(t, { ...keys(t, [[5.25, 62, 800, 4.9, 2, 1060], [5.4, 62, 800, 5.5, 3, 1060], [6.25, 62, 800, 6.1, 6, 1060]]), s: [S(t * 83) * 7, S(t * 71) * 7] }, {
    tint: hot('a2'), under: rays(k.x, k.y, t * 2.4, .36, 420, 26, '#ff5d6c'), extra: [king(t, k, { look: [.25, .1], rot: S(t * 58) * 4, blink: false })], over: sweat(k.x, k.y - 22, t),
  }) + red(.5) + stamp("IT'S A", t, 5.27, 99, 214, 128, '#fffaf0', -4) + stamp('TRAP!', t, 5.52, 99, 458, 250, '#ff5d6c', -4);
  return B(t, keys(t, [[4.8, ...K(136, 3.5, 7, -2.5)], [5.0, 187, 688, 5.7, -4, 1010], [5.25, 187, 688, 6, -5, 1010]]), {
    tint: hot('a2'), look: [187, 687], under: sly ? rays(r.x, r.y, t * 2, .3, 420, 26, '#ff5d6c') : '',
    extra: [king(t, k, { look: [.7, -.7], rot: S(t * 50) * 1.6 }), rook(t, r, { mood: sly ? 'smug' : 'beg', look: sly ? [-.25, .1] : [0, 0], rot: sly ? 4 * S((t - 4.95) * 9) : 0, blink: false })],
  }) + red(.55 * seg(t, 4.95, 5.1));
}
function sLosing(t) { // ты за белых и проигрываешь: сначала лицо короля, потом вся доска
  const all = t >= 5.5, far = s => Math.hypot(at(s)[0] - 937, at(s)[1] - 937) / 125, k = lerp(.5, .07, io(seg(t, 5.75, 6.4)));
  const boss = Object.fromEntries(['e7', 'g6', 'd5', 'h5', 'g4', 'e2', 'c1', 'a2'].map(s => { const w = all ? Math.max(0, S((t - 5.5) * 8 - far(s) * .55)) : 0; return [s, { mood: 'smug', sx: 1 + .16 * w, sy: 1 + .2 * w, lift: 10 * w }]; }));
  return B(t, { ...keys(t, [[4.85, ...K(838, 3.1, 8)], [5.42, ...K(842, 3.25, 8)], [5.8, 500, 500, 1.02, 0, 900], [7.05, 500, 500, 1.07, 0, 900]]), s: all ? [S(t * 47) * 3, S(t * 41) * 3] : [0, 0] }, {
    pos: { ...POS, a2: 'kb' }, look: H1, tint: all ? {} : { h1: '#ffe79a', g1: '#ffe79a' },
    mood: { ...boss, h1: { mood: all ? 'worry' : 'smile', dx: all ? S(t * 60) * 2.5 : 0 }, g1: { mood: all ? 'worry' : 'smile', dx: all ? S(t * 55) * 2 : 0 } },
    extra: [rook(t, on('b3'), { mood: all ? 'worry' : 'smile', look: [0, 0] }), pip(t, on('h4'), { mood: all ? 'worry' : 'smile', look: all ? [-.4, -1] : [0, 0] })],
    over: txt('YOU', 930, 858, 56, { fill: C.sun, k: back(seg(t, 4.95, 5.1)), w: 12 }),
  }) + red(all ? .5 + .2 * S(t * 9) : 0) + tug(k, seg(t, 5.68, 5.84));
}
function sKing(t) { // 7.05–8.7: королю некуда
  const TRY = [['g2', 7.62], ['h2', 8.02]], now = TRY.filter(x => t >= x[1]).at(-1), j = now ? S(cl((t - now[1]) / .22) * PI) : 0, d = now ? at(now[0]).map((v, i) => (v - H1[i]) / 125) : [0, 0], b = io(seg(t, 7.14, 7.46));
  return B(t, { ...keys(t, [[7.05, ...K(630, 2.7, 8)], [7.16, ...K(640, 2.7, 8)], [7.52, ...K(850, 3.05, 8)], [8.7, ...K(856, 3.2, 8)]]), s: now ? shake(t, now[1] + .08, .22, 12) : [0, 0] }, {
    under: beam(t, [E2[0] + 30, E2[1]], [1000, E2[1]], b, { col: '#ff5d6c' }), look: H1, tint: Object.fromEntries(TRY.filter(x => t >= x[1]).map(x => hot(x[0])).flatMap(Object.entries)),
    mood: { e2: { mood: 'angry', look: [1, .1], sx: 1 + .08 * S(seg(t, 7.08, 7.3) * PI) }, h1: { mood: j > .1 ? 'shock' : 'worry', look: d, dx: d[0] * 26 * j, dy: d[1] * 30 * j, rot: d[0] * 9 * j }, g1: { mood: 'worry', look: [1, 0] } },
    extra: [pip(t, on('h4'), { mood: 'worry', look: [0, 1] })], over: TRY.map(x => cross(...at(x[0]), .46, back(seg(t, x[1] + .08, x[1] + .24)))).join(''),
  }) + red(.28);
}
function sBishop(t) { // 8.7–10.25: слон закрывает короля и отойти не может
  const a = io(seg(t, 9.28, 9.44)) * (1 - io(seg(t, 9.66, 9.8))), open = a > .55, b = io(seg(t, 8.84, 9.16)), hit = [G1[0] - 38, G1[1]], back2 = seg(t, 9.8, 10.1);
  return B(t, { ...keys(t, [[8.7, ...K(345, 2.7, 8)], [8.84, ...K(352, 2.7, 8)], [9.22, ...K(852, 3.05, 8)], [10.25, ...K(858, 3.25, 8)]]), s: open ? [S(t * 80) * 9, S(t * 71) * 9] : shake(t, 9.8, .25, 12) }, {
    under: beam(t, [C1[0] + 30, C1[1]], open ? [H1[0] - 24, H1[1]] : hit, b, { col: '#ff5d6c' }), look: H1, tint: open ? hot('h1') : {},
    mood: { c1: { mood: 'angry', look: [1, 0] }, g1: { mood: a > .2 ? 'shock' : b > .9 ? 'angry' : 'smile', look: a > .2 ? [1, .6] : [-1, 0], dx: -40 * a, dy: -52 * a, rot: -12 * a }, h1: { mood: open ? 'shock' : 'worry', look: [-1, 0], rot: open ? S(t * 75) * 7 : 0, dx: open ? 8 : -5 } },
    extra: [pip(t, on('h4'), { mood: 'worry', look: [-.5, 1] })], over: (b === 1 && !open ? [0, 1, 2].map(i => spokes(...hit, (t * 3.1 + i / 3) % 1, 30, 7, i % 2 ? '#fff' : C.sun, 7)).join('') : '') + spokes(...hit, back2, 60, 12),
  }) + red(open ? .7 : .2);
}
function sPip(t) { // 10.25–11.75: Пип упёрся
  const H = [[10.48, .36, 30], [10.98, .4, 33]], h = H.find(x => t >= x[0] && t < x[0] + x[1]), l = h ? S(seg(t, h[0], h[0] + h[1]) * PI) * h[2] : 0, hits = H.map(x => x[0] + x[1] / 2), bonk = hits.filter(x => t >= x).at(-1), q = bonk ? seg(t, bonk, bonk + .2) : 1, done = t > 11.38;
  return B(t, { ...keys(t, [[10.25, ...K(890, 3.5, 5, 2)], [11.9, ...K(892, 3.8, 5, 3)]]), s: bonk ? shake(t, bonk, .22, 14) : [0, 0] }, {
    dim: .34, focus: ['h5'], mood: { h5: { mood: bonk ? 'joy' : 'smug', look: [0, 1], dy: -14 * S(q * PI), rot: done ? S(t * 15) * 3 : 0 } },
    extra: [pip(t, { ...on('h4'), lift: l, sx: 1 + .1 * S(q * PI), sy: 1.0001 - .13 * S(q * PI) }, { mood: done ? 'sad' : bonk && q < 1 ? 'shock' : 'smile', look: done ? [0, .5] : [0, -1], blink: false })],
    over: (bonk ? spokes(H4[0], H4[1] - 62, q, 46, 9) : '') + (done ? dizzy(H4[0], H4[1] - 52, t, 42) : ''),
  });
}
const PAIR = K(125, 3.2, 7, -1);
function sFree(t) { // 11.75–13.25: свободна только ладья
  const j = seg(t, 12.55, 12.97), th = 2 * PI * io(j), l = S(j * PI) * 50 + 55 - 55 * Math.cos(th) + (t < 12.45 ? Math.abs(S((t - 11.75) * 9)) * 9 : 0), r = on('b3'), ld = S(seg(t, 12.97, 13.15) * PI);
  return B(t, { ...keys(t, [[11.75, ...K(140, 3.1, 7, -1)], [13.25, ...PAIR]]), s: shake(t, 12.97, .2, 10) }, {
    dim: .5, tint: { b3: '#fff0a0' }, under: rays(r.x, r.y, t * 3, .42, 620, 44) + `<ellipse cx="${r.x}" cy="${r.y + 53}" rx="${41 - 16 * S(j * PI)}" ry="9" fill="#04262c" opacity=".33"/>`, pos: { ...POS, a2: 'kb' }, focus: ['a2'], mood: { a2: { mood: 'worry', look: [.7, -.7] } },
    extra: [rook(t, { x: r.x - 55 * S(th), y: r.y, lift: l + 1e-3, sy: 1.0001 - .15 * ld, sx: 1 + .12 * ld }, { mood: 'joy', rot: th * 180 / PI, look: [0, 0], sh: 0 })],
    over: spokes(r.x, r.y, seg(t, 11.8, 12.15), 84, 12) + dust(t, [r.x, r.y], 12.97),
  });
}
function sEat(t) { // 13.25–15.35: а если взять?
  const r = hop(t, ...HR('b3', 'b2', 13.85)), k = hop(t, 'a2', 'b2', 14.78, 15.0, 40), eaten = t >= 15.0, sq = seg(t, 14.93, 15.0), gulp = S(seg(t, 15.42, 15.62) * PI), chew = eaten && t < 15.42 ? S((t - 15) * 24) : 0;
  return B(t, { ...keys(t, [[13.08, ...PAIR], [14.3, ...K(125, 3.4, 7, 1)], [15.0, ...K(160, 3.6, 7, 2)], [15.65, ...K(170, 3.85, 7, 2.5)]]), s: eaten ? shake(t, 15.0, .25, 14) : shake(t, 13.85, .22, 12) }, {
    tint: eaten ? { b2: '#cfc4ff' } : t > 13.85 ? hot('a2') : {}, look: B2,
    extra: [[B2[1] - 3, dust(t, B2, 13.85)], king(t, k, { mood: eaten ? 'joy' : t > 14.3 ? 'angry' : t > 13.95 ? 'flat' : 'worry', look: to(k, r), ...(eaten ? { sx: 1.1 + .05 * chew - .12 * gulp, sy: .97 - .05 * chew + .1 * gulp } : {}), rot: t > 14.3 && t < 14.7 ? S(t * 40) * 3 : 0, blink: t > 14.05 && t < 14.17 }),
      ...(eaten ? [] : [rook(t, { ...r, lift: r.lift || (t > 13.95 ? Math.abs(S((t - 13.95) * 8)) * 8 : 0), ...(sq ? { sy: 1 - .8 * sq, sx: 1 + .3 * sq } : {}) }, { mood: t > 14.5 ? 'joy' : 'beg', look: to(r, k), rot: -5 })])],
    over: bubble(k.x, k.y - 62 - k.lift, 'FINE!', say(t, 14.3, 14.82), { dx: 24, fill: '#4b4788', col: '#fff', size: 38 }) + puff(...B2, seg(t, 14.97, 15.35), 74, 10),
  }) + `<rect width="1080" height="1920" fill="#4a2fa8" opacity=".13"/>` + stamp('WHAT IF...', t, 13.11, 15.2, 330, 136, '#fffaf0', -4);
}
const CORNER = K(748, 1.78, 8);
function sStuck(t) { // 15.35–18.9: каждый дёргается и не может сойти; ходов нет, шаха нет — пат, и белые хитро улыбаются
  const X = [[H1, 15.72], [G1, 15.96], [H4, 16.2]], eq = 1 - seg(t, 17.95, 18.05), won = t > 18.02, calm = t > 16.55, q = calm && !won ? S((t - 16.55) * 7.5) : 0;
  const nudge = i => { const k = cl((t - X[i][1] + .1) / .3); return S(k * PI * 3) * (1 - k); }, glad = i => (won ? Math.abs(S(seg(t, 18.02 + i * .05, 18.36 + i * .05) * PI)) * 16 : 0);
  return B(t, { ...keys(t, [[15.35, ...K(752, 1.9, 8)], [15.65, ...CORNER], [16.3, ...CORNER], [16.62, ...K(862, 2.66, 8)], [17.24, ...K(864, 2.72, 8)], [17.94, ...K(868, 2.9, 8)], [18.1, ...K(860, 2.58, 8)], [18.9, ...K(864, 2.76, 8)]]), s: shake(t, 18.1, .3, 18) }, {
    dim: won ? .3 : .42, focus: ['g1', 'h1'], under: calm ? '' : beam(t, E2, [1000, E2[1]], 1, { col: '#ff5d6c', op: .3 }),
    mood: { h1: { mood: won ? 'smug' : calm ? 'smile' : t > 15.72 ? 'sad' : 'worry', look: won ? [-.9, 0] : calm ? [q, -.2] : [0, .5], dx: nudge(0) * -9, lift: glad(0) + Math.abs(nudge(0)) * 8 }, g1: { mood: won ? 'smug' : t > 15.96 ? 'sad' : 'worry', look: won ? [.9, 0] : calm ? [.8, -.1] : [0, .4], dx: nudge(1) * -9, lift: glad(1) } },
    extra: [pip(t, { ...on('h4'), lift: Math.abs(nudge(2)) * 12 + glad(2) }, { mood: won ? 'smug' : t > 16.2 ? 'sad' : 'worry', look: won ? [-.2, .9] : [0, .5] })],
    over: X.map(([p, a]) => cross(p[0] + 36, p[1] - 44, .36, back(seg(t, a, a + .16)) * (won ? 1 - seg(t, 18.02, 18.12) : 1))).join(''),
  }) + `<rect width="1080" height="1920" fill="#4a2fa8" opacity="${won ? .06 : .13}"/>` +
    (eq > 0 ? txt('NO MOVES', 540, 640, 136, { k: back(seg(t, 16.6, 16.78)), op: eq * seg(t, 16.6, 16.66) }) + txt('+ NO CHECK', 540, 796, 136, { fill: C.sun, k: back(seg(t, 17.28, 17.46)), op: eq * seg(t, 17.28, 17.34) }) : '') + stamp('STALEMATE', t, 18.08, 99, 720, 152, C.sun);
}
function sDraw(t) { // 18.9–19.95: ничья, и чёрный король это понял
  const late = t > 19.42;
  return B(t, { ...keys(t, [[18.9, ...K(232, 2.85, 8, 1)], [19.95, ...K(226, 3.15, 8, 3)]]), s: shake(t, 18.95, .5, 30) }, {
    under: rays(...B2, t * 2, .42, 900, 60), look: B2, mood: { c1: { mood: late ? 'angry' : 'shock', look: [-.7, -.8], rot: late ? -4 : 0 } },
    extra: [king(t, on('b2'), { mood: late ? 'worry' : 'shock', rot: S(t * 52) * (late ? 1.5 : 4), look: late ? [.8, .8] : [0, 0] })], over: sweat(B2[0], B2[1] - 22, t, 4),
  }) + flash(t, 18.95, .22, '#fff', .6) + stamp('DRAW!', t, 18.95, 99, 372, 250, C.sun, -5);
}
function sSaved(t) { // 19.95–22.5: проигрывал и спасся
  const up = t >= 21.25, k = lerp(.07, .5, back(seg(t, 21.3, 21.75))), jump = (d, a = 30) => up ? Math.abs(S((t - 21.25) * 9.5 + d)) * a : 0;
  return B(t, { ...keys(t, [[19.95, ...K(772, 1.84, 8)], [21.2, ...K(776, 1.9, 8)], [21.5, ...K(768, 1.8, 8)], [22.5, ...K(774, 1.88, 8)]]), s: shake(t, 21.3, .35, 18) }, {
    under: up ? rays(875, 800, t * 3, .42, 900, 64) : '', dim: up ? 0 : .3, focus: ['g1', 'h1'],
    mood: { h1: { mood: up ? 'joy' : 'worry', lift: jump(0), dx: up ? 0 : S(t * 55) * 2.4 }, g1: { mood: up ? 'joy' : 'worry', lift: jump(.9), dx: up ? 0 : S(t * 51) * 2 }, h5: { mood: up ? 'shock' : 'smug', look: [0, 1] }, g4: { mood: up ? 'shock' : 'smug', look: [1, 1] }, e2: { mood: up ? 'shock' : 'smug', look: [1, .3] }, g6: { mood: up ? 'shock' : 'smug' } },
    extra: [pip(t, { ...on('h4'), lift: jump(.4, 24) }, { mood: up ? 'joy' : 'worry' })], over: up ? spokes(875, 880, seg(t, 21.3, 21.7), 150, 14) : '',
  }) + red(up ? 0 : .4) + SHADE + tug(k, 1);
}
function sRun(t) { // на самом деле он бежит, и погоня приходит в первый кадр
  const RR = [HR('b3', 'b2', T0), HR('b2', 'b3', T0 + 1.25), HR('b3', 'b4', DUR)], KR = [HK('a2', 'a3', T0 + .8), HK('a3', 'a4', T0 + 2.05)], r = walk(t, RR), k = walk(t, KR), o = 1 - seg(t, DUR - .34, DUR - .16);
  const chk = (a, s) => { const [x, y] = at(s), e = say(t, a, a + .72); return e > 0 ? txt('CHECK!', x + 26, y - 78, 42, { fill: '#ff5d6c', k: e, rot: -6, w: 9 }) : ''; };
  return B(t, { ...keys(t, [[T0 - 1, ...PAIR], [T0 + .96, ...K(136, 3.3, 7, 1.5)], [T0 + 1.3, ...K(140, 3.3, 6, 1.5)], [T0 + 2.16, ...K(140, 3.36, 6, -1)], [T0 + 2.48, ...START], [DUR, ...START]]), s: t < T0 + .5 ? shake(t, T0, .25, 14) : shake(t, T0 + 1.25, .25, 14) }, {
    tint: hot(t < T0 ? '' : t < T0 + .8 ? 'a2' : t > T0 + 1.25 && t < T0 + 2.05 ? 'a3' : ''), look: [125, k.y],
    extra: [...[[T0, 'b2'], [T0 + 1.25, 'b3']].map(([a, s]) => [at(s)[1] - 3, dust(t, at(s), a)]),
      ...(flies(k) ? [[0, trail([.04, .08, .12].map(d => walk(t - d, KR)), '#4b4788', .3)]] : []),
      king(t, k, { mood: t < T0 - .3 ? 'worry' : 'shock', look: flies(k) ? [.5, -1] : to(k, r), rot: S(t * 50) * 1.6 }),
      rook(t, { ...r, lift: r.lift || (t < T0 - .4 ? Math.abs(S((t - T0 + 1) * 9)) * 9 : Math.abs(S((t - T0) * 9)) * 7) }, { mood: 'joy', look: to(r, k), rot: flies(r) ? -6 : 0 })],
    over: (t > T0 - .25 ? sweat(k.x, k.y - 22, t) : '') + chk(T0, 'a2') + chk(T0 + 1.25, 'a3') + bubble(r.x, r.y - 50 - r.lift, 'TAKE ME!', say(t, DUR - .08, 99), { dx: -34, rot: -3 }),
  }) + flash(t, T0 - 1, .2, '#fff', .7) + (t > T0 - .6 ? `<g opacity="${o}">` + txt('KEEP HIM', 540, 300, 146, { k: back(seg(t, T0 - .6, T0 - .4)) }) + txt('RUNNING', 540, 456, 166, { fill: C.sun, k: back(seg(t, T0 - .4, T0 - .2)) + .02 * S(t * 7) * seg(t, T0 - .2, T0 - .1) }) + `<text x="540" y="552" font-size="50" font-weight="700" fill="#fffaf0" stroke="${C.ink}" stroke-width="11" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" opacity="${seg(t, T0 - .2, T0)}">Play it free. Link in profile</text></g>` : '');
}
const SCENE = { hook: sHook, trap: sTrap, losing: sLosing, king: sKing, bishop: sBishop, pip: sPip, free: sFree, eat: sEat, stuck: sStuck, draw: sDraw, saved: sSaved, run: sRun };
player({
  capY: 1518, // чуть ниже обычного, чтобы буквы не касались подставки короля
  dur: CUT.at(-1)[1] + DUR - CUT.at(-1)[2], cuts: CUT.map(([n, a, i, r]) => [a, t => { NOW = t; return SCENE[n](i + (t - a) * r); }]),
  cap: "Take me!|No!|Take me!|No way!|Why won't|this king|take a|free rook?|It's a trap!|You're White.|And you're|losing badly.|Your king|can't move.|Your bishop|must guard him.|Pip the pawn|is stuck.|Only your rook|is free.|So if|the king|takes it...|Fine!|you have|no moves left.|No moves,|and no check?|That's|stalemate.|A draw!|You were|losing...|and you just|saved the game!|Every jump|is check,|so the king|must run...|and your rook|never stops.",
  hide: /^(take me|it's a trap|no!|no way|fine|no moves,|and no check|stalemate|a draw)/i,
});
