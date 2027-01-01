// Общие детали роликов: фигуры, доска сверху, зал с полом, надписи, субтитры.
// Время t в секундах, координаты доски в клетках по 125, экран 1080x1920.
import { piece, C, PAWN } from '/app/pieces.js';
export { piece, C };
export const W = 1080, H = 1920, S = Math.sin, PI = Math.PI;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => cl((t - a) / (b - a)), io = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, inn = k => k ** 3;
export const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const hash = n => { const x = S(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const blinkAt = (t, p) => ((t + p * 1.37) % 3.1) < .13;

/* ---------- персонажи ---------- */
// фигура стоит основанием в точке x,y; h — высота
export function ch(t, c, x, y, h, o = {}) {
  const k = h / 100, { rot = 0, sx = 1, sy = 1, op = 1, sh = 1, lift = 0, fill } = o;
  const sd = sh ? `<ellipse cx="${x}" cy="${y - 2 * k}" rx="${35 * k * (1 - lift / 900)}" ry="${7.5 * k * (1 - lift / 900)}" fill="#04262c" opacity="${.33 * op}"/>` : '';
  const body = piece(t, c, { mood: 'smile', ...o });
  return `${sd}<g opacity="${op}" transform="translate(${x} ${y - lift}) rotate(${rot}) scale(${k * sx} ${k * sy}) translate(-50 -94)">${fill ? `<g filter="url(#sil)">${body}</g>` : body}</g>`;
}
export const idle = (t, p = 0) => ({ sy: 1 + .018 * S(t * 5 + p), sx: 1 - .012 * S(t * 5 + p), blink: blinkAt(t, p) });
// тень пешки: только силуэт, пунктир и глаза; open — насколько открыты глаза
export function ghost(t, x, y, h, o = {}) {
  const k = h / 100, { op = 1, sx = 1, sy = 1, rot = 0, look = [0, 0], open = 1, fill = '#5a4fcf', line = '#3a2fa0', dot = '#2f2670', body = .5, mouth = 'o' } = o, b = blinkAt(t, 1.1) ? .12 : open;
  const eye = e => `<ellipse cx="${e}" cy="33" rx="6" ry="${7.6 * b}" fill="#fff"/>` + (b > .4 ? `<circle cx="${e + look[0] * 2.4}" cy="${33 + look[1] * 3}" r="${3.7 * Math.min(1, b)}" fill="${dot}"/>` : '');
  const m = mouth === 'o' ? `<ellipse cx="50" cy="45" rx="${2.6 * open}" ry="${3.2 * open}" fill="${dot}"/>` : `<path d="M44 43 Q50 ${mouth === 'sad' ? 38 : 50} 56 43" fill="none" stroke="${dot}" stroke-width="2.8" stroke-linecap="round" opacity="${open}"/>`;
  return `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${rot}) skewX(${S(t * 3.4) * 2.4}) scale(${k * sx} ${k * sy}) translate(-50 -94)"><g transform="translate(8.5 15.5) scale(.83)"><path d="${PAWN}" fill="${fill}" fill-opacity="${body}"/><path d="${PAWN}" fill="none" stroke="${line}" stroke-width="3.6" stroke-dasharray="9 7" stroke-dashoffset="${-t * 26}" stroke-linecap="round"/>${eye(41.6)}${eye(58.4)}${m}</g></g>`;
}

// след прыжка: бледные силуэты в прошлых положениях
export const trail = (P, fill = '#fff', op = .3) => P.map((p, i) => `<g opacity="${op * (1 - i / P.length)}" transform="translate(${p.x} ${p.y + 55 - p.lift}) scale(1.22) translate(-50 -94)"><path transform="translate(8.5 15.5) scale(.83)" d="${PAWN}" fill="${fill}"/></g>`).reverse().join('');

/* ---------- доска сверху ---------- */
export const Q = 125, at = s => [('abcdefgh'.indexOf(s[0]) + .5) * Q, (8.5 - +s[1]) * Q];
// камера по ключам [время, x, y, масштаб, поворот, высота центра на экране]
export function keys(t, K) {
  let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : io(seg(t, a[0], b[0])), v = (j, d = 0) => lerp(a[j] ?? d, b[j] ?? d, k);
  return { f: [v(1), v(2)], z: a[3] * (b[3] / a[3]) ** k, rot: v(4), cy: v(5, 860) };
}
// o.pos — фигуры {клетка: 'pb'}, o.mood — правки к ним, o.extra — свои фигуры [y, svg]
// o.dim — насколько приглушить доску, o.focus — клетки, которые остаются яркими вместе со своими фигурами
// высота центра камеры, при которой граница рядов попадает на верх субтитров и лица не закрыты
export const fit = (z, cy, line, y = 1452) => line * Q - (y - cy) / z;
export function board(t, cam, o = {}) {
  const [fx, fy] = cam.f, [ax, ay] = cam.s || [0, 0]; let g = '';
  g += `<rect x="-30" y="-30" width="1060" height="1060" rx="34" fill="${C.deep}"/><rect x="-14" y="-14" width="1028" height="1028" rx="20" fill="#062f36"/>`;
  for (let r = 8; r; r--) for (let f = 0; f < 8; f++) { const s = 'abcdefgh'[f] + r, d = (f + r) % 2; g += `<rect x="${f * Q}" y="${(8 - r) * Q}" width="125.5" height="125.5" fill="${o.tint?.[s] || (d ? C.dark : C.light)}"/>`; }
  for (let i = 0; i < 8; i++) g += `<text x="${i * Q + 112}" y="992" font-size="22" font-weight="700" fill="${C.ink}" opacity=".6" text-anchor="middle">${'abcdefgh'[i]}</text><text x="13" y="${i * Q + 28}" font-size="22" font-weight="700" fill="${C.ink}" opacity=".6" text-anchor="middle">${8 - i}</text>`;
  const F = o.focus || [], dim = o.dim || 0; if (!dim) g += o.under || '';
  const list = Object.entries(o.pos || {}).filter(([s]) => !(o.hide || []).includes(s)).map(([s, p]) => { const [x, y] = at(s), m = o.mood?.[s] || {}, i = 'abcdefgh'.indexOf(s[0]) + +s[1], L = o.look ? [o.look[0] - x, o.look[1] - y] : [0, 0], n = Math.hypot(...L) || 1; return [y, ch(p[0], p[1], x + (m.dx || 0), y + 55 + (m.dy || 0), 116, { mood: p[1] === 'b' ? 'smug' : 'smile', look: [L[0] / n, L[1] / n], ...idle(t, i), ...m }), s]; });
  const draw = l => l.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  if (dim) {
    g += draw(list.filter(x => !F.includes(x[2]))) + `<rect x="-900" y="-900" width="2800" height="2800" fill="#04262c" opacity="${dim}"/>`;
    for (const s of F) { const [x, y] = at(s), d = ('abcdefgh'.indexOf(s[0]) + +s[1]) % 2; g += `<rect x="${x - 62.5}" y="${y - 62.5}" width="125.5" height="125.5" fill="${o.tint?.[s] || (d ? C.dark : C.light)}"/>`; }
    g += (o.under || '') + draw([...list.filter(x => F.includes(x[2])), ...(o.extra || [])]);
  } else g += draw([...list, ...(o.extra || [])]);
  return `<g transform="translate(${W / 2 + ax} ${(cam.cy ?? 860) + ay}) rotate(${cam.rot || 0}) scale(${cam.z}) translate(${-fx} ${-fy})">${g}${o.over || ''}</g>`;
}
export const table = () => `<rect width="${W}" height="${H}" fill="url(#gT)"/>` + [...Array(6)].map((_, i) => `<path d="M${-300 + i * 330} 0 L${-700 + i * 330} 1920 H${-560 + i * 330} L${-160 + i * 330} 0Z" fill="#fff" opacity=".022"/>`).join('');
// прыжок из клетки в клетку: присел, вытянулся, приземлился
export function hop(t, a, b, t0, t1, up = 58) {
  const k = seg(t, t0, t1), [x0, y0] = at(a), [x1, y1] = at(b), pre = seg(t, t0 - .14, t0), land = seg(t, t1, t1 + .18); let sy = 1, sx = 1;
  if (k > 0 && k < 1) { sy = 1.12; sx = .92; } else if (k === 0 && pre > 0) { sy = 1 - .22 * pre; sx = 1 + .15 * pre; } else if (k === 1 && land < 1) { sy = 1 - .19 * S(land * PI); sx = 1 + .15 * S(land * PI); }
  return { x: lerp(x0, x1, io(k)), y: lerp(y0, y1, io(k)), lift: S(k * PI) * up, sx, sy, k };
}
export const on = s => { const [x, y] = at(s); return { x, y }; };
export const unit = (t, type, c, p, o = {}) => [p.y + (p.lift ? 60 : 0), ch(type, c, p.x, p.y + 55, type === 'p' ? 122 : 116, { lift: p.lift || 0, ...idle(t, 3), ...(p.sy && p.sy !== 1 ? { sx: p.sx, sy: p.sy } : {}), ...o })];

/* ---------- эффекты на доске ---------- */
export function beam(t, a, b, k = 1, o = {}) {
  if (k <= 0) return ''; const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), c = o.col || C.sun;
  const L = (w, c, op, d = '') => `<path d="M${a[0]} ${a[1]} L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${op}" ${d}/>`;
  return `<g opacity="${o.op ?? 1}">${L(50 + 7 * S(t * 21), c, .3)}${L(27, c, .85)}${L(12, '#fffdf0', 1)}${L(12, c, .9, `stroke-dasharray="4 44" stroke-dashoffset="${-t * 480}"`)}<circle cx="${x}" cy="${y}" r="${20 + 4 * S(t * 30)}" fill="#fffdf0"/></g>`;
}
export function puff(x, y, k, r = 60, n = 10, fill = '#fffaf0') { // облако: сначала плотное, потом расходится клубками и тает
  if (k <= 0 || k >= 1) return ''; const P = [...Array(n)].map((_, i) => { const a = i / n * 2 * PI + .5 * hash(i), d = r * out(k) * (.5 + .75 * hash(i + 3)), q = r * (.3 + .24 * hash(i * 5 + 1)) * (k < .15 ? .6 + .4 * k / .15 : 1 - ((k - .15) / .85) ** 1.5); return [x + Math.cos(a) * d, y + S(a) * d * .85 - r * .3 * k, q]; });
  if (k < .4) P.push([x, y, r * .6 * (1 - k / .4) ** .5]); const w = Math.min(3.2, 5 * (1 - k)), big = P.filter(p => p[2] > 1.5);
  return big.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2] + w}" fill="${C.ink}"/>`).join('') + big.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${fill}"/>`).join('');
}
export const spokes = (x, y, k, r = 70, n = 10, c = C.sun, w = 8) => k <= 0 || k >= 1 ? '' : [...Array(n)].map((_, i) => { const a = i / n * 2 * PI + .2, d0 = r * (.45 + .75 * out(k)), d1 = r * (.75 + .75 * out(k)), p = d => `${x + Math.cos(a) * d} ${y + S(a) * d}`; return `<path d="M${p(d0)} L${p(d1)}" stroke="${c}" stroke-width="${w * (1 - k)}" stroke-linecap="round"/>`; }).join('');
export function arrow(a, b, k, c = '#ff5d6c', w = 17) {
  if (k <= 0) return ''; const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), r = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI, L = Math.hypot(x - a[0], y - a[1]), d = `M0 ${-w / 2} H${L - 30} V${-w * 1.5} L${L + 6} 0 L${L - 30} ${w * 1.5} V${w / 2} H0Z`;
  return L < 34 ? '' : `<g transform="translate(${a[0]} ${a[1]}) rotate(${r})"><path d="${d}" fill="${c}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/></g>`;
}
const mark = (d, c) => (x, y, s, k = 1, rot = 0) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * k})"><path d="${d}" fill="none" stroke="${C.ink}" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/></g>`;
export const cross = mark('M-42 -42 L42 42 M42 -42 L-42 42', '#ff5d6c'), tick = mark('M-46 4 L-12 38 L50 -34', '#4fd69c');
export const badge = (x, y, r, s, k = 1, c = '#16b39a') => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${k})"><circle r="${r}" fill="${c}" stroke="#fff" stroke-width="${r * .15}"/><text y="${r * .43}" font-size="${r * 1.3}" font-weight="900" fill="#fff" text-anchor="middle" letter-spacing="${r * .04}">${s}</text></g>`;
// реплика в облачке: x,y — кончик хвостика над головой, dx — сдвиг облачка вбок
export function bubble(x, y, s, k, o = {}) {
  if (k <= 0) return ''; const { size = 33, dx = 0, rot = 0, fill = '#fffaf0', col = C.ink } = o, w = s.length * size * .68 + 30, h = size * 1.5, cy = -26 - h / 2;
  const box = `M${dx - w / 2 + 16} ${cy - h / 2} H${dx + w / 2 - 16} Q${dx + w / 2} ${cy - h / 2} ${dx + w / 2} ${cy - h / 2 + 16} V${cy + h / 2 - 16} Q${dx + w / 2} ${cy + h / 2} ${dx + w / 2 - 16} ${cy + h / 2} H13 L0 0 L-11 ${cy + h / 2} H${dx - w / 2 + 16} Q${dx - w / 2} ${cy + h / 2} ${dx - w / 2} ${cy + h / 2 - 16} V${cy - h / 2 + 16} Q${dx - w / 2} ${cy - h / 2} ${dx - w / 2 + 16} ${cy - h / 2}Z`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="${box}" fill="${fill}" stroke="${C.ink}" stroke-width="5.5" stroke-linejoin="round"/><text x="${dx}" y="${cy + size * .36}" font-size="${size}" font-weight="900" fill="${col}" text-anchor="middle">${s}</text></g>`;
}
// капли пота летят от головы
export const sweat = (x, y, t, n = 3, r = 46) => [...Array(n)].map((_, i) => { const k = (t * 1.9 + i / n) % 1, d = i % 2 ? 1 : -1; return `<path transform="translate(${x + d * (r * .62 + r * .55 * k)} ${y - 16 * S(k * PI) + 26 * k * k - (i % 3) * 7}) rotate(${d * (62 - 30 * k)}) scale(${.95 * (1 - k * k)})" d="M0 -11 C6 -3 8 2 0 8 C-8 2 -6 -3 0 -11Z" fill="#9fe3ff" stroke="${C.ink}" stroke-width="3"/>`; }).join('');
export const dizzy = (x, y, t, r = 34, n = 4) => [...Array(n)].map((_, i) => { const a = t * 6 + i / n * 2 * PI; return `<path transform="translate(${x + Math.cos(a) * r} ${y + S(a) * r * .36}) scale(${.55 + .14 * S(a)})" d="M0 -13L3.5 -4.5L13 -4L5.5 2L8 11L0 6L-8 11L-5.5 2L-13 -4L-3.5 -4.5Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/>`; }).join('');

/* ---------- зал с полом ---------- */
const HZ = 1010, FL = 980, P = (X, Z, cam = 0) => [W / 2 + (X - cam) * FL / Z, HZ + 640 * FL / Z * .62];
export function hall(t, cam = 0, o = {}) {
  let g = `<rect width="${W}" height="${H}" fill="url(#gW)"/>`;
  for (const [x, p, s] of [[-430, 'r', 760], [250, 'q', 900], [900, 'n', 780], [1500, 'k', 900], [-1050, 'b', 820]]) g += `<g opacity=".5">${ch(p, 'b', 540 + x - cam * .35, HZ + 190, s, { fill: 1, sh: 0 })}</g>`;
  for (let j = 9; j >= -1; j--) for (let i = -9; i < 9; i++) { const q = 300, z0 = 620 + j * 300, z1 = z0 + 300, sh = Math.floor(cam / q / 2) * 2, a = P((i + sh) * q, z0, cam), b = P((i + 1 + sh) * q, z0, cam), c = P((i + 1 + sh) * q, z1, cam), d = P((i + sh) * q, z1, cam); if (b[0] < -20 || a[0] > W + 20) { if (c[0] < -20 || d[0] > W + 20) continue; } const f = (i + j) % 2 ? C.dark : C.light; g += `<path d="M${[a, b, c, d].map(p => p.map(v => v.toFixed(1))).join('L')}Z" fill="${f}" stroke="${f}" stroke-width="1"/>`; }
  g += `<rect y="${HZ + 90}" width="${W}" height="300" fill="url(#gF)"/>`;
  if (o.beam != null) g += `<path d="M${o.beam - 90} -20 H${o.beam + 90} L${o.beam + 330} 1500 H${o.beam - 330}Z" fill="url(#gB)"/>`;
  return g;
}

/* ---------- надписи и экран ---------- */
export const defs = `<defs><linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11707b"/><stop offset="1" stop-color="#0a4a53"/></linearGradient><linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07363e"/><stop offset=".55" stop-color="#137784"/></linearGradient><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f6672" stop-opacity=".9"/><stop offset="1" stop-color="#0f6672" stop-opacity="0"/></linearGradient><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></linearGradient><radialGradient id="gV" cx=".5" cy=".46" r=".75"><stop offset=".55" stop-color="#02191d" stop-opacity="0"/><stop offset="1" stop-color="#02191d" stop-opacity=".62"/></radialGradient><radialGradient id="gR" cx=".5" cy=".46" r=".72"><stop offset=".45" stop-color="#d3123a" stop-opacity="0"/><stop offset="1" stop-color="#d3123a" stop-opacity=".85"/></radialGradient><filter id="sil"><feColorMatrix values="0 0 0 0 .03 0 0 0 0 .25 0 0 0 0 .29 0 0 0 1 0"/></filter></defs>`;
export const txt = (s, x, y, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="900" fill="${o.fill || '#fffaf0'}" stroke="${o.line || C.ink}" stroke-width="${o.w ?? size * .16}" stroke-linejoin="round" paint-order="stroke" opacity="${o.op ?? 1}" transform="rotate(${o.rot || 0} ${x} ${y}) translate(${x} ${y}) scale(${o.k ?? 1}) translate(${-x} ${-y})">${s}</text>`;
// надпись влетает в момент a и пропадает к моменту b
export const stamp = (s, t, a, b, y, size, fill, rot = -6, x = W / 2) => { if (t < a || t >= b) return ''; const k = seg(t, a, a + .16), e = seg(t, b - .12, b); return txt(s, x, y, size, { fill, rot, k: lerp(2.3, 1, out(k)) * (1 - .3 * e), op: k * (1 - e), w: size * .2 }); };
export const pill = (s, op, y = 196) => op <= 0 ? '' : `<g opacity="${op}"><rect x="342" y="${y}" width="396" height="72" rx="36" fill="${C.ink}"/><circle cx="386" cy="${y + 36}" r="11" fill="#e8476a"/><text x="566" y="${y + 49}" font-size="37" font-weight="700" fill="#fffaf0" text-anchor="middle">${s}</text></g>`;
export const rays = (x, y, t, op, L = 1700, w = 110, col = C.sun) => op <= 0 ? '' : `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${t * 14})">${[...Array(14)].map((_, i) => `<path transform="rotate(${i * 360 / 14})" d="M0 0 L${-w} ${-L} H${w}Z" fill="${col}"/>`).join('')}</g>`;
export const flash = (t, a, d = .2, c = '#fff', m = .4) => { const k = seg(t, a, a + d); return t >= a && k < 1 ? `<rect width="${W}" height="${H}" fill="${c}" opacity="${(1 - k) * m}"/>` : ''; };
export const red = op => op <= 0 ? '' : `<rect width="${W}" height="${H}" fill="url(#gR)" opacity="${op}"/>`;
export const shake = (t, a, d = .4, p = 26) => { const k = seg(t, a, a + d); return t < a || k >= 1 ? [0, 0] : [S(t * 95) * p * (1 - k), S(t * 83 + 1) * p * (1 - k)]; };
export function vhs(t) { // помехи и значок перемотки
  let g = `<rect width="${W}" height="${H}" fill="#0a2f66" opacity=".3"/>`;
  for (let i = 0; i < 9; i++) { const n = Math.floor(t * 15), y = ((hash(i + n) * 1.2 + t * 2.2) % 1) * H; g += `<rect y="${y}" width="${W}" height="${6 + hash(i * 3 + n) * 34}" fill="#fff" opacity="${.12 + hash(i) * .24}"/>`; }
  return g + `<g transform="translate(226 262) scale(.78) translate(-540 -350)" opacity="${Math.floor(t * 9) % 2 ? 1 : .6}"><path d="M530 250 L380 350 L530 450Z M700 250 L550 350 L700 450Z" fill="#fffaf0" stroke="${C.ink}" stroke-width="14" stroke-linejoin="round"/></g>`;
}

/* ---------- субтитры и показ ---------- */
// cap — фразы через |, hide — какие не показывать, потому что они уже крупно на экране
export function player({ dur, cuts, cap, hide, capY = 1500 }) {
  const CAP = cap.split('|'); let words = null;
  const caption = t => {
    let n = 0;
    for (const c of CAP) {
      const w = c.split(' '), a = words[n][1], i0 = n; n += w.length; const next = n < words.length ? words[n][1] : 99, e = Math.min(next, words[n - 1][2] + .45);
      if (t < a - .03 || t >= e - .03) continue; if (hide?.test(c)) return '';
      const k = lerp(.86, 1, back(seg(t, a - .03, a + .11)));
      return `<g transform="translate(540 ${capY}) scale(${k})"><text y="0" font-size="82" word-spacing="7" font-weight="900" text-anchor="middle" stroke="${C.ink}" stroke-width="20" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">` + w.map((x, i) => { const on = t >= words[i0 + i][1] - .03 && (i === w.length - 1 || t < words[i0 + i + 1][1] - .03); return `<tspan fill="${on ? C.sun : '#fffaf0'}">${x}${i < w.length - 1 ? ' ' : ''}</tspan>`; }).join('') + '</text></g>';
    }
    return '';
  };
  window.DUR = dur; window.CUTS = cuts.map(c => c[0]);
  window.render = t => { document.getElementById('v').innerHTML = defs + cuts.filter(c => t >= c[0] - 1e-6).at(-1)[1](t) + `<rect width="${W}" height="${H}" fill="url(#gV)"/>` + caption(t); };
  window.ready = (async () => {
    words = await (await fetch('words.json')).json(); const a = CAP.join(' ').split(' ').length; if (a !== words.length) throw Error(`слов в субтитрах ${a}, в озвучке ${words.length}`);
    await document.fonts.load('900 40px "Rubik Variable"'); await document.fonts.ready; return true;
  })();
}
