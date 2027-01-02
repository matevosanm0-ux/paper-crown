// Слова тренера: чем ходить, почему это мат и зачем нужен такой ход. Все тексты — пары [en, ru]
import { Chess } from './chess.js';
import { F, sq } from './solo.js?v=6';
//      en, кто, кого, чем, женский род
const W = {
  p: ['pawn', 'пешка', 'пешку', 'пешкой', 1], n: ['knight', 'конь', 'коня', 'конём', 0], b: ['bishop', 'слон', 'слона', 'слоном', 0],
  r: ['rook', 'ладья', 'ладью', 'ладьёй', 1], q: ['queen', 'ферзь', 'ферзя', 'ферзём', 0], k: ['king', 'король', 'короля', 'королём', 0],
};
const TWO = { p: 'две пешки', n: 'двух коней', b: 'двух слонов', r: 'две ладьи', q: 'двух ферзей' };
const COST = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const up = s => s[0].toUpperCase() + s.slice(1);
const near = s => { const f = F.indexOf(s[0]), r = +s[1], o = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) { const t = (x || y) && sq(f + x, r + y); if (t) o.push(t); } return o; };
const king = (c, col) => c.board().flat().find(p => p?.type === 'k' && p.color === col).square;
const other = col => (col === 'w' ? 'b' : 'w');

// мат на доске c: где король, кто бьёт, какие пустые клетки рядом под ударом и объяснение словами
export function mate(c) {
  const me = c.turn(), op = other(me), K = king(c, me), by = c.attackers(K, op), side = near(K), t = c.get(by[0]).type;
  const cut = side.filter(s => !c.get(s)), own = side.filter(s => c.get(s)?.color === me);
  const A = W[t], a = up(A[1]); let text;
  if (by.length > 1) { const B = W[c.get(by[1]).type]; text = [`Double check: the ${A[0]} and the ${B[0]} hit the king together, and he has nowhere to run.`, `Двойной шах: ${A[1]} и ${B[1]} бьют короля сразу вдвоём, а бежать некуда.`]; }
  else if (side.includes(by[0])) { // вплотную: король не может побить, потому что фигуру защищают
    const x = new Chess(c.fen()); x.remove(K); const g = W[x.attackers(by[0], op).map(s => c.get(s).type).sort((p, q) => COST[p] - COST[q])[0]];
    text = [`The ${A[0]} stands right next to the king, and he cannot take it: the ${g[0]} protects it.`, `${a} вплотную к королю, а взять ${A[4] ? 'её' : 'его'} нельзя: прикрывает ${g[1]}.`];
  } else if (!cut.length) text = [`The ${A[0]} hits the king, and his own pieces block every way out.`, `${a} бьёт короля, а все пути ему закрыли свои же фигуры.`];
  else if (own.length) text = [`The ${A[0]} hits the king. Some squares around him are taken, the rest are under attack.`, `${a} бьёт короля. Часть клеток вокруг занята, остальные под ударом.`];
  else text = [`The ${A[0]} hits the king, and every square around him is under attack.`, `${a} бьёт короля, а все клетки вокруг под ударом.`];
  return { king: K, by, cut, text };
}

// кого бьёт фигура, стоящая на клетке from: сначала самые дорогие
export const targets = (c, from) => { const me = c.get(from).color; return c.board().flat().filter(p => p && p.color !== me && c.attackers(p.square, me).includes(from)).map(p => p.type).sort((a, b) => COST[b] - COST[a]); };

// чем закончилась задача на выигрыш фигуры. Отдельно описаны те, где добыча пришла не с двойного удара
const WAVE = ['A fork: the knight hit the king and the queen at once. The rook had to take it, and now the rook is yours.', 'Вилка: конь напал сразу на короля и ферзя. Ладье пришлось его побить, и теперь она твоя.'];
const OWN = {
  rVlWE: WAVE, PsDiH: WAVE,
  HIowm: ['The rook had to cover its king and left the queen behind it unprotected. Your prize: the queen.', 'Ладье пришлось закрыть короля, и ферзь за ней остался без защиты. Твоя добыча: ферзь.'],
  RxvZI: ['A pin: the queen could not leave, because the king stood behind her. Your prize: the queen.', 'Связка: ферзь не мог уйти, ведь за ним стоял король. Твоя добыча: ферзь.'],
  cRnCi: ['A pin: the bishop on f1 is stuck in front of its king. Next comes the rook to f1, and it is mate.', 'Связка: слон на f1 прикован к своему королю. Дальше ладья бьёт на f1, и это мат.'],
};
export function prize(id, theme, t, hits, won) {
  if (OWN[id]) return OWN[id]; const Z = W[won];
  if (theme === 'skewer') return [`A skewer: the king stepped aside, and the ${Z[0]} was standing behind him. Your prize!`, `Сквозной удар: король отошёл, а за ним ${Z[4] ? 'стояла' : 'стоял'} ${Z[1]}. Это твоя добыча!`];
  const rest = [...hits]; if (rest.includes(won)) rest.splice(rest.indexOf(won), 1); const a = rest[0], b = hits.includes(won) ? won : rest[1], A = W[t];
  return [`A fork: the ${A[0]} attacked ${a === b ? `two ${W[a][0]}s` : `the ${W[a][0]} and the ${W[b][0]}`} at once. Your prize: the ${Z[0]}.`, `Вилка: ${A[1]} ${A[4] ? 'напала' : 'напал'} сразу на ${a === b ? TWO[a] : `${W[a][2]} и ${W[b][2]}`}. Твоя добыча: ${Z[1]}.`];
}

// подсказка: сначала чем ходить, потом куда
export function hint(m, full) {
  const A = W[m.piece]; if (!full) return [`Move the ${A[0]}`, `Ходи ${A[3]}`];
  if (m.isKingsideCastle() || m.isQueensideCastle()) return ['Castle: king two squares over', 'Рокировка: король на две клетки'];
  if (m.promotion) return [`Pawn to ${m.to}, become a ${W[m.promotion][0]}`, `Пешка на ${m.to}, стань ${W[m.promotion][3]}`];
  return m.captured ? [`${up(A[0])} takes on ${m.to}`, `${up(A[1])} бьёт на ${m.to}`] : [`${up(A[0])} to ${m.to}`, `${up(A[1])} на ${m.to}`];
}
// бешеная ладья из ролика: куда ей встать, когда король на клетке k. Спасает только шах вплотную, у остальных ходов ничьей нет
export const chased = k => ({ a1: ['b1', 'a2'], b1: ['b2'] }[k] || ['b' + k[1]]);
// голодная ладья из ролика: куда ей идти с клетки r. Пока король в углу, можно отойти и поесть: шах даст слон. Иначе обратно на g7, там он её защищает
export const meal = (c, r) => { const food = ['f7', 'b7', 'a7'].find(s => c.get(s)?.color === 'b'); return king(c, 'b') === 'h8' ? food || 'g5' : r === 'g5' && !food ? 'h5' : 'g7'; };
export const take = (t, to) => (t ? [`Take the ${W[t][0]}`, `Побей ${W[t][2]}`] : [`Go to ${to}`, `Иди на ${to}`]);

// зачем такой ход в партии: c — позиция до хода
export function why(c, m) {
  const A = W[m.piece], op = other(m.color), n = c.history().length, hit = c.attackers(m.from, op).map(s => c.get(s).type);
  if (m.san.endsWith('#')) return ['It is checkmate!', 'Это мат!'];
  if (c.isCheck()) return ['Your king is in check.', 'Твоему королю шах.'];
  if (m.captured) return [`Take the ${W[m.captured][0]}.`, `Забирай ${W[m.captured][2]}.`];
  if (m.promotion) return ['Time for a crown.', 'Пора за короной.'];
  if (m.isKingsideCastle() || m.isQueensideCastle()) return ['Hide the king.', 'Спрячь короля.'];
  if (hit.length && !'pk'.includes(m.piece) && (!c.attackers(m.from, m.color).length || hit.some(t => COST[t] < COST[m.piece]))) return [`Save the ${A[0]}, it is under attack.`, `Спасай ${A[2]}, на ${A[4] ? 'неё' : 'него'} напали.`];
  if (m.san.endsWith('+')) return ['Check!', 'Шах!'];
  if (n < 24 && 'nb'.includes(m.piece) && m.from[1] === (m.color === 'w' ? '1' : '8')) return ['Bring your pieces into the game.', 'Выводи фигуры в игру.'];
  if (n < 12 && m.piece === 'p' && /[de][45]/.test(m.to)) return ['Take the centre.', 'Займи центр доски.'];
  return ['', ''];
}
