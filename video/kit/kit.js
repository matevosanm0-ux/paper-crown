// Общие детали роликов: фигуры, доска, подсветка главного, надписи, субтитры. Тряски, вспышек и помех здесь нет нарочно.
// Время t в секундах, координаты доски в клетках по 125, экран 1080x1920.
import { piece, C, PAWN } from '/app/pieces.js';
export { piece, C };
export const W = 1080, H = 1920, S = Math.sin, PI = Math.PI;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => cl((t - a) / (b - a)), io = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, inn = k => k ** 3;
export const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const hash = n => { const x = S(n * 127.1) * 43758.5453; return x - Math.floor(x); };
// версия для TikTok открывается с ?tt: в ней нет приглашения поиграть, потому что реклама своего продукта там требует метку, а ссылок в профиле нет
export const TT = new URLSearchParams(location.search).has('tt');
const blinkAt = (t, p) => ((t + p * 1.37) % 3.1) < .13;

/* ---------- персонажи ---------- */
// фигура стоит основанием в точке x,y; h — высота
export function ch(t, c, x, y, h, o = {}) {
  const k = h / 100, { rot = 0, sx = 1, sy = 1, op = 1, sh = 1, lift = 0 } = o;
  const sd = sh ? `<ellipse cx="${x}" cy="${y - 2 * k}" rx="${35 * k * (1 - lift / 900)}" ry="${7.5 * k * (1 - lift / 900)}" fill="#04262c" opacity="${.33 * op}"/>` : '';
  return `${sd}<g opacity="${op}" transform="translate(${x} ${y - lift}) rotate(${rot}) scale(${k * sx} ${k * sy}) translate(-50 -94)">${piece(t, c, { mood: 'smile', ...o })}</g>`;
}
// тень пешки: только силуэт, пунктир и глаза; open — насколько открыты глаза
export function ghost(t, x, y, h, o = {}) {
  const k = h / 100, { op = 1, sx = 1, sy = 1, rot = 0, look = [0, 0], open = 1, fill = '#5a4fcf', line = '#3a2fa0', dot = '#2f2670', body = .5, mouth = 'o' } = o, b = blinkAt(t, 1.1) ? .12 : open;
  const eye = e => `<ellipse cx="${e}" cy="33" rx="6" ry="${7.6 * b}" fill="#fff"/>` + (b > .4 ? `<circle cx="${e + look[0] * 2.4}" cy="${33 + look[1] * 3}" r="${3.7 * Math.min(1, b)}" fill="${dot}"/>` : '');
  const m = mouth === 'o' ? `<ellipse cx="50" cy="45" rx="${2.6 * open}" ry="${3.2 * open}" fill="${dot}"/>` : `<path d="M44 43 Q50 ${mouth === 'sad' ? 38 : 50} 56 43" fill="none" stroke="${dot}" stroke-width="2.8" stroke-linecap="round" opacity="${open}"/>`;
  return `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${rot}) skewX(${S(t * 3.4) * 2.4}) scale(${k * sx} ${k * sy}) translate(-50 -94)"><g transform="translate(8.5 15.5) scale(.83)"><path d="${PAWN}" fill="${fill}" fill-opacity="${body}"/><path d="${PAWN}" fill="none" stroke="${line}" stroke-width="3.6" stroke-dasharray="9 7" stroke-dashoffset="${-t * 26}" stroke-linecap="round"/>${eye(41.6)}${eye(58.4)}${m}</g></g>`;
}

/* ---------- доска сверху ---------- */
export const Q = 125, at = s => [('abcdefgh'.indexOf(s[0]) + .5) * Q, (8.5 - +s[1]) * Q];
// камера по ключам [время, x, y, масштаб, поворот, высота центра на экране]
export function keys(t, K) {
  let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : io(seg(t, a[0], b[0])), v = (j, d = 0) => lerp(a[j] ?? d, b[j] ?? d, k);
  return { f: [v(1), v(2)], z: a[3] * (b[3] / a[3]) ** k, rot: v(4), cy: v(5, 860) };
}
export const table = () => `<rect width="${W}" height="${H}" fill="url(#gT)"/>` + [...Array(6)].map((_, i) => `<path d="M${-300 + i * 330} 0 L${-700 + i * 330} 1920 H${-560 + i * 330} L${-160 + i * 330} 0Z" fill="#fff" opacity=".022"/>`).join('');
// прыжок из клетки в клетку: присел, вытянулся, приземлился
export function hop(t, a, b, t0, t1, up = 58) {
  const k = seg(t, t0, t1), [x0, y0] = at(a), [x1, y1] = at(b), pre = seg(t, t0 - .14, t0), land = seg(t, t1, t1 + .18); let sy = 1, sx = 1;
  if (k > 0 && k < 1) { sy = 1.12; sx = .92; } else if (k === 0 && pre > 0) { sy = 1 - .22 * pre; sx = 1 + .15 * pre; } else if (k === 1 && land < 1) { sy = 1 - .19 * S(land * PI); sx = 1 + .15 * S(land * PI); }
  return { x: lerp(x0, x1, io(k)), y: lerp(y0, y1, io(k)), lift: S(k * PI) * up, sx, sy, k };
}
export const on = s => { const [x, y] = at(s); return { x, y }; };

/* ---------- эффекты на доске ---------- */
export function puff(x, y, k, r = 60, n = 10, fill = '#fffaf0') { // облако: сначала плотное, потом расходится клубками и тает
  if (k <= 0 || k >= 1) return ''; const P = [...Array(n)].map((_, i) => { const a = i / n * 2 * PI + .5 * hash(i), d = r * out(k) * (.5 + .75 * hash(i + 3)), q = r * (.3 + .24 * hash(i * 5 + 1)) * (k < .15 ? .6 + .4 * k / .15 : 1 - ((k - .15) / .85) ** 1.5); return [x + Math.cos(a) * d, y + S(a) * d * .85 - r * .3 * k, q]; });
  if (k < .4) P.push([x, y, r * .6 * (1 - k / .4) ** .5]); const w = Math.min(3.2, 5 * (1 - k)), big = P.filter(p => p[2] > 1.5);
  return big.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2] + w}" fill="${C.ink}"/>`).join('') + big.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${fill}"/>`).join('');
}
const mark = (d, c) => (x, y, s, k = 1, rot = 0) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * k})"><path d="${d}" fill="none" stroke="${C.ink}" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/></g>`;
export const tick = mark('M-46 4 L-12 38 L50 -34', '#4fd69c'), cross = mark('M-36 -36 L36 36 M36 -36 L-36 36', '#ff5d6c');
// щит с галочкой: эту фигуру защищает другая, брать её нельзя
export const shield = (x, y, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -34 C12 -25 22 -22 32 -22 C33 6 24 27 0 38 C-24 27 -33 6 -32 -22 C-22 -22 -12 -25 0 -34Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="6.5" stroke-linejoin="round"/><path d="M-13 2 L-3 13 L15 -9" fill="none" stroke="${C.ink}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
// дуга прыжка от a к b, изгиб к точке c; k — насколько прочерчена
export function arc(a, c, b, k, op = 1, fill = C.sun) {
  if (k <= 0 || op <= 0) return ''; const P = u => [0, 1].map(i => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i]), n = 20, L = [...Array(n + 1)].map((_, i) => P(k * i / n)), e = L[n], q = P(Math.max(0, k - .08)), r = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / PI;
  const d = 'M' + L.slice(0, n).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), head = `<path transform="translate(${e[0]} ${e[1]}) rotate(${r})" d="M-25 -19 L9 0 L-25 19Z"`, w = (c, v) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${v}" stroke-linecap="round"/>`;
  return `<g opacity="${op}">${w(C.ink, 21)}${head} fill="${C.ink}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>${w(fill, 11)}${head} fill="${fill}"/></g>`;
}
// клетка превращается в кирпичную стену: кирпичи ложатся снизу вверх; k от 0 до 1
export function bricks(s, k, op = 1, c = '#7f77d8') {
  if (k <= 0 || op <= 0) return ''; const [x, y] = at(s), X = x - 62.5, Y = y - 62.5; let g = `<clipPath id="wall-${s}"><rect x="${X}" y="${Y}" width="125.5" height="125.5"/></clipPath><g clip-path="url(#wall-${s})" opacity="${op}">`;
  for (let r = 3; r >= 0; r--) for (let i = 0; i < 3; i++) { const a = back(cl((k * 1.6 - (3 - r) * .28 - i * .09) / .42)), bx = X + i * 62.5 - (r % 2 ? 31 : 0) + 31.2, by = Y + r * 31.3 + 15.6; if (a > 0) g += `<rect x="${-28.6 * a}" y="${-13.2 * a}" width="${57.2 * a}" height="${26.4 * a}" rx="5" fill="${c}" transform="translate(${bx} ${by})"/>`; }
  return g + '</g>';
}
// реплика в облачке: x,y — кончик хвостика над головой, dx — сдвиг облачка вбок
export function bubble(x, y, s, k, o = {}) {
  if (k <= 0) return ''; const { size = 33, dx = 0, rot = 0, fill = '#fffaf0', col = C.ink } = o, w = s.length * size * .68 + 30, h = size * 1.5, cy = -26 - h / 2;
  const box = `M${dx - w / 2 + 16} ${cy - h / 2} H${dx + w / 2 - 16} Q${dx + w / 2} ${cy - h / 2} ${dx + w / 2} ${cy - h / 2 + 16} V${cy + h / 2 - 16} Q${dx + w / 2} ${cy + h / 2} ${dx + w / 2 - 16} ${cy + h / 2} H13 L0 0 L-11 ${cy + h / 2} H${dx - w / 2 + 16} Q${dx - w / 2} ${cy + h / 2} ${dx - w / 2} ${cy + h / 2 - 16} V${cy - h / 2 + 16} Q${dx - w / 2} ${cy - h / 2} ${dx - w / 2 + 16} ${cy - h / 2}Z`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="${box}" fill="${fill}" stroke="${C.ink}" stroke-width="5.5" stroke-linejoin="round"/><text x="${dx}" y="${cy + size * .36}" font-size="${size}" font-weight="900" fill="${col}" text-anchor="middle">${s}</text></g>`;
}
// капли пота летят от головы
export const sweat = (x, y, t, n = 3, r = 46) => [...Array(n)].map((_, i) => { const k = (t * 1.9 + i / n) % 1, d = i % 2 ? 1 : -1; return `<path transform="translate(${x + d * (r * .62 + r * .55 * k)} ${y - 16 * S(k * PI) + 26 * k * k - (i % 3) * 7}) rotate(${d * (62 - 30 * k)}) scale(${.95 * (1 - k * k)})" d="M0 -11 C6 -3 8 2 0 8 C-8 2 -6 -3 0 -11Z" fill="#9fe3ff" stroke="${C.ink}" stroke-width="3"/>`; }).join('');

/* ---------- надписи и экран ---------- */
export const defs = `<defs><linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11707b"/><stop offset="1" stop-color="#0a4a53"/></linearGradient><radialGradient id="gV" cx=".5" cy=".46" r=".75"><stop offset=".55" stop-color="#02191d" stop-opacity="0"/><stop offset="1" stop-color="#02191d" stop-opacity=".62"/></radialGradient><linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04262c" stop-opacity="0"/><stop offset=".11" stop-color="#04262c" stop-opacity=".78"/><stop offset=".45" stop-color="#04262c" stop-opacity=".7"/><stop offset="1" stop-color="#04262c" stop-opacity=".35"/></linearGradient><radialGradient id="gS"><stop offset="0" stop-color="#fff6d2" stop-opacity=".95"/><stop offset=".5" stop-color="#fff0b8" stop-opacity=".5"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></radialGradient></defs>`;
export const txt = (s, x, y, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="900" fill="${o.fill || '#fffaf0'}" stroke="${o.line || C.ink}" stroke-width="${o.w ?? size * .16}" stroke-linejoin="round" paint-order="stroke" opacity="${o.op ?? 1}" transform="rotate(${o.rot || 0} ${x} ${y}) translate(${x} ${y}) scale(${o.k ?? 1}) translate(${-x} ${-y})">${s}</text>`;
/* ---------- спокойная сцена: доска, подсветка главного, фигуры ---------- */
// плавное число по ключам [время, значение]; win — окно, в котором что-то видно: плавно появляется и гаснет
export const ramp = (t, K) => { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1] || a; return lerp(a[1], b[1], b === a ? 0 : io(seg(t, a[0], b[0]))); };
export const win = (t, a, b, d = .28) => io(seg(t, a, a + d)) * (1 - io(seg(t, b - d, b)));
export const see = (a, b) => { const x = b.x - a.x, y = b.y - a.y, n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
// units — фигуры {type, c, x, y, k, ...}: k от 0 до 1 — насколько фигура на свету; tiles — клетки на свету {g2: [k, цвет]}
// fade от 0 до 1 — насколько бледнеют днём фигуры, о которых речь не идёт; dim от 0 до 1 — насколько наступила «ночь»: остальное бледнеет и стоит неподвижно, поэтому глаз сразу видит то, о чём речь
export function stage(t, cam, { dim = 0, fade = 0, units = [], tiles = {}, under = '', over = '' }) {
  const [fx, fy] = cam.f, sq = (s, c, op = 1) => { const f = 'abcdefgh'.indexOf(s[0]), r = +s[1]; return `<rect x="${f * Q}" y="${(8 - r) * Q}" width="125.5" height="125.5" fill="${c || ((f + r) % 2 ? C.dark : C.light)}" opacity="${op}"/>`; };
  let g = `<rect x="-30" y="-30" width="1060" height="1060" rx="34" fill="${C.deep}"/><rect x="-14" y="-14" width="1028" height="1028" rx="20" fill="#062f36"/>`;
  for (let r = 8; r; r--) for (const f of 'abcdefgh') g += sq(f + r);
  for (let i = 0; i < 8; i++) g += `<text x="${i * Q + 112}" y="992" font-size="22" font-weight="700" fill="${C.ink}" opacity=".6" text-anchor="middle">${'abcdefgh'[i]}</text><text x="13" y="${i * Q + 28}" font-size="22" font-weight="700" fill="${C.ink}" opacity=".6" text-anchor="middle">${8 - i}</text>`;
  const one = (u, op = 1) => { const { type, c, x, y, k, dx = 0, dy = 0, h = u.crown ? 122 : 116, ...o } = u; return ch(type, c, x + dx, y + 55 + dy, h * (dim > 0 && k > 0 ? 1 + (u.big ?? .16) * k * dim : 1), { ...(k > .5 ? { sy: 1 + .014 * S(t * 3.2 + x), sx: 1 - .01 * S(t * 3.2 + x), blink: blinkAt(t, x / 125) } : {}), ...o, op: op * (o.op ?? 1) }); };
  const L = units.filter(u => (u.op ?? 1) > 0).sort((a, b) => a.y + (a.lift > 1 ? 60 : 0) - b.y - (b.lift > 1 ? 60 : 0));
  if (dim > 0) {
    if (dim < 1) g += L.map(u => one({ ...u, k: 0 }, 1 - fade)).join('');
    g += `<g opacity="${dim}">`; for (let r = 8; r; r--) for (const f of 'abcdefgh') g += sq(f + r, ('abcdefgh'.indexOf(f) + r) % 2 ? '#1d5d69' : '#2b7380');
    g += L.map(u => one({ ...u, k: 0, op: .36 * (u.op ?? 1), sh: 0 })).join('') + '</g>';
  }
  for (const [s, [k, c]] of Object.entries(tiles)) if (k > 0) g += sq(s, c, k);
  g += under + L.map(u => dim > 0 ? (u.k > 0 ? one(u, u.k) : '') : one({ ...u, k: u.k ?? 1 }, 1 - fade * (1 - (u.k ?? 1)))).join('');
  return `<g transform="translate(${W / 2} ${cam.cy ?? 900}) rotate(${cam.rot || 0}) scale(${cam.z}) translate(${-fx} ${-fy})">${g}${over}</g>`;
}
// замок: фигура не может ходить; open от 0 до 1 — дужка открылась, замок падает
export const lock = (x, y, s, k, open = 0) => k <= 0 || open >= 1 ? '' : `<g opacity="${1 - open ** 2}" transform="translate(${x + 26 * open} ${y + 70 * open * open}) rotate(${24 * open}) scale(${s * k})"><g transform="translate(0 -12) rotate(${34 * Math.min(1, open * 3)} 17 0)"><path d="M-17 2 V-16 A17 17 0 0 1 17 -16 V2" fill="none" stroke="${C.ink}" stroke-width="20"/><path d="M-17 2 V-16 A17 17 0 0 1 17 -16 V2" fill="none" stroke="#dfe7ee" stroke-width="9"/></g><rect x="-31" y="-14" width="62" height="48" rx="11" fill="${C.sun}" stroke="${C.ink}" stroke-width="6"/><circle cy="6" r="6.5" fill="${C.ink}"/><path d="M-3.4 6 H3.4 L5 21 H-5Z" fill="${C.ink}"/></g>`;
// линия, по которой бьёт фигура: спокойная красная стрелка
export function reach(a, b, k, op = 1, c = '#ff5d6c') {
  if (k <= 0 || op <= 0) return ''; const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), r = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI, L = Math.hypot(x - a[0], y - a[1]);
  return L < 30 ? '' : `<g opacity="${op}" transform="translate(${a[0]} ${a[1]}) rotate(${r})"><path d="M0 -8 H${L - 26} V-23 L${L} 0 L${L - 26} 23 V8 H0Z" fill="${c}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/></g>`;
}
export const glow = (x, y, r, op, c = 'gS') => op <= 0 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${c})" opacity="${op}"/>`;

/* ---------- субтитры и показ ---------- */
// cap — фразы через |, перенос строки через /, а ~ в начале значит «не показывать: эти слова уже есть на экране»
// tt — с какой по какую секунду версия для TikTok отличается, остальные кадры у версий общие
// справа на высоте от 760 до 1850 стоят кнопки приложения, снизу с 1560 — название: всё важное держим левее 930 и выше 1560
export const voice = await (await fetch('voice.json')).json();
export function player({ dur, draw, cap, tt, capX = 500, capW = 850, capY = 1500, size = 74 }) {
  const CAP = cap.split('|').map(p => ({ off: p[0] === '~', rows: p.replace('~', '').split('/').map(r => r.trim().split(' ')) })), words = voice.words, LH = 88; let n = 0, ctx;
  for (const c of CAP) { c.a = words[n][1]; c.w = c.rows.map(r => r.map(() => words[n++])); c.z = words[n - 1][2]; }
  if (n !== words.length) throw Error(`слов в субтитрах ${n}, в озвучке ${words.length}`);
  CAP.forEach((c, i) => { c.e = Math.min(CAP[i + 1]?.a ?? dur, c.z + .55); });
  const caption = t => CAP.filter(c => !c.off && t >= c.a - .06 && t < c.e).map(c => {
    const all = c.w.flat(), now = all.findLast(w => t >= w[1] - .03), op = seg(t, c.a - .06, c.a + .06) * (1 - seg(t, c.e - .1, c.e));
    c.fs ??= (() => { ctx ??= document.createElement('canvas').getContext('2d'); ctx.font = `900 ${size}px "Rubik Variable"`; return Math.min(size, size * capW / Math.max(...c.rows.map(r => ctx.measureText(r.join(' ')).width + 7 * r.length))); })();
    return `<g opacity="${op}">` + c.rows.map((r, j) => `<text x="${capX}" y="${capY - (c.rows.length - 1 - j) * LH}" font-size="${c.fs}" word-spacing="5" font-weight="900" text-anchor="middle" stroke="${C.ink}" stroke-width="16" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">` + r.map((x, i) => `<tspan fill="${c.w[j][i] === now ? C.sun : '#fffaf0'}">${x}${i < r.length - 1 ? ' ' : ''}</tspan>`).join('') + '</text>').join('') + '</g>';
  }).join('');
  window.DUR = dur; window.TTW = tt;
  // draw отдаёт картинку или [картинка, надписи, тень]: надписи ложатся поверх затемнения краёв и остаются яркими, тень от 0 до 1 — тёмная полоса под субтитрами
  window.render = t => { const [pic, top = '', shade = 1] = [draw(t)].flat(); document.getElementById('v').innerHTML = defs + table() + pic + `<rect width="${W}" height="${H}" fill="url(#gV)"/><rect y="1300" width="${W}" height="620" fill="url(#gC)"${shade < 1 ? ` opacity="${shade}"` : ''}/>` + top + caption(t); };
  window.ready = (async () => { await document.fonts.load('900 40px "Rubik Variable"'); await document.fonts.ready; return true; })();
}
