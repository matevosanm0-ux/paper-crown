// Ходы одной фигуры в упражнениях, где нет королей и очереди хода
export const F = 'abcdefgh';
export const sq = (f, r) => (f >= 0 && f < 8 && r >= 1 && r <= 8 ? F[f] + r : null);
const DIR = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] };
DIR.q = [...DIR.r, ...DIR.b]; DIR.k = DIR.q;
// 'Pe2 rd8' -> {e2:{t:'p',c:'w'}, d8:{t:'r',c:'b'}}
export const parse = s => Object.fromEntries(s.split(' ').filter(Boolean).map(x => [x.slice(1), { t: x[0].toLowerCase(), c: x[0] < 'a' ? 'w' : 'b' }]));
export function soloMoves(map, from) {
  const p = map[from], f = F.indexOf(from[0]), r = +from[1], out = [];
  if (!p) return out;
  if (p.t === 'p') {
    const d = p.c === 'w' ? 1 : -1, a = sq(f, r + d), b = sq(f, r + 2 * d);
    if (a && !map[a]) { out.push(a); if (r === (d > 0 ? 2 : 7) && !map[b]) out.push(b); }
    for (const x of [-1, 1]) { const t = sq(f + x, r + d); if (t && map[t] && map[t].c !== p.c) out.push(t); }
    return out;
  }
  for (const [dx, dy] of DIR[p.t]) for (let i = 1; i < 9; i++) {
    const t = sq(f + dx * i, r + dy * i); if (!t) break;
    if (map[t]) { if (map[t].c !== p.c) out.push(t); break; }
    out.push(t); if (p.t === 'n' || p.t === 'k') break;
  }
  return out;
}
