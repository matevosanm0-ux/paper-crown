import { piece, C } from '/app/pieces.js';
const W = 1080, H = 1920, DUR = 37.4;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => cl((t - a) / (b - a)), io = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, inn = k => k ** 3;
const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, S = Math.sin, PI = Math.PI;
const blinkAt = (t, p) => ((t + p * 1.37) % 3.1) < .13;
const hash = n => { const x = S(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// персонаж стоит основанием в точке x,y; h — высота
function ch(t, c, x, y, h, o = {}) {
  const k = h / 100, { rot = 0, sx = 1, sy = 1, op = 1, sh = 1, lift = 0, fill } = o;
  const sd = sh ? `<ellipse cx="${x}" cy="${y - 2 * k}" rx="${35 * k * (1 - lift / 900)}" ry="${7.5 * k * (1 - lift / 900)}" fill="#04262c" opacity="${.33 * op}"/>` : '';
  const body = piece(t, c, { mood: 'smile', ...o });
  return `${sd}<g opacity="${op}" transform="translate(${x} ${y - lift}) rotate(${rot}) scale(${k * sx} ${k * sy}) translate(-50 -94)">${fill ? `<g filter="url(#sil)">${body}</g>` : body}</g>`;
}
const idle = (t, p = 0) => ({ sy: 1 + .018 * S(t * 5 + p), sx: 1 - .012 * S(t * 5 + p), blink: blinkAt(t, p) });
const txt = (s, x, y, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="900" fill="${o.fill || '#fffaf0'}" stroke="${o.line || C.ink}" stroke-width="${o.w ?? size * .16}" stroke-linejoin="round" paint-order="stroke" opacity="${o.op ?? 1}" transform="rotate(${o.rot || 0} ${x} ${y}) translate(${x} ${y}) scale(${o.k ?? 1}) translate(${-x} ${-y})">${s}</text>`;

/* ---------- доска сверху ---------- */
const Q = 125, at = s => [('abcdefgh'.indexOf(s[0]) + .5) * Q, (8 - +s[1] + .5) * Q];
const REST = { d7: 'pb', c6: 'pb', e6: 'kb', d5: 'nb', b3: 'rb', h7: 'rw', e5: 'pw', d4: 'pw', e4: 'kw' };
function board(t, cam, o = {}) {
  const [fx, fy] = cam.f, z = cam.z, sx = cam.sx || 0, sy = cam.sy || 0; let g = '';
  g += `<rect x="-30" y="-30" width="1060" height="1060" rx="34" fill="${C.deep}"/><rect x="-14" y="-14" width="1028" height="1028" rx="20" fill="#062f36"/>`;
  for (let r = 8; r; r--) for (let f = 0; f < 8; f++) { const s = 'abcdefgh'[f] + r, d = (f + r) % 2; g += `<rect x="${f * Q}" y="${(8 - r) * Q}" width="125.5" height="125.5" fill="${o.tint?.[s] || (d ? C.dark : C.light)}"/>`; }
  for (let i = 0; i < 8; i++) g += `<text x="${i * Q + 112}" y="992" font-size="22" font-weight="700" fill="${C.ink}" opacity=".6" text-anchor="middle">${'abcdefgh'[i]}</text><text x="13" y="${i * Q + 28}" font-size="22" font-weight="700" fill="${C.ink}" opacity=".6" text-anchor="middle">${8 - i}</text>`;
  if (o.goal) { const [x, y] = at('f8'), p = .5 + .5 * S(t * 7); g += `<rect x="${x - 62}" y="${y - 62}" width="125" height="125" fill="${C.sun}" opacity="${o.goal}"/><rect x="${x - 56}" y="${y - 56}" width="112" height="112" rx="8" fill="none" stroke="#fff" stroke-width="${4 + 4 * p}" opacity="${o.goal}"/>` + (o.q ? txt('?', x, y + 34, 96, { op: o.goal, k: 1 + .1 * p }) : `<path transform="translate(${x} ${y + 4}) scale(1.75) translate(-50 -15)" d="M33 24L29 4l12 9 9-13 9 13 12-9-4 20q-17 6-34 0z" fill="#fff3b0" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round" opacity="${o.goal}"/>`); }
  g += o.under || '';
  const list = Object.entries(REST).filter(([s]) => !(o.hide || []).includes(s)).map(([s, p]) => { const [x, y] = at(s), m = o.mood?.[s] || {}, i = 'abcdefgh'.indexOf(s[0]) + +s[1]; const L = o.look ? [o.look[0] - x, o.look[1] - y] : [0, 0], n = Math.hypot(...L) || 1; return [y, ch(p[0], p[1], x, y + 55, 116, { mood: p[1] === 'b' ? 'smug' : 'smile', look: [L[0] / n, L[1] / n], ...idle(t, i), ...m })]; });
  for (const e of o.extra || []) list.push(e);
  g += list.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('') + (o.over || '');
  return `<g transform="translate(${W / 2 + sx} ${(cam.cy || 860) + sy}) scale(${z}) translate(${-fx} ${-fy})">${g}</g>`;
}
const table = t => `<rect width="${W}" height="${H}" fill="url(#gT)"/>` + [...Array(6)].map((_, i) => `<path d="M${-300 + i * 330} 0 L${-700 + i * 330} 1920 H${-560 + i * 330} L${-160 + i * 330} 0Z" fill="#fff" opacity=".022"/>`).join('');
// Пип на доске: прыжок из клетки в клетку
function hop(t, a, b, t0, t1) { const k = seg(t, t0, t1), [x0, y0] = at(a), [x1, y1] = at(b); const pre = seg(t, t0 - .12, t0), land = seg(t, t1, t1 + .16); let sy = 1, sx = 1; if (k > 0 && k < 1) { sy = 1.12; sx = .92; } else if (k === 0 && pre > 0) { sy = 1 - .2 * pre; sx = 1 + .14 * pre; } else if (k === 1 && land < 1) { sy = 1 - .2 * S(land * PI); sx = 1 + .16 * S(land * PI); } return { x: lerp(x0, x1, io(k)), y: lerp(y0, y1, io(k)), lift: S(k * PI) * 58, sx, sy }; }
const pipB = (t, p, o = {}) => [p.y, ch('p', 'w', p.x, p.y + 55, 122, { crown: true, lift: p.lift || 0, ...idle(t, 3), ...(p.sy !== 1 && p.sy ? { sx: p.sx, sy: p.sy } : {}), ...o })];

/* ---------- сцена с полом ---------- */
const HZ = 1010, FL = 980, CX = W / 2; // линия горизонта, фокус
const P = (X, Z, cam = 0) => [CX + (X - cam) * FL / Z, HZ + 640 * FL / Z * .62];
function hall(t, cam = 0, o = {}) {
  let g = `<rect width="${W}" height="${H}" fill="url(#gW)"/>`;
  for (const [x, p, s] of [[-430, 'r', 760], [250, 'q', 900], [900, 'n', 780], [1500, 'k', 900], [-1050, 'b', 820]]) g += `<g opacity=".5">${ch(p, 'b', 540 + x - cam * .35, HZ + 190, s, { fill: 1, sh: 0 })}</g>`;
  for (let j = 9; j >= -1; j--) for (let i = -9; i < 9; i++) { const q = 300, z0 = 620 + j * 300, z1 = z0 + 300, sh = Math.floor(cam / q / 2) * 2, a = P((i + sh) * q, z0, cam), b = P((i + 1 + sh) * q, z0, cam), c = P((i + 1 + sh) * q, z1, cam), d = P((i + sh) * q, z1, cam); if (b[0] < -20 || a[0] > W + 20) { if (c[0] < -20 || d[0] > W + 20) continue; } g += `<path d="M${a.map(v => v.toFixed(1))}L${b.map(v => v.toFixed(1))}L${c.map(v => v.toFixed(1))}L${d.map(v => v.toFixed(1))}Z" fill="${(i + j) % 2 ? C.dark : C.light}" stroke="${(i + j) % 2 ? C.dark : C.light}" stroke-width="1"/>`; }
  g += `<rect y="${HZ + 90}" width="${W}" height="300" fill="url(#gF)"/>`;
  if (o.beam != null) g += `<path d="M${o.beam - 90} -20 H${o.beam + 90} L${o.beam + 330} 1500 H${o.beam - 330}Z" fill="url(#gB)"/>`;
  return g;
}
const stand = (X, Z, cam, h) => { const [x, y] = P(X, Z, cam); return [x, y, h * FL / Z]; };
const defs = `<defs><linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11707b"/><stop offset="1" stop-color="#0a4a53"/></linearGradient><linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07363e"/><stop offset=".55" stop-color="#137784"/></linearGradient><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f6672" stop-opacity=".9"/><stop offset="1" stop-color="#0f6672" stop-opacity="0"/></linearGradient><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></linearGradient><radialGradient id="gV" cx=".5" cy=".46" r=".75"><stop offset=".55" stop-color="#02191d" stop-opacity="0"/><stop offset="1" stop-color="#02191d" stop-opacity=".62"/></radialGradient><radialGradient id="gR" cx=".5" cy=".46" r=".72"><stop offset=".45" stop-color="#d3123a" stop-opacity="0"/><stop offset="1" stop-color="#d3123a" stop-opacity=".85"/></radialGradient><filter id="sil"><feColorMatrix values="0 0 0 0 .03 0 0 0 0 .25 0 0 0 0 .29 0 0 0 1 0"/></filter><filter id="sha"><feColorMatrix values="0 0 0 0 .02 0 0 0 0 .13 0 0 0 0 .16 0 0 0 1 0"/></filter></defs>`;
const rays = (x, y, t, op, col = C.sun) => `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${t * 14})">${[...Array(14)].map((_, i) => `<path transform="rotate(${i * 360 / 14})" d="M0 0 L-110 -1700 H110Z" fill="${col}"/>`).join('')}</g>`;
const flash = (t, a, d = .22, c = '#fff') => { const k = seg(t, a, a + d); return t >= a && k < 1 ? `<rect width="${W}" height="${H}" fill="${c}" opacity="${(1 - k) * .4}"/>` : ''; };
const shake = (t, a, d = .4, p = 26) => { const k = seg(t, a, a + d); return t < a || k >= 1 ? [0, 0] : [S(t * 95) * p * (1 - k), S(t * 83 + 1) * p * (1 - k)]; };
const stamp = (s, t, a, y, size, fill, rot = -6) => { if (t < a) return ''; const k = seg(t, a, a + .16); return txt(s, W / 2, y, size, { fill, rot, k: lerp(2.3, 1, out(k)), op: k, w: size * .2 }); };
const realTag = op => `<g opacity="${op}"><rect x="342" y="196" width="396" height="72" rx="36" fill="${C.ink}"/><circle cx="386" cy="232" r="11" fill="${C.rose || '#e8476a'}"/><text x="566" y="245" font-size="37" font-weight="700" fill="#fffaf0" text-anchor="middle">From a real game</text></g>`;

/* ---------- эпизоды ---------- */
const F7 = at('f7'), F8 = at('f8'), E4 = at('e4');
const hookCam = t => { const k = out(seg(t, 0, 2.6)); return { f: [F7[0], lerp(F7[1] - 40, F7[1] - 50, k)], z: lerp(3.5, 3.95, k), cy: 800 }; };
function sHook(t) { // 0–4.75
  const k = io(seg(t, 3.42, 3.9)), a = hookCam(t), s = shake(t, 4.2, .4, 20), cam = { f: [lerp(a.f[0], 500, k), lerp(a.f[1], 500, k)], z: lerp(a.z, 1.0, k), cy: lerp(800, 880, k), sx: s[0], sy: s[1] };
  const j = t < 2.75 ? Math.abs(S(t * 5.4)) * 9 : 0, bad = seg(t, 3.7, 4.1);
  return table(t) + board(t, cam, { goal: 1, look: F7, mood: bad ? { e4: { mood: 'shock' }, e5: { mood: 'worry' }, d4: { mood: 'worry' }, h7: { mood: 'worry' } } : {}, extra: [pipB(t, { x: F7[0], y: F7[1], lift: j, sy: 1 }, { mood: t < 2.75 ? 'joy' : t < 3.6 ? 'smile' : 'shock', look: [0, -1], blink: false })] }) + realTag(1 - seg(t, 3.3, 3.5)) + `<rect width="${W}" height="${H}" fill="url(#gR)" opacity="${bad * .8}"/>`;
}
function sName(t) { // 4.75–11.25
  if (t < 7.45) { const k = io(seg(t, 5.92, 6.7)), h = lerp(860, 330, k), y = lerp(1330, 1330, k), pop = back(seg(t, 4.75, 5.15)); let g = hall(t, 0, { beam: 540 });
    const side = (X, p, hh, d, m) => { const q = out(seg(t, 6.0 + d, 6.5 + d)); return q ? ch(p, 'w', 540 + X, 1300, hh, { ...idle(t, X), rot: (1 - q) * (X < 0 ? -20 : 20), sy: q, mood: m, look: [X < 0 ? .8 : -.8, .7] }) : ''; };
    g += side(-330, 'k', 850, 0, 'smile') + side(330, 'q', 830, .12, 'smug') + side(-150, 'r', 600, .2, 'smile') + side(165, 'n', 610, .28, 'smile');
    g += ch('p', 'w', 540, y, h * (t < 5.2 ? pop : 1), { crown: true, mood: k > .5 ? 'worry' : 'joy', look: k > .5 ? [S(t * 6), -.9] : [0, 0], ...idle(t), rot: S(t * 3) * 2 * (1 - k) });
    return g + (t > 5.4 ? txt('PIP', 540, 420, 250, { fill: C.sun, k: back(seg(t, 5.42, 5.7)), op: 1 - seg(t, 5.95, 6.15) }) : ''); }
  if (t < 9.8) { const pan = io(seg(t, 7.45, 9.3)) * 60, r = io(seg(t, 8.4, 9.0)); let g = hall(t, pan, { beam: 760 });
    g += `<g transform="translate(${760 - pan} 0)">${rays(0, 720, t, .13 * r)}<ellipse cx="0" cy="1262" rx="190" ry="34" fill="#04262c" opacity=".35"/><path d="M-120 1255 L-96 960 H96 L120 1255Z" fill="${C.ivory}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/><path d="M30 965 H92 L114 1250 H52Z" fill="#f3dcc0"/><rect x="-135" y="918" width="270" height="52" rx="16" fill="#e8476a" stroke="${C.ink}" stroke-width="10"/><g transform="translate(0 ${918 - 4}) scale(4.1) translate(-50 -26)"><path d="M28 24 L22 0 L38 12 L50 -7 L62 12 L78 0 L72 24 Q50 30 28 24Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="50" cy="16" r="3.6" fill="#e8476a" stroke="${C.ink}" stroke-width="1.6"/><circle cx="37" cy="18" r="2.6" fill="#3bd0c2" stroke="${C.ink}" stroke-width="1.4"/><circle cx="63" cy="18" r="2.6" fill="#3bd0c2" stroke="${C.ink}" stroke-width="1.4"/><path d="M36 6 V${14} M29 8 l3 9" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="${.5 + .5 * S(t * 8)}"/></g></g>`;
    g += ch('p', 'w', 300 - pan * .4, 1330, 620, { crown: true, mood: t > 8.7 ? 'joy' : 'smile', look: [1, -.45], ...idle(t), rot: 4 * r, lift: t > 8.7 ? Math.abs(S((t - 8.7) * 9)) * 26 : 0 }); return g; }
  const z = lerp(1.5, 1.72, seg(t, 9.8, 11.25)), sad = t > 10.5, w = sad ? S((t - 10.5) * 22) * 5 * Math.exp(-(t - 10.5) * 3) : 0;
  return `<g transform="translate(540 760) scale(${z}) translate(-540 -760)">` + hall(t, 0, { beam: 540 }) + ch('p', 'w', 540, 1350, 860, { crown: true, mood: sad ? 'sad' : 'smile', look: sad ? [0, .9] : [0, -.9], ...idle(t), rot: w }) + '</g>' + (sad ? txt('paper', 790, 400, 104, { fill: C.sun, rot: 9, k: back(seg(t, 10.52, 10.8)) }) : '');
}
function sLaugh(t) { // 11.25–12.3
  const a = 11.25, b = i => Math.abs(S((t - a) * 13 + i)) * 40; let g = hall(t, 0);
  [['r', 'b', 130, 560], ['q', 'w', 370, 640], ['k', 'b', 640, 660], ['b', 'w', 900, 600]].forEach(([p, c, x, h], i) => g += ch(p, c, x, 1150, h * back(seg(t, a, a + .22 + i * .03)), { mood: 'joy', lift: b(i), rot: S(t * 15 + i * 2) * 6 }));
  [['n', 'b', 120, 520], ['n', 'w', 960, 500]].forEach(([p, c, x, h], i) => g += ch(p, c, x, 1330, h, { mood: 'joy', lift: b(i + 5), rot: S(t * 15 + i * 3) * 6 }));
  g += ch('p', 'w', 540, 1390, 400, { crown: true, mood: t > 12 ? 'angry' : 'sad', look: [0, .8], ...idle(t) });
  return g + txt('HA', 210, 430, 170, { rot: -12 + S(t * 20) * 4, fill: '#ff9f8f' }) + txt('HA', 560, 350, 220, { rot: 5 + S(t * 18) * 4, fill: '#ffe2c0' }) + txt('HA', 880, 450, 160, { rot: 12 + S(t * 22) * 4, fill: '#ff9f8f' });
}
function sWalk(t) { // 12.3–16.3
  const hp = [['f2', 'f3', 13.98, 14.26], ['f3', 'f4', 14.7, 14.96], ['f4', 'f5', 15.2, 15.4], ['f5', 'f6', 15.44, 15.64], ['f6', 'f7', 15.68, 15.9]]; let p = hop(t, 'f2', 'f2', 99, 100), n = 0;
  hp.forEach((h, i) => { if (t >= h[2] - .12) { p = hop(t, ...h); n = i + (t >= h[3] ? 1 : 0); } }); const z = lerp(3.2, 2.5, io(seg(t, 14.9, 15.6))), y = p.y;
  const steps = ['f2', 'f3', 'f4', 'f5', 'f6'].slice(0, n), tint = Object.fromEntries(steps.map(s => [s, '#f7c948']));
  const c = sWalk.y = lerp(p.y, 0, 0); return table(t) + board(t, { f: [lerp(p.x, p.x - 40, seg(t, 15, 16)), c - 30], z, cy: 820 }, { tint, goal: seg(t, 15.7, 15.95), look: [p.x, y], mood: n > 3 ? { e6: { mood: 'worry' }, d7: { mood: 'shock' } } : {}, extra: [pipB(t, p, { mood: t < 13.9 ? 'angry' : t > 15.95 ? 'joy' : 'smile', look: [0, -1], rot: t < 13.9 ? S(t * 9) * 3 : 0 })] }) + flash(t, 12.3, .1);
}
const RAY = { d3: 1, e3: 1, f3: 1, f4: 1, f5: 1, d5: 0, e4: 1 };
function sThreat(t) { // 16.3–21.05
  const a = io(seg(t, 16.3, 16.75)), b = io(seg(t, 17.5, 18.05)), sl = io(seg(t, 18.5, 19.2)), m = t >= 20.15, s = shake(t, 20.2, .45, 30), B3 = at('b3'), E3 = at('e3');
  const cam = { f: [lerp(lerp(F7[0] - 40, E4[0], a), 430, b), lerp(lerp(F7[1] - 30, E4[1], a), 590, b)], z: lerp(lerp(2.5, 3.3, a), 1.42, b) + (m ? .1 : 0) + seg(t, 18.2, 20) * .1, cy: 860, sx: s[0], sy: s[1] };
  const tint = t > 18.7 ? Object.fromEntries(Object.keys(RAY).filter(k => RAY[k]).map(k => [k, m ? '#ff7b86' : k === 'e3' ? '#ff9f9f' : undefined])) : {};
  const dash = t > 18.25 ? `<path d="M${B3[0] + 60} ${B3[1] + 10} H${lerp(B3[0] + 60, E3[0] - 58, io(seg(t, 18.25, 18.75)))}" stroke="${C.ink}" stroke-width="13" stroke-dasharray="26 18" stroke-linecap="round" fill="none" opacity=".8"/>` : '';
  const gh = t > 18.45 ? [[E3[1], ch('r', 'b', lerp(B3[0], E3[0], sl), B3[1] + 55, 122, { mood: 'smug', look: [1, -1], op: .78, rot: -7 * S(sl * PI) })]] : [];
  return table(t) + board(t, cam, { tint, under: dash, look: t > 17.6 ? at('e3') : E4, hide: t > 18.45 ? ['b3'] : [], mood: { e4: { mood: t < 18.6 ? 'worry' : 'shock', rot: m ? S(t * 40) * 4 : 0, look: t < 17.6 ? [S(t * 5), 0] : [-.3, 1] }, b3: { mood: 'angry', rot: t > 18.2 ? S(t * 34) * 4 : 0 }, e5: { mood: 'worry' }, d4: { mood: 'worry' } }, extra: [...gh, pipB(t, { x: F7[0], y: F7[1] }, { mood: 'worry', look: [-.2, 1] })] }) + `<rect width="${W}" height="${H}" fill="url(#gR)" opacity="${m ? .9 : seg(t, 18.7, 19.6) * .4}"/>` + stamp('CHECKMATE', t, 20.15, 400, 142, '#ff5d6c') + (t < 17.5 ? flash(t, 16.3, .1) : '');
}
function sOne(t) { // 21.05–22.85
  const k = out(seg(t, 21.05, 22.8)); return table(t) + board(t, { f: [F7[0], F7[1] - 40], z: lerp(3.0, 3.8, k), cy: 930 }, { goal: 1, look: F7, extra: [pipB(t, { x: F7[0], y: F7[1] }, { mood: t < 21.7 ? 'worry' : 'angry', look: t < 21.7 ? [S(t * 7), 0] : [0, -1] })] }) + (t > 21.68 ? txt('1 MOVE', 540, 285, 190, { fill: C.sun, k: back(seg(t, 21.7, 21.95)) }) : '') + flash(t, 21.05, .1);
}
function sQueen(t) { // 22.85–26.4
  const p = hop(t, 'f7', 'f8', 22.95, 23.3), q = t >= 23.42, pq = back(seg(t, 23.42, 23.75)), sl = io(seg(t, 24.02, 24.4)), m = t >= 24.9, fall = inn(seg(t, 25.05, 25.5)), s = shake(t, 24.9, .4, 28), B3 = at('b3'), E3 = at('e3'), z = io(seg(t, 23.7, 24.05)), fin = io(seg(t, 25.0, 25.6));
  const cam = { f: [lerp(lerp(F8[0], 480, z), E4[0], fin), lerp(lerp(F8[1] + 60, 470, z), E4[1] + 10, fin)], z: lerp(lerp(3.3, 1.12, z), 2.5, fin), cy: 850, sx: s[0], sy: s[1] };
  const me = q ? [F8[1], ch('q', 'w', F8[0], F8[1] + 55, 126 * pq, { mood: m ? 'shock' : 'joy', ...idle(t), lift: !m && t < 24 ? Math.abs(S((t - 23.42) * 10)) * 16 : 0, look: [-.2, 1] })] : pipB(t, p, { mood: 'joy', look: [0, -1] });
  const under = q && t < 24.1 ? `<g opacity="${1 - seg(t, 23.8, 24.1)}">${rays(F8[0], F8[1], t * 3, .35).replace(/1700/g, '420').replace(/110/g, '40')}</g>` : '';
  let g = table(t) + board(t, cam, { goal: q ? 0 : 1, under, hide: ['b3', 'e4'], look: sl ? E3 : F8, tint: m ? { e4: '#ff7b86', e3: '#ff9f9f', d3: '#ffb3a8', f3: '#ffb3a8', f4: '#ffb3a8', f5: '#ffb3a8', b3: '#f7c948' } : {}, mood: { e6: { mood: m ? 'joy' : 'worry' }, d5: { mood: m ? 'joy' : 'smug' } }, extra: [me, [B3[1], ch('r', 'b', lerp(B3[0], E3[0], sl), B3[1] + 55, 122, { mood: m ? 'joy' : 'angry', look: [1, -.4], rot: -9 * S(sl * PI) })], [E4[1], ch('k', 'w', E4[0] + 46 * fall, E4[1] + 55 - 16 * fall, 118, { mood: 'shock', rot: 84 * fall, ...(fall ? {} : idle(t)) })]] });
  g += `<rect width="${W}" height="${H}" fill="url(#gR)" opacity="${m ? .9 : 0}"/>` + stamp('CHECKMATE', t, 24.9, 400, 142, '#ff5d6c') + (t > 25.7 ? stamp('GAME OVER', t, 25.72, 1330, 120, '#fffaf0', 0) : '') + flash(t, 23.4, .25) ; return g;
}
function sRewind(t) { // 26.4–27.35
  const k = io(seg(t, 26.45, 27.3)), tt = lerp(25.9, 22.9, k); let g = `<g transform="translate(${S(t * 60) * 8} 0)">${sQueen(tt).replace(/GAME OVER|CHECKMATE/g, '')}</g>`; g += `<rect width="${W}" height="${H}" fill="#0a2f66" opacity=".3"/>`;
  for (let i = 0; i < 9; i++) { const y = ((hash(i + Math.floor(t * 15)) * 1.2 + t * 2.2) % 1) * H; g += `<rect y="${y}" width="${W}" height="${6 + hash(i * 3 + Math.floor(t * 15)) * 34}" fill="#fff" opacity="${.12 + hash(i) * .24}"/>`; }
  const b = Math.floor(t * 9) % 2; return g + `<g opacity="${b ? 1 : .55}"><path d="M530 470 L380 570 L530 670Z M700 470 L550 570 L700 670Z" fill="#fffaf0" stroke="${C.ink}" stroke-width="14" stroke-linejoin="round"/></g>` + txt('REWIND', 540, 860, 170, { rot: 0 });
}
function sShadow(t) { // 27.35–29.0 тень на стене меняется
  const T = t < 28.0 ? ['q', 0] : t < 28.2 ? ['r', 28.0] : t < 28.4 ? ['n', 28.2] : t < 28.6 ? ['b', 28.4] : ['?', 28.6], k = T[1] ? back(seg(t, T[1], T[1] + .15)) : 1;
  let g = hall(t, 0, { beam: 540 }); const sh = piece(T[0] === 'q' ? 'p' : T[0] === '?' ? 'p' : T[0], 'w', { crown: T[0] === 'q' }); g += T[0] === '?' ? txt('?', 540, 900, 720, { fill: C.sun, k, w: 60 }) : `<g opacity=".72" transform="translate(560 1190) scale(${11.5 * k} ${11 * k}) translate(-50 -94)"><g filter="url(#sha)">${sh}</g></g>`;
  return g + ch('p', 'w', 540, 1370, 520, { crown: true, mood: t < 28 ? 'worry' : 'shock', look: t < 28 ? [0, 0] : [S(t * 9) * .7, -.9], ...idle(t), rot: S(t * 4) * 2 }) + flash(t, 27.35, .14);
}
function sWin(t) { // 29.0–32.4
  const k = io(seg(t, 29.05, 29.5)), E6 = at('e6'), z2 = io(seg(t, 30.3, 32.2)); let g = table(t);
  g += board(t, { f: [lerp(F7[0], (F7[0] + E6[0]) / 2, k), lerp(F7[1], E6[1] - 40, k)], z: lerp(2.6, 3.05, k) + z2 * .2, cy: 960 }, { goal: 1, q: 1, look: F7, tint: { e6: t > 29.75 ? '#ffd02e' : undefined }, under: t > 29.75 ? rays(E6[0], E6[1], t * 2, .28).replace(/1700/g, '900').replace(/110/g, '60') : '', mood: { e6: { mood: t > 29.75 ? 'shock' : 'worry', rot: t > 29.75 ? S(t * 38) * 4 : 0, look: [.8, -.8] }, d7: { mood: 'worry' }, d5: { mood: 'worry' }, c6: { mood: 'worry' } }, extra: [pipB(t, { x: F7[0], y: F7[1] }, { mood: 'smug', look: [-.9, .5], rot: S(t * 5) * 3 })] });
  return g + (t > 29.7 ? txt('WIN', 262, 400, 200, { rot: -8, fill: C.sun, k: back(seg(t, 29.72, 29.98)), op: 1 - seg(t, 31.1, 31.25) }) : '') + (t > 31.2 ? txt('1', 250, 290, 210, { fill: C.sun, k: back(seg(t, 31.2, 31.42)) }) + txt('MOVE', 262, 430, 140, { fill: C.sun, k: back(seg(t, 31.4, 31.65)) }) : '');
}
function sPick(t) { // 32.4–34.45
  let g = hall(t, 0); const Z = [['r', 32.5, 190], ['b', 33.1, 540], ['n', 33.78, 890]]; const on = Z.filter(z => t >= z[1]).at(-1);
  for (const [p, a, x] of Z) { const k = back(seg(t, a, a + .25)), cur = on && on[0] === p; if (t < a) continue; g += `<rect x="${x - 160}" y="${lerp(1500, 470, out(seg(t, a, a + .22)))}" width="320" height="560" rx="34" fill="${cur ? C.sun : C.light}" stroke="${C.ink}" stroke-width="12"/>` + ch(p, 'w', x, 985, 400 * k, { mood: cur ? 'joy' : 'smile', ...idle(t, x), lift: cur ? Math.abs(S((t - a) * 9)) * 26 : 0 }); }
  return g + ch('p', 'w', 540, 1390, 350, { crown: true, mood: 'worry', look: [on ? (on[2] - 540) / 350 : 0, -.9], ...idle(t) }) + (t > 32.4 ? '' : '');
}
function sEnd(t) { // 34.45–конец, возвращается к первому кадру
  const k = io(seg(t, 36.75, 37.4)), i = io(seg(t, 34.45, 34.9)), h = hookCam(0), c0 = { f: [500, 500], z: 1.0, cy: 880 }, cam = { f: [lerp(500, h.f[0], k), lerp(500, h.f[1], k)], z: lerp(lerp(1.25, 1.0, i), h.z, k), cy: lerp(880, h.cy, k) }, p = .5 + .5 * S(t * 7);
  let g = table(t) + board(t, cam, { goal: 1, q: k < .5, look: F7, tint: { e3: '#ff9f9f' }, mood: { e4: { mood: 'worry', look: [.5, -1] }, b3: { mood: 'smug', look: [1, 0] } }, extra: [pipB(t, { x: F7[0], y: F7[1], lift: k > .8 ? 0 : Math.abs(S(t * 5)) * 6, sy: 1 }, { mood: k > .5 ? 'joy' : 'worry', look: k > .5 ? [0, -1] : [0, 0] })] });
  const b = back(seg(t, 35.8, 36.1)), o = 1 - seg(t, 36.75, 36.95);
  return g + (t < 35.78 ? txt('WHAT SHOULD', 540, 235, 104, { k: back(seg(t, 34.5, 34.75)) }) + txt('PIP BECOME?', 540, 345, 104, { fill: C.sun, k: back(seg(t, 34.6, 34.9)) }) : `<g opacity="${o}">` + txt('YOUR MOVE', 540, 260, 150, { fill: C.sun, k: b + .03 * p }) + `<text x="540" y="345" font-size="46" font-weight="700" fill="#fffaf0" text-anchor="middle">Play it free. Link in profile</text></g>`) + flash(t, 34.45, .1);
}
const CUTS = [[0, sHook], [4.75, sName], [11.25, sLaugh], [12.3, sWalk], [16.3, sThreat], [21.05, sOne], [22.85, sQueen], [26.4, sRewind], [27.35, sShadow], [29.0, sWin], [32.4, sPick], [34.45, sEnd]];
const CAP = `This pawn is|one step away|from becoming|a queen.|And if he does it...|he loses the game.|His name is Pip.|The smallest piece|on the board.|He has one dream:|a real crown.|This one...|is paper.|Everyone laughed|at him.|But Pip kept walking.|One square.|Then another.|All the way here.|Now look at his king.|Next move,|this rook slides|right here.|And that's|checkmate.|So Pip has|exactly one move.|He becomes a queen?|The rook slides in.|Checkmate.|It's over.|Rewind!|Because Pip|can become|something else.|And win|the whole game,|right now,|in one move.|A rook?|A bishop?|Or a knight?|What should Pip become?|Make the move|yourself.`.split('|');
let WORDS = null;
function caption(t) {
  let n = 0; const L = WORDS.length;
  for (const c of CAP) {
    const w = c.split(' '), a = WORDS[n][1], i0 = n; n += w.length; const next = n < L ? WORDS[n][1] : 99, e = Math.min(next, WORDS[n - 1][2] + .45);
    if (t < a - .03 || t >= e - .03) continue;
    if (/^(checkmate|rewind|what should)/i.test(c)) return ''; // это уже крупно написано на экране
    const k = lerp(.86, 1, back(seg(t, a - .03, a + .11)));
    return `<g transform="translate(540 1500) scale(${k})"><text y="0" font-size="82" word-spacing="7" font-weight="900" text-anchor="middle" stroke="${C.ink}" stroke-width="20" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">` + w.map((x, i) => { const on = t >= WORDS[i0 + i][1] - .03 && (i === w.length - 1 || t < WORDS[i0 + i + 1][1] - .03); return `<tspan fill="${on ? C.sun : '#fffaf0'}">${x}${i < w.length - 1 ? ' ' : ''}</tspan>`; }).join('') + '</text></g>';
  }
  return '';
}
window.DUR = DUR; window.CUTS = CUTS.map(c => c[0]);
window.render = t => { const f = CUTS.filter(c => t >= c[0] - 1e-6).at(-1)[1]; document.getElementById('v').innerHTML = defs + f(t) + `<rect width="${W}" height="${H}" fill="url(#gV)"/>` + caption(t); };
window.ready = (async () => {
  WORDS = await (await fetch('words.json')).json();
  if (CAP.join(' ').split(' ').length !== WORDS.length) throw Error('слова не совпали с озвучкой');
  await document.fonts.load('900 40px "Rubik Variable"'); await document.fonts.ready; return true;
})();
