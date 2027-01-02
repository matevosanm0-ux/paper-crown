// Доска: нажатие или перетаскивание, фигуры смотрят на выбранную клетку, моргают и пугаются
import { pieceSVG, ghostSVG } from './pieces.js?v=6';
import { F } from './solo.js?v=6';
const NAMES = { en: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king', w: 'white', bl: 'black' }, ru: { p: 'пешка', n: 'конь', b: 'слон', r: 'ладья', q: 'ферзь', k: 'король', w: 'белые', bl: 'чёрные' } };
const STAR = '<svg class="star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.5-9 8.3 2.5 12L20 29.6 9.5 35.8l2.5-12-9-8.3L15 14z" fill="#ffd02e" stroke="#1c1a38" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const GHOST = ghostSVG({}, 'shade');
const calm = matchMedia('(prefers-reduced-motion:reduce)');

export class Board {
  constructor(el, { legal = () => [], onMove, onTap, lang = 'ru', flip = false, sticky = false }) {
    Object.assign(this, { el, legal, onMove, onTap, lang, flip, sticky, map: {}, marks: {}, stars: new Set(), shade: null, sel: null, pcs: {}, locked: false, look: null });
    el.className = 'board'; el.innerHTML = '<div class="sqs"></div><div class="pcs"></div>';
    this.sqs = el.firstChild; this.layer = el.lastChild; this.btn = {};
    const files = flip ? [...F].reverse() : [...F], ranks = flip ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
    ranks.forEach((r, i) => files.forEach((f, j) => {
      const b = document.createElement('button'), s = f + r; b.type = 'button'; b.dataset.s = s;
      b.className = (F.indexOf(f) + r) % 2 ? 'd' : 'l'; b.innerHTML = (j === 0 ? `<i class="rk">${r}</i>` : '') + (i === 7 ? `<i class="fl">${f}</i>` : '') + '<span></span>';
      this.sqs.append(b); this.btn[s] = b;
    }));
    this.sqs.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !this.dragged) this.tap(b.dataset.s); this.dragged = false; });
    this.sqs.addEventListener('pointerdown', e => this.down(e));
    this.timer = setInterval(() => { if (!el.isConnected) return clearInterval(this.timer); if (!calm.matches && !document.hidden) this.blink(); }, 1700);
  }
  xy(s) { const f = F.indexOf(s[0]), r = +s[1]; return this.flip ? [7 - f, r - 1] : [f, 8 - r]; }
  put(n, s) { const [x, y] = this.xy(s); n.style.transform = `translate(${x * 100}%,${y * 100}%)`; n.style.zIndex = y + 1; }
  opt(s, p, x = {}) {
    let look = [0, 0]; if (this.look && this.look !== s) { const [a, b] = this.xy(s), [c, d] = this.xy(this.look), h = Math.hypot(c - a, d - b) || 1; look = [(c - a) / h, (d - b) / h]; }
    return { mood: p.c === 'w' ? 'smile' : 'smug', look, ...p.o, ...x };
  }
  paint(s, x) { const n = this.pcs[s], p = this.map[s]; if (n && p) n.innerHTML = pieceSVG(p.t, p.c, this.opt(s, p, x)); }
  blink() { const k = Object.keys(this.pcs), s = k[Math.floor(Math.random() * k.length)]; if (!s) return; this.paint(s, { blink: true }); setTimeout(() => this.paint(s), 150); }
  mood(s, o) { if (this.map[s]) { this.map[s] = { ...this.map[s], o: { ...this.map[s].o, ...o } }; this.paint(s); } }
  set(map) {
    this.map = { ...map }; this.pcs = {}; this.layer.innerHTML = ''; this.sel = null; this.look = null; this.shade = null;
    for (const s in map) this.add(s); this.draw();
  }
  add(s) { const n = document.createElement('div'); n.className = 'p'; this.pcs[s] = n; this.put(n, s); this.paint(s); this.layer.append(n); }
  // ход с анимацией; become — фигура после превращения
  play(from, to, { become, instant, hit } = {}) {
    const n = this.pcs[from], p = this.map[from]; if (!n) return Promise.resolve();
    const cap = hit || (this.map[to] ? to : null), caught = this.shade === to; if (!caught) this.shade = null; // тень живёт один ход
    if (cap) { const d = this.pcs[cap]; d.classList.add('gone'); setTimeout(() => d.remove(), 260); delete this.pcs[cap]; delete this.map[cap]; }
    delete this.pcs[from]; delete this.map[from]; this.pcs[to] = n; this.map[to] = p; n.classList.toggle('now', !!instant); this.put(n, to); n.style.zIndex = 20;
    this.marks = { [from]: 'last', [to]: 'last' }; this.stars.delete(to); this.sel = null; this.look = to; this.draw(); for (const s in this.pcs) if (s !== to) this.paint(s);
    return new Promise(r => setTimeout(() => { n.classList.remove('now'); if (this.pcs[to] === n) this.put(n, to); if (caught) this.haunt(null); if (become) { this.map[to] = { ...p, ...become }; n.classList.add('pop'); } this.paint(to); r(); }, calm.matches ? 20 : 240));
  }
  back(s) { this.put(this.pcs[s], s); this.select(null); }
  draw() {
    const go = this.sel ? this.legal(this.sel) : [];
    for (const s in this.btn) {
      const b = this.btn[s], p = this.map[s], c = []; if (this.marks[s]) c.push(this.marks[s]); if (this.sel === s) c.push('sel'); if (go.includes(s)) c.push(p || this.stars.has(s) || (this.map[this.sel].t === 'p' && s[0] !== this.sel[0]) ? 'hit' : 'dot');
      b.className = b.className.split(' ')[0] + (c.length ? ' ' + c.join(' ') : ''); const x = this.stars.has(s) ? STAR : this.shade === s ? GHOST : ''; if (b.lastChild.dataset.x !== x.slice(0, 20)) { b.lastChild.innerHTML = x; b.lastChild.dataset.x = x.slice(0, 20); }
      const N = NAMES[this.lang]; b.setAttribute('aria-label', s + (p ? `, ${N[p.t]}, ${p.c === 'w' ? N.w : N.bl}` : '') + (this.stars.has(s) ? ', ★' : '') + (this.shade === s ? ', ' + (this.lang === 'ru' ? 'тень пешки' : 'pawn shadow') : ''));
    }
  }
  haunt(s) { this.shade = s; this.draw(); }
  // бумажное конфетти над клеткой
  cheer(s) {
    if (calm.matches) return; const [x, y] = this.xy(s), e = document.createElement('div'), C = ['#ffd02e', '#fffaf0', '#e8476a', '#a99cff', '#79d9b0']; e.className = 'cheer'; e.style.left = x * 12.5 + '%'; e.style.top = y * 12.5 + '%';
    e.innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--a:${Math.round(i * 22.5 + Math.random() * 16)}deg;--d:${(-1.4 - Math.random() * 1.7).toFixed(2)};--r:${Math.round(Math.random() * 540 - 270)}deg;background:${C[i % 5]}"></i>`).join(''); this.el.append(e); setTimeout(() => e.remove(), 950);
  }
  // реплика над фигурой: одно облачко на всю доску, живёт секунду
  say(s, text, dark) {
    this.hush(); const [x, y] = this.xy(s), e = document.createElement('div'); e.className = 'say' + (dark ? ' b' : ''); e.setAttribute('aria-hidden', 'true'); e.textContent = text; e.style.top = y * 12.5 + '%'; this.el.append(e);
    const w = this.el.clientWidth, c = (x + .5) * w / 8, l = Math.max(2, Math.min(w - e.offsetWidth - 2, c - e.offsetWidth / 2)); e.style.left = l + 'px'; e.style.setProperty('--t', c - l + 'px'); setTimeout(() => e.remove(), 1100);
  }
  hush() { for (const e of this.el.querySelectorAll('.say')) e.remove(); }
  mark(m) { this.marks = m; this.draw(); }
  select(s) { this.sel = s; this.look = s; this.draw(); for (const k in this.pcs) this.paint(k); }
  tap(s) {
    if (this.locked) return; if (this.onTap) return this.onTap(s);
    if (this.sel && this.legal(this.sel).includes(s)) { const f = this.sel; this.sel = null; return this.onMove(f, s); }
    if (this.map[s] && this.legal(s).length) return this.select(this.sel === s && !this.sticky ? null : s);
    if (!this.sticky) this.select(null); const n = this.pcs[s]; if (n) { n.classList.remove('no'); void n.offsetWidth; n.classList.add('no'); }
  }
  down(e) {
    const b = e.target.closest('button'); if (!b || this.locked || this.onTap || e.button) return; const s = b.dataset.s, n = this.pcs[s]; if (!n || !this.legal(s).length) return;
    const w = this.el.getBoundingClientRect(), cell = w.width / 8, x0 = e.clientX, y0 = e.clientY; let on = false;
    const mv = ev => { if (!on && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 7) return; if (!on) { on = true; if (this.sel !== s) this.select(s); n.classList.add('drag'); n.style.zIndex = 30; }
      n.style.transform = `translate(${ev.clientX - w.left - cell / 2}px,${ev.clientY - w.top - cell * .72}px) scale(1.25)`; };
    const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!on) return;
      n.classList.remove('drag'); this.dragged = true; setTimeout(() => this.dragged = false, 60);
      let x = Math.floor((ev.clientX - w.left) / cell), y = Math.floor((ev.clientY - w.top) / cell); if (this.flip) { x = 7 - x; y = 7 - y; } const t = F[x] && y >= 0 && y < 8 ? F[x] + (8 - y) : null;
      if (ev.type === 'pointerup' && t && this.legal(s).includes(t)) { this.sel = null; this.onMove(s, t, true); } else this.put(n, s); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
}
