import { Chess } from '../app/chess.js'; import { LEVELS, CLIPS } from '../app/lessons.js'; import { parse, soloMoves } from '../app/solo.js';
let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('✗', ...a) };
function bfs(map, hero, stars) { // минимум ходов
  const foes = Object.keys(map).filter(s => map[s].c === 'b'); let q = [[map, hero, new Set([...stars, ...foes]), 0]], seen = new Set();
  while (q.length) { const [m, h, left, d] = q.shift(); if (!left.size) return d; if (d > 7) return 99;
    for (const t of soloMoves(m, h)) { const L = new Set(left); L.delete(t); const k = t + [...L].sort(); if (seen.has(k)) continue; seen.add(k); const mm = { ...m }; mm[t] = m[h]; delete mm[h]; q.push([mm, t, L, d + 1]) } } return 99 }
for (const lv of LEVELS) for (const l of lv.lessons) l.steps.forEach((s, i) => { n++; const id = `${l.id}#${i} ${s.k}`;
  if (!s.text?.[0] || !s.text?.[1]) fail(id, 'нет текста');
  if (s.k === 'collect') { const b = bfs(parse(s.pos), s.hero, s.stars); if (b !== s.max) fail(id, 'минимум', b, 'заявлено', s.max) }
  if (s.k === 'tap' && s.from && !s.show) { const m = parse(s.pos), mv = soloMoves(m, s.from), foes = Object.keys(m).filter(x => m[x].c === 'b'); let want = foes.length ? mv.filter(x => m[x]) : mv;
    if (l.id === 'king') want = mv.filter(x => !Object.keys(m).some(f => m[f].c === 'b' && (() => { const k = { ...m }; k[x] = k[s.from]; delete k[s.from]; return soloMoves(k, f).includes(x) })()));
    if ([...want].sort() + '' !== [...s.targets].sort() + '') fail(id, 'цели', want.sort() + '', '≠', s.targets.sort() + '') }
  if (s.k === 'quiz') { if (s.opts.filter(o => o.ok).length !== 1) fail(id, 'ответов'); if (s.fen) new Chess(s.fen) }
  if (s.hero && s.fen) { const p = new Chess(s.fen).get(s.hero); if (p?.type !== 'p' || p.color !== 'w') fail(id, 'нет Пипа на', s.hero) }
  if (s.shade && new Chess(s.fen).get(s.shade)) fail(id, 'клетка тени занята');
  for (const x of [s.ok, ...Object.values(s.wrong || {})]) if (x && !(x[0] && x[1])) fail(id, 'нет перевода');
  if (s.k === 'move') { let c = new Chess(s.fen); if (s.first) { const r = c.move(s.first); if (r.san !== s.first) fail(id, 'запись хода', r.san); if (!c.moves({ verbose: true }).some(m => m.isEnPassant())) fail(id, 'тени нет') } const mv = c.moves({ verbose: true });
    const good = mv.filter(m => s.goal === 'mate' ? m.san.endsWith('#') : s.goal === 'check' ? /[+#]$/.test(m.san) : s.goal === 'any' ? true : s.goal.includes(m.san));
    if (!good.length) fail(id, 'нет решения', mv.map(m => m.san).join(' ')); console.log('  ', id, String(s.goal).padEnd(10), good.map(m => m.san).join(' '));
    for (const w in s.wrong || {}) if (w !== '*' && !mv.some(m => m.san === w)) fail(id, 'нет хода', w);
    if (s.line) { c.move(good[0].san); for (const x of s.line) { const san = Array.isArray(x) ? x[0] : x; try { c.move(san) } catch { fail(id, 'линия', san, c.moves() + '') } } }
    if (s.punish) for (const p of ['Q', 'R', 'B']) { const d = new Chess(s.fen); d.move('f8=' + p); try { d.move(s.punish); if (!d.isCheckmate()) fail(id, p, 'не мат') } catch { fail(id, p, 'нет', s.punish, d.moves() + '') } } } });
// задачи из роликов: адреса разные, позиция та же, что в уроке
if (new Set(CLIPS.map(c => c.end.to)).size !== CLIPS.length || CLIPS.some(c => !c.title[1] || !c.about[1] || !c.end.h[1] || !c.end.p[1] || !c.end.share[1])) fail('ролики');
for (const c of CLIPS) if (!LEVELS.some(l => l.lessons.some(x => x.steps.includes(c.steps[0]) && x.end === c.end))) fail(c.id, 'нет такого урока');
{ const t = new Chess('8/1R4p1/5k1p/5B1P/1p3KPB/5P2/brn5/8 b - - 2 48'); if (t.moves() + '' !== 'g5+') fail('у чёрных не один ход', t.moves() + ''); t.move('g5+'); if (t.moves().length !== 4 || t.moves().filter(m => m.endsWith('#')).length !== 1) fail('ходы белых', t.moves() + '') }
{ const t = new Chess('4k3/8/8/3p4/8/Q7/8/4K3 w - - 0 1'); t.move('Qd6'); if (!t.get('d5')) fail('ферзь снял пешку') }
{ const t = new Chess('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1'); for (const m of ['d5', 'Ke2', 'Ke7']) t.move(m); if (t.fen().split(' ')[0] !== '8/4k3/8/3pP3/8/8/4K3/8' || t.moves().some(m => m.startsWith('exd'))) fail('тень жива через ход') }
{ const t = new Chess('rnbqk1nr/pppp1ppp/8/4p3/1bP5/3P4/PP2PPPP/RNBQKBNR w KQkq - 0 1'); if (!t.isCheck()) fail('шаха нет') }
{ const t = new Chess('7k/5Q2/8/6K1/8/8/8/8 b - - 0 1'); if (!t.isStalemate()) fail('не пат') }
{ const t = new Chess('r3k2r/pppp1ppp/8/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1'); if (!t.isCheck()) fail('рокировка: шаха нет') }
{ const t = new Chess('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1'); t.move('Qc7'); if (!t.isStalemate()) fail('Qc7 не пат') }
{ const t = new Chess('6k1/5ppp/8/8/7b/8/4PrPP/4K3 w - - 0 1'); if (t.moves().includes('Kxf2')) fail('ладья не защищена') }
console.log(`шагов ${n}, ошибок ${bad}`); process.exit(bad ? 1 : 0);
