// Ролик 5 «Ладья ест всё». Ладья даёт шах, король прячется в угол; ладья отходит в сторону и ест, а шах объявляет слон за её спиной. Король выбегает, ладья возвращается — и так по кругу, пока не доберётся до ферзя.
// Партия Торре — Ласкер, Москва, 1925, ходы с 26 по 32. На каждом ходу у чёрных ровно один ответ, проверено перебором. Сколько съела ладья и как зовут приём, ролик не говорит: это вопросы зрителю.
// Правило: одна мысль за раз. Сначала медленно показан один круг, потом он же идёт быстрее. В темноте видны только те, о ком речь: ладья, король, слон и следующая добыча.
import { TT, C, S, PI, cl, lerp, seg, io, back, puff, cross, at, hop, on, keys, ramp, win, see, stage, reach, glow, sweat, shield, txt, voice, player } from '../kit/kit.js';
const DUR = voice.dur, T = {}, E = {}; for (const k in voice.T) [T[k], E[k]] = voice.T[k];
const bump = (t, a, d) => S(seg(t, a, a + d) * PI), RED = '#ff9f9f', YOURS = '#ffe9ae', THEIRS = '#a9a2ee';

/* ходы: [начало, конец, откуда, куда]; b — доля музыки, ладья приходит точно на долю */
const b = DUR / 68, R = [[1.9, 4, 'g3', 'g7'], [19.5, 21, 'g7', 'f7'], [33, 34, 'f7', 'g7'], [37.7, 40, 'g7', 'b7'], [43.8, 45, 'b7', 'g7'], [49.9, 51, 'g7', 'g5'], [54, 55, 'g5', 'h5']].map(([p, q, ...s]) => [p * b, q * b, ...s]);
const K = [[T.hides + .35, 'g8', 'h8'], [T.runs + .05, 'h8', 'g8'], [T.corner, 'g8', 'h8'], [T.back - .1, 'h8', 'g8'], [T.corner2 + .05, 'g8', 'h8'], [52.3 * b, 'h8', 'h7']].map(([p, ...s]) => [p, p + .42, ...s]);
// добыча: [когда съедена, клетка, фигура, на сколько толстеет ладья, с какой секунды видна]
const FOOD = [[R[0][1], 'g7', 'p', .08, 0], [R[1][1], 'f7', 'p', .09, T.trick + .3], [R[3][1], 'b7', 'b', .1, K[2][1] + .15], [R[6][1], 'h5', 'q', .16, T.dessert + .1]];
const LIGHT = R[6][1] + .4, BACK = DUR - .95, LINE = [[T.attack + .7, .65, K[1][0]], [R[3][1] + .05, .3, K[3][0]], [R[5][1] + .02, .3, K[5][0]]]; // когда по королю бьёт слон

/* где стоит камера: [x, y, масштаб, поворот, середина кадра] */
const FACE = (z = 3.3) => [802, 676, z, 0, 985], UP = (z = 1.85) => [735, 215, z, 0, 800], MILL = (z = 1.14) => [562, 340, z, 0, 870], NEAR = (z = 1.6) => [735, 270, z, 0, 850], PHOTO = (z = .84) => [500, 553, z, -3.5, 905], ASK = (z = .84) => [500, 553, z, -2, 1000];
const CAM = [[0, ...FACE()], [R[0][0] - .1, ...FACE(3.45)], [R[0][1] + .12, ...UP()], [K[1][1] + .05, ...UP(1.95)], [T.sodoes + .25, ...MILL()], [K[4][1] + .1, ...MILL(1.15)], [T.dessert + .25, ...NEAR()], [LIGHT, ...NEAR(1.63)], [T.real + .95, ...PHOTO()], [T.how - .5, ...PHOTO(.85)], [T.how + .25, ...ASK()], [BACK, ...ASK(.855)], [DUR, ...FACE()]];
const NIGHT = [[R[0][1] + .4, 0], [R[0][1] + 1.05, 1], [LIGHT, 1], [LIGHT + 1.3, 0]], PALE = [[0, .86], [R[0][0], .86], [R[0][1] - .1, .45], [BACK, .33], [DUR - .1, .86]];

const rookAt = t => { const m = R.findLast(x => t >= x[0]) || R[0], k = io(seg(t, m[0], m[1])), p = on(m[2]), q = on(m[3]); return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), k, m, lean: S(seg(t, m[0], m[1]) * PI) * Math.sign(q.x - p.x) * 5 }; };
const kingAt = t => { const m = K.findLast(x => t >= x[0] - .14); return m ? { ...hop(t, m[2], m[3], m[0], m[1], 42), s: t > (m[0] + m[1]) / 2 ? m[3] : m[2] } : { ...on('g8'), s: 'g8' }; };
const CHECK = [[R[0][1], K[0][0]], [LINE[0][0] + .5, K[1][0]], [R[2][1], K[2][0]], [LINE[1][0] + .25, K[3][0]], [R[4][1], K[4][0]], [LINE[2][0] + .25, K[5][0]]];

function draw(t) {
  const cam = keys(t, CAM), dim = ramp(t, NIGHT), far = cl((1.8 - cam.z) / .5), again = io(seg(t, BACK + .2, BACK + .6)), home = t > BACK + .4, big = lerp(.18, lerp(.06, .42, dim), far), slim = lerp(.04, .3, far), stay = (a, z = LIGHT + .6) => win(t, a, z);
  // ладья: голодная, открывает рот, ест, жуёт и каждый раз немного толстеет
  const yum = t < R[0][1] ? .44 + .16 * Math.cos(t * 2 * PI / 1.1) : .6 * again, meal = FOOD.findLast(x => t >= x[0] - .6), ate = meal ? t - meal[0] : -9, gape = Math.max(meal ? io(seg(ate, -.55, -.2)) * (1 - seg(ate, -.02, .08)) : 0, ate > -.02 && !home ? 0 : yum), chew = ate > .08 && ate < .95 ? S((ate - .08) * 2 * PI * 3.1) * (1 - seg(ate, .6, .95)) : 0;
  const fat = FOOD.reduce((s, x) => s + x[3] * back(seg(t, x[0], x[0] + .36)), 0) * (1 - again), r = rookAt(t), k = kingAt(t), onF7 = r.m[3] === 'f7' ? r.k : r.m[2] === 'f7' ? 1 - r.k : 0, rp = home ? on('g3') : { x: r.x, y: r.y - 11 * onF7 }, full = t > R[6][1] + .1 && !home, next = FOOD.find(x => t < x[0]), want = next && (t > next[4] - .05 || t < R[0][1]), happy = (ate > .05 && ate < 1.3) || full;
  const rook = { type: 'r', c: 'w', ...rp, h: 118 * (1 + .2 * (1 - dim) * (1 - far)), k: 1, op: t > BACK + .15 && t < DUR - .2 ? Math.abs(1 - 2 * seg(t, BACK + .15, BACK + .65)) : 1, big, gape, rot: r.k < 1 && !home ? r.lean : 0, sx: 1 + fat + .03 * chew, sy: 1 + .22 * fat - .05 * chew - .09 * bump(t, r.m[1], .2) + 1e-4,
    mood: home ? 'beg' : happy ? 'joy' : want ? 'beg' : t > T.aside ? 'smug' : 'smile', look: home || t < R[0][1] ? [0, -1] : want ? see(rp, on(next[1])) : see(rp, k), lift: full ? 10 * Math.abs(S(seg(t, LIGHT + .3, LIGHT + .9) * PI)) : 0 };
  // король: в каждом круге устаёт сильнее
  const check = CHECK.some(([p, q]) => t >= p && t < q + .12), angry = t > T.cant + .1 && t < T.guard + .2, try_ = bump(t, T.cant + .45, .7), lost = t > R[6][1], kl = Math.max(win(t, R[0][0] + .3, LIGHT + .7), 0), run = t > K[2][0];
  const king = { type: 'k', c: 'b', x: k.x, y: k.y, lift: (k.lift || 0) + 12 * CHECK.reduce((s, [p]) => s + bump(t, p, .3), 0), sx: k.sx ?? 1, sy: (k.sy ?? 1) + 1e-4, h: 118 * (1 + .18 * (1 - dim) * (1 - far)), k: kl, big, op: 1 - again, dy: 30 * try_, mood: lost ? 'sad' : angry ? 'angry' : check ? 'shock' : t < R[0][1] ? 'smile' : k.s === 'h8' && t < T.attack ? 'smug' : run ? 'flat' : 'worry',
    look: lost ? [-.3, 1] : t < R[0][0] + .3 ? [0, .3] : t > T.guard + .1 && t < K[0][0] ? see(k, on('f6')) : LINE.some(([p, , q]) => t > p + .2 && t < q) ? see(k, on('f6')) : see(k, rp) };
  // слон за спиной ладьи
  const shot = LINE.map(([p, d, q]) => [io(seg(t, p, p + d)), win(t, p - .01, q + .1, .18)]), fire = Math.max(...shot.map(x => x[0] * x[1])), F6 = on('f6');
  const bishop = { type: 'b', c: 'w', ...F6, h: 118, big: slim, k: stay(T.guard - .25), mood: fire > .3 ? 'joy' : t < T.aside ? 'smile' : 'smug', look: [.8, -.7], lift: 10 * bump(t, T.guard + .05, .4) + 12 * bump(t, LINE[0][0], .42) };
  // добыча: видит ладью, пугается и исчезает у неё во рту
  const food = FOOD.map(([e, s, type, , from], i) => { const g = io(seg(t, e - (i === 1 ? .42 : .26), e - .01)), p = on(s), gone = t >= e && !home, lit = i ? io(seg(t, from, from + .6)) * (1 - seg(t, e + .7, e + 1)) : 1 - seg(t, e, e + .1); return { type, c: 'b', x: lerp(p.x, rp.x, home ? 0 : g), y: home || g < .02 ? p.y : lerp(p.y, rp.y - 30, g) + 400, dy: home || g < .02 ? 0 : -400, h: (type === 'p' ? 116 : 122) * (home ? 1 : 1 - .86 * g), k: gone || home ? 0 : lit, big, op: gone ? 0 : home ? seg(t, BACK + .4, BACK + .7) : 1, sh: g > .1 && !home ? 0 : 1, mood: lit > .2 && Math.hypot(rp.x - p.x, rp.y - p.y) < 420 ? 'shock' : i === 3 ? 'smug' : 'smile', look: see(p, rp) }; });
  const rest = [['r', 'b', 'a8'], ['r', 'b', 'e8'], ['n', 'b', 'f8'], ['p', 'b', 'a7'], ['p', 'b', 'd6'], ['p', 'b', 'e6'], ['p', 'b', 'h6'], ['p', 'w', 'b4'], ['p', 'w', 'd4'], ['n', 'w', 'e3'], ['p', 'w', 'a2'], ['p', 'w', 'f2'], ['p', 'w', 'g2'], ['p', 'w', 'h2'], ['r', 'w', 'e1'], ['k', 'w', 'g1']].map(([type, c, s]) => ({ type, c, ...on(s), k: 0, op: lerp(1, s === 'h6' ? lerp(.4, .95, seg(t, T.dessert - .4, T.dessert)) : .4, dim) }));
  const units = [rook, king, bishop, ...food, ...rest, ...(home ? [{ type: 'k', c: 'b', ...on('g8'), k: 0, op: again }] : [])];
  // язык цвета: светлая клетка — ладья и слон, фиолетовая — король, розовая — под ударом
  const tiles = { f6: [bishop.k, YOURS] }, put = (s, v, c) => { if (v > (tiles[s]?.[0] ?? 0)) tiles[s] = [v, c]; };
  for (const [i, x] of FOOD.entries()) if (i && t < x[0]) put(x[1], io(seg(t, x[4], x[4] + .6)) * .9, RED);
  if (home) put('g3', again, YOURS); else { put(r.m[2], (t < r.m[1] ? 1 - .5 * io(seg(t, r.m[0], r.m[0] + .35)) : .5 * (1 - io(seg(t, r.m[1] + .15, r.m[1] + .8)))) * (1 - again), YOURS); put(r.m[3], io(seg(t, r.m[1] - .2, r.m[1])) * (1 - again), YOURS); }
  const gone = K.findLast(x => t >= (x[0] + x[1]) / 2); if (gone && gone[2] !== k.s) put(gone[2], .5 * kl * (1 - io(seg(t, gone[1] + .15, gone[1] + .8))), THEIRS);
  put(k.s, kl * (1 - again), check ? RED : THEIRS);
  const H8 = on('h8'), G7 = on('g7'), guard = win(t, T.guard, K[0][0] - .05, .2);
  const under = glow(rp.x, rp.y, 120, .7 * (1 - dim) * rook.op) + shot.map(([g, op]) => reach([F6.x + 44, F6.y - 44], [H8.x - 42, H8.y + 42], g, op)).join('') + FOOD.map(([e]) => t > e - .06 && t < e + .5 ? puff(rp.x, rp.y + 20, seg(t, e - .05, e + .5), 62, 9) : '').join('');
  const over = reach([F6.x + 36, F6.y - 62], [G7.x - 44, G7.y + 18], io(seg(t, T.guard + .05, T.guard + .45)), guard, C.sun) + shield(G7.x + 58, G7.y + 20, .9 * back(seg(t, T.guard + .4, T.guard + .65)) * (1 - seg(t, R[1][0] - .1, R[1][0] + .15))) + cross(G7.x + 62, G7.y + 12, .6, back(seg(t, T.cant + 1, T.cant + 1.22)) * (1 - seg(t, T.guard + .28, T.guard + .42))) + (t > K[2][0] && t < LIGHT ? sweat(k.x, k.y - 34 - (k.lift || 0), t, 3, 58) : '');
  // надписи: вопрос стоит с первого кадра и возвращается в конце
  const t2 = (a, c, op, k = 1) => op > 0 ? txt(a, 500, 236, 104, { op }) + txt(c, 500, 352, 118, { fill: C.sun, op, k }) : '', dark = op => op > 0 ? `<g opacity="${op}" transform="translate(0 430) scale(1 -1)"><rect width="1080" height="430" fill="url(#gC)"/></g>` : '';
  const q1 = Math.max(1 - io(seg(t, R[0][0] - .1, R[0][0] + .2)), io(seg(t, DUR - .32, DUR - .04))), q2 = win(t, T.real - .05, T.how - .3, .2), q3 = win(t, T.how - .05, BACK + .15, .2), c2 = win(t, T.how + .6, BACK + .15, .22);
  const head = dark(q1) + t2('HOW MANY', 'WILL IT EAT?', q1) + (q2 > 0 ? txt('A REAL GAME', 500, 262, 124, { op: q2 }) : '') + t2('HOW MANY', 'DID IT EAT?', q3) + (c2 > 0 ? TT ? txt('3, 4 or 5?', 500, 434, 62, { op: c2 }) : `<text x="500" y="430" font-size="50" font-weight="700" fill="#fffaf0" stroke="${C.ink}" stroke-width="12" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" opacity="${c2}">Play it free. See our profile</text>` : '');
  // «Москва, 1925»: доска превращается в старую фотографию в рамке
  const old = Math.min(io(seg(t, LIGHT + .25, LIGHT + 1.75)), 1 - io(seg(t, BACK, BACK + .7))), tf = `translate(540 ${cam.cy}) rotate(${cam.rot}) scale(${cam.z}) translate(${-cam.f[0]} ${-cam.f[1]})`, card = (dx, dy, fill, o) => `<rect x="${-62 + dx}" y="${-62 + dy}" width="1124" height="1232" rx="12" fill="${fill}" ${o}/>`;
  const paper = old <= 0 ? '' : `<g transform="${tf}" opacity="${old}">${card(12, 20, '#02191d', 'opacity=".45"')}${card(0, 0, '#fbf3df', `stroke="${C.ink}" stroke-width="6"`)}</g>`;
  const sepia = old <= 0 ? '' : `<g transform="${tf}"><rect x="-30" y="-30" width="1060" height="1060" rx="34" fill="#a8793d" style="mix-blend-mode:color" opacity="${old}"/><rect x="-30" y="-30" width="1060" height="1060" rx="34" fill="#f1d9a6" style="mix-blend-mode:multiply" opacity="${.4 * old}"/><text x="500" y="1136" font-size="100" font-weight="900" fill="#4a3520" text-anchor="middle" opacity="${old * io(seg(t, T.moscow - .1, T.moscow + .25))}">Moscow, 1925</text></g>`;
  return [paper + stage(t, cam, { dim, fade: ramp(t, PALE), units, tiles, under, over }) + sepia, head, ramp(t, [[0, 0], [R[0][1] + .4, 0], [R[0][1] + 1, 1], [LIGHT + .1, 1], [T.real - .1, 0], [DUR, 0]])];
}
player({
  dur: DUR, draw, tt: [T.how + .6, BACK + .15],
  cap: "~This rook|~eats everything.|The king/can't touch it.|The bishop/is guarding it.|So he hides/in the corner.|Now watch/the trick.|The rook/steps aside...|and eats.|And suddenly, the bishop/attacks the king.|He runs back.|So does the rook.|Corner.|Snack.|Back.|Back.|Corner.|And for dessert...|the queen.|~A real game.|~Moscow, nineteen twenty-five.|~How many did the rook eat?",
});
