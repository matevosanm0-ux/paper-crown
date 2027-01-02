import { Chess } from '../app/chess.js'; import { LEVELS, CLIPS } from '../app/lessons.js'; import { parse, soloMoves, shortest } from '../app/solo.js';
import { DAILY } from '../app/puzzles.js'; import { mate, targets, prize, hint, chased, meal } from '../app/coach.js'; import { drills } from '../app/drill.js'; import { merge, chain } from '../app/save.js';
const ALLID = LEVELS.flatMap(l => l.lessons.map(x => x.id)); let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('✗', ...a) };
function bfs(map, hero, stars) { // минимум ходов
  const foes = Object.keys(map).filter(s => map[s].c === 'b'); let q = [[map, hero, new Set([...stars, ...foes]), 0]], seen = new Set();
  while (q.length) { const [m, h, left, d] = q.shift(); if (!left.size) return d; if (d > 7) return 99;
    for (const t of soloMoves(m, h)) { const L = new Set(left); L.delete(t); const k = t + [...L].sort(); if (seen.has(k)) continue; seen.add(k); const mm = { ...m }; mm[t] = m[h]; delete mm[h]; q.push([mm, t, L, d + 1]) } } return 99 }
const GAME = c => ['chase', 'feast'].includes(c.steps[0].k), OWN = CLIPS.filter(c => !GAME(c) && !LEVELS.some(l => l.lessons.some(x => x.steps.includes(c.steps[0])))); // задачи из роликов, которых нет в уроках
for (const lv of [...LEVELS, { lessons: OWN }]) for (const l of lv.lessons) l.steps.forEach((s, i) => { n++; const id = `${l.id}#${i} ${s.k}`;
  if (!s.text?.[0] || !s.text?.[1]) fail(id, 'нет текста');
  if (s.k === 'collect') { const b = bfs(parse(s.pos), s.hero, s.stars); if (b !== s.max) fail(id, 'минимум', b, 'заявлено', s.max) }
  if (s.k === 'tap' && s.from && !s.show) { const m = parse(s.pos), mv = soloMoves(m, s.from), foes = Object.keys(m).filter(x => m[x].c === 'b'); let want = foes.length ? mv.filter(x => m[x]) : mv;
    if (l.id === 'king') want = mv.filter(x => !Object.keys(m).some(f => m[f].c === 'b' && (() => { const k = { ...m }; k[x] = k[s.from]; delete k[s.from]; return soloMoves(k, f).includes(x) })()));
    if ([...want].sort() + '' !== [...s.targets].sort() + '') fail(id, 'цели', want.sort() + '', '≠', s.targets.sort() + '') }
  if (s.k === 'quiz') { if (s.opts.filter(o => o.ok).length !== 1) fail(id, 'ответов'); if (s.fen) new Chess(s.fen) }
  if (s.hero && s.fen) { const p = new Chess(s.fen).get(s.hero); if (p?.type !== 'p' || p.color !== 'w') fail(id, 'нет Пипа на', s.hero) }
  if (s.shade && new Chess(s.fen).get(s.shade)) fail(id, 'клетка тени занята');
  for (const x of [s.ok, ...Object.values(s.wrong || {}), ...(s.then ? [s.then.cap, s.then.text, ...Object.values(s.then.wrong)] : [])]) if (x && !(x[0] && x[1])) fail(id, 'нет перевода');
  if (s.k === 'move') { let c = new Chess(s.fen); if (s.first) { const r = c.move(s.first); if (r.san !== s.first) fail(id, 'запись хода', r.san); if (!c.moves({ verbose: true }).some(m => m.isEnPassant())) fail(id, 'тени нет') } const mv = c.moves({ verbose: true });
    const good = mv.filter(m => s.goal === 'mate' ? m.san.endsWith('#') : s.goal === 'check' ? /[+#]$/.test(m.san) : s.goal === 'any' ? true : s.goal.includes(m.san));
    if (!good.length) fail(id, 'нет решения', mv.map(m => m.san).join(' ')); console.log('  ', id, String(s.goal).padEnd(10), good.map(m => m.san).join(' '));
    for (const w in s.wrong || {}) if (w !== '*' && !mv.some(m => m.san === w)) fail(id, 'нет хода', w);
    if (s.then) { const d = new Chess(s.fen); d.move(good[0].san); if (d.moves().length !== 1 || d.moves()[0] !== s.line[0]) fail(id, 'ответ не единственный', d.moves() + ''); d.move(s.line[0]); const m2 = d.moves();
      if (m2.filter(m => m.endsWith('#')) + '' !== s.line[1] + '') fail(id, 'второй ход', m2 + ''); for (const w in s.then.wrong) if (w !== '*' && !m2.includes(w)) fail(id, 'нет хода', w); d.move(s.line[1][0]); if (mate(d).cut.length) fail(id, 'королю есть куда идти') }
    if (s.line) { c.move(good[0].san); for (const x of s.line) { const san = Array.isArray(x) ? x[0] : x; try { c.move(san) } catch { fail(id, 'линия', san, c.moves() + '') } } }
    if (s.punish) for (const p of ['Q', 'R', 'B']) { const d = new Chess(s.fen); d.move('f8=' + p); try { d.move(s.punish); if (!d.isCheckmate()) fail(id, p, 'не мат') } catch { fail(id, p, 'нет', s.punish, d.moves() + '') } } } });
// задачи из роликов: адреса разные, позиция та же, что в уроке
if (new Set(CLIPS.map(c => c.end.to)).size !== CLIPS.length || CLIPS.some(c => !c.title[1] || !c.about[1] || !c.end.h[1] || !c.end.p[1] || !c.end.share[1])) fail('ролики');
for (const c of CLIPS) if (!GAME(c) && !OWN.includes(c) && !LEVELS.some(l => l.lessons.some(x => x.steps.includes(c.steps[0]) && x.end === c.end))) fail(c.id, 'конец не тот, что в уроке');
if (CLIPS.some(c => ALLID.includes(c.id) && !LEVELS.some(l => l.lessons.some(x => x.id === c.id && x.steps.includes(c.steps[0]))))) fail('ролик занял имя урока');
// погоня: куда бы ни побежал король, верный шах есть всегда, а любое взятие ладьи — пат; подсказки понятные
for (const s of CLIPS.flatMap(c => c.steps).filter(s => s.k === 'chase')) { for (const x of ['text', 'ok', 'quiet', 'far']) if (!s[x]?.[0] || !s[x][1]) fail('погоня', x);
  const king = c => c.board().flat().find(p => p?.type === 'k' && p.color === 'b').square, seen = new Set(), q = [s.fen]; let pats = 0; n++;
  while (q.length) { const f = q.pop(), c = new Chess(f), key = f.split(' ')[0]; if (seen.has(key)) continue; seen.add(key); const k = king(c), to = chased(k), mv = c.moves({ verbose: true }); if (mv.some(m => m.piece !== 'r')) fail('погоня', k, 'ходит не только ладья');
    for (const t of to) { const m = mv.find(m => m.to === t && m.san.endsWith('+')); if (!m) { fail('погоня', k, 'нет шаха', t); continue } hint(m); c.move(m.san); let run = 0;
      for (const r of c.moves({ verbose: true })) { c.move(r.san); if (r.captured) { if (r.captured !== 'r' || !c.isStalemate()) fail('погоня', k, t, r.san, 'не пат'); pats++ } else { if (r.piece !== 'k') fail('погоня', k, t, r.san, 'закрылся'); run++; q.push(c.fen()) } c.undo() }
      if (t === 'b6' && run < 2) fail('погоня', 'a6: королю некуда'); c.undo() } }
  if (seen.size < 15) fail('погоня', 'мало позиций', seen.size); console.log(`   погоня: позиций ${seen.size}, патов ${pats}`) }
// голодная ладья: после любого шаха, где ладью не бьют, у чёрных один ответ королём; подсказка из любой позиции ведёт к десерту и съедает всё, что ещё можно
for (const s of CLIPS.flatMap(c => c.steps).filter(s => s.k === 'feast')) { n++; for (const x of [s.text, s.ok, s.best, s.quiet, s.lost, s.early, ...Object.values(s.tips).flat()]) if (!x?.[0] || !x[1]) fail('обед', 'текст', x);
  const king = c => c.board().flat().find(p => p?.type === 'k' && p.color === 'b').square, seen = new Map(), q = [[s.fen, s.from]], ends = new Set(); let lost = 0, quiet = 0; if (new Chess(s.fen).get(s.from)?.type !== 'r') fail('обед', 'ладьи нет на', s.from);
  while (q.length) { const [f, r] = q.pop(), c = new Chess(f), key = f.split(' ')[0]; if (seen.has(key)) continue; seen.set(key, [f, r]);
    for (const m of c.moves({ square: r, verbose: true })) { c.move(m.san); const all = c.moves({ verbose: true }), bite = all.filter(x => x.captured && x.to === m.to); if (m.captured === 'q') ends.add(key); else if (!c.isCheck()) quiet++; else if (bite.length) lost++; else if (all.length !== 1 || all[0].piece !== 'k' || all[0].captured) fail('обед', key, m.san, 'ответов', all.map(x => x.san) + ''); else { c.move(all[0].san); q.push([c.fen(), m.to]); c.undo() } c.undo() } }
  const most = new Set(); for (const [f, r0] of seen.values()) { const c = new Chess(f); let r = r0, k = 0, food = ['g7', 'f7', 'b7', 'a7'].filter(x => c.get(x)?.color === 'b').length, ate = 0, over = false;
    for (; k < 12 && !over; k++) { const to = meal(c, r), m = c.moves({ square: r, verbose: true }).find(m => m.to === to); if (!m) { fail('обед', f, 'подсказка', r, to); break } hint(m, true); c.move(m.san); r = to; if (m.captured) ate++; over = m.captured === 'q'; if (over) break; const a = c.moves({ verbose: true }); if (!c.isCheck() || a.length !== 1) { fail('обед', f, 'плохая подсказка', m.san); break } c.move(a[0].san) }
    if (!over || ate !== food + 1) fail('обед', f, 'подсказки съели', ate, 'из', food + 1); if (f === s.fen) most.add(ate) }
  if (seen.size < 30 || !ends.size || ![...most].every(x => x === s.real + 1)) fail('обед', 'позиций', seen.size, 'лучший', [...most] + ''); console.log(`   обед: позиций ${seen.size}, ходов без шаха ${quiet}, ладью съедают ${lost}, десерт из ${ends.size} позиций, лучший обед ${[...most]}`) }
{ const t = new Chess('8/1R4p1/5k1p/5B1P/1p3KPB/5P2/brn5/8 b - - 2 48'); if (t.moves() + '' !== 'g5+') fail('у чёрных не один ход', t.moves() + ''); t.move('g5+'); if (t.moves().length !== 4 || t.moves().filter(m => m.endsWith('#')).length !== 1) fail('ходы белых', t.moves() + '') }
{ const t = new Chess('4k3/8/8/3p4/8/Q7/8/4K3 w - - 0 1'); t.move('Qd6'); if (!t.get('d5')) fail('ферзь снял пешку') }
{ const t = new Chess('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1'); for (const m of ['d5', 'Ke2', 'Ke7']) t.move(m); if (t.fen().split(' ')[0] !== '8/4k3/8/3pP3/8/8/4K3/8' || t.moves().some(m => m.startsWith('exd'))) fail('тень жива через ход') }
{ const t = new Chess('rnbqk1nr/pppp1ppp/8/4p3/1bP5/3P4/PP2PPPP/RNBQKBNR w KQkq - 0 1'); if (!t.isCheck()) fail('шаха нет') }
{ const t = new Chess('7k/5Q2/8/6K1/8/8/8/8 b - - 0 1'); if (!t.isStalemate()) fail('не пат') }
{ const t = new Chess('r3k2r/pppp1ppp/8/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1'); if (!t.isCheck()) fail('рокировка: шаха нет') }
{ const t = new Chess('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1'); t.move('Qc7'); if (!t.isStalemate()) fail('Qc7 не пат') }
{ const t = new Chess('6k1/5ppp/8/8/7b/8/4PrPP/4K3 w - - 0 1'); if (t.moves().includes('Kxf2')) fail('ладья не защищена') }
// слова тренера: у каждой задачи дня и у каждого мата из уроков есть понятное объяснение на двух языках
const fit = (id, x) => { if (!x?.[0] || !x[1] || /undefined|null|NaN/.test(x.join())) fail(id, 'объяснение', x) };
let tasks = 0; for (const set of DAILY) for (const [id, fen, line, , theme] of set) { const c = new Chess(fen); let hits = [], hero, won; tasks++;
  line.split(' ').forEach((x, k) => { if (k % 2) { const m = c.moves({ verbose: true }).find(m => m.from + m.to + (m.promotion || '') === x); fit(id, hint(m)); fit(id, hint(m, true)) } const m = c.move({ from: x.slice(0, 2), to: x.slice(2, 4), promotion: x[4] }); if (k === 1) { hits = targets(c, m.to); hero = x[4] || m.piece } won = m.captured });
  if (theme.startsWith('mate') !== c.isCheckmate()) fail(id, 'тема', theme); fit(id, c.isCheckmate() ? mate(c).text : prize(id, theme, hero, hits, won)) }
for (const l of [...LEVELS.flatMap(x => x.lessons), ...OWN]) for (const s of l.steps) if (s.k === 'move') { const c = new Chess(s.fen); if (s.first) c.move(s.first); for (const m of c.moves({ verbose: true })) if (m.san.endsWith('#')) { const d = new Chess(c.fen()); d.move(m.san); fit(l.id, mate(d).text) } }
// разминка: на год вперёд для любого набора фигур решается ровно за обещанное число ходов
let warm = 0; for (const K of ['', 'p', 'pr', 'prb', 'prbq', 'prbqn', 'rb', 'n', 'bn']) for (let d = 0; d < 365; d++) { const day = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10), D = drills(day, [...K]); warm += D.length; if (D.length !== 3) fail(day, K, 'заданий', D.length);
  for (const s of D) { const foes = Object.keys(s.map).filter(k => s.map[k].c === 'b'), r = shortest(s.map, s.hero, [...s.stars, ...foes]); if (r?.len !== s.max || s.stars.some(x => s.map[x]) || (K && !K.includes(s.who))) fail('разминка', day, K, r?.len, s.max); fit('разминка', s.text) } }
// прогресс с двух устройств
const eq = (a, b, t) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail('сохранение', t, JSON.stringify(a), JSON.stringify(b)) }, D0 = '2026-12-30', D1 = '2026-12-31', D2 = '2027-01-01', all3 = [true, true, true];
eq(chain({ n: 3, last: D1 }, { n: 1, last: D2 }), { n: 4, last: D2 }, 'серии касаются'); eq(chain({ n: 1, last: D2 }, { n: 3, last: D1 }), { n: 4, last: D2 }, 'порядок не важен'); eq(chain({ n: 5, last: D0 }, { n: 1, last: D2 }), { n: 1, last: D2 }, 'пропущен день'); eq(chain({ n: 2, last: D2 }, { n: 4, last: D2 }), { n: 4, last: D2 }, 'одна дата'); eq(chain({ n: 0, last: '' }, { n: 2, last: D1 }), { n: 2, last: D1 }, 'пустое устройство');
{ const a = { done: { pawn: 3 }, plus: 3, days: {}, warm: { [D1]: { k: 'p', r: all3 } }, streak: { n: 1, last: D1 }, wins: {}, from: 'rook' }, b = { done: { pawn: 1, rook: 2 }, days: { [D0]: all3, [D1]: [true, null, null] }, streak: { n: 2, last: D1 }, wins: { 1: 2 } }, m = merge(a, b, x => ['pawn', 'rook'].indexOf(x));
  eq([m.done, m.plus, m.streak, m.wins, m.from, Object.keys(m.days)], [{ pawn: 3, rook: 2 }, 7, { n: 2, last: D1 }, { 1: 2 }, 'rook', [D0, D1]], 'сложение'); eq(merge(m, m).plus, 7, 'повтор ничего не добавляет'); eq(merge(m, JSON.parse(JSON.stringify(m))).done, m.done, 'повтор') }
console.log(`задач дня ${tasks}, заданий разминки ${warm}`);
console.log(`шагов ${n}, ошибок ${bad}`); process.exit(bad ? 1 : 0);
