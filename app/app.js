import { Chess } from './chess.js';
import { pieceSVG, ghostSVG } from './pieces.js?v=6';
import { parse, soloMoves, shortest } from './solo.js?v=6';
import { Board } from './board.js?v=6';
import { LEVELS, CLIPS, SOON } from './lessons.js?v=6';
import { mate, targets, prize, hint, take, why, chased, meal } from './coach.js?v=6';
import { drills } from './drill.js?v=6';
import { merge, solved, dayStars } from './save.js?v=6';
import { DAILY } from './puzzles.js';

/* ---------- данные и язык ---------- */
const KEY = 'pip.v1', $ = (s, e = document) => e.querySelector(s), app = $('#app');
// done — звёзды за уроки, plus — звёзды за задачи дня; days и warm — что решено по дням: в партиях и в разминке;
// mode — какие задачи дня выбраны ('warm' | 'real', пусто — по умению), from — урок, с которого человек сам решил начать
let S = { done: {}, plus: null, streak: { n: 0, last: '' }, days: {}, warm: {}, mode: '', from: '', wins: {}, lang: '', sound: true, game: null };
let old = null; try { old = localStorage.getItem(KEY); Object.assign(S, JSON.parse(old || '{}')); } catch {}
const last10 = o => Object.fromEntries(Object.entries(o).slice(-10));
S.plus ??= dayStars(S.days);
const tg = () => window.Telegram?.WebApp;
let cloud = false; // в облако Telegram пишем только после того, как прочитали его: иначе новое пустое устройство стёрло бы прогресс
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} if (cloud) try { tg().CloudStorage.setItem('pip', JSON.stringify({ ...S, game: null, days: last10(S.days), warm: last10(S.warm) })); } catch {} };
if (!S.lang) S.lang = /^(ru|uk|be|kk)/.test(navigator.language || '') ? 'ru' : 'en';
const T = a => (Array.isArray(a) ? a[S.lang === 'ru' ? 1 : 0] : a);
const U = {
  path: ['Path', 'Путь'], daily: ['Daily', 'Задачи дня'], play: ['Play', 'Партия'], videos: ['Videos', 'Видео'], soon: ['Coming soon', 'Скоро'], go: ['Next', 'Дальше'], start: ['Start', 'Начать'], next: ['Next', 'Дальше'],
  hint: ['Hint', 'Подсказка'], where: ['Where to?', 'А куда?'], close: ['Close', 'Закрыть'], again: ['Try again', 'Ещё раз'], rewind: ['Rewind', 'Отмотать назад'], undo: ['Undo', 'Вернуть ход'], fresh: ['New game', 'Новая партия'],
  goal: ['The crown is up there. Eight ranks, one small pawn.', 'Корона там, наверху. Восемь горизонталей и одна маленькая пешка.'],
  who: ['Who does Pip become?', 'Кем станет Пип?'], whoAny: ['Who does the pawn become?', 'Кем станет пешка?'],
  white: ['White', 'Белыми'], black: ['Black', 'Чёрными'], share: ['Challenge a friend', 'Бросить вызов другу'], copied: ['Copied. Send it to a friend.', 'Скопировано. Отправь другу.'], map: ['To the path', 'На путь'], tasks: ["Today's puzzles", 'Решать задачи дня'],
};
const u = k => T(U[k]);
const PRAISE = [['Yes!', 'Да!'], ['Beautiful!', 'Красиво!'], ['Exactly!', 'Точно!'], ['Great move!', 'Отличный ход!'], ['Sharp!', 'Глаз-алмаз!']];
const plur = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
const ALL = LEVELS.flatMap(l => l.lessons.map(x => ({ ...x, lv: l }))), nth = id => ALL.findIndex(l => l.id === id);
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNo = Math.round((Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - Date.UTC(2026, 11, 29)) / 864e5) + 1;
const dayName = x => { const s = new Date().toLocaleDateString(S.lang === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'long', ...x }); return s[0].toUpperCase() + s.slice(1); };
const score = d => Math.max(solved(S.days[d]), solved(S.warm[d]?.r)); // сколько задач решено за день: от 0 до 3
const streak = () => { const y = new Date(); y.setDate(y.getDate() - 1); return S.streak.last === day() || S.streak.last === day(y) ? S.streak.n : 0; };
const bump = () => { if (S.streak.last !== day()) { S.streak = { n: streak() + 1, last: day() }; } save(); };

/* ---------- звук и вибрация ---------- */
let ac; const tone = (f, t, d, type = 'triangle', g = .16, to) => { const o = ac.createOscillator(), v = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); v.gain.setValueAtTime(g, n); v.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(v).connect(ac.destination); o.start(n); o.stop(n + d); };
const SND = { move: () => { tone(260, 0, .07, 'triangle', .3, 150); tone(900, 0, .025, 'square', .04); }, take: () => { tone(200, 0, .12, 'sawtooth', .12, 70); tone(520, .02, .06, 'triangle', .2, 200); }, star: () => { tone(880, 0, .12); tone(1320, .07, .18); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .22)), bad: () => { tone(220, 0, .18, 'triangle', .2, 160); tone(165, .14, .28, 'triangle', .2, 110); }, win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .09, .4, 'triangle', .18)), shade: () => { tone(587, 0, .7, 'sine', .16); tone(1175, .09, .5, 'sine', .05); }, check: () => { tone(260, 0, .07, 'triangle', .3, 150); tone(784, .03, .1, 'triangle', .14); tone(1175, .1, .14, 'triangle', .14); } };
const HAP = { move: ['impact', 'light'], take: ['impact', 'medium'], star: ['impact', 'light'], good: ['notification', 'success'], bad: ['notification', 'error'], win: ['notification', 'success'], shade: ['impact', 'soft'], check: ['impact', 'medium'] };
function snd(k) { try { const [a, b] = HAP[k]; tg()?.HapticFeedback?.[a + 'Occurred'](b); } catch {} if (!S.sound || navigator.userActivation?.hasBeenActive === false) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); SND[k](); } catch {} }

/* ---------- мелочи ---------- */
const ico = {
  star: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.5-9 8.3 2.5 12L20 29.6 9.5 35.800l2.5-12-9-8.300L15 14z" fill="#ffd02e" stroke="#1c1a38" stroke-width="2.6" stroke-linejoin="round"/></svg>',
  fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 2-5 3-7 1 1 1.5 2 1.5 3C12 8 13 5 13 1z" fill="#ff7a45"/><path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffd02e"/></svg>',
  x: '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 4l14 14M18 4L4 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
  on: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15.5 8.500a5 5 0 0 1 0 7M18 6a9 9 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  off: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  film: '<svg class="pc" viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="4" width="28" height="32" rx="8" fill="#e8476a" stroke="#1c1a38" stroke-width="2.6"/><path d="M16 13.500v13l11-6.500z" fill="#fffaf0" stroke="#1c1a38" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9.500V6.500a4 4 0 0 1 8 0v3" fill="none" stroke="#1c1a38" stroke-width="2.400"/><rect x="3.500" y="8.800" width="13" height="9.400" rx="2.600" fill="#1c1a38"/></svg>',
  crown: '<svg viewBox="26 -6 48 36" aria-hidden="true"><path d="M33 22L29 3l12 9 9-13 9 13 12-9-4 19q-17 6-34 0z" fill="#ffd02e" stroke="#1c1a38" stroke-width="2.6" stroke-linejoin="round"/></svg>',
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PIP = (mood, o = {}) => pieceSVG('p', 'w', { mood, crown: true, ...o });
const who = (w, mood) => (w === 'gh' ? ghostSVG({ light: true, mood }) : w === 'R' ? pieceSVG('r', 'w', { mood, fat: .32 }) : w === 'p' ? PIP(mood) : pieceSVG(w, 'w', { mood }));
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
const nextLesson = () => ALL.find((l, i) => i >= nth(S.from) && !S.done[l.id]) || ALL.find(l => !S.done[l.id]) || ALL.at(-1);
const known = () => ['pawn', 'rook', 'bishop', 'queen', 'knight'].filter(id => S.done[id] || nth(id) < nth(S.from)).map(id => ALL[nth(id)].icon).join(''); // чем уже умеет ходить
const stars = () => Object.values(S.done).reduce((a, b) => a + b, 0) + S.plus;
const top = () => `<div class="top"><button class="ct" data-a="fire" aria-label="${T(['Days in a row:', 'Дней подряд:'])} ${streak()}">${ico.fire}<span>${streak()}</span></button><button class="ct" data-a="stars" aria-label="${T(['Stars:', 'Звёзд:'])} ${stars()}">${ico.star}<span>${stars()}</span></button><span class="gap"></span><button class="ib" data-a="sound" aria-label="${T(['Sound', 'Звук'])}" aria-pressed="${S.sound}">${S.sound ? ico.on : ico.off}</button><button class="ib" data-a="lang" aria-label="${T(['Русский язык', 'English language'])}">${S.lang === 'ru' ? 'EN' : 'РУ'}</button></div>`;
const tabs = () => `<nav class="tabs">${[['path', PIP('smile')], ['daily', pieceSVG('n', 'w', { mood: 'joy' })], ['play', pieceSVG('k', 'b', { mood: 'smug' })], ['videos', ico.film]].map(([k, i]) => `<button data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}${u(k)}</button>`).join('')}</nav>`;
const base = {
  tab: v => go(v), lang: () => { S.lang = S.lang === 'ru' ? 'en' : 'ru'; save(); sides(); go(tab); }, sound: () => { S.sound = !S.sound; save(); snd('star'); go(tab); },
  fire: () => toast(T(['Days in a row. A lesson or the daily puzzles keep the fire burning.', 'Дни подряд. Урок или задачи дня не дадут огню погаснуть.'])), stars: () => toast(T(['Stars for lessons and daily puzzles.', 'Звёзды за уроки и задачи дня.'])),
};
function go(v) { tab = v; document.documentElement.lang = S.lang; try { tg()?.BackButton?.hide(); history.replaceState(null, '', '#' + v); } catch {} ({ path, daily, play, videos }[v] || path)(); }
function shell(html, a) { acts = { ...base, ...a }; app.innerHTML = top() + html + tabs(); }
function sides() { $('#sa').innerHTML = pieceSVG('k', 'w', { mood: 'smile', look: [1, 0] }); $('#sb').innerHTML = pieceSVG('q', 'b', { mood: 'smug', look: [-1, 0] }); }
// листок снизу: короткий вопрос и кнопки; нажатие мимо закрывает
function sheet(html) {
  const e = document.createElement('div'); e.className = 'sheet'; e.innerHTML = `<div class="fb" role="dialog" aria-modal="true">${html}</div>`;
  e.addEventListener('click', ev => { if (ev.target === e || ev.target.closest('[data-a=shut]')) e.remove(); }); e.addEventListener('keydown', ev => { if (ev.key === 'Escape') e.remove(); }); app.append(e); $('.big', e).focus({ preventScroll: true });
}
const PAPER = ['#ffd02e', '#fffaf0', '#e8476a', '#a99cff', '#79d9b0'];
const rain = () => `<div class="rain" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 3.9 + Math.random() * 3).toFixed(1)}%;background:${PAPER[i % 5]};animation-delay:${(Math.random() * .9).toFixed(2)}s;animation-duration:${(1.9 + Math.random() * 1.4).toFixed(2)}s"></i>`).join('')}</div>`;

/* ---------- путь ---------- */
// st: 'cur' — урок, который ждёт сейчас, 'done' — пройден, 'open' — можно открыть, 'lock' — сначала предыдущие
function icon(l, st) {
  const mood = { cur: 'joy', done: 'joy', open: 'smile', lock: 'sleep' }[st];
  if (l.icon === 'gh') return ghostSVG({ mood: mood === 'joy' ? 'joy' : '' }); if (l.id === 'value') return pieceSVG('k', 'b', { mood: st === 'lock' ? 'sleep' : 'angry' });
  if (l.icon === 'boss') return PIP(st === 'lock' ? 'sleep' : 'worry'); return l.icon === 'p' ? PIP(mood) : pieceSVG(l.icon, 'w', { mood });
}
function path() {
  const nx = nextLesson(), full = !!S.done[nx.id], far = Math.max(nth(nx.id), nth(S.from)), order = [7, 6, 5, 4, 0, 1, 2, 3]; // змейка снизу вверх: нижний ряд вправо, верхний влево
  const state = x => (S.done[x.id] ? 'done' : x.id === nx.id ? 'cur' : nth(x.id) > far ? 'lock' : 'open');
  const lv = LEVELS.map(L => { const n = L.lessons.filter(l => S.done[l.id]).length, all = n === L.lessons.length, prize = `opacity:${all ? 1 : .35}"`; // награда стоит на восьмой клетке, а если она занята уроком, то в заголовке
    return `<section class="lv"><header><b>${L.id}</b><div><h2>${T(L.name)}</h2><small>${T([`Level ${L.id}: ${n} of ${L.lessons.length} lessons`, `Уровень ${L.id}: пройдено ${n} из ${L.lessons.length}`])}</small></div>${L.lessons[7] ? ico.crown.replace('<svg', `<svg style="${prize}`) : ''}</header><div class="gr">${order.map((i, k) => {
      const x = L.lessons[i], cell = ((k >> 2) + k) % 2 ? 'd' : 'l'; if (!x) return `<div class="${cell}">${ico.crown.replace('<svg', `<svg class="pc" style="width:62%;${prize}`)}<span>${all ? T(['Done!', 'Пройдено!']) : T(['Reward', 'Награда'])}</span></div>`;
      const st = state(x), got = S.done[x.id]; return `<button class="${x.icon === 'boss' && st !== 'lock' ? 'boss' : cell} ${st}" data-a="open" data-v="${x.id}" aria-label="${i + 1}. ${esc(T(x.title))}${got ? `, ${T(['stars:', 'звёзд:'])} ${got}` : st === 'lock' ? `, ${T(['locked', 'закрыт'])}` : ''}"><i>${i + 1}</i>${icon(x, st)}<span>${T(x.name)}</span>${got ? `<em>${ico.star.repeat(got)}</em>` : st === 'lock' ? `<em>${ico.lock}</em>` : ''}</button>`; }).join('')}</div></section>`; });
  const soon = SOON.map(L => `<section class="lv soon"><header><b>${L.id}</b><div><h2>${T(L.name)}</h2><small>${u('soon')}</small></div></header><div class="gr">${[...L.row].map((t, i) => `<div class="${i % 2 ? 'd' : 'l'}">${pieceSVG(t, 'w', { mood: 'sleep' })}</div>`).join('')}</div></section>`);
  shell(`<main class="two"><div class="map"><div class="in"><div class="crown">${ico.crown}<h1>${T(['The eighth rank', 'Восьмая горизонталь'])}</h1><p>${u('goal')}</p></div>${[...lv, ...soon].reverse().join('')}</div></div><div class="cta">${full ? `<button class="big" data-a="tab" data-v="daily">${u('tasks')}</button>` : `<button class="big" data-a="open" data-v="${nx.id}">${nth(nx.id) ? u('go') : u('start')}: ${T(nx.title)}</button>`}</div></main>`, {
    open: id => { const l = ALL[nth(id)]; $('.sheet')?.remove(); if (state(l) !== 'lock') return lesson(l); // закрытый урок: предложить идти по порядку или начать отсюда
      sheet(`<div>${icon(l, 'open')}<div><h2 class="plain">${T(l.title)}</h2><p>${T([`This lesson comes later. It is easier to learn in order.`, `Этот урок стоит дальше. По порядку учиться легче.`])}</p></div></div><button class="big" data-a="open" data-v="${nx.id}">${T(['First', 'Сначала'])}: ${T(nx.title)}</button><button class="soft" data-a="from" data-v="${id}">${T(['I know the earlier ones, start here', 'Я это уже умею, начать отсюда'])}</button>`); },
    from: id => { S.from = id; save(); lesson(ALL[nth(id)]); },
  });
  // держим нужный урок на виду, пока человек сам не начал листать: размеры меняются, когда догружается шрифт или разворачивается окно
  const m = $('.map'), c = $('.cur', m); let mine = true;
  const seat = () => { if (mine && m.isConnected) m.scrollTop = full ? $('.lv:not(.soon)', m).offsetTop - 30 : c.offsetTop + c.offsetHeight / 2 - m.clientHeight * .6; };
  for (const e of ['pointerdown', 'touchstart', 'wheel', 'keydown']) m.addEventListener(e, () => { mine = false; }, { once: true, passive: true });
  seat(); document.fonts?.ready.then(seat); if (window.ResizeObserver) { const o = new ResizeObserver(seat); o.observe(m); o.observe($('.in', m)); }
}

/* ---------- прохождение шагов ---------- */
let at = null; // открытый урок: { id, i, miss }
function lesson(l, from) {
  at = { id: l.id, i: from?.i || 0, miss: from?.miss || 0 };
  run({ at, steps: l.steps, exit: () => { at = null; go(l.n ? 'videos' : 'path'); }, done: miss => {
    const full = () => !!l.lv?.lessons.every(x => S.done[x.id]), was = full(), st = miss === 0 ? 3 : miss < 3 ? 2 : 1;
    at = null; S.done[l.id] = Math.max(S.done[l.id] || 0, st); if (l.id === 'mateq') S.mode = ''; bump(); finish(l, st, miss, !was && full());
  } });
}
function finish(l, st, miss, crown) {
  const nx = nextLesson(), E = l.end, more = !S.done[nx.id], zero = !S.done.pawn; snd('win'); acts = { next: () => lesson(nx), map: () => go('path'), tab: v => go(v), again: () => lesson(l), share: () => share(T(E.share), E.to) };
  const hero = crown ? PIP('joy') : l.id === 'pip' ? pieceSVG('n', 'w', { mood: 'joy', crown: true }) : who(E?.who || (E || l.icon === 'boss' ? 'p' : l.icon), 'joy');
  app.innerHTML = `<div class="end" style="grid-row:1/-1">${st === 3 || crown ? rain() : ''}${hero}<div><div class="stars">${[0, 1, 2].map(i => `<span class="${i < st ? '' : 'off'}">${ico.star}</span>`).join('')}</div><p class="why">${miss ? `${T([`Mistakes: ${miss}. Make none to get three stars.`, `Ошибок: ${miss}. Без ошибок дают три звезды.`])} <button class="ln" data-a="again">${T(['Play again', 'Пройти ещё раз'])}</button>` : T(['Not a single mistake!', 'Ни одной ошибки!'])}</p></div>
  <h1>${crown ? T([`Level ${l.lv.id} complete!`, `Уровень ${l.lv.id} пройден!`]) : E ? T(E.h) : T(['Lesson complete', 'Урок пройден'])}</h1><p>${crown ? T(l.lv.won) : E ? T(E.p) : `${T(l.title).replace(/[!?]$/, '')}. ${T(['Day streak:', 'Дней подряд:'])} ${streak()}`}</p>
  <div>${more ? `<button class="big" data-a="next">${E && zero ? T(['Learn from zero', 'Учиться с нуля']) : `${u('go')}: ${T(nx.title)}`}</button>` : `<button class="big" data-a="tab" data-v="daily">${u('tasks')}</button>`}${E ? `<button class="soft" data-a="share">${u('share')}</button>` : ''}<button class="soft" data-a="map">${u('map')}</button></div></div>`;
}
const net = x => ({ ...Object.fromEntries(x.cut.map(s => [s, 'cut'])), ...Object.fromEntries(x.by.map(s => [s, 'ok'])), [x.king]: 'bad' }); // мат на доске: кто бьёт и какие клетки у короля отняты
function run({ steps, exit, done, at }) {
  let i = at?.i || 0, miss = at?.miss || 0, helped = false, B = null, ui, says; const quit = () => exit();
  try { const bb = tg()?.BackButton; if (bb) { bb.show(); bb.offClick(run.back); run.back = quit; bb.onClick(quit); } } catch {}
  const next = () => { if (++i >= steps.length) done(miss); else step(); };
  const err = () => { miss++; snd('bad'); };
  const frame = inner => { app.innerHTML = `<div class="run"><div class="bar"><button class="ib" data-a="quit" aria-label="${u('close')}">${ico.x}</button><div class="tr"><i style="width:${(i / steps.length) * 100}%"></i></div><button class="ib" data-a="sound" aria-label="${T(['Sound', 'Звук'])}">${S.sound ? ico.on : ico.off}</button></div>${inner}</div>`; ui = { talk: $('.talk'), foot: $('.foot'), bar: $('.tr i') }; };
  const com = { quit, next, sound: (_, b) => { S.sound = !S.sound; save(); b.innerHTML = S.sound ? ico.on : ico.off; } };
  // облачко: короткая строка сверху (чей ход, сколько осталось, ошибка, подсказка), а под ней всё время стоит само задание
  const stage = (s, p, mood, cap) => { says = { p, mood, t: T(s.text) }; frame(`<div class="talk">${who(p, mood)}<div class="bub" aria-live="polite"><b>${cap}</b>${esc(says.t)}</div></div><div class="mid"><div id="bd"></div></div><div class="foot"></div>`); };
  const note = (cap, cls = '', mood = says.mood, t = says.t) => { const [pc, b] = ui.talk.children; pc.outerHTML = who(says.p, mood); b.className = 'bub ' + cls; b.innerHTML = `<b>${cap}</b>${esc(t)}`; };
  const foot = (h = '', cls = '') => { ui.foot.className = 'foot ' + cls; ui.foot.innerHTML = h; };
  const only = (k, name) => { foot(`<button class="big" data-a="${k}">${name}</button>`, 'ok'); $('.big', ui.foot).focus({ preventScroll: true }); };
  // f показывает подсказку и возвращает true, если есть ещё одна, точнее
  const hintBtn = f => { foot(`<div class="row"><button class="soft" data-a="hint">${u('hint')}</button></div>`); acts.hint = (_, b) => { if (B.locked) return; helped = true; b.textContent = u(f() ? 'where' : 'hint'); }; };
  const calm = () => { const b = $('[data-a=hint]', ui.foot); if (b) b.textContent = u('hint'); };
  function good(txt, p, sq) {
    const s = steps[i], plus = s.res?.(!miss && !helped); snd('good'); if (B) { B.locked = true; if (sq) B.cheer(sq); } if (p) says.p = p; ui.bar.style.width = ((i + 1) / steps.length) * 100 + '%';
    note(T(s.cheer || PRAISE[(i + miss) % PRAISE.length]) + (plus ? ` <span>+1 ${ico.star}</span>` : ''), 'yes', 'joy', txt || says.t); only('next', s.go ? s.go() : u('next'));
  }
  function wrong(txt, again) { note(T(['Oh no', 'Ой']), 'er', 'sad', txt); only('again', u('rewind')); acts.again = again; }

  function step() {
    const s = steps[i]; B = null; acts = { ...com }; if (at) { at.i = i; at.miss = miss; }
    ({ say: doSay, collect: doCollect, tap: doTap, quiz: doQuiz, move: doMove, line: doLine, chase: doChase, feast: doFeast })[s.k](s);
  }
  function doSay(s) { frame(`<div class="scene" style="grid-row:2/4"><div class="bub">${esc(T(s.text))}</div><div class="floor">${who(s.who, s.mood)}</div></div><div class="foot" style="background:var(--deep)"><button class="big" data-a="next">${u('next')}</button></div>`); if (i) snd('star'); }

  function doCollect(s) {
    const begin = () => (s.map ? { ...s.map } : parse(s.pos)), w = begin()[s.hero].t; let map, hero, left, n = 0;
    const cap = () => (s.max === 1 ? T(['One move', 'Один ход']) : T([`Moves left: ${s.max - n}`, `Осталось ходов: ${s.max - n}`]));
    stage(s, w, 'smile', cap());
    B = new Board($('#bd'), { lang: S.lang, sticky: true, legal: x => (x === hero ? soloMoves(map, hero) : []), onMove: act });
    const put = () => { map = begin(); hero = s.hero; n = 0; left = new Set([...s.stars, ...Object.keys(map).filter(k => map[k].c === 'b')]); if (w === 'p') map[hero] = { ...map[hero], o: { crown: true } }; B.set(map); B.stars = new Set(s.stars); B.mark({}); B.locked = false; B.select(hero); };
    async function act(f, t, drag) { const hit = left.has(t), foe = !!map[t]; map[t] = map[f]; delete map[f]; hero = t; n++; left.delete(t); B.locked = true; calm(); note(cap()); snd(foe ? 'take' : hit ? 'star' : 'move'); await B.play(f, t, { instant: drag });
      if (!left.size) { B.mood(t, { mood: 'joy' }); return good(s.ok && T(s.ok), w, t); }
      if (n >= s.max) { err(); note(s.max === 1 ? T(['Missed. Try again!', 'Мимо. Попробуй ещё раз!']) : T([`Out of moves. It takes ${s.max}`, `Не хватило. Нужно за ${s.max} ${plur(s.max, 'ход', 'хода', 'ходов')}`]), 'er', 'worry'); return setTimeout(put, 900); } B.locked = false; B.select(hero); }
    put(); hintBtn(() => { let r = shortest(map, hero, left); const late = !r || r.len > s.max - n; if (late) { put(); r = shortest(map, hero, left); } // отсюда уже не успеть
      const x = T(take(map[r.to]?.t, r.to)); B.mark({ [r.to]: 'hint' }); note(late ? T(['Start over: ', 'Начнём сначала: ']) + x[0].toLowerCase() + x.slice(1) : x, 'tip', 'smile'); });
  }
  function doTap(s) {
    const map = s.pos.startsWith('fen:') ? bmap(new Chess(s.pos.slice(4))) : parse(s.pos), w = s.from ? map[s.from].t : 'k', got = new Set(), all = s.targets.length; if (w === 'p') map[s.from].o = { crown: true }; let tm;
    const cap = () => (all > 1 ? T([`Found: ${got.size} of ${all}`, `Найдено: ${got.size} из ${all}`]) : T(['Tap the board', 'Нажми на доску'])), show = x => B.mark({ ...Object.fromEntries([...got].map(k => [k, 'ok'])), ...x });
    stage(s, w, 'smile', cap());
    B = new Board($('#bd'), { lang: S.lang, onTap: t => { if (got.has(t) || t === s.from) return; clearTimeout(tm);
      if (s.targets.includes(t)) { got.add(t); snd('star'); B.mood(t, { mood: 'shock' }); show(); if (got.size === all) good(s.ok && T(s.ok), w, t); else note(cap()); }
      else { err(); note(T(['Not this square', 'Не эта клетка']), 'er', 'worry'); show({ [t]: 'bad' }); tm = setTimeout(() => { if (!B.locked) { show(); note(cap()); } }, 1400); } } });
    B.set(map); if (s.show) { B.stars = new Set(s.show); B.draw(); } hintBtn(() => { clearTimeout(tm); show({ [s.targets.find(x => !got.has(x))]: 'hint' }); note(all > 1 ? T(['Here is one of them', 'Вот одна из них']) : T(['Here it is', 'Вот она']), 'tip', 'smile'); });
  }
  function doQuiz(s) {
    stage(s, s.duo ? 'q' : 'p', 'smile', T(['Question', 'Вопрос'])); const c = s.fen && new Chess(s.fen);
    if (c) { B = new Board($('#bd'), { lang: S.lang, onTap: () => {} }); const m = bmap(c); if (s.hero) m[s.hero].o = { crown: true }; B.set(m); if (s.shade) B.haunt(s.shade); if (c.isCheck()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); }
    else $('#bd').outerHTML = `<div class="duo">${pieceSVG('r', 'w', { mood: 'sad', look: [1, 0] })}<span>5 : 3</span>${pieceSVG('b', 'b', { mood: 'smug', look: [-1, 0] })}</div>`;
    foot(`<div class="opts r3" style="margin:auto">${s.opts.map((o, k) => `<button data-a="pick" data-v="${k}">${T(o.text)}</button>`).join('')}</div>`);
    acts.pick = (k, b) => { if (s.opts[k].ok) { acts.pick = null; b.className = 'good'; setTimeout(() => good(s.ok && T(s.ok)), 250); } else { b.className = 'bad'; b.disabled = true; err(); note(T(['Not quite. Think again', 'Не совсем. Подумай ещё']), 'er', 'worry'); } };
  }
  function doMove(s) {
    let c, second = false, goal = s.goal; const mood = s.pip ? 'worry' : 'smile';
    const cap = () => T(second ? s.then?.cap || ['Now collect the prize', 'Теперь забирай добычу'] : goal === 'mate' ? ['Mate in one move', 'Мат в один ход'] : goal === 'check' ? ['Give check', 'Дай шах'] : ['Your move', 'Твой ход']);
    stage(s, 'p', mood, cap());
    const legal = x => c.moves({ square: x, verbose: true }).map(m => m.to);
    B = new Board($('#bd'), { lang: S.lang, legal, onMove: (f, t, drag) => { const ms = c.moves({ square: f, verbose: true }).filter(m => m.to === t); if (ms[0].promotion) { B.locked = true; return promo(B, p => { B.locked = false; p ? act(f, t, p, drag) : B.back(f); }, s.pip); } act(f, t, null, drag); } });
    const crown = m => { if (s.hero) m[s.hero].o = { crown: true, mood }; return m; };
    const ready = () => { B.locked = false; if (c.isCheck()) B.mood(kingOf(c, 'w'), { mood: 'shock' }); if (s.pip) { B.mood('e4', { mood: 'worry' }); B.mark({ e3: 'bad' }); } };
    const reset = () => { c = new Chess(s.fen); second = false; goal = s.goal; says.t = T(s.text); B.set(crown(bmap(c))); B.mark({}); s.first ? jump(B) : ready(); };
    async function jump(b) { b.locked = true; await wait(700); if (!b.el.isConnected) return; const r = c.move(s.first); snd('move'); await b.play(r.from, r.to); if (b.el.isConnected) { b.haunt(passing(c)); snd('shade'); ready(); } }
    const fits = m => (goal === 'mate' ? m.san.endsWith('#') : goal === 'check' ? /[+#]$/.test(m.san) : goal === 'any' ? true : goal.includes(m.san));
    async function act(f, t, p, drag) {
      const m = c.move({ from: f, to: t, promotion: p || undefined }); B.locked = true; calm(); note(cap(), '', mood); snd(m.captured ? 'take' : 'move');
      if (m.isKingsideCastle?.() || m.isQueensideCastle?.()) { const r = m.to[1], k = m.to[0] === 'g'; B.play((k ? 'h' : 'a') + r, (k ? 'f' : 'd') + r, { instant: false }); }
      await B.play(f, t, { instant: drag, become: p && { t: p, o: s.pip ? { crown: true, mood: 'joy' } : {} }, hit: hitOf(m) });
      if (fits(m)) {
        if (c.isCheck()) B.mood(kingOf(c, 'b'), { mood: 'shock' });
        if (s.line && !second) { second = true; goal = s.line[1]; note(T(['Yes! Now they answer', 'Да! Теперь ответ соперника']), 'yes', 'joy'); await wait(700); const r = c.move(s.line[0]); snd(r.captured ? 'take' : 'move'); await B.play(r.from, r.to); B.locked = false; if (s.then) says.t = T(s.then.text); note(cap(), 'yes', 'joy'); return; }
        let txt = s.ok && T(s.ok); if (c.isCheckmate()) { const x = mate(c); B.mark(net(x)); txt ||= T(x.text); }
        return good(txt, s.pip ? 'p' : B.map[t].t, t);
      }
      const W = second ? s.then?.wrong : s.wrong, w = W?.[m.san] || W?.['*'], back = () => { c.undo(); B.set(crown(bmap(c))); B.mark({}); B.locked = false; };
      if (s.punish) { if (p || w) { await wait(650); let r; try { r = c.move(s.punish); } catch {} if (r) { snd('take'); await B.play(r.from, r.to); B.mark({ [r.from]: 'last', [r.to]: 'bad' }); } B.mood('e4', { mood: 'shock' }); } }
      err(); if (w) return wrong(T(w), () => { hintOn(); second ? back() : reset(); note(cap(), '', mood); });
      note(T(goal !== 'mate' ? ['Not this one. Try again!', 'Не тот ход. Ещё раз!'] : c.isStalemate() ? ['Stalemate! Try again', 'Это пат! Ещё раз'] : c.isCheck() ? ['Check, but not mate yet', 'Шах есть, но это не мат'] : ['This is not mate yet', 'Это ещё не мат']), 'er', 'worry');
      await wait(900); second ? back() : reset();
    }
    const hintOn = () => hintBtn(() => { const m = c.moves({ verbose: true }).find(fits), full = B.marks[m.from] === 'hint'; B.mark(full ? { [m.from]: 'hint', [m.to]: 'hint' } : { [m.from]: 'hint' }); note(T(hint(m, full)), 'tip', 'smile'); return !full; });
    reset(); hintOn();
  }
  // погоня: ладья шахует вплотную, король каждый раз убегает сам, а после s.n шахов сдаётся и берёт ладью
  const CRY = [['Take me!', 'Съешь меня!'], ['Come on!', 'Ну давай!'], ["I'm free!", 'Я бесплатная!'], ['One bite!', 'Ну кусочек!'], ['Please!', 'Ну пожалуйста!'], ['Take me!', 'Съешь меня!']];
  const NAY = [['No!', 'Нет!'], ['No way!', 'Ни за что!'], ['Go away!', 'Отстань!'], ['Not hungry!', 'Я не голоден!'], ['Help!', 'Помогите!']];
  function doChase(s) {
    const c = new Chess(s.fen), cap = () => T([`Checks: ${n} of ${s.n}`, `Шахов: ${n} из ${s.n}`]); let n = 0;
    stage(s, 'r', 'worry', cap());
    B = new Board($('#bd'), { lang: S.lang, legal: x => c.moves({ square: x, verbose: true }).map(m => m.to), onMove: act });
    const set = () => { const m = bmap(c); for (const k in m) if (m[k].c === 'w') m[k].o = { mood: 'worry', crown: k === s.hero }; B.set(m); B.mark({}); B.locked = false; };
    const hintOn = () => hintBtn(() => { const to = chased(kingOf(c, 'b')), m = c.moves({ verbose: true }).find(m => to.includes(m.to)), full = B.marks[m.from] === 'hint'; B.mark(full ? { [m.from]: 'hint', [m.to]: 'hint' } : { [m.from]: 'hint' }); note(T(hint(m, full)), 'tip', 'smile'); return !full; });
    async function act(f, t, drag) {
      const k = kingOf(c, 'b'), ok = chased(k).includes(t), m = c.move({ from: f, to: t }), b = B; b.locked = true; calm(); b.hush(); snd(ok ? 'check' : m.captured ? 'take' : 'move'); await b.play(f, t, { instant: drag });
      let all = c.moves({ verbose: true }); const run = all.filter(x => !x.captured);
      if (!ok) { const far = c.isCheck(); err(); if (far) { await wait(250); const r = c.move((run.find(x => x.piece === 'k') || run[0]).san); await b.play(r.from, r.to); b.mood(r.to, { mood: 'joy' }); }
        return wrong(T(far ? s.far : s.quiet), () => { if (far) c.undo(); c.undo(); hintOn(); note(cap(), '', 'worry'); set(); }); }
      n++; b.mood(t, { mood: 'beg', open: true }); b.mood(k, { mood: 'shock' }); b.say(t, T(CRY[(n - 1) % CRY.length])); note(cap(), 'yes', 'beg'); ui.bar.style.width = ((i + n / (s.n + 1)) / steps.length) * 100 + '%'; await wait(800);
      // в угол a8 он бежит только под конец, а на a6 под конец не бежит: там ладью защищает слон, и взять её нельзя
      const eat = all.filter(x => x.captured === 'r'), last = n >= s.n || !run.length, way = run.filter(x => (n < s.n - 1 ? x.to !== 'a8' : x.to !== 'a6')), r = last ? eat.find(x => x.piece === 'k') || eat[0] : way[Math.floor(Math.random() * way.length)];
      if (!b.el.isConnected) return; b.mood(t, { open: false }); b.say(k, T(last ? ['Fine!', 'Ну ладно!'] : NAY[(n - 1) % NAY.length]), true); await wait(last ? 750 : 250); if (!b.el.isConnected) return;
      c.move(r.san); snd(last ? 'take' : 'move'); await b.play(r.from, r.to); if (!last) { b.mood(t, { mood: 'worry' }); b.locked = false; return; }
      b.mood(r.to, { mood: 'shock' }); const safe = Object.keys(b.map).filter(x => b.map[x].c === 'w'); b.mark({ [r.to]: 'last', ...Object.fromEntries(safe.map(x => [x, 'ok'])) }); for (const x of safe) b.mood(x, { mood: 'joy' });
      good(T(s.ok), 'r', s.hero);
    }
    set(); hintOn();
  }
  // обед голодной ладьи: шах, король убегает единственным ходом, ладья отходит и ест, а шах за её спиной даёт слон
  const YUM = [['Yum!', 'Ням!'], ['Tasty!', 'Вкусно!'], ['Crunch!', 'Хрум!'], ['More!', 'Ещё!'], ['Dessert!', 'Десерт!']];
  const OOF = [['Oh!', 'Ой!'], ['Again?!', 'Опять?!'], ['Not again!', 'Только не это!'], ["I'm dizzy!", 'Голова кругом!'], ['Enough!', 'Хватит!']];
  function doFeast(s) {
    const c = new Chess(s.fen), cap = (...x) => T([`Eaten: ${n}`, `Съедено: ${n}`]) + (x.length ? '. ' + T(x) : ''); let n = 0, runs = 0, r = s.from;
    stage(s, 'r', 'beg', cap());
    B = new Board($('#bd'), { lang: S.lang, legal: x => (x === r ? c.moves({ square: x, verbose: true }).map(m => m.to) : []), onMove: act });
    const set = () => { const m = bmap(c); m[r].o = { mood: 'beg', fat: n * .07 }; B.set(m); B.mark({}); B.locked = false; };
    const hintOn = () => hintBtn(() => { const to = meal(c, r), m = c.moves({ square: r, verbose: true }).find(m => m.to === to), full = B.marks[r] === 'hint', tip = s.tips[to === 'g7' ? 'back' : to === 'g5' ? 'near' : to === 'h5' ? 'end' : 'eat'];
      B.mark(full ? { [r]: 'hint', [to]: 'hint' } : { [r]: 'hint' }); if (full) note(T(hint(m, true)), 'tip', 'smile'); else note(T(tip[0]), 'tip', 'smile', T(tip[1])); return !full; });
    async function act(f, t, drag) {
      const m = c.move({ from: f, to: t }), b = B, all = c.moves({ verbose: true }), k = kingOf(c, 'b'), by = c.attackers(k, 'w'), bite = all.filter(x => x.captured && x.to === t), ate = m.captured; b.locked = true; calm(); b.hush(); r = t; if (ate) n++;
      const back = () => { c.undo(); r = f; if (ate) n--; foot(); hintOn(); note(cap(), '', 'beg'); set(); };
      if (ate) b.mood(f, { gape: 1 }); snd(ate ? 'take' : by.length ? 'check' : 'move'); await b.play(f, t, { instant: drag }); if (ate) b.mood(t, { gape: 0, mood: 'joy', fat: n * .07 }); const yum = () => b.say(t, T(ate === 'q' ? YUM.at(-1) : YUM[(n - 1) % 4]));
      if (ate === 'q') { if (n < s.real) { wrong(T(s.early), back); return yum(); } // десерт раньше времени: не ошибка, но обед ещё не кончился
        good(T(n > s.real ? s.best : s.ok), 'r', t); if (n === s.real) { ui.foot.innerHTML = `<div class="pair"><button class="soft" data-a="again">${T(['Find it', 'Найти её'])}</button>${ui.foot.innerHTML}</div>`; acts.again = () => { back(); ui.bar.style.width = (i / steps.length) * 100 + '%'; }; } return yum(); }
      if (ate) yum();
      if (!by.length) { err(); return wrong(T(s.quiet), back); }
      b.mark({ [f]: 'last', [t]: 'last', ...Object.fromEntries(by.map(x => [x, 'ok'])), [k]: 'bad' }); b.mood(k, { mood: 'shock' });
      if (bite.length) { err(); await wait(450); const x = bite.find(x => x.piece === 'k') || bite[0]; c.move(x.san); snd('take'); await b.play(x.from, x.to); b.mood(x.to, { mood: 'joy' }); return wrong(T(s.lost), () => { c.undo(); back(); }); }
      note(by.includes(t) ? cap('Check!', 'Шах!') : cap('Bishop checks!', 'Шах от слона!'), 'yes', ate ? 'joy' : 'beg'); await wait(ate ? 900 : 550);
      if (!b.el.isConnected) return; b.say(k, T(OOF[Math.min(runs++, 1 + runs % 4)]), true); await wait(250); if (!b.el.isConnected) return;
      const x = all[0]; c.move(x.san); snd('move'); await b.play(x.from, x.to); b.mood(x.to, { mood: runs > 4 ? 'sad' : 'worry' }); b.mood(t, { mood: 'beg' }); b.locked = false;
    }
    set(); hintOn();
  }
  // задача из реальной партии: первый ход делает соперник
  function doLine(s) {
    const [id, fen, line, , theme] = s.pz, mv = line.split(' '); let c = new Chess(fen), k = 0, hits = null, hero; const me = c.turn() === 'w' ? 'b' : 'w';
    const TH = { mateIn1: ['Give checkmate in one move.', 'Поставь мат в один ход.'], mateIn2: ['Give checkmate in two moves.', 'Поставь мат в два хода.'], fork: ['Attack two pieces at once, then take one of them.', 'Напади сразу на две фигуры, потом забери одну.'], skewer: ['Give check, then take the piece behind the king.', 'Дай шах, потом забери фигуру за королём.'] };
    const turn = () => T(me === 'w' ? ['Your move, you are White', 'Твой ход, ты за белых'] : ['Your move, you are Black', 'Твой ход, ты за чёрных']);
    stage({ text: TH[theme] || ['Find the strongest move.', 'Найди самый сильный ход.'] }, 'n', 'smile', T(['They move first', 'Сначала ходит соперник']));
    B = new Board($('#bd'), { lang: S.lang, flip: me === 'b', legal: x => (c.turn() === me ? c.moves({ square: x, verbose: true }).map(m => m.to) : []), onMove: (f, t, drag) => { const ms = c.moves({ square: f, verbose: true }).filter(m => m.to === t); if (ms[0].promotion) return promo(B, p => (p ? act(f, t, p, drag) : B.back(f))); act(f, t, '', drag); } });
    const auto = async () => { const x = mv[k++], m = c.move({ from: x.slice(0, 2), to: x.slice(2, 4), promotion: x[4] }); snd(m.captured ? 'take' : 'move'); await B.play(m.from, m.to, { become: x[4] && { t: x[4] }, hit: hitOf(m) }); if (c.isCheck()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); B.locked = false; if (hits) note(theme.startsWith('mate') ? T(['Right! Now give mate', 'Верно! Теперь ставь мат']) : T(['Right! Now finish it', 'Верно! Теперь закончи']), 'yes', 'joy'); else note(turn()); };
    async function act(f, t, p, drag) {
      const m = c.move({ from: f, to: t, promotion: p || undefined }), ok = f + t + (p || '') === mv[k] || c.isCheckmate(); B.locked = true; calm(); if (!hits) note(turn()); snd(m.captured ? 'take' : 'move'); await B.play(f, t, { instant: drag, become: p && { t: p }, hit: hitOf(m) });
      if (!ok) { snd('bad'); miss = 1; note(theme.startsWith('mate') && c.isCheck() && k === mv.length - 1 ? T(['Check, but not mate yet', 'Шах есть, но это не мат']) : T(['Not this one. Try again!', 'Не тот ход. Ещё раз!']), 'er', 'worry'); await wait(900); c.undo(); B.set(bmap(c)); if (c.isCheck()) B.mood(kingOf(c, c.turn()), { mood: 'shock' }); B.locked = false; return; }
      k++; if (!hits) { hits = targets(c, t); hero = p || m.piece; }
      if (c.isCheckmate()) { const x = mate(c); B.mark(net(x)); B.mood(x.king, { mood: 'shock' }); return good(T(x.text), B.map[t].t, t); }
      if (k >= mv.length) return good(T(prize(id, theme, hero, hits, m.captured)), B.map[t].t, t);
      await wait(420); auto();
    }
    B.set(bmap(c)); B.locked = true; setTimeout(() => { if (B.el.isConnected) auto(); }, 650);
    hintBtn(() => { const m = c.moves({ verbose: true }).find(m => m.from + m.to + (m.promotion || '') === mv[k]), full = B.marks[m.from] === 'hint'; B.mark(full ? { [m.from]: 'hint', [m.to]: 'hint' } : { [m.from]: 'hint' }); note(T(hint(m, full)), 'tip', 'smile'); return !full; });
  }
  step();
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- задачи дня ---------- */
// кто ещё не умеет ставить мат, получает разминку из фигур, которые уже знает; остальные — позиции из настоящих партий
function daily() {
  const d = day(), real = (S.mode || (S.done.mateq ? 'real' : 'warm')) === 'real', w = S.warm[d], K = solved(w?.r) ? w.k : known();
  const set = real ? DAILY[(((dayNo - 1) % DAILY.length) + DAILY.length) % DAILY.length].map(pz => ({ k: 'line', pz })) : drills(d, [...K]), got = (real ? S.days[d] : w?.r) || [];
  const todo = [0, 1, 2].find(k => got[k] == null), nx = nextLesson(), more = !S.done[nx.id], st = streak(), N = [['Easy', 'Лёгкая'], ['Medium', 'Средняя'], ['Tricky', 'Хитрая']];
  const wk = [...Array(7)].map((_, k) => { const x = new Date(); x.setDate(x.getDate() - 6 + k); const n = score(day(x)); return `<span class="${k === 6 ? 't' : ''}">${n === 3 ? ico.star : n ? n + '/3' : ['Вс Пн Вт Ср Чт Пт Сб', 'Su Mo Tu We Th Fr Sa'][S.lang === 'ru' ? 0 : 1].split(' ')[x.getDay()]}</span>`; }).join('');
  const about = todo == null ? ['All three solved. New ones tomorrow.', 'Все три решены. Завтра будут новые.'] : !real ? (!K.length ? ['Three short tasks with the pawn. Every lesson adds a new piece.', 'Три коротких задания с пешкой. Каждый урок добавит новую фигуру.'] : K.length < 5 ? ['Three short tasks with the pieces you know. Every lesson adds a new one.', 'Три коротких задания на фигуры, которые ты знаешь. Каждый урок добавит новую.'] : ['Three short tasks with the pieces you know.', 'Три коротких задания на фигуры, которые ты знаешь.'])
    : S.done.mateq ? ['Three positions from real games, from easy to tricky.', 'Три позиции из настоящих партий, от лёгкой до хитрой.'] : ['Positions from real games. You need to know how to give checkmate.', 'Позиции из настоящих партий. Здесь нужно уметь ставить мат.'];
  shell(`<main class="two"><div class="pg"><div><h1>${T(['Daily puzzles', 'Задачи дня'])}</h1><small>${dayName({ weekday: 'long' })}</small></div>
  <div class="seg" role="group">${[['warm', ['Warm-up', 'Разминка']], ['real', ['Real games', 'Из партий']]].map(([v, t]) => `<button data-a="mode" data-v="${v}" aria-pressed="${real === (v === 'real')}">${T(t)}</button>`).join('')}</div><p>${T(about)}${real && !S.done.mateq && todo != null ? ` <button class="ln" data-a="tab" data-v="path">${T(['To the lessons', 'К урокам'])}</button>` : ''}</p>
  <div class="three">${set.map((s, k) => { const ok = got[k] != null, t = real ? 'pnq'[k] : s.who, name = real ? T(N[k]) : T([`${s.max} ${t === 'n' ? 'jumps' : 'moves'}`, `${s.max} ${t === 'n' ? 'прыжка' : 'хода'}`]); return `<button data-a="solve" data-v="${k}" aria-label="${k + 1}. ${name}${ok ? T([', solved', ', решена']) : ''}">${pieceSVG(t, real && !ok ? 'b' : 'w', { mood: ok ? 'joy' : real ? 'smug' : 'smile', crown: t === 'p' && (ok || !real) })}<span>${name}</span>${ok ? `<em>${ico.star}</em>` : ''}</button>`; }).join('')}</div>
  <div><div class="week">${wk}</div><p class="st">${st ? T([`${st} day${st > 1 ? 's' : ''} in a row.`, `${st} ${plur(st, 'день', 'дня', 'дней')} подряд.`]) : T(['Solve all three to start your streak.', 'Реши все три, и начнётся твоя серия дней.'])}</p></div></div>
  <div class="cta">${todo != null ? `<button class="big" data-a="solve" data-v="${todo}">${solved(got) ? T([`Next: ${todo + 1} of 3`, `Дальше: ${todo + 1} из 3`]) : T(['Solve', 'Решать'])}</button>` : `${more ? `<button class="big" data-a="next">${u('go')}: ${T(nx.title)}</button>` : ''}<button class="${more ? 'soft' : 'big'}" data-a="share">${u('share')}</button>`}</div></main>`, {
    solve: k => solve(+k), next: () => lesson(nx), mode: v => { S.mode = v; save(); daily(); },
    share: () => share(T([`Paper Crown, ${dayName()}: solved 3 of 3, ${got.filter(Boolean).length} without a mistake. Can you do better?`, `Paper Crown, ${dayName()}: решено 3 из 3, без ошибок ${got.filter(Boolean).length}. Сможешь лучше?`]), 'daily'),
  });
  function solve(k) {
    const book = () => (real ? (S.days[d] ??= [null, null, null]) : (S.warm[d] ??= { k: K, r: [null, null, null] }).r), rest = () => [0, 1, 2].find(j => book()[j] == null);
    const res = clean => { const a = book(), fresh = a[k] == null; if (fresh) S.plus++; a[k] = fresh ? clean : a[k] || clean; if (solved(a) === 3) bump(); else save(); return fresh; };
    run({ steps: [{ ...set[k], res, go: () => { const j = rest(); return j == null ? T(['Done', 'Готово']) : T([`Next: ${j + 1} of 3`, `Дальше: ${j + 1} из 3`]); } }], exit: () => go('daily'), done: () => { const j = rest(); if (j != null) return solve(j); snd('win'); go('daily'); } });
  }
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
let side = 'w', worker, asked = 0;
// у каждого вопроса свой номер: если после «Подсказки» сразу сходить, ответ на старый вопрос не примут за ход соперника
function ask(fen, level) { const id = ++asked; return new Promise((res, rej) => { try { worker ??= new Worker('engine.js?v=6', { type: 'module' }); const w = worker, on = e => { if (e.data[0] === id) { w.removeEventListener('message', on); res(e.data[1]); } }; w.addEventListener('message', on); w.addEventListener('error', rej, { once: true }); w.postMessage({ id, fen, level }); } catch (e) { rej(e); } }).catch(async () => { worker = null; await wait(60); return (await import('./engine.js?v=6')).think(fen, level); }); }
function play() {
  shell(`<main class="pg"><h1>${T(['Who are we playing?', 'С кем сыграем?'])}</h1><div class="seg" role="group">${['w', 'b'].map(c => `<button data-a="side" data-v="${c}" aria-pressed="${side === c}">${u(c === 'w' ? 'white' : 'black')}</button>`).join('')}</div>${S.game ? `<button class="big" data-a="resume">${T(['Continue against', 'Продолжить партию:'])} ${T(FOES[S.game.lv].name)}</button>` : ''}${FOES.map((f, i) => `<button class="foe" data-a="foe" data-v="${i}">${pieceSVG(f.t, 'b', { mood: S.wins[i] ? 'sad' : 'smug' })}<span><h2>${T(f.name)}</h2><small>${T(f.about)}</small>${S.wins[i] ? `<small>${T(['Your wins:', 'Твоих побед:'])} ${S.wins[i]}</small>` : ''}</span></button>`).join('')}${known().length < 5 ? `<button class="soft" data-a="tab" data-v="path">${T(['Learn how the pieces move first', 'Сначала узнать, как ходят фигуры'])}</button>` : ''}</main>`, { side: v => { side = v; play(); }, foe: v => game(+v, side), resume: () => game(S.game.lv, S.game.me, S.game.pgn) });
}
function game(lv, me, pgn) {
  const c = new Chess(), foe = FOES[lv], op = me === 'w' ? 'b' : 'w'; let live = true, B; if (pgn) try { c.loadPgn(pgn); } catch {}
  const quit = () => { live = false; go('play'); };
  try { const bb = tg()?.BackButton; if (bb) { bb.show(); bb.offClick(run.back); run.back = quit; bb.onClick(quit); } } catch {}
  // в облачке говорит соперник, а с подсказкой приходит Пип; cap — короткая строка сверху, как в уроках
  const bub = (t, mood = 'smug', cap = '', cls = '') => { const e = $('.talk'); if (e && B?.el.isConnected) e.innerHTML = (cls === 'tip' ? PIP(mood) : pieceSVG(foe.t, 'b', { mood })) + `<div class="bub ${cls}" aria-live="polite">${cap ? `<b>${cap}</b>` : ''}${esc(t)}</div>`; };
  const KEYS = `<div class="row r3"><button class="soft" data-a="undo">${u('undo')}</button><button class="soft" data-a="hint">${u('hint')}</button><button class="soft" data-a="fresh">${T(['Restart', 'Заново'])}</button></div>`;
  const again = () => game(lv, me), foot = (x, cls = '') => { const f = $('.foot'); f.className = 'foot ' + cls; f.innerHTML = x; };
  acts = { quit, sound: (_, b) => { S.sound = !S.sound; save(); b.innerHTML = S.sound ? ico.on : ico.off; }, undo: () => { if (B.locked || c.history().length < 2) return; c.undo(); if (c.turn() !== me) c.undo(); sync(); store(); bub(T(['Fine, take it back.', 'Ладно, переходи.']), 'flat'); }, fresh: () => { if (!live || c.history().length < 6) return again(); sheet(`<div>${PIP('worry')}<div><h2 class="plain">${T(['Start over?', 'Начать заново?'])}</h2><p>${T(['This game will be lost.', 'Эта партия пропадёт.'])}</p></div></div><button class="big" data-a="shut">${T(['Keep playing', 'Играть дальше'])}</button><button class="soft" data-a="renew">${u('fresh')}</button>`); }, renew: again,
    back: () => { c.undo(); c.undo(); live = true; foot(KEYS); sync(); store(); B.locked = false; bub(T(['Fine, try something else.', 'Ладно, попробуй иначе.']), 'flat'); },
    hint: async () => { if (B.locked) return; const f = c.fen(); bub(T(['Let me think…', 'Дай подумать…']), 'flat', '', 'tip'); const s = await ask(f, 3); if (!live || c.fen() !== f || !s) return; const m = c.moves({ verbose: true }).find(m => m.san === s); B.mark({ [m.from]: 'hint', [m.to]: 'hint' }); bub(T(why(c, m)), 'smile', T(hint(m, true)), 'tip'); } };
  app.innerHTML = `<div class="run"><div class="bar"><button class="ib" data-a="quit" aria-label="${u('close')}">${ico.x}</button><h2 style="flex:1">${T(foe.name)}</h2><button class="ib" data-a="sound" aria-label="${T(['Sound', 'Звук'])}">${S.sound ? ico.on : ico.off}</button></div><div class="talk"></div><div class="mid"><div id="bd"></div></div><div class="foot">${KEYS}</div></div>`;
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
    B.locked = true; snd(win ? 'win' : 'bad'); const x = c.isCheckmate() && mate(c); if (x) { B.mark(net(x)); B.mood(x.king, { mood: 'shock' }); if (win) B.cheer(x.king); }
    const end = x ? x.text : c.isStalemate() ? ['There is no legal move, but there is no check either.', 'Ходить некуда, а шаха нет.'] : c.isInsufficientMaterial() ? ['Not enough pieces left to give mate.', 'Фигур не хватает, чтобы поставить мат.'] : c.isThreefoldRepetition() ? ['The same position came up three times.', 'Одна и та же позиция повторилась три раза.'] : ['Fifty moves without a capture or a pawn move.', 'Пятьдесят ходов без взятий и ходов пешками.'];
    bub(T(end) + ' ' + T(win ? ['Again!', 'Давай ещё раз!'] : lose ? ['Want a rematch?', 'Хочешь реванш?'] : ['This time.', 'На этот раз.']), win ? 'shock' : 'joy', win ? T(['You won!', 'Победа!']) : lose ? T(['Checkmate to you', 'Тебе мат']) : c.isStalemate() ? T(['Stalemate, a draw', 'Пат, это ничья']) : T(['A draw', 'Ничья']), win ? 'yes' : lose ? 'er' : '');
    foot(lose ? `<div class="pair"><button class="soft" data-a="back">${u('undo')}</button><button class="big" data-a="fresh">${T(['Rematch', 'Реванш'])}</button></div>` : `<button class="big" data-a="fresh">${u('fresh')}</button>`, 'ok over'); return true;
  }
  sync(); bub(pick(SAY.hi)); if (c.turn() === op) reply();
}
const promo = (b, cb, pip) => { const e = document.createElement('div'); e.className = 'pro'; const N = { q: ['Queen', 'Ферзь'], r: ['Rook', 'Ладья'], b: ['Bishop', 'Слон'], n: ['Knight', 'Конь'] }, col = b.flip ? 'b' : 'w'; e.innerHTML = `<h2>${u(pip ? 'who' : 'whoAny')}</h2><div>${'qrbn'.split('').map(t => `<button data-p="${t}">${pieceSVG(t, col)}${T(N[t])}</button>`).join('')}</div>`; b.el.append(e); e.onclick = ev => { const x = ev.target.closest('[data-p]'); e.remove(); cb(x?.dataset.p); }; };

/* ---------- задачи из роликов ---------- */
function videos() {
  shell(`<main class="pg"><h1>${T(['From the videos', 'Из роликов'])}</h1><p>${T(['Saw it in a video? Now try it yourself.', 'Видел в ролике? Теперь попробуй сам.'])}</p>${CLIPS.filter(c => !c.from || day() >= c.from || S.done[c.id]).map((c, i) => { const n = S.done[c.id], fresh = !i && !n; return `<button class="foe${fresh ? ' new' : ''}" data-a="clip" data-v="${c.id}">${c.icon === 'gh' ? ghostSVG({ light: !fresh, mood: n && 'joy' }) : c.icon.length === 1 ? pieceSVG(c.icon, 'w', n ? { mood: 'joy' } : { mood: c.icon === 'r' ? 'beg' : 'smile', ...c.look }) : PIP(n ? 'joy' : 'worry')}<span>${fresh ? `<b class="tag">${T(['New', 'Новое'])}</b>` : ''}<h2>${T(c.title)}</h2><small>${T(c.about)}</small>${n ? `<em>${ico.star.repeat(n)}</em>` : ''}</span></button>`; }).join('')}<p>${T(['New videos come out here:', 'Новые ролики выходят здесь:'])}</p><div class="row"><button class="soft" data-a="yt">YouTube</button><button class="soft" data-a="tt">TikTok</button></div></main>`,
    { clip: id => lesson(CLIPS.find(c => c.id === id)), yt: () => openUrl('https://www.youtube.com/@PaperCrownChess'), tt: () => openUrl('https://www.tiktok.com/@papercrownchess') });
}

/* ---------- запуск ---------- */
// адреса: #path, #daily, #play, #videos; #pip стоит в профилях каналов и ведёт на «Видео»; #queen, #rook, #shadow и #choice открывают саму задачу
const page = h => (h === 'pip' ? 'videos' : ['path', 'daily', 'play', 'videos'].includes(h) ? h : null), clip = h => CLIPS.find(c => c.end.to === h);
async function boot(kept) {
  sides(); let start = location.hash.slice(1); const own = page(start) || clip(start), kin = () => { try { return sessionStorage.getItem('__telegram__initParams'); } catch {} };
  if (/tgWebApp/.test(location.hash + location.search) || window.TelegramWebviewProxy || kin()) { // последние два — когда страницу обновили внутри Telegram и его метки в адресе уже нет
    await new Promise(r => { const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.onload = s.onerror = r; document.head.append(s); setTimeout(r, 4000); });
    const w = tg(); if (w) { w.ready(); w.expand(); try { w.setHeaderColor('#083f48'); w.setBackgroundColor('#083f48'); w.disableVerticalSwipes?.(); } catch {} if (!own) start = w.initDataUnsafe?.start_param || 'path'; if (!old) S.lang = /^(ru|uk|be|kk)/.test(w.initDataUnsafe?.user?.language_code || S.lang) ? 'ru' : 'en';
      try { if (w.isVersionAtLeast('6.9')) w.CloudStorage.getItem('pip', (e, v) => {
        if (e) return; cloud = true; let o; try { o = JSON.parse(v || 'null'); } catch {} const was = JSON.stringify(S);
        if (o?.done) { S = merge(S, o, nth); if (!old) { S.lang = o.lang || S.lang; S.sound = o.sound ?? S.sound; } } save(); if (JSON.stringify(S) !== was && !$('.run,.end .stars')) go(tab);
      }); } catch {} }
  }
  const back = kept?.at && [...ALL, ...CLIPS].find(l => l.id === kept.at.id); if (back) return lesson(back, kept.at);
  clip(start) ? lesson(clip(start)) : go(page(start) || 'path');
}
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (clip(h)) lesson(clip(h)); else if (page(h) && page(h) !== tab) go(page(h)); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ at })); if (hot?.ready) hot.ready(boot); else boot(hot?.data);
