// Соперник: поиск с отсечением в отдельном потоке. level 0..2 — соперники, 3 — подсказка: думает меньше и без случайности
import { Chess } from './chess.js';
const V = { p: 100, n: 310, b: 325, r: 500, q: 900, k: 0 };
const mid = [0, 6, 14, 22, 22, 14, 6, 0];
function evalSide(c) {
  let s = 0; const b = c.board(); let heavy = 0;
  for (const row of b) for (const p of row) if (p && p.type !== 'p' && p.type !== 'k') heavy += V[p.type];
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = b[r][f]; if (!p) continue; const adv = p.color === 'w' ? 7 - r : r; let v = V[p.type];
    if (p.type === 'p') v += adv * adv * (heavy < 2600 ? 3 : 1) + (f > 1 && f < 6 ? mid[r] : 0);
    else if (p.type === 'k') v += heavy > 2600 ? (adv === 0 ? (f === 6 || f === 2 ? 40 : 10) : -30 * adv) : mid[r] + mid[f];
    else if (p.type === 'q') v += (mid[r] + mid[f]) / 4; else v += (mid[r] + mid[f]) * (p.type === 'r' ? .3 : 1) - (adv === 0 && p.type !== 'r' ? 12 : 0);
    s += p.color === c.turn() ? v : -v;
  }
  return s;
}
let stop = 0;
const ord = ms => ms.sort((a, b) => sc(b) - sc(a)); const sc = m => (m.captured ? 10 * V[m.captured] - V[m.piece] : 0) + (m.promotion ? V[m.promotion] : 0);
function search(c, d, a, b, ply) {
  if (Date.now() > stop) throw 0;
  const ms = c.moves({ verbose: true }); if (!ms.length) return c.isCheck() ? -99000 + ply : 0; if (ply && c.isThreefoldRepetition()) return 0;
  if (d <= 0) { const e = evalSide(c); if (e >= b || d < -3) return e; a = Math.max(a, e); for (const m of ord(ms.filter(m => m.captured || m.promotion === 'q'))) { c.move(m); let v; try { v = -search(c, d - 1, -b, -a, ply + 1); } finally { c.undo(); } if (v >= b) return v; if (v > a) a = v; } return a; }
  for (const m of ord(ms)) { c.move(m); let v; try { v = -search(c, d - 1, -b, -a, ply + 1); } finally { c.undo(); } if (v >= b) return v; if (v > a) a = v; } return a;
}
export function think(fen, level, rnd = Math.random) {
  const c = new Chess(fen), ms = ord(c.moves({ verbose: true })); if (!ms.length) return null;
  const win = level && ms.find(m => m.san.endsWith('#')); if (win && (level > 1 || rnd() < .88)) return win.san; // мат в один ход виден сразу
  if (rnd() < [.45, .12, 0, 0][level]) { const caps = ms.filter(m => m.captured), pool = caps.length && rnd() < .5 ? caps : ms; return pool[Math.floor(rnd() * pool.length)].san; }
  stop = Date.now() + [300, 700, 1600, 900][level]; let best = ms[0].san, order = ms;
  const noise = new Map(ms.map(m => [m.san, Math.floor(rnd() * [30, 30, 5, 0][level])])); // разнообразие ходов, целые числа
  for (let d = 0; d <= [0, 1, 3, 3][level]; d++) { let a = -1e6, cur = null; const got = [];
    try { for (const m of order) { const n = noise.get(m.san); c.move(m); let v; try { v = -search(c, d, -1e6, n - a, 1) + n; } finally { c.undo(); } got.push([v, m]); if (v > a) { a = v; cur = m.san; } } } catch (e) { if (e !== 0) throw e; break; }
    best = cur || best; order = got.sort((x, y) => y[0] - x[0]).map(x => x[1]); }
  return best;
}
if (typeof self !== 'undefined' && typeof window === 'undefined' && self.postMessage) self.onmessage = e => self.postMessage([e.data.id, think(e.data.fen, e.data.level)]);
