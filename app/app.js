import { Chess } from './chess.js';
import { pieceSVG, ghostSVG } from './pieces.js';
import { parse, soloMoves } from './solo.js';
import { Board } from './board.js';
import { LEVELS, CLIPS, SOON } from './lessons.js';
import { DAILY } from './puzzles.js';

/* ---------- данные и язык ---------- */
const KEY = 'pip.v1', $ = (s, e = document) => e.querySelector(s), app = $('#app');
let S = { done: {}, streak: { n: 0, last: '' }, days: {}, wins: {}, lang: '', sound: true, game: null };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
const tg = () => window.Telegram?.WebApp;
const save = () => { const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch {} try { if (tg()?.isVersionAtLeast?.('6.9')) tg().CloudStorage.setItem('pip', JSON.stringify({ ...S, game: null, days: Object.fromEntries(Object.entries(S.days).slice(-10)) })); } catch {} };
if (!S.lang) S.lang = /^(ru|uk|be|kk)/.test(navigator.language || '') ? 'ru' : 'en';
const T = a => (Array.isArray(a) ? a[S.lang === 'ru' ? 1 : 0] : a);
const U = {
  path: ['Path', 'Путь'], daily: ['Daily', 'Задача дня'], play: ['Play', 'Партия'], videos: ['Videos', 'Видео'], soon: ['Coming soon', 'Скоро'], go: ['Continue', 'Дальше'], start: ['Start', 'Начать'], next: ['Next', 'Дальше'],
  hint: ['Hint', 'Подсказка'], close: ['Close', 'Закрыть'], again: ['Try again', 'Ещё раз'], rewind: ['Rewind', 'Отмотать назад'], undo: ['Undo', 'Вернуть ход'], fresh: ['New game', 'Новая партия'],
  goal: ['The crown is up there. Eight ranks, one small pawn.', 'Корона там, наверху. Восемь горизонталей и одна маленькая пешка.'],
  moves: ["That's too many moves. From the start!", 'Слишком много ходов. Давай сначала!'], who: ['Who does Pip become?', 'Кем станет Пип?'], whoAny: ['Who does the pawn become?', 'Кем станет пешка?'],
  notmate: ['Good try, but the king gets away. Look again.', 'Почти, но король ускользает. Посмотри ещё раз.'], nope: ['Not this one. Look again.', 'Не этот ход. Посмотри ещё раз.'], notap: ['Not this square.', 'Не эта клетка.'],
  white: ['White', 'Белыми'], black: ['Black', 'Чёрными'], share: ['Challenge a friend', 'Бросить вызов другу'], copied: ['Copied. Send it to a friend.', 'Скопировано. Отправь другу.'], map: ['To the path', 'На путь'],
};
const u = k => T(U[k]);
const PRAISE = [['Yes!', 'Да!'], ['Beautiful!', 'Красиво!'], ['Exactly!', 'Точно!'], ['Great move!', 'Отличный ход!'], ['Sharp!', 'Глаз-алмаз!']];
const plur = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
const ALL = LEVELS.flatMap(l => l.lessons.map(x => ({ ...x, lv: l })));
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNo = Math.round((Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - Date.UTC(2026, 11, 29)) / 864e5) + 1;
const streak = () => { const y = new Date(); y.setDate(y.getDate() - 1); return S.streak.last === day() || S.streak.last === day(y) ? S.streak.n : 0; };
const bump = () => { if (S.streak.last !== day()) { S.streak = { n: streak() + 1, last: day() }; } save(); };

/* ---------- звук и вибрация ---------- */
let ac; const tone = (f, t, d, type = 'triangle', g = .16, to) => { const o = ac.createOscillator(), v = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); v.gain.setValueAtTime(g, n); v.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(v).connect(ac.destination); o.start(n); o.stop(n + d); };
const SND = { move: () => { tone(260, 0, .07, 'triangle', .3, 150); tone(900, 0, .025, 'square', .04); }, take: () => { tone(200, 0, .12, 'sawtooth', .12, 70); tone(520, .02, .06, 'triangle', .2, 200); }, star: () => { tone(880, 0, .12); tone(1320, .07, .18); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .22)), bad: () => { tone(220, 0, .18, 'triangle', .2, 160); tone(165, .14, .28, 'triangle', .2, 110); }, win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .09, .4, 'triangle', .18)), shade: () => { tone(587, 0, .7, 'sine', .16); tone(1175, .09, .5, 'sine', .05); } };
const HAP = { move: ['impact', 'light'], take: ['impact', 'medium'], star: ['impact', 'light'], good: ['notification', 'success'], bad: ['notification', 'error'], win: ['notification', 'success'], shade: ['impact', 'soft'] };
function snd(k) { try { const [a, b] = HAP[k]; tg()?.HapticFeedback?.[a + 'Occurred'](b); } catch {} if (!S.sound || navigator.userActivation?.hasBeenActive === false) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); SND[k](); } catch {} }

/* ---------- мелочи ---------- */
const ico = {
  star: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.5-9 8.3 2.5 12L20 29.6 9.5 35.800l2.5-12-9-8.300L15 14z" fill="#ffd02e" stroke="#1c1a38" stroke-width="2.6" stroke-linejoin="round"/></svg>',
  fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 2-5 3-7 1 1 1.5 2 1.5 3C12 8 13 5 13 1z" fill="#ff7a45"/><path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffd02e"/></svg>',
  x: '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 4l14 14M18 4L4 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
  on: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15.5 8.500a5 5 0 0 1 0 7M18 6a9 9 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  off: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  film: '<svg class="pc" viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="4" width="28" height="32" rx="8" fill="#e8476a" stroke="#1c1a38" stroke-width="2.6"/><path d="M16 13.500v13l11-6.500z" fill="#fffaf0" stroke="#1c1a38" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  crown: '<svg viewBox="26 -6 48 36" aria-hidden="true"><path d="M33 22L29 3l12 9 9-13 9 13 12-9-4 19q-17 6-34 0z" fill="#ffd02e" stroke="#1c1a38" stroke-width="2.6" stroke-linejoin="round"/></svg>',
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PIP = (mood, o = {}) => pieceSVG('p', 'w', { mood, crown: true, ...o });
const who = (w, mood) => (w === 'gh' ? ghostSVG({ light: true, mood }) : w === 'p' ? PIP(mood) : pieceSVG(w, 'w', { mood }));
function toast(t) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); app.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); }
const BOT = 'https://t.me/PaperCrownChessBot';
async function share(text, to) { const url = BOT + '?startapp' + (to ? '=' + to : ''); if (tg()?.openTelegramLink && url) return tg().openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text)); try { await navigator.clipboard.writeText(text + (url ? '\n' + url : '')); toast(u('copied')); } catch { toast(text); } }
const openUrl = x => { if (tg()?.openLink) tg().openLink(x); else open(x, '_blank', 'noopener'); };
const bmap = c => { const m = {}; for (const r of c.board()) for (const p of r) if (p) m[p.square] = { t: p.type, c: p.color }; return m; };
const passing = c => c.moves({ verbose: true }).find(m => m.isEnPassant())?.to; // клетка с тенью, если её сейчас можно поймать
const hitOf = m => (m.isEnPassant() ? m.to[0] + m.from[1] : null);           // при взятии на проходе пешка стоит не там, куда идёт ход
const kingOf = (c, col) => Object.entries(bmap(c)).find(([, p]) => p.t === 'k' && p.c === col)[0];

/* ---------- общий каркас ---------- */
let tab = 'path', acts = {};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) acts[b.dataset.a]?.(b.dataset.v, b); });
const nextLesson = () => ALL.find(l => !S.done[l.id]) || ALL.at(-1);
const top = () => `<div class="top"><div title="${T(['Days in a row', 'Дней подряд'])}">${ico.fire}<span>${streak()}</span></div><div>${ico.star}<span>${Object.values(S.done).reduce((a, b) => a + b, 0)}</span></div><span class="gap"></span><button class="ib" data-a="sound" aria-label="${T(['Sound', 'Звук'])}" aria-pressed="${S.sound}">${S.sound ? ico.on : ico.off}</button><button class="ib" data-a="lang" aria-label="${T(['Русский язык', 'English language'])}">${S.lang === 'ru' ? 'EN' : 'РУ'}</button></div>`;
const tabs = () => `<nav class="tabs">${[['path', PIP('smile')], ['daily', pieceSVG('n', 'w', { mood: 'joy' })], ['play', pieceSVG('k', 'b', { mood: 'smug' })], ['videos', ico.film]].map(([k, i]) => `<button data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}${u(k)}</button>`).join('')}</nav>`;
const base = { tab: v => go(v), lang: () => { S.lang = S.lang === 'ru' ? 'en' : 'ru'; save(); sides(); go(tab); }, sound: () => { S.sound = !S.sound; save(); snd('star'); go(tab); } };
function go(v) { tab = v; document.documentElement.lang = S.lang; try { tg()?.BackButton?.hide(); history.replaceState(null, '', '#' + v); } catch {} ({ path, daily, play, videos }[v] || path)(); }
function shell(html, a) { acts = { ...base, ...a }; app.innerHTML = top() + html + tabs(); }
function sides() { $('#sa').innerHTML = pieceSVG('k', 'w', { mood: 'smile', look: [1, 0] }); $('#sb').innerHTML = pieceSVG('q', 'b', { mood: 'smug', look: [-1, 0] }); }

/* ---------- путь ---------- */
function icon(l, done, cur) { if (cur) return PIP('joy'); if (l.icon === 'gh') return ghostSVG({ mood: done && 'joy' }); if (l.id === 'value') return pieceSVG('k', 'b', { mood: 'angry' }); if (l.icon === 'p') return PIP(done ? 'joy' : 'smile'); if (l.icon === 'boss') return PIP('worry'); return pieceSVG(l.icon, 'w', { mood: done ? 'joy' : 'smile' }); }
function path() {
  const nx = nextLesson(), full = !!S.done[nx.id], order = [7, 6, 5, 4, 0, 1, 2, 3]; // змейка снизу вверх: нижний ряд вправо, верхний влево
  const lv = LEVELS.map(L => { const n = L.lessons.filter(l => S.done[l.id]).length, prize = `opacity:${n === L.lessons.length ? 1 : .35}"`; // награда стоит на восьмой клетке, а если она занята уроком, то в заголовке
    return `<section class="lv"><header><b>${L.id}</b><div><h2>${T(L.name)}</h2><small>${n} / ${L.lessons.length}</small></div>${L.lessons[7] ? ico.crown.replace('<svg', `<svg style="${prize}`) : ''}</header><div class="gr">${order.map((i, k) => { const x = L.lessons[i], cell = ((k >> 2) + k) % 2 ? 'd' : 'l'; if (!x) return `<div class="${cell}">${ico.crown.replace('<svg', `<svg class="pc" style="width:62%;${prize}`)}<span>${n === L.lessons.length ? T(['Done!', 'Пройдено!']) : T(['Reward', 'Награда'])}</span></div>`;
      const cur = !full && x.id === nx.id; return `<button class="${x.icon === 'boss' ? 'boss' : cell}${cur ? ' cur' : ''}" data-a="open" data-v="${x.id}">${icon(x, S.done[x.id], cur)}<span>${T(x.name)}</span>${S.done[x.id] ? `<em>${ico.star.repeat(S.done[x.id])}</em>` : ''}</button>`; }).join('')}</div></section>`; });
  const soon = SOON.map(L => `<section class="lv soon"><header><b>${L.id}</b><div><h2>${T(L.name)}</h2><small>${u('soon')}</small></div></header><div class="gr">${[...L.row].map((t, i) => `<div class="${i % 2 ? 'd' : 'l'}">${pieceSVG(t, 'w', { mood: 'sleep' })}</div>`).join('')}</div></section>`);
  shell(`<main style="display:grid;grid-template-rows:minmax(0,1fr) auto"><div class="map"><div class="crown">${ico.crown}<h1>${T(['The eighth rank', 'Восьмая горизонталь'])}</h1><p>${u('goal')}</p></div>${[...lv, ...soon].reverse().join('')}</div><div class="cta">${full ? `<button class="big" data-a="tab" data-v="daily">${T(["Today's puzzles", 'Решать задачи дня'])}</button>` : `<button class="big" data-a="open" data-v="${nx.id}">${S.done.pawn ? u('go') : u('start')}: ${T(nx.title)}</button>`}</div></main>`, { open: id => lesson(ALL.find(l => l.id === id)) });
  const m = $('.map'), c = $('.cur', m); m.scrollTop = m.scrollHeight; if (full) m.scrollTop = $('.lv:not(.soon)', m).offsetTop - 90; else if (c && nx.lv.id > 1) m.scrollTop = c.offsetTop - m.clientHeight * .55;
}

/* ---------- прохождение шагов ---------- */
let at = null; // открытый урок: { id, i, miss }
function lesson(l, from) { at = { id: l.id, i: from?.i || 0, miss: from?.miss || 0 }; run({ at, steps: l.steps, title: T(l.title), exit: () => { at = null; go(l.n ? 'videos' : 'path'); }, done: miss => { at = null; const st = miss === 0 ? 3 : miss < 3 ? 2 : 1; S.done[l.id] = Math.max(S.done[l.id] || 0, st); bump(); finish(l, st); } }); }
function finish(l, st) {
  const nx = nextLesson(), E = l.end, more = !S.done[nx.id], zero = !S.done.pawn; snd('win'); acts = { next: () => lesson(nx), map: () => go('path'), share: () => share(T(E.share), E.to) };
  app.innerHTML = `<div class="end" style="grid-row:1/-1">${l.id === 'pip' ? pieceSVG('n', 'w', { mood: 'joy', crown: true }) : who(E || l.icon === 'boss' ? 'p' : l.icon, 'joy')}<div class="stars">${[0, 1, 2].map(i => `<span class="${i < st ? '' : 'off'}">${ico.star}</span>`).join('')}</div><h1>${E ? T(E.h) : T(['Lesson complete', 'Урок пройден'])}</h1><p>${E ? T(E.p) : `${T(l.title)}. ${T(['Day streak:', 'Дней подряд:'])} ${streak()}`}</p><div>${more ? `<button class="big" data-a="next">${E && zero ? T(['Learn from zero', 'Учиться с нуля']) : T(nx.title)}</button>` : ''}${E ? `<button class="${more ? 'soft' : 'big'}" data-a="share">${u('share')}</button>` : ''}<button class="soft" data-a="map">${u('map')}</button></div></div>`;
}
function run({ steps, exit, done, at }) {
  let i = at?.i || 0, miss = at?.miss || 0, B = null; const quit = () => exit();
  try { const bb = tg()?.BackButton; if (bb) { bb.show(); bb.offClick(run.back); run.back = quit; bb.onClick(quit); } } catch {}
  const next = () => { if (++i >= steps.length) done(miss); else step(); };
  const err = () => { miss++; snd('bad'); };
  const frame = (inner) => { app.innerHTML = `<div class="run"><div class="bar"><button class="ib" data-a="quit" aria-label="${u('close')}">${ico.x}</button><div class="tr"><i style="width:${(i / steps.length) * 100}%"></i></div><button class="ib" data-a="sound" aria-label="${T(['Sound', 'Звук'])}">${S.sound ? ico.on : ico.off}</button></div>${inner}</div>`; };
  const com = { quit, next, sound: (_, b) => { S.sound = !S.sound; save(); b.innerHTML = S.sound ? ico.on : ico.off; } };
  const talk = (p, mood, t) => `<div class="talk">${who(p, mood)}<div class="bub" aria-live="polite">${esc(t)}</div></div>`;
  const setTalk = (p, mood, t) => { const e = $('.talk'); if (e) e.outerHTML = talk(p, mood, t); };
  const foot = h => { const f = $('.foot,.fb'); f.outerHTML = `<div class="foot">${h || ''}</div>`; };
  function good(txt, p = 'p') { snd('good'); if (B) B.locked = true; const tk = $('.talk>.pc'); if (tk) tk.outerHTML = who(p, 'joy'); $('.tr i').style.width = ((i + 1) / steps.length) * 100 + '%'; const h = T(PRAISE[(i + miss) % PRAISE.length]); $('.foot,.fb').outerHTML = `<div class="fb" role="status"><div>${who(p, 'joy')}<div><h2>${h}</h2>${txt ? `<p>${esc(txt)}</p>` : ''}</div></div><button class="big" data-a="next">${u('next')}</button></div>`; $('.fb .big').focus({ preventScroll: true }); }
  function wrong(txt, again) { $('.foot,.fb').outerHTML = `<div class="fb no" role="status"><div>${PIP('sad')}<div><h2>${T(['Oh no', 'Ой'])}</h2><p>${esc(txt)}</p></div></div><button class="big" data-a="again">${u('rewind')}</button></div>`; acts.again = again; }

  function step() {
    const s = steps[i]; B = null; acts = { ...com }; if (at) { at.i = i; at.miss = miss; }
    ({ say: doSay, collect: doCollect, tap: doTap, quiz: doQuiz, move: doMove, line: doLine })[s.k](s);
  }
  function doSay(s) { frame(`<div class="scene" style="grid-row:2/4"><div class="bub">${esc(T(s.text))}</div><div class="floor">${who(s.who, s.mood)}</div></div><div class="foot" style="background:var(--deep)"><button class="big" data-a="next">${u('next')}</button></div>`); if (i) snd('star'); }
  const stage = (s, p = 'p', mood = 'smile') => frame(talk(p, mood, T(s.text)) + '<div class="mid"><div id="bd"></div></div><div class="foot"></div>');
  const hintBtn = f => { foot(`<div class="row"><button class="soft" data-a="hint">${u('hint')}</button></div>`); acts.hint = f; };

  function doCollect(s) {
    const hero0 = parse(s.pos)[s.hero], w = hero0.t; stage(s, w); let map, hero, left, n;
    B = new Board($('#bd'), { lang: S.lang, sticky: true, legal: x => (x === hero ? soloMoves(map, hero) : []), onMove: act });
    const reset = () => { map = parse(s.pos); hero = s.hero; n = 0; left = new Set([...s.stars, ...Object.keys(map).filter(k => map[k].c === 'b')]); if (w === 'p') map[hero].o = { crown: true }; B.set(map); B.stars = new Set(s.stars); B.mark({}); B.locked = false; B.select(hero); };
    const solve = () => { let q = [[map, hero, left, null]]; const seen = new Set(); while (q.length) { const [m, h, L, f] = q.shift(); if (!L.size) return f; for (const t of soloMoves(m, h)) { const l = new Set(L); l.delete(t); const k = t + [...l].sort(); if (seen.has(k)) continue; seen.add(k); const mm = { ...m }; mm[t] = m[h]; delete mm[h]; q.push([mm, t, l, f || t]); } } return null; };
    async function act(f, t, drag) { const hit = left.has(t), foe = !!map[t]; map[t] = map[f]; delete map[f]; hero = t; n++; left.delete(t); B.locked = true; snd(foe ? 'take' : hit ? 'star' : 'move'); await B.play(f, t, { instant: drag });
      if (!left.size) { B.mood(t, { mood: 'joy' }); return good(s.ok && T(s.ok), w); }
      if (n >= s.max) { err(); setTalk(w, 'worry', u('moves')); return setTimeout(reset, 900); } B.locked = false; B.select(hero); }
    reset(); hintBtn(() => { const t = solve(); if (n >= 0 && t) B.mark({ [t]: 'hint' }); });
  }
  function doTap(s) {
    const map = s.pos.startsWith('fen:') ? bmap(new Chess(s.pos.slice(4))) : parse(s.pos), w = s.from ? map[s.from].t : 'k'; if (w === 'p') map[s.from].o = { crown: true }; stage(s, w); const got = new Set();
    B = new Board($('#bd'), { lang: S.lang, onTap: t => { if (got.has(t)) return; if (s.targets.includes(t)) { got.add(t); snd('star'); B.mood(t, { mood: 'shock' }); B.mark(Object.fromEntries([...got].map(x => [x, 'ok']))); if (got.size === s.targets.length) good(s.ok && T(s.ok), w); }
      else if (t !== s.from) { err(); setTalk(w, 'worry', u('notap')); B.mark({ ...Object.fromEntries([...got].map(x => [x, 'ok'])), [t]: 'bad' }); setTimeout(() => { if (!B.locked) { B.mark(Object.fromEntries([...got].map(x => [x, 'ok']))); setTalk(w, 'smile', T(s.text)); } }, 1100); } } });
    B.set(map); if (s.show) { B.stars = new Set(s.show); B.draw(); } hintBtn(() => { const t = s.targets.find(x => !got.has(x)); B.mark({ ...B.marks, [t]: 'hint' }); });
  }
  function doQuiz(s) {
    stage(s, s.duo ? 'q' : 'p', 'smile'); const c = s.fen && new Chess(s.fen);
    if (c) { B = new Board($('#bd'), { lang: S.lang, onTap: () => {} }); const m = bmap(c); if (s.hero) m[s.hero].o = { crown: true }; B.set(m); if (s.shade) B.haunt(s.shade); if (c.isCheck()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); }
    else $('#bd').outerHTML = `<div class="duo">${pieceSVG('r', 'w', { mood: 'sad', look: [1, 0] })}<span>5 : 3</span>${pieceSVG('b', 'b', { mood: 'smug', look: [-1, 0] })}</div>`;
    foot(`<div class="opts r3" style="margin:auto">${s.opts.map((o, k) => `<button data-a="pick" data-v="${k}">${T(o.text)}</button>`).join('')}</div>`);
    acts.pick = (k, b) => { if (s.opts[k].ok) { b.className = 'good'; setTimeout(() => good(s.ok && T(s.ok)), 250); acts.pick = null; } else { b.className = 'bad'; b.disabled = true; err(); } };
  }
  function doMove(s) {
    let c, stage2 = 0, goal = s.goal; stage(s, 'p', s.pip ? 'worry' : 'smile');
    const legal = x => c.moves({ square: x, verbose: true }).map(m => m.to);
    B = new Board($('#bd'), { lang: S.lang, legal, onMove: (f, t, drag) => { const ms = c.moves({ square: f, verbose: true }).filter(m => m.to === t); if (ms[0].promotion) { B.locked = true; return promo(B, p => { B.locked = false; p ? act(f, t, p, drag) : B.back(f); }, s.pip); } act(f, t, null, drag); } });
    const crown = m => { if (s.hero) m[s.hero].o = { crown: true, mood: s.pip ? 'worry' : 'smile' }; return m; };
    const ready = () => { B.locked = false; if (c.isCheck()) B.mood(kingOf(c, 'w'), { mood: 'shock' }); if (s.pip) { B.mood('e4', { mood: 'worry' }); B.mark({ e3: 'bad' }); } };
    const reset = () => { c = new Chess(s.fen); stage2 = 0; goal = s.goal; B.set(crown(bmap(c))); B.mark({}); s.first ? jump(B) : ready(); };
    async function jump(b) { b.locked = true; await wait(700); if (!b.el.isConnected) return; const r = c.move(s.first); snd('move'); await b.play(r.from, r.to); if (b.el.isConnected) { b.haunt(passing(c)); snd('shade'); ready(); } }
    const fits = m => (goal === 'mate' ? m.san.endsWith('#') : goal === 'check' ? /[+#]$/.test(m.san) : goal === 'any' ? true : goal.includes(m.san));
    async function act(f, t, p, drag) {
      const m = c.move({ from: f, to: t, promotion: p || undefined }); B.locked = true; snd(m.captured ? 'take' : 'move');
      if (m.isKingsideCastle?.() || m.isQueensideCastle?.()) { const r = m.to[1], k = m.to[0] === 'g'; B.play((k ? 'h' : 'a') + r, (k ? 'f' : 'd') + r, { instant: false }); }
      await B.play(f, t, { instant: drag, become: p && { t: p, o: s.pip ? { crown: true, mood: 'joy' } : {} }, hit: hitOf(m) });
      if (fits(m)) {
        if (c.isCheck()) B.mood(kingOf(c, 'b'), { mood: 'shock' });
        if (s.line && stage2 === 0) { stage2 = 1; const r = c.move(s.line[0]); await wait(550); snd('move'); await B.play(r.from, r.to); goal = s.line[1]; B.locked = false; setTalk('p', 'joy', T(['Now collect the prize.', 'Теперь забирай добычу.'])); return; }
        return good(s.ok && T(s.ok), s.pip ? 'p' : B.map[t].t);
      }
      const w = s.wrong?.[m.san] || s.wrong?.['*'];
      if (s.punish) { if (p || w) { await wait(650); let r; try { r = c.move(s.punish); } catch {} if (r) { snd('take'); await B.play(r.from, r.to); B.mark({ [r.from]: 'last', [r.to]: 'bad' }); } B.mood('e4', { mood: 'shock' }); } }
      err(); if (w) return wrong(T(w), () => { foot(); hintOn(); setTalk('p', s.pip ? 'worry' : 'smile', T(s.text)); reset(); });
      setTalk('p', 'worry', u(goal === 'mate' ? 'notmate' : 'nope')); await wait(900); if (stage2) { c.undo(); B.set(bmap(c)); B.locked = false; } else reset();
    }
    const hintOn = () => hintBtn(() => { if (B.locked) return; const m = c.moves({ verbose: true }).find(fits); if (m) { if (B.marks[m.from] === 'hint') B.mark({ [m.from]: 'hint', [m.to]: 'hint' }); else B.mark({ [m.from]: 'hint' }); } });
    reset(); hintOn();
  }
  // задача из реальной партии: первый ход делает соперник
  function doLine(s) {
    const [id, fen, line, rate, theme] = s.pz, mv = line.split(' '); let c = new Chess(fen), k = 0, clean = true; const me = c.turn() === 'w' ? 'b' : 'w';
    const TH = { mateIn1: ['Mate in one.', 'Мат в один ход.'], mateIn2: ['Mate in two.', 'Мат в два хода.'], fork: ['One piece, two targets.', 'Одна фигура, две цели.'], skewer: ['Attack through a piece.', 'Удар насквозь.'], pin: ['Somebody cannot move.', 'Кто-то связан по рукам и ногам.'], hangingPiece: ['Somebody is unprotected.', 'Кого-то забыли защитить.'] };
    frame(talk('n', 'smile', `${me === 'w' ? T(['White to move.', 'Ход белых.']) : T(['Black to move.', 'Ход чёрных.'])} ${T(TH[theme] || ['Find the best move.', 'Найди лучший ход.'])}`) + '<div class="mid"><div id="bd"></div></div><div class="foot"></div>');
    B = new Board($('#bd'), { lang: S.lang, flip: me === 'b', legal: x => (c.turn() === me ? c.moves({ square: x, verbose: true }).map(m => m.to) : []), onMove: (f, t, drag) => { const ms = c.moves({ square: f, verbose: true }).filter(m => m.to === t); if (ms[0].promotion) return promo(B, p => (p ? act(f, t, p, drag) : B.back(f))); act(f, t, '', drag); } });
    const auto = async () => { const x = mv[k++], m = c.move({ from: x.slice(0, 2), to: x.slice(2, 4), promotion: x[4] }); snd(m.captured ? 'take' : 'move'); await B.play(m.from, m.to, { become: x[4] && { t: x[4] }, hit: hitOf(m) }); if (c.isCheck()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); B.locked = false; };
    async function act(f, t, p, drag) {
      const m = c.move({ from: f, to: t, promotion: p || undefined }), ok = f + t + (p || '') === mv[k] || c.isCheckmate(); B.locked = true; snd(m.captured ? 'take' : 'move'); await B.play(f, t, { instant: drag, become: p && { t: p }, hit: hitOf(m) });
      if (ok) { k++; if (k >= mv.length || c.isCheckmate()) { s.res(clean); if (c.isCheckmate()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); return good(T([`Puzzle rating ${rate}, from a real game.`, `Рейтинг задачи ${rate}, из настоящей партии.`]), B.map[t].t); } await wait(420); return auto(); }
      if (clean) miss++; clean = false; snd('bad'); setTalk('n', 'worry', u('nope')); await wait(750); c.undo(); B.set(bmap(c)); B.locked = false;
    }
    B.set(bmap(c)); B.locked = true; setTimeout(auto, 650);
    hintBtn(() => { if (B.locked) return; clean = false; const x = mv[k], a = x.slice(0, 2); B.mark(B.marks[a] === 'hint' ? { [a]: 'hint', [x.slice(2, 4)]: 'hint' } : { [a]: 'hint' }); });
  }
  step();
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- задача дня ---------- */
function daily() {
  const set = DAILY[(((dayNo - 1) % DAILY.length) + DAILY.length) % DAILY.length], got = S.days[day()] || [], all = got.length === 3 && got.every(x => x != null);
  const wk = [...Array(7)].map((_, k) => { const d = new Date(); d.setDate(d.getDate() - 6 + k); const r = S.days[day(d)], ok = r?.filter(x => x != null).length === 3; return `<span class="${k === 6 ? 't' : ''}">${ok ? ico.star : ['Вс Пн Вт Ср Чт Пт Сб', 'Su Mo Tu We Th Fr Sa'][S.lang === 'ru' ? 0 : 1].split(' ')[d.getDay()]}</span>`; }).join('');
  const N = [['Easy', 'Лёгкая'], ['Medium', 'Средняя'], ['Tricky', 'Хитрая']], P = ['p', 'n', 'q'];
  const st = streak();
  shell(`<main class="pg"><div><h1>${T([`Puzzles, day ${dayNo}`, `Задачи, день ${dayNo}`])}</h1></div><p>${all ? T(['All three solved. New ones tomorrow.', 'Все три решены. Завтра будут новые.']) : T(['Three positions from real games. Solve them all to keep your streak.', 'Три позиции из настоящих партий. Реши все, чтобы серия не прервалась.'])}</p>
  <div class="three">${set.map((p, k) => `<button data-a="solve" data-v="${k}">${pieceSVG(P[k], got[k] != null ? 'w' : 'b', { mood: got[k] != null ? 'joy' : 'smug', crown: P[k] === 'p' && got[k] != null })}<span>${T(N[k])}</span></button>`).join('')}</div>
  <div class="week">${wk}</div><p>${st ? T([`${st} day${st > 1 ? 's' : ''} in a row.`, `${st} ${plur(st, 'день', 'дня', 'дней')} подряд.`]) : T(['Start your streak today.', 'Начни серию сегодня.'])}</p>
  <button class="big" data-a="${all ? 'share' : 'solve'}" data-v="${[0, 1, 2].find(k => got[k] == null) ?? 0}">${all ? u('share') : T(['Solve', 'Решать'])}</button></main>`, {
    solve: k => solve(+k), share: () => share(T([`Pip, day ${dayNo}: `, `Пип, день ${dayNo}: `]) + got.map(x => (x ? '⭐' : '☆')).join('') + '. ' + T(['Can you do better?', 'Сможешь лучше?']), 'daily'),
  });
  function solve(k) { const res = ok => { const r = S.days[day()] || [null, null, null]; r[k] = r[k] == null ? ok : r[k] || ok; S.days[day()] = r; if (r.every(x => x != null)) bump(); else save(); };
    run({ steps: [{ k: 'line', pz: set[k], res }], exit: () => go('daily'), done: () => { const r = S.days[day()], nx = [0, 1, 2].find(j => r[j] == null); if (nx != null) solve(nx); else { snd('win'); go('daily'); } } }); }
}

/* ---------- партия ---------- */
const FOES = [
  { t: 'p', name: ['Grump', 'Бука'], about: ['Grabs everything and forgets to think. For your first games.', 'Хватает всё подряд и забывает думать. Для первых партий.'] },
  { t: 'n', name: ['Zig', 'Зиг'], about: ['Sees simple threats, sometimes gets distracted.', 'Видит простые угрозы, но иногда отвлекается.'] },
  { t: 'q', name: ['Vexa', 'Векса'], about: ["Doesn't forgive blunders. Beat the first two before her.", 'Ошибок не прощает. Сначала обыграй первых двоих.'] },
];
const SAY = {
  hi: [['Your move, tiny.', 'Ходи, малявка.'], ['Come on, surprise me.', 'Ну давай, удиви меня.']], take: [['Mine!', 'Моё!'], ['Thanks for the snack.', 'Спасибо за угощение.'], ['Did you need that?', 'А тебе это было нужно?']], lost: [['Hey! Give it back!', 'Эй! Верни!'], ['I allowed it. Probably.', 'Я поддался. Наверное.'], ['Ouch!', 'Ай!']],
  check: [['Check! Run!', 'Шах! Беги!']], checked: [['Do not touch my king!', 'Не трогай моего короля!']], quiet: [['Hmm.', 'Хм.'], ['Interesting.', 'Интересно.'], ["I'm watching you.", 'Я слежу за тобой.'], ['And what is the plan?', 'И какой у тебя план?']], think: [['Thinking', 'Думаю']], shade: [["Don't look at my shadow!", 'На мою тень не смотри!']],
};
const pick = a => T(a[Math.floor(Math.random() * a.length)]);
let side = 'w', worker;
function ask(fen, level) { return new Promise((res, rej) => { try { worker ??= new Worker('engine.js', { type: 'module' }); worker.onmessage = e => res(e.data); worker.onerror = rej; worker.postMessage({ fen, level }); } catch (e) { rej(e); } }).catch(async () => { worker = null; await wait(60); return (await import('./engine.js')).think(fen, level); }); }
function play() {
  shell(`<main class="pg"><h1>${T(['Who are we playing?', 'С кем сыграем?'])}</h1><div class="seg" role="group">${['w', 'b'].map(c => `<button data-a="side" data-v="${c}" aria-pressed="${side === c}">${u(c === 'w' ? 'white' : 'black')}</button>`).join('')}</div>${S.game ? `<button class="big" data-a="resume">${T(['Continue against', 'Продолжить партию:'])} ${T(FOES[S.game.lv].name)}</button>` : ''}${FOES.map((f, i) => `<button class="foe" data-a="foe" data-v="${i}">${pieceSVG(f.t, 'b', { mood: S.wins[i] ? 'sad' : 'smug' })}<span><h2>${T(f.name)}</h2><small>${T(f.about)}</small>${S.wins[i] ? `<small>${T(['Your wins:', 'Твоих побед:'])} ${S.wins[i]}</small>` : ''}</span></button>`).join('')}</main>`, { side: v => { side = v; play(); }, foe: v => game(+v, side), resume: () => game(S.game.lv, S.game.me, S.game.pgn) });
}
function game(lv, me, pgn) {
  const c = new Chess(), foe = FOES[lv], op = me === 'w' ? 'b' : 'w'; let live = true, B; if (pgn) try { c.loadPgn(pgn); } catch {}
  const quit = () => { live = false; go('play'); };
  try { const bb = tg()?.BackButton; if (bb) { bb.show(); bb.offClick(run.back); run.back = quit; bb.onClick(quit); } } catch {}
  const bub = (t, mood = 'smug') => { const e = $('.talk'); if (e) e.innerHTML = pieceSVG(foe.t, 'b', { mood }) + `<div class="bub" aria-live="polite">${esc(t)}</div>`; };
  acts = { quit, sound: (_, b) => { S.sound = !S.sound; save(); b.innerHTML = S.sound ? ico.on : ico.off; }, undo: () => { if (B.locked || c.history().length < 2) return; c.undo(); if (c.turn() !== me) c.undo(); sync(); store(); bub(T(['Fine, take it back.', 'Ладно, переходи.']), 'flat'); }, fresh: () => game(lv, me), hint: async () => { if (B.locked) return; const f = c.fen(), s = await ask(f, 2); if (!live || c.fen() !== f || !s) return; const m = c.moves({ verbose: true }).find(m => m.san === s); B.mark({ [m.from]: 'hint', [m.to]: 'hint' }); } };
  app.innerHTML = `<div class="run"><div class="bar"><button class="ib" data-a="quit" aria-label="${u('close')}">${ico.x}</button><h2 style="flex:1">${T(foe.name)}</h2><button class="ib" data-a="sound" aria-label="${T(['Sound', 'Звук'])}">${S.sound ? ico.on : ico.off}</button></div><div class="talk"></div><div class="mid"><div id="bd"></div></div><div class="foot"><div class="row"><button class="soft" data-a="undo">${u('undo')}</button><button class="soft" data-a="hint">${u('hint')}</button><button class="soft" data-a="fresh">${u('fresh')}</button></div></div></div>`;
  B = new Board($('#bd'), { lang: S.lang, flip: me === 'b', legal: x => (c.turn() === me ? c.moves({ square: x, verbose: true }).map(m => m.to) : []), onMove: (f, t, drag) => { const ms = c.moves({ square: f, verbose: true }).filter(m => m.to === t); if (ms[0].promotion) return promo(B, p => (p ? my(f, t, p, drag) : B.back(f))); my(f, t, undefined, drag); } });
  const moods = () => { if (c.isCheck()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); };
  const sync = () => { B.set(bmap(c)); const h = c.history({ verbose: true }).at(-1); B.mark(h ? { [h.from]: 'last', [h.to]: 'last' } : {}); moods(); if (c.turn() === me) B.haunt(passing(c)); };
  const store = () => { S.game = c.isGameOver() ? null : { lv, me, pgn: c.pgn() }; save(); };
  async function show(m, drag) {
    snd(m.captured ? 'take' : 'move'); for (const k in B.map) if (B.map[k].t === 'k') B.mood(k, { mood: undefined });
    if (m.isKingsideCastle() || m.isQueensideCastle()) { const r = m.to[1], k = m.to[0] === 'g'; B.play((k ? 'h' : 'a') + r, (k ? 'f' : 'd') + r); }
    await B.play(m.from, m.to, { instant: drag, become: m.promotion && { t: m.promotion }, hit: hitOf(m) }); sync(); store();
  }
  async function my(f, t, p, drag) { const m = c.move({ from: f, to: t, promotion: p }); B.locked = true; await show(m, drag); if (over()) return; bub(m.captured ? pick(SAY.lost) : c.isCheck() ? pick(SAY.checked) : pick(SAY.quiet), m.captured || c.isCheck() ? 'shock' : 'flat'); reply(); }
  async function reply() { B.locked = true; const [s] = await Promise.all([ask(c.fen(), lv), wait(650)]); if (!live || !B.el.isConnected || !s) return; const m = c.move(s); await show(m); if (over()) return; B.locked = false; bub(c.isCheck() ? pick(SAY.check) : passing(c) ? (snd('shade'), pick(SAY.shade)) : m.captured ? pick(SAY.take) : pick(SAY.quiet)); }
  function over() {
    if (!c.isGameOver()) return false; live = false; const win = c.isCheckmate() && c.turn() === op, lose = c.isCheckmate() && !win; if (win) { S.wins[lv] = (S.wins[lv] || 0) + 1; bump(); } store();
    B.locked = true; snd(win ? 'win' : 'bad'); bub(win ? T(["Impossible! Again!", 'Не может быть! Ещё раз!']) : lose ? T(['Checkmate. Want a rematch?', 'Мат. Хочешь реванш?']) : T(['A draw. This time.', 'Ничья. На этот раз.']), win ? 'shock' : 'joy');
    $('.foot').outerHTML = `<div class="fb ${win ? '' : 'no'}"><div>${PIP(win ? 'joy' : lose ? 'sad' : 'flat')}<div><h2>${win ? T(['You won!', 'Победа!']) : lose ? T(['Checkmate to you', 'Тебе мат']) : c.isStalemate() ? T(['Stalemate', 'Пат']) : T(['Draw', 'Ничья'])}</h2><p>${T([`Moves: ${Math.ceil(c.history().length / 2)}`, `Ходов: ${Math.ceil(c.history().length / 2)}`])}</p></div></div><button class="big" data-a="fresh">${u('fresh')}</button></div>`; return true;
  }
  sync(); bub(pick(SAY.hi)); if (c.turn() === op) reply();
}
const promo = (b, cb, pip) => { const e = document.createElement('div'); e.className = 'pro'; const N = { q: ['Queen', 'Ферзь'], r: ['Rook', 'Ладья'], b: ['Bishop', 'Слон'], n: ['Knight', 'Конь'] }, col = b.flip ? 'b' : 'w'; e.innerHTML = `<h2>${u(pip ? 'who' : 'whoAny')}</h2><div>${'qrbn'.split('').map(t => `<button data-p="${t}">${pieceSVG(t, col)}${T(N[t])}</button>`).join('')}</div>`; b.el.append(e); e.onclick = ev => { const x = ev.target.closest('[data-p]'); e.remove(); cb(x?.dataset.p); }; };

/* ---------- задачи из роликов ---------- */
function videos() {
  shell(`<main class="pg"><div><h1>${T(['From the videos', 'Из роликов'])}</h1></div><p>${T(['Saw it in a video? Make the winning move yourself.', 'Видел в ролике? Сделай победный ход сам.'])}</p>${CLIPS.map((c, i) => { const n = S.done[c.id], fresh = !i && !n; return `<button class="foe${fresh ? ' new' : ''}" data-a="clip" data-v="${i}">${c.icon === 'gh' ? ghostSVG({ light: !fresh, mood: n && 'joy' }) : PIP(n ? 'joy' : 'worry')}<span>${fresh ? `<b class="tag">${T(['New', 'Новое'])}</b>` : ''}<h2>${T(c.title)}</h2><small>${T(c.about)}</small>${n ? `<em>${ico.star.repeat(n)}</em>` : ''}</span></button>`; }).join('')}<p>${T(['New videos come out here:', 'Новые ролики выходят здесь:'])}</p><div class="row"><button class="soft" data-a="yt">YouTube</button><button class="soft" data-a="tt">TikTok</button></div></main>`,
    { clip: i => lesson(CLIPS[i]), yt: () => openUrl('https://www.youtube.com/@PaperCrownChess'), tt: () => openUrl('https://www.tiktok.com/@papercrownchess') });
}

/* ---------- запуск ---------- */
// адреса: #path, #daily, #play, #videos; #pip стоит в профилях каналов и ведёт на «Видео»; #shadow и #choice открывают саму задачу
const page = h => (h === 'pip' ? 'videos' : ['path', 'daily', 'play', 'videos'].includes(h) ? h : null), clip = h => CLIPS.find(c => c.end.to === h);
async function boot(kept) {
  sides(); let start = location.hash.slice(1);
  if (/tgWebApp/.test(location.hash) || /tgWebApp/.test(location.search)) {
    await new Promise(r => { const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.onload = s.onerror = r; document.head.append(s); setTimeout(r, 4000); });
    const w = tg(); if (w) { w.ready(); w.expand(); try { w.setHeaderColor('#083f48'); w.setBackgroundColor('#083f48'); w.disableVerticalSwipes?.(); } catch {} start = w.initDataUnsafe?.start_param || 'path'; if (!Object.keys(S.done).length) S.lang = /^(ru|uk|be|kk)/.test(w.initDataUnsafe?.user?.language_code || S.lang) ? 'ru' : 'en';
      try { w.CloudStorage?.getItem('pip', (e, v) => { if (v) { const o = JSON.parse(v); if (Object.keys(o.done).length > Object.keys(S.done).length) { Object.assign(S, o); save(); if (!$('.run')) go(tab); } } }); } catch {} }
  }
  const back = kept?.at && [...ALL, ...CLIPS].find(l => l.id === kept.at.id); if (back) return lesson(back, kept.at);
  clip(start) ? lesson(clip(start)) : go(page(start) || 'path');
}
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (clip(h)) lesson(clip(h)); else if (page(h) && page(h) !== tab) go(page(h)); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ at })); if (hot?.ready) hot.ready(boot); else boot(hot?.data);
