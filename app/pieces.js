// Персонажи-фигуры. Один рисунок для приложения и роликов.
// piece('p','w',{mood,look:[x,y],crown,blink,open}) -> содержимое SVG в поле 100x100; open — рот открыт, пока фигура говорит; wink — подмигивает; gape от 0 до 1 — широко раскрытый рот: сейчас съест; fat — на сколько фигура растолстела (у pieceSVG)
const INK = '#1c1a38';
const SKIN = {
  w: { a: '#fffaf0', b: '#f3dcc0', hi: '#ffffff', cheek: '#ff9f8f', line: INK, trim: '#ffd02e' },
  b: { a: '#4b4788', b: '#353268', hi: '#6d68b3', cheek: '#c2578a', line: '#131126', trim: '#e8476a' },
};
let uid = 0;

function eyes(cx, cy, gap, s, mood, look, c, blink, wink) {
  const L = cx - gap, R = cx + gap, k = c.line, [lx, ly] = look;
  const arc = (x, up) => `<path d="M${x - 5 * s} ${cy + (up ? 2 : -2) * s} Q${x} ${cy + (up ? -6 : 6) * s} ${x + 5 * s} ${cy + (up ? 2 : -2) * s}" fill="none" stroke="${c === SKIN.b ? '#fff' : k}" stroke-width="${3 * s}" stroke-linecap="round"/>`;
  if (mood === 'joy') return arc(L, 1) + arc(R, 1);
  if (blink || mood === 'sleep') return arc(L, 0) + arc(R, 0);
  const beg = mood === 'beg', big = mood === 'shock' ? 1.22 : beg ? 1.3 : 1, rx = 5.4 * s * big, ry = 6.8 * s * big, p = (mood === 'shock' ? 2.1 : beg ? 5 : 3.5) * s;
  const one = x => `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${k}" stroke-width="${1.8 * s}"/><circle cx="${x + lx * 2 * s}" cy="${cy + ly * 2.6 * s}" r="${p}" fill="${k}"/><circle cx="${x + lx * 2 * s + 1.1 * s}" cy="${cy + ly * 2.6 * s - 1.3 * s}" r="${p * .36}" fill="#fff"/>` + (beg ? `<circle cx="${x + lx * 2 * s - 1.7 * s}" cy="${cy + ly * 2.6 * s + 2 * s}" r="${1.1 * s}" fill="#fff"/>` : '');
  let o = one(L) + (wink ? arc(R, 1) : one(R));
  const brow = (x, a, b) => `<path d="M${x - 5.5 * s} ${cy - (9.5 + a) * s} L${x + 5.5 * s} ${cy - (9.5 + b) * s}" stroke="${k}" stroke-width="${3 * s}" stroke-linecap="round"/>`;
  if (mood === 'angry' || mood === 'smug') o += brow(L, 1, -3) + brow(R, -3, 1);
  if (mood === 'sad' || mood === 'worry') o += brow(L, -1.5, 2) + brow(R, 2, -1.5);
  if (beg) o += brow(L, .5, 3.5) + brow(R, 3.5, .5);
  return o;
}
function mouth(cx, cy, s, mood, c) {
  const k = c === SKIN.b ? '#fff' : c.line, w = `fill="none" stroke="${k}" stroke-width="${2.8 * s}" stroke-linecap="round"`;
  const open = (rx, ry, y = 0) => `<ellipse cx="${cx}" cy="${cy + y}" rx="${rx * s}" ry="${ry * s}" fill="#7c1f3a" stroke="${c.line}" stroke-width="${1.8 * s}"/>`;
  switch (mood) {
    case 'joy': case 'laugh': case 'talk': return `<path d="M${cx - 7 * s} ${cy - 2 * s} H${cx + 7 * s} Q${cx + 6 * s} ${cy + 7 * s} ${cx} ${cy + 7 * s} Q${cx - 6 * s} ${cy + 7 * s} ${cx - 7 * s} ${cy - 2 * s}Z" fill="#7c1f3a" stroke="${c.line}" stroke-width="${2 * s}" stroke-linejoin="round"/><path d="M${cx - 3.6 * s} ${cy + 5 * s} Q${cx} ${cy + 1.6 * s} ${cx + 3.6 * s} ${cy + 5 * s}" fill="#ff7d8c"/>`;
    case 'shock': return open(3.6, 4.6, 2 * s);
    case 'sad': case 'worry': return `<path d="M${cx - 5 * s} ${cy + 3 * s} Q${cx} ${cy - 2.5 * s} ${cx + 5 * s} ${cy + 3 * s}" ${w}/>`;
    case 'angry': return `<path d="M${cx - 5 * s} ${cy + 2 * s} Q${cx} ${cy - 1 * s} ${cx + 5 * s} ${cy + 2 * s}" ${w}/>`;
    case 'smug': return `<path d="M${cx - 4.5 * s} ${cy + .5 * s} Q${cx + 2 * s} ${cy + 4 * s} ${cx + 6 * s} ${cy - 2 * s}" ${w}/>`;
    case 'flat': return `<path d="M${cx - 4 * s} ${cy + s} H${cx + 4 * s}" ${w}/>`;
    default: return `<path d="M${cx - 5.5 * s} ${cy - .5 * s} Q${cx} ${cy + 5.5 * s} ${cx + 5.5 * s} ${cy - .5 * s}" ${w}/>`;
  }
}
// рот во всю ширину: два зуба сверху, язык снизу
function gulp(cx, cy, s, k, c) {
  const id = 'c' + (++uid), rx = (6.5 + 6.5 * k) * s, ry = (3 + 7.6 * k) * s, y = cy + 3.2 * k * s, m = `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}"`;
  return `<clipPath id="${id}">${m}/></clipPath>${m} fill="#7c1f3a"/><g clip-path="url(#${id})"><ellipse cx="${cx}" cy="${y + ry * .78}" rx="${rx * .72}" ry="${ry * .52}" fill="#ff7d8c"/><path d="M${cx - 5.6 * s} ${y - ry - 1} h${5 * s} v${(1.5 + 2.6 * k) * s + 1} h${-5 * s}Z M${cx + .6 * s} ${y - ry - 1} h${5 * s} v${(1.5 + 2.6 * k) * s + 1} h${-5 * s}Z" fill="#fff" stroke="${c.line}" stroke-width="${.9 * s}"/></g>${m} fill="none" stroke="${c.line}" stroke-width="${2.1 * s}"/>`;
}
const face = (cx, cy, gap, s, o, c) =>
  `<ellipse cx="${cx - gap - 5 * s}" cy="${cy + 8 * s}" rx="${3.6 * s}" ry="${2.3 * s}" fill="${c.cheek}" opacity=".75"/><ellipse cx="${cx + gap + 5 * s}" cy="${cy + 8 * s}" rx="${3.6 * s}" ry="${2.3 * s}" fill="${c.cheek}" opacity=".75"/>` +
  eyes(cx, cy, gap, s, o.mood, o.look, c, o.blink, o.wink) + (o.gape > .04 ? gulp(cx, cy + 10.5 * s, s, o.gape, c) : mouth(cx, cy + 10.5 * s, s, o.open ? 'talk' : o.mood, c));

// форма: основной цвет, тень справа внутри формы, контур
function form(d, c, w = 3.4) {
  const id = 'c' + (++uid);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.a}"/><g clip-path="url(#${id})"><path d="M62 -10 H120 V110 H54 C70 76 70 34 62 -10Z" fill="${c.b}"/><path d="M-4 0 H34 C26 30 26 70 32 110 H-4Z" fill="${c.hi}" opacity=".5"/></g><path d="${d}" fill="none" stroke="${c.line}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
const BASE = 'M27 80 H73 Q81 80 81 87 Q81 94 73 94 H27 Q19 94 19 87 Q19 80 27 80Z';
const paperCrown = `<g transform="rotate(-7 50 20)"><path d="M33 22 L29 3 L41 12 L50 -1 L59 12 L71 3 L67 22 Q50 28 33 22Z" fill="#ffd02e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M41 12 L43 24 M59 12 L57 24 M50 -1 V25" stroke="#e39d00" stroke-width="1.8" fill="none"/></g>`;

export function piece(type, color, opt = {}) {
  const c = SKIN[color], o = { mood: 'smile', look: [0, 0], ...opt }, t = c.trim, k = c.line;
  const bal = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t}" stroke="${k}" stroke-width="2.6"/>`;
  const collar = (y, w) => form(`M${50 - w} ${y} H${50 + w} Q${50 + w + 4} ${y + 4} ${50 + w} ${y + 8} H${50 - w} Q${50 - w - 4} ${y + 4} ${50 - w} ${y}Z`, c, 3);
  let s = '';
  if (type === 'p') { // пешка заметно меньше всех
    s = '<g transform="translate(8.5 15.5) scale(.83)">' + form('M31 82 C36 72 39 64 40 54 H60 C61 64 64 72 69 82Z', c, 4) + form(BASE, c, 4) + collar(51, 13) +
      form('M50 12 A21.5 21.5 0 1 1 49.9 12Z', c, 4) + face(50, 33, 8.4, 1.06, o, c) + (o.crown ? paperCrown : '') + '</g>';
  } else if (type === 'r') {
    s = form('M29 82 L33 40 H67 L71 82Z', c) + form(BASE, c) +
      form('M23 15 Q23 12 26 12 H35 Q38 12 38 15 V21 H44 V15 Q44 12 47 12 H53 Q56 12 56 15 V21 H62 V15 Q62 12 65 12 H74 Q77 12 77 15 V35 Q77 42 70 42 H30 Q23 42 23 35Z', c) +
      `<path d="M28 34 H72" stroke="${t}" stroke-width="4" stroke-linecap="round"/>` + face(50, 54, 8, .95, o, c);
  } else if (type === 'b') { // высокая острая шапка с прорезью и лентой
    s = form('M30 82 C38 76 41 70 42 63 H58 C59 70 62 76 70 82Z', c) + form(BASE, c) + collar(61, 15) +
      form('M50 -3 C62 8 74 22 72 40 C71 52 66 61 50 61 C34 61 29 52 28 40 C26 22 38 8 50 -3Z', c) +
      `<path d="M63 9 L51 24" stroke="${k}" stroke-width="10.5" stroke-linecap="round"/><path d="M63 9 L51 24" stroke="${t}" stroke-width="5.5" stroke-linecap="round"/>` + face(50, 41, 8.4, 1, o, c);
  } else if (type === 'n') {
    s = `<path d="M60 14 C82 20 88 50 80 82 L64 82Z" fill="${t}" stroke="${k}" stroke-width="3.4" stroke-linejoin="round"/>` +
      form('M31 82 C30 70 38 64 43 57 C35 62 23 63 18 56 C13 48 18 40 26 36 C31 28 34 21 42 17 L43 5 L54 13 C70 20 76 48 71 82Z', c) + form(BASE, c) +
      `<ellipse cx="21.5" cy="48" rx="2" ry="2.8" fill="${color === 'b' ? '#fff' : k}"/>` +
      eyes(45, 33, 7, .95, o.mood, o.look, c, o.blink) +
      `<ellipse cx="40" cy="45" rx="3.6" ry="2.3" fill="${c.cheek}" opacity=".75"/>` +
      (o.mood === 'shock' ? `<ellipse cx="28" cy="56" rx="3" ry="3.6" fill="#7c1f3a" stroke="${k}" stroke-width="2"/>` : `<path d="M20 55 Q27 ${o.mood === 'sad' || o.mood === 'angry' || o.mood === 'worry' ? 51 : 61} 35 54" fill="none" stroke="${color === 'b' ? '#fff' : k}" stroke-width="2.8" stroke-linecap="round"/>`) +
      (o.crown ? `<g transform="translate(6 1) rotate(6 50 20) scale(.86)">${paperCrown}</g>` : '');
  } else if (type === 'q') {
    s = form('M27 82 C37 74 39 68 41 58 H59 C61 68 63 74 73 82Z', c) + form(BASE, c) + collar(57, 13) +
      form('M50 24 A19 18 0 1 1 49.9 24Z', c) +
      `<path d="M31 35 L20 12 L36 21 L50 5 L64 21 L80 12 L69 35 Q50 27 31 35Z" fill="${t}" stroke="${k}" stroke-width="3.2" stroke-linejoin="round"/>` + bal(20, 11, 4) + bal(50, 5, 4.4) + bal(80, 11, 4) +
      face(50, 42, 7.6, .9, o, c) +
      `<path d="M35.5 37 L31.5 34.5 M64.5 37 L68.5 34.5" stroke="${k}" stroke-width="2.6" stroke-linecap="round"/>`;
  } else {
    s = form('M27 82 C37 74 38 68 40 58 H60 C62 68 63 74 73 82Z', c) + form(BASE, c) + collar(58, 14) +
      form('M50 24 A20 18.5 0 1 1 49.9 24Z', c) +
      `<path d="M50 -1 V13 M44.5 5 H55.5" stroke="${k}" stroke-width="8.5" stroke-linecap="round"/><path d="M50 -1 V13 M44.5 5 H55.5" stroke="${t}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M30 34 L27 14 Q38 19 50 12 Q62 19 73 14 L70 34 Q50 27 30 34Z" fill="${t}" stroke="${k}" stroke-width="3.2" stroke-linejoin="round"/>` +
      face(50, 41, 7.8, .9, o, c) + (color === 'w' ? `<path d="M50 47.5 C45 45 40 47 38 51 C43 53 47 52 50 50 C53 52 57 53 62 51 C60 47 55 45 50 47.5Z" fill="#fff" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>` : '');
  }
  return s;
}
export const pieceSVG = (t, c, o = {}, cls = 'pc') => `<svg class="${cls}" viewBox="-4 -8 108 108" aria-hidden="true">${o.fat ? `<g transform="translate(${-50 * o.fat} 0) scale(${1 + o.fat} 1)">${piece(t, c, o)}</g>` : piece(t, c, o)}</svg>`;
// тень пешки: стоит на клетке, через которую пешка перепрыгнула (взятие на проходе). light — для тёмного фона
export const PAWN = 'M27 94 Q19 94 19 87 Q19 80 27 80 H32 C36.5 71 39 66 39.5 59 H37 Q33 55 37 51 H37.5 A21.5 21.5 0 1 1 62.5 51 H63 Q67 55 63 59 H60.5 C61 66 63.5 71 68 80 H73 Q81 80 81 87 Q81 94 73 94Z';
export const ghostSVG = ({ light, mood } = {}, cls = 'pc') => {
  const [f, l, d] = light ? ['#a99cff', '#f1edff', '#2f2670'] : ['#7466e8', '#3a2fa0', '#2f2670'], eye = x => `<ellipse cx="${x}" cy="33" rx="6" ry="7.6" fill="#fff"/><circle cx="${x}" cy="33" r="3.7" fill="${d}"/>`;
  return `<svg class="${cls} gh" viewBox="-4 -8 108 108" aria-hidden="true"><g transform="translate(8.5 15.5) scale(.83)"><path d="${PAWN}" fill="${f}" fill-opacity="${light ? .75 : .6}"/><path d="${PAWN}" fill="none" stroke="${l}" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>${eye(41.6)}${eye(58.4)}${mood === 'joy' ? `<path d="M44 43 Q50 50 56 43" fill="none" stroke="${d}" stroke-width="2.8" stroke-linecap="round"/>` : `<ellipse cx="50" cy="45" rx="2.6" ry="3.2" fill="${d}"/>`}</g></svg>`;
};
export const C = { ink: INK, light: '#ffe2c0', dark: '#ef7f5f', teal: '#0d5f69', deep: '#083f48', sun: '#ffd02e', ivory: '#fffaf0' };
