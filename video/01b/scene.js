// Ролик 1, спокойная версия для TikTok. Пешке один шаг до ферзя, но ферзь проигрывает: ладья с b3 встаёт на e3, и это мат. Побеждает одно превращение из трёх оставшихся.
// Позиция из партии на Lichess. Проверено движком: ферзь, ладья и слон получают мат в один ход. Ответ ролик не показывает: это вопрос зрителю.
// Правило: одна мысль за раз, мат показываем один раз. Когда камера отъезжает, в темноте всё время виден ферзь: зритель понимает, что доска та же. Вся доска при свете видна только в конце, вместе с вопросом.
import { C, S, PI, lerp, seg, io, back, puff, cross, shield, at, hop, on, keys, ramp, win, see, stage, reach, glow, txt, piece, voice, player } from '../kit/kit.js';
const DUR = voice.dur, T = {}, E = {}; for (const k in voice.T) [T[k], E[k]] = voice.T[k];
const bump = (t, a, d) => S(seg(t, a, a + d) * PI), RED = '#ff9f9f', YOURS = '#ffe9ae', THEIRS = '#a9a2ee', EMPTY = '#fff8e2';

/* когда что происходит: b — доля музыки */
const b = DUR / 56, DREAM = T.queen + .3, BECOME = 12 * b, SLIDE = 24 * b, UNDO = 33 * b, HOME = UNDO + .9, CARDS = E.n + .1, BACK = DUR - .95, GUARD = T.run + .75;

/* где стоит камера: [x, y, масштаб, поворот, середина кадра] */
const FACE = (z = 2.78) => [687.5, 150, z, 0, 880], TRAP = (z = 1.5) => [437, 556, z, 0, 880], CLOSE = (z = 2.4) => [687.5, 150, z, 0, 935], QUIZ = (z = 1.04) => [500, 500, z, 0, 1036];
const CAM = [[0, ...FACE()], [E.queen, ...FACE(2.98)], [E.loses + .35, ...FACE(3.02)], [T.rook + .3, ...TRAP()], [UNDO + .3, ...TRAP(1.54)], [UNDO + 1.45, ...CLOSE()], [CARDS, ...CLOSE(2.5)], [CARDS + .95, ...QUIZ()], [BACK, ...QUIZ()], [DUR, ...FACE()]];
const NIGHT = [[E.loses + .02, 0], [E.loses + .6, 1], [UNDO + .05, 1], [UNDO + .65, 0]], PALE = [[0, .45], [CARDS, .45], [CARDS + .8, .33], [BACK + .1, .33], [DUR - .1, .45]];

/* карточки: кем ещё может стать пешка */
const PICK = [['r', 'ROOK', 230, T.r], ['b', 'BISHOP', 500, T.b], ['n', 'KNIGHT', 770, T.n]];
const card = (p, name, x, k, on, t) => k <= 0 ? '' : `<g transform="translate(${x} ${326 - 8 * on}) scale(${k * (1 + .05 * on)})"><rect x="-118" y="-128" width="236" height="256" rx="34" fill="${C.ink}" opacity=".35" transform="translate(0 10)"/><rect x="-118" y="-128" width="236" height="256" rx="34" fill="${on > .4 ? C.sun : '#ffe2bd'}" stroke="${C.ink}" stroke-width="9"/><g transform="translate(0 68) scale(1.78) translate(-50 -94)">${piece(p, 'w', { mood: on > .4 ? 'joy' : 'smile', blink: (t + x / 300) % 3.3 < .13 })}</g><text y="111" font-size="41" font-weight="900" fill="${C.ink}" text-anchor="middle">${name}</text></g>`;

function draw(t) {
  const cam = keys(t, CAM); if (t > CARDS && t < CARDS + .95) cam.f[1] = (cam.cy - lerp(560, 490, io(seg(t, CARDS, CARDS + .95)))) / cam.z; // верхний край доски не заходит на карточки
  const dim = ramp(t, NIGHT), end = seg(t, BACK + .2, BACK + .7), undo = io(seg(t, UNDO, UNDO + .8)), F7 = on('f7'), F8 = on('f8'), E4 = on('e4'), E3 = on('e3'), B3 = on('b3'), D5 = on('d5');
  // Пип: мечтает, прыгает на последнюю клетку и становится ферзём; потом ход берут назад, и он прыгает обратно
  const back0 = UNDO + .3, crowned = t >= BECOME && t < back0, pop = t < BECOME ? 0 : back(seg(t, BECOME, BECOME + .26)), j = t < UNDO ? hop(t, 'f7', 'f8', BECOME - .5, BECOME, 44) : hop(t, 'f8', 'f7', back0 + .1, HOME - .1, 40);
  const moving = (t > BECOME - .7 && t < BECOME) || (t >= back0 && t < HOME + .1), mated = win(t, SLIDE - .05, UNDO + .45, .2), q0 = T.loses + .12;
  const pip = crowned
    ? { type: 'q', c: 'w', ...F8, h: 124 * Math.max(.25, pop), k: lerp(1, .5, io(seg(t, T.rook + .55, T.slide + .1))), mood: t < q0 ? 'joy' : 'shock', look: t < q0 ? [0, 0] : t > T.rook + .5 && t < SLIDE - .8 ? [-.8, .7] : [-.3, .9], lift: 9 * bump(t, BECOME + .32, .4) }
    : { type: 'p', c: 'w', crown: true, h: 122, k: 1, ...(moving ? { x: j.x, y: j.y, lift: j.lift, sx: j.sx, sy: j.sy } : { ...F7, lift: t < T.if ? 22 * bump(t, 1.35, .5) + 15 * bump(t, DREAM + .35, .42) : t > T.what - .2 && t < BACK ? 12 * bump(t, T.what + .1, .42) + 12 * bump(t, E.what + .15, .42) : 8 * bump(t, T.else + .35, .4) }),
      mood: t < BECOME || end ? 'joy' : t < T.else + .6 ? 'sad' : 'smile', look: t < BECOME || end ? [0, -1] : t < CARDS ? [0, -1] : t < T.now ? [-.7, .8] : [-.3, -1] };
  // мечта: на клетке превращения виден ферзь, которым хочет стать Пип
  const dk = win(t, DREAM, BECOME - .36, .25), dream = { type: 'q', c: 'w', ...F8, h: 122 * (.7 + .3 * back(seg(t, DREAM, DREAM + .3))), k: 1, op: .93 * dk, sh: 0, mood: 'joy', look: [0, 0], lift: 5 * bump(t, DREAM + .5, 1.2) };
  // белый король: сначала спокоен, потом замечает ладью; ладья встаёт рядом — мат
  const fall = io(seg(t, E.mate + .25, E.mate + .75)) * (1 - undo), kking = win(t, T.slide - .12, UNDO + .6);
  const king = { type: 'k', c: 'w', ...E4, h: 122, k: kking, big: .26, mood: mated > .3 ? 'shock' : t < T.slide + .35 ? 'smile' : 'worry', look: t > T.slide + .3 && t < SLIDE - .5 ? see(E4, B3) : t > T.run - .15 && t < T.run + .5 ? [1, -.1] : t > T.run + .5 && t < E.run ? [-.9, .5] : t > SLIDE - .5 && t < UNDO ? [0, 1] : [0, 0], rot: 84 * fall, dx: 34 * fall + 20 * bump(t, T.run - .05, .5) - 16 * bump(t, T.run + .6, .5), dy: 6 * fall + 12 * bump(t, T.run + .6, .5), lift: 10 * bump(t, SLIDE + .02, .3) };
  const sl = io(seg(t, SLIDE - 1.35, SLIDE)) * (1 - undo), krook = win(t, T.rook + .28, UNDO + .6);
  const rook = { type: 'r', c: 'b', x: lerp(B3.x, E3.x, sl), y: B3.y, h: 120, k: krook, big: .26, mood: 'smug', look: [.9, sl > .9 ? -.8 : -.1], rot: -5 * S(sl * PI) };
  // чёрный король: в конце видно, кого побеждать
  const foe = win(t, T.wins + .55, BACK + .2), ek = { type: 'k', c: 'b', ...on('e6'), h: 120, k: foe, op: lerp(1, .3, dim), mood: foe > .3 && t > CARDS ? 'worry' : 'smug', look: foe > .3 ? see(on('e6'), F8) : [0, 0] };
  const gk = win(t, GUARD - .1, UNDO + .45, .25), knight = { type: 'n', c: 'b', ...on('d5'), h: 120, k: gk, big: .2, op: lerp(1, .3, dim * (1 - gk)), mood: gk > .3 ? 'smug' : 'smile', look: gk > .3 ? [.5, .8] : [0, 0], lift: 10 * bump(t, GUARD + .05, .35) };
  const units = [...(dk > 0 ? [dream] : []), pip, king, rook, ek, knight, ...[['p', 'b', 'd7'], ['p', 'b', 'c6'], ['r', 'w', 'h7'], ['p', 'w', 'e5'], ['p', 'w', 'd4']].map(([type, c, s]) => ({ type, c, ...on(s), k: 0, op: lerp(1, .3, dim) }))];
  // язык цвета: светлая клетка — твоя фигура, фиолетовая — чужая, розовая — под ударом
  const shut = ['f5', 'f4', 'f3', 'd3'].map((s, i) => [s, T.run - .15 + i * .2]), aim = win(t, T.slide + .3, SLIDE + .1, .25), out = shut.map(([s, a]) => [s, [win(t, a, UNDO + .45, .2) * .66, RED]]), tiles = { f8: [crowned ? pip.k : 0, YOURS], f7: [t > HOME - .3 ? io(seg(t, HOME - .3, HOME)) : 0, YOURS], e4: [kking, mated > .3 ? RED : YOURS], b3: [krook * (1 - sl), THEIRS], e3: [mated > .3 ? mated : aim, mated > .3 ? THEIRS : EMPTY], e6: [foe, THEIRS], d5: [gk, THEIRS], ...Object.fromEntries(out) };
  // клетка превращения: корона, а после возврата хода — вопрос
  const ask = seg(t, T.else + 1.35, T.else + 1.65) * (1 - seg(t, BACK + .02, BACK + .27)), crownK = t < T.else + 2 ? 1 - ask : seg(t, BACK + .33, BACK + .62), gold = t < BECOME ? 1 : io(seg(t, back0 + .1, back0 + .4)), beat = .5 + .5 * S(t * PI / b);
  const goal = gold <= 0 ? '' : `<g opacity="${gold}"><rect x="${F8.x - 62}" y="${F8.y - 62}" width="125" height="125" fill="${C.sun}"/><rect x="${F8.x - 55}" y="${F8.y - 55}" width="110" height="110" rx="10" fill="none" stroke="#fffaf0" stroke-width="${5 + 2 * beat}"/>${crownK > 0 && dk < 1 ? `<path opacity="${t < BECOME ? (t < DREAM + .3 ? 1 - dk : 0) : io(seg(t, HOME - .3, HOME))}" transform="translate(${F8.x} ${F8.y + 4}) scale(${1.75 * crownK}) translate(-50 -15)" d="M33 24L29 4l12 9 9-13 9 13 12-9-4 20q-17 6-34 0z" fill="#fff3b0" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>` : ''}${ask > 0 ? txt('?', F8.x, F8.y + 34, 98, { k: back(ask) }) : ''}</g>`;
  const under = glow(F8.x, F8.y, 120, .6 * gold * (1 - dim)) + goal + reach([B3.x + 54, B3.y + 4], [E3.x - 52, E3.y + 4], io(seg(t, T.slide, T.slide + .6)), win(t, T.slide - .02, SLIDE - .3, .25)) + (t > BECOME - .05 && t < BECOME + .7 ? puff(F8.x, F8.y + 10, seg(t, BECOME - .05, BECOME + .6), 82, 12) : '');
  const over = shut.map(([s, a]) => cross(...at(s), .5, back(seg(t, a + .04, a + .26)) * (1 - seg(t, UNDO, UNDO + .25)))).join('') // сюда королю нельзя
    + reach([D5.x + 12, D5.y + 62], [E3.x - 50, E3.y - 26], io(seg(t, GUARD, GUARD + .4)), win(t, GUARD - .05, UNDO + .2, .2), '#b9b2ff') + shield(E3.x + 46, E3.y + 30, .84 * back(seg(t, GUARD + .35, GUARD + .6)) * (1 - seg(t, UNDO, UNDO + .25))); // и ладью не взять: её прикрывает конь
  // надписи: одна за раз. Первая стоит сверху с самого первого кадра, чтобы было понятно и без звука
  const q1 = Math.max(1 - io(seg(t, T.if - .3, T.if - .05)), io(seg(t, DUR - .32, DUR - .04))), q2 = win(t, T.if - .03, E.loses + .35, .18), q3 = win(t, T.loses - .05, E.loses + .35, .18);
  const head = (q1 > 0 ? `<g opacity="${q1}" transform="translate(0 430) scale(1 -1)"><rect width="1080" height="430" fill="url(#gC)"/></g>` + txt("DON'T BECOME", 500, 256, 106, { op: q1 }) + txt('A QUEEN!', 500, 370, 124, { fill: C.sun, op: q1 }) : '') + (q2 > 0 ? txt('IF HE DOES IT...', 500, 246, 90, { op: q2 }) : '') + (q3 > 0 ? txt('HE LOSES', 500, 358, 118, { fill: '#ff8f97', op: q3, k: lerp(.85, 1, back(seg(t, T.loses - .05, T.loses + .15))) }) : '');
  const mate = win(t, T.mate - .04, UNDO + .1, .16), stampT = mate > 0 ? txt('CHECKMATE', 500, 372, 138, { fill: '#ff8f97', op: mate, k: lerp(.82, 1, back(seg(t, T.mate - .04, T.mate + .16))) }) : '';
  const cards = PICK.map(([p, name, x, a], i) => { const k = back(seg(t, a - .05, a + .2)) * (1 - seg(t, BACK - .02, BACK + .22)), now = Math.max(win(t, a - .05, (PICK[i + 1]?.[3] ?? E.n + .35) - .05, .14), win(t, T.what - .1 + i * .42, T.what + .32 + i * .42, .12)); return card(p, name, x, k, now, t); }).join('');
  return [stage(t, cam, { dim, fade: ramp(t, PALE), units, tiles, under, over }), head + stampT + cards, ramp(t, [[E.loses + .3, 0], [E.loses + .65, 1], [BACK + .1, 1], [DUR - .2, 0]])];
}
player({
  dur: DUR, draw, tt: [BACK, BACK + .04],
  cap: "~This pawn is one step away|~from becoming a queen.|~But if he does it...|~he loses the game.|Because this rook|slides right/next to his king.|And the king/has nowhere to run.|~Checkmate.|But a pawn can become/something else.|A rook.|A bishop.|Or a knight.|One of them wins.../right now.|What should/Pip become?",
});
