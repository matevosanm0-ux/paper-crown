// Разминка дня для тех, кто ещё учит фигуры: собрать звёзды и чужие фигуры ровно за L ходов.
// Задания придумывает программа, но от одного и того же дня они у всех одинаковые
import { F, sq, soloMoves, shortest } from './solo.js?v=6';
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const dice = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TEXT = {
  p: ['I walk straight and capture sideways.', 'Хожу прямо, бью наискосок.'], r: ['Straight lines only.', 'Хожу только прямо.'], b: ['Diagonals only.', 'Хожу только по диагонали.'],
  q: ['Straight or diagonal, any distance.', 'Прямо и по диагонали, на любое расстояние.'], n: ['The letter L, and over any heads.', 'Буквой Г и через головы.'],
};
// сколько есть порядков собрать все цели, если каждый ход обязан закончиться на цели
export function orders(map, at, left) {
  if (!left.length) return 1; let n = 0;
  for (const t of soloMoves(map, at)) if (left.includes(t)) { const m = { ...map, [t]: map[at] }; delete m[at]; n += orders(m, t, left.filter(x => x !== t)); }
  return n;
}
function make(t, L, R) {
  const pick = a => a[Math.floor(R() * a.length)], any = () => F[Math.floor(R() * 8)] + (1 + Math.floor(R() * 8));
  if (t === 'n' && L === 4) for (;;) { // звезда рядом, а прыжков нужно три
    const a = any(), b = sq(F.indexOf(a[0]) + pick([-1, 0, 1]), +a[1] + pick([-1, 1])), m = { [a]: { t, c: 'w' } };
    if (b && shortest(m, a, [b]).len === 3) return { hero: a, map: m, stars: [b], max: 3, near: true };
  }
  for (let k = 0; ; k++) {
    const hero = t === 'p' ? pick([...F]) + 2 : any(), stops = [], foes = {}, map = { [hero]: { t, c: 'w' } }; let at = hero;
    if (t === 'p') { // пешка идёт вверх: шаг прямо ведёт к звезде, шаг наискосок — взятие
      for (let i = 0; i < L && at; i++) { const f = F.indexOf(at[0]), r = +at[1], x = R() < .5 ? 0 : pick([-1, 1]), to = sq(f + x, r + (!i && !x && R() < .4 ? 2 : 1)); if (to && +to[1] < 8) { stops.push(to); if (x) foes[to] = { t: pick([...'nbrq']), c: 'b' }; } at = to; }
      if (stops.length < L || !Object.keys(foes).length || Object.keys(foes).length === L) continue;
    } else {
      for (let i = L === 2 ? 0 : 2; i > 0; i--) { const s = any(); if (!map[s] && +s[1] > 1 && +s[1] < 7) map[s] = { t: 'p', c: 'w' }; } // свои пешки мешают
      for (let i = 0; i < L; i++) { const m = { ...map, [at]: map[hero] }; if (at !== hero) delete m[hero]; const go = soloMoves(m, at).filter(s => s !== hero && !stops.includes(s)); if (!go.length) break; stops.push(at = pick(go)); }
      if (stops.length < L) continue; for (const s of stops.slice(0, L - 2)) if (R() < .6) foes[s] = { t: pick([...'pnbr']), c: 'b' };
      if (Object.entries(foes).some(([s, p]) => p.t === 'p' && '18'.includes(s[1]))) continue;
    }
    Object.assign(map, foes); const n = orders(map, hero, stops);
    if (n && n <= (L === 3 ? 3 : 2) + Math.floor(k / 80)) return { hero, map, stars: stops.filter(s => !foes[s]), max: L };
  }
}
// day — '2027-01-01', known — выученные фигуры в порядке уроков, например ['p', 'r']
export function drills(day, known) {
  const K = known.length ? known : ['p'], R = dice(hash(day + K.join(''))), mix = [...K].map(t => [R(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]), last = K.at(-1);
  const kinds = [mix[0], mix.find(t => t !== mix[0]) || mix[0], K.length < 5 ? last : mix[2]];
  return kinds.map((t, i) => { const d = make(t, i + 2, R), n = d.max; return { k: 'collect', who: t, map: d.map, hero: d.hero, stars: d.stars, max: n,
    text: d.near ? [`The star is right here, but it takes ${n} jumps. Find them.`, `Звезда совсем рядом, но до неё ${n} прыжка. Найди их.`] : [`${TEXT[t][0]} Collect everything in ${n} ${t === 'n' ? 'jumps' : 'moves'}.`, `${TEXT[t][1]} Собери всё за ${n} ${t === 'n' ? 'прыжка' : 'хода'}.`] }; });
}
