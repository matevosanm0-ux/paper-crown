// Прогресс с двух устройств складывается: что пройдено на телефоне, видно и на планшете, и наоборот
export const solved = a => (a || []).filter(x => x != null).length;
export const dayStars = days => Object.values(days || {}).reduce((n, a) => n + solved(a), 0);
const cnt = x => solved(Array.isArray(x) ? x : x?.r), num = s => Math.round(Date.parse(s + 'T00:00Z') / 864e5);
const best = (a = {}, b = {}) => { const o = { ...b }; for (const k in a) o[k] = Math.max(a[k], b[k] || 0); return o; };
const byDay = (a = {}, b = {}) => { const o = { ...b }; for (const k in a) if (cnt(a[k]) >= cnt(b[k])) o[k] = a[k]; return o; };
// две серии дней сливаются в одну, если касаются друг друга
export function chain(s, t) {
  if (!t?.last) return s; if (!s?.last) return t; const [p, q] = s.last > t.last ? [t, s] : [s, t], gap = num(q.last) - num(p.last);
  return { n: gap <= q.n ? Math.max(q.n, gap + p.n) : q.n, last: q.last };
}
// a — то, что сохранено здесь, b — то, что пришло из облака (там только десять последних дней), rank — место урока на пути
export function merge(a, b, rank = () => 0) {
  const A = a.plus ?? dayStars(a.days), B = b.plus ?? dayStars(b.days), [x, y] = A >= B ? [a, b] : [b, a]; let plus = Math.max(A, B);
  for (const k of ['days', 'warm']) { // звёзды за те дни, которых нет там, где их накоплено больше
    const X = x[k] || {}, ks = Object.keys(X).sort(), from = x === b && ks.length >= 10 ? ks[0] : '';
    for (const [d, v] of Object.entries(y[k] || {})) if (d >= from) plus += Math.max(0, cnt(v) - cnt(X[d]));
  }
  return { ...a, done: best(a.done, b.done), wins: best(a.wins, b.wins), days: byDay(a.days, b.days), warm: byDay(a.warm, b.warm), plus, streak: chain(a.streak, b.streak), from: rank(b.from) > rank(a.from) ? b.from : a.from || '', mode: a.mode || b.mode || '' };
}
