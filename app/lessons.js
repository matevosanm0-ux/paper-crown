// Тексты: [английский, русский]
// say     — реплика
// collect — провести фигуру hero по звёздам stars и снять фигуры foes не больше чем за max ходов
// tap     — найти все клетки targets
// quiz    — выбрать ответ
// move    — сделать ход в позиции fen: goal 'mate' | 'check' | 'any' | список ходов; line — ответы соперника
//           first — ход соперника, который доска показывает сама перед твоим
//           в quiz и move: hero — где стоит Пип в короне, shade — клетка с тенью пешки
// chase   — погоня бешеной ладьи: n шахов подряд, потом король сдаётся и берёт ладью
// feast   — обед голодной ладьи с клетки from: каждый ход с шахом, ферзь — десерт и конец обеда; real — сколько она съела в настоящей партии
const say = (who, mood, en, ru, x = {}) => ({ k: 'say', who, mood, text: [en, ru], ...x });
const collect = (pos, hero, stars, max, en, ru, x = {}) => ({ k: 'collect', pos, hero, stars, max, text: [en, ru], ...x });
const tap = (pos, targets, en, ru, x = {}) => ({ k: 'tap', pos, targets, text: [en, ru], ...x });
const quiz = (fen, opts, en, ru, x = {}) => ({ k: 'quiz', fen, opts, text: [en, ru], ...x });
const move = (fen, goal, en, ru, x = {}) => ({ k: 'move', fen, goal, text: [en, ru], ...x });
const A = (ok, en, ru) => ({ ok, text: [en, ru] });

// задачи из роликов: одна и та же позиция стоит и в уроке, и на экране «Видео»
const CHOICE = { id: 'pip', icon: 'boss', name: ["Pip's move", 'Ход Пипа'], title: ["Pip's choice", 'Выбор Пипа'],
  end: { h: ['Pip won his own way', 'Пип победил по-своему'], p: ['He gave up the crown and saved everyone. Want to learn to see moves like this?', 'Он отказался от короны и спас всех. Хочешь научиться видеть такие ходы?'], to: 'choice',
    share: ['This pawn is one step from becoming a queen. And that move loses the game! What would you do?', 'Пешка в одном шаге от ферзя. И этот ход проигрывает партию! А как сыграешь ты?'] },
  steps: [
    { k: 'move', pip: 1, hero: 'f7', fen: '8/3p1P1R/2p1k3/3nP3/3PK3/1r6/8/8 w - - 1 43', goal: ['f8=N#'],
      text: ['One step to the crown. But Black is about to give mate with the rook on e3. Move Pip and choose who he becomes.', 'До короны один шаг, но чёрные грозят матом: ладья на e3. Сходи Пипом и выбери, кем он станет.'],
      ok: ['Checkmate! Pip never got the crown. He got the win. This position is from a real game.', 'Мат! Короны Пип не получил. Зато он выиграл партию. Эта позиция — из настоящей игры.'],
      wrong: { '*': ['The rook slides to e3. Checkmate, White loses. Rewind and choose again.', 'Ладья приходит на e3. Мат, белые проиграли. Отмотай назад и выбери ещё раз.'] }, punish: 'Re3#' },
  ] };
const SHADOW = {
  end: { h: ['The shadow is caught', 'Тень поймана'], p: ['That was en passant. Many beginners are sure this move is illegal. Want to learn more moves like this?', 'Это было взятие на проходе. Многие новички уверены, что так ходить нельзя. Хочешь узнать ещё такие ходы?'], to: 'shadow',
    share: ['This move looks illegal. But it is checkmate! Can you find it?', 'Кажется, что так ходить нельзя. Но это мат! Найдёшь этот ход?'] },
  step: move('8/1R4p1/5k1p/5B1P/1p3KPB/5P2/brn5/8 b - - 2 48', ['hxg6#'], 'A real game. The black pawn jumped, blocked the bishop and gave you check. What do you play?', 'Настоящая партия. Чёрная пешка прыгнула, закрылась от слона и объявила тебе шах. Что сыграешь?', { first: 'g5+', hero: 'h5',
    ok: ['Checkmate, and it is legal! The move is called en passant, French for "in passing".', 'Мат, и всё по правилам! Такой ход называется взятием на проходе, по-французски en passant.'],
    wrong: { '*': ['The shadow is gone, and the mate went with it. Rewind and look at Pip.', 'Тень исчезла, и мат вместе с ней. Отмотай назад и посмотри на Пипа.'] } }) };

export const LEVELS = [
  { id: 1, name: ['Meet your army', 'Твоя армия'], won: ['Now you know how every piece moves.', 'Теперь ты знаешь, как ходит каждая фигура.'], lessons: [
    { id: 'pawn', icon: 'p', name: ['Pip', 'Пешка'], title: ['Pip the pawn', 'Пешка Пип'], steps: [
      say('p', 'smile', "Hi, I'm Pip. I'm the smallest piece on the board, and one day I'm going to be a queen. For now the crown is paper.", 'Привет, я Пип. Я самая маленькая фигура на доске, но однажды стану ферзём. Корона пока бумажная.'),
      collect('Pe3', 'e3', ['e4'], 1, "I walk straight ahead, one square at a time. Tap the star and I'll step there.", 'Я хожу прямо вперёд, по одной клетке. Нажми на звезду, и я шагну туда.'),
      collect('Pd2', 'd2', ['d4'], 1, 'On my very first move I may go two squares. Get the star in one move.', 'Самым первым ходом я могу шагнуть сразу на две клетки. Возьми звезду за один ход.'),
      collect('Pd4 re5', 'd4', [], 1, 'I capture sideways: one square diagonally forward. Grab that rook.', 'А бью я наискосок, на одну клетку вперёд. Забери эту ладью.'),
      tap('Pd4 nc5 bd5 re5', ['c5', 'e5'], 'Which pieces can I capture? Tap them all.', 'Кого я могу побить? Нажми на всех.', { from: 'd4', ok: ['Right. The one in front of me just blocks the road.', 'Верно. Тот, кто стоит прямо передо мной, просто мешает пройти.'] }),
      collect('Pb2 nc3 bd4', 'b2', ['d5'], 3, 'Take both pieces and reach the star in three moves.', 'Побей обе фигуры и дойди до звезды за три хода.'),
      say('p', 'joy', 'If I reach the last row, I turn into a queen, a rook, a bishop or a knight. Remember this: it will decide a game soon.', 'Если я дойду до последнего ряда, то превращусь в ферзя, ладью, слона или коня. Запомни: скоро это решит партию.'),
    ] },
    { id: 'rook', icon: 'r', name: ['Rook', 'Ладья'], title: ['Rocky the rook', 'Ладья Рокки'], steps: [
      say('r', 'smile', "I'm Rocky. I go straight: up, down, left or right, as far as the road is clear.", 'Я Рокки. Хожу только прямо: вверх, вниз, влево и вправо, пока дорога свободна.'),
      collect('Ra1', 'a1', ['a8'], 1, 'From one end of the board to the other in a single move.', 'С одного края доски на другой за один ход.'),
      collect('Ra1', 'a1', ['a5', 'h5'], 2, 'Two stars, two moves.', 'Две звезды, два хода.'),
      tap('Rd4 Pd6 nd7 bg4 pd1 nf6', ['g4', 'd1'], "I can't jump over anyone. Which pieces can I capture?", 'Прыгать через других я не умею. Кого я могу побить?', { from: 'd4', ok: ['Exactly. My own pawn on d6 protects the knight behind it.', 'Точно. Конь на d7 спрятался за моей же пешкой.'] }),
      collect('Rh1 Pe6', 'h1', ['h7', 'b7', 'b2'], 3, 'Three stars, three moves. Find the order.', 'Три звезды, три хода. Найди порядок.'),
    ] },
    { id: 'bishop', icon: 'b', name: ['Bishop', 'Слон'], title: ['Dia the bishop', 'Слон Диа'], steps: [
      say('b', 'smile', "I'm Dia. Diagonals only, any distance. Straight lines are boring.", 'Я Диа. Хожу только по диагонали, на любое расстояние. Прямые линии скучные.'),
      collect('Bc1', 'c1', ['h6'], 1, 'Slide to the star in one move.', 'Доберись до звезды за один ход.'),
      collect('Bf1', 'f1', ['b5', 'e8'], 2, 'Bounce off the edge: two stars, two moves.', 'Отскочи от края: две звезды, два хода.'),
      tap('Bc1', ['a4', 'e4'], 'I spend my whole life on one colour. Tap the stars I will never reach.', 'Я всю жизнь живу на клетках одного цвета. Нажми на звёзды, до которых я никогда не доберусь.', { from: 'c1', show: ['h6', 'a4', 'e4', 'g5', 'b2'], ok: ['Yes. That is why you start with two bishops, one for each colour.', 'Да. Поэтому в начале партии слонов два: по одному на каждый цвет.'] }),
      collect('Ba1', 'a1', ['d4', 'g1', 'h2'], 3, 'Three stars in three moves.', 'Три звезды за три хода.'),
    ] },
    { id: 'queen', icon: 'q', name: ['Queen', 'Ферзь'], title: ['Reina the queen', 'Ферзь Рейна'], steps: [
      say('q', 'smug', 'Rook plus bishop equals me. I am Reina, the strongest piece on the board.', 'Ладья плюс слон, и получаюсь я. Рейна, самая сильная фигура на доске.'),
      collect('Qd1', 'd1', ['d5', 'h1'], 2, 'First like a rook, then like a bishop.', 'Сначала как ладья, потом как слон.'),
      tap('Qd4 rd8 bh8 nb2 pf5 na5 rg4', ['d8', 'h8', 'b2', 'g4'], 'Who is in danger? Tap everyone I can capture right now.', 'Кто в опасности? Нажми на всех, кого я могу побить прямо сейчас.', { from: 'd4', ok: ['Four targets at once. That is why everyone is afraid of her.', 'Четыре цели сразу. Поэтому её все и боятся.'] }),
      collect('Qa1', 'a1', ['a7', 'g7', 'g1'], 3, 'Three stars, three moves.', 'Три звезды, три хода.'),
      collect('Qd1 pd7 ng7 bg4 rc4', 'd1', [], 4, 'Lunch time. Take all four pieces in four moves.', 'Время обеда. Забери все четыре фигуры за четыре хода.'),
    ] },
    { id: 'knight', icon: 'n', name: ['Knight', 'Конь'], title: ['Hop the knight', 'Конь Хоп'], steps: [
      say('n', 'joy', "I'm Hop! I move like the letter L: two squares one way, one square to the side. And I jump over everybody!", 'Я Хоп! Хожу буквой Г: две клетки прямо и одна вбок. И прыгаю через всех!'),
      collect('Nb1', 'b1', ['c3'], 1, 'One jump to the star.', 'Один прыжок до звезды.'),
      collect('Ng1 Pf2 Pg2 Ph2 Rh1 Bf1', 'g1', ['f3'], 1, "Surrounded by friends? No problem, I'll jump.", 'Свои окружили? Не беда, перепрыгну.'),
      tap('Nd4', ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'], 'Find all eight squares I can jump to.', 'Найди все восемь клеток, куда я могу прыгнуть.', { from: 'd4', ok: ['All eight. Notice: I always land on the other colour.', 'Все восемь. Заметь: я всегда приземляюсь на другой цвет.'] }),
      collect('Nb1', 'b1', ['c3', 'd5', 'f6'], 3, 'Three stars, three jumps.', 'Три звезды, три прыжка.'),
      collect('Nd4', 'd4', ['d5'], 3, 'The star is right next to me. It still takes three jumps. Find them.', 'Звезда совсем рядом, на соседней клетке. Но до неё три прыжка. Найди их.'),
    ] },
    { id: 'king', icon: 'k', name: ['King', 'Король'], title: ['Leo the king', 'Король Лео'], steps: [
      say('k', 'worry', "I'm Leo. One square in any direction. I'm slow, but if I get trapped, everybody loses.", 'Я Лео. Хожу на одну клетку в любую сторону. Я медленный, но если меня поймают, проиграют все.'),
      collect('Ke1', 'e1', ['f3'], 2, 'Two calm steps to the star.', 'Два спокойных шага до звезды.'),
      tap('Ke4 rd8', ['e3', 'e5', 'f3', 'f4', 'f5'], 'The rook on d8 controls the whole d-file. Tap every square where the king is safe.', 'Ладья на d8 держит всю вертикаль d. Нажми на все клетки, где королю безопасно.', { from: 'e4', ok: ['Right. A king may never step onto an attacked square.', 'Верно. Королю нельзя вставать под удар.'] }),
      move('6k1/5ppp/8/8/8/8/4PrPP/4K3 w - - 0 1', ['Kxf2'], 'The rook came too close and nobody protects it. Take it.', 'Ладья подошла слишком близко, и её никто не защищает. Забери её.'),
      quiz('6k1/5ppp/8/8/7b/8/4PrPP/4K3 w - - 0 1', [A(0, 'Yes, take it', 'Да, забрать'), A(1, 'No, it is protected', 'Нет, она защищена')], 'Now there is a bishop on h4. Can the king take the rook?', 'А теперь на h4 стоит слон. Может ли король забрать ладью?', { ok: ['Right. The bishop guards f2, so the king cannot go there.', 'Верно. Слон держит поле f2, королю туда нельзя.'] }),
    ] },
    { id: 'value', icon: 'boss', name: ['Boss', 'Босс'], title: ['Who costs more?', 'Кто дороже?'], steps: [
      say('q', 'smug', 'Every piece has a price. Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king is priceless.', 'У каждой фигуры есть цена. Пешка 1, конь 3, слон 3, ладья 5, ферзь 9. Король бесценен.'),
      quiz(null, [A(0, 'Good deal', 'Выгодно'), A(1, 'Bad deal', 'Невыгодно')], 'You give a rook and get a bishop. Good deal?', 'Ты отдаёшь ладью и получаешь слона. Выгодно?', { show: ['Rook 5', 'bishop 3'], duo: ['R', 'b'], ok: ['Right: you gave 5 and got 3.', 'Верно: отдал 5, получил 3.'] }),
      move('6k1/5ppp/8/3q4/8/2N3b1/5PPP/6K1 w - - 0 1', ['Nxd5'], 'Two black pieces are hanging. Take the more expensive one.', 'Под боем две чёрные фигуры. Забери ту, что дороже.', { wrong: { hxg3: ['That is only a bishop, 3 points. Look for something bigger.', 'Это всего лишь слон, 3 очка. Есть добыча крупнее.'], fxg3: ['That is only a bishop, 3 points. Look for something bigger.', 'Это всего лишь слон, 3 очка. Есть добыча крупнее.'] } }),
      move('r3k3/pp3ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1', ['Nc7+'], 'Hop can attack the king and the rook with one jump. Find it, then take the rook.', 'Хоп может одним прыжком напасть и на короля, и на ладью. Найди прыжок, потом забери ладью.', { line: ['Kd7', ['Nxa8']], ok: ['That was a fork: one piece, two targets.', 'Это вилка: одна фигура, две цели.'] }),
    ] },
  ] },
  { id: 2, name: ['Check and mate', 'Шах и мат'], won: ['You can give checkmate. Try it in a real game.', 'Ты умеешь ставить мат. Попробуй в настоящей партии.'], lessons: [
    { id: 'check', icon: 'k', name: ['Check', 'Шах'], title: ['Check!', 'Шах!'], steps: [
      say('k', 'shock', 'When somebody attacks me, that is called check. You must save me right away.', 'Когда на меня нападают, это называется шах. Меня нужно спасать сразу.'),
      tap('fen:rnbqk1nr/pppp1ppp/8/4p3/1bP5/3P4/PP2PPPP/RNBQKBNR w KQkq - 0 1', ['b4'], 'White is in check. Tap the attacker.', 'Белым шах. Нажми на того, кто напал.', { ok: ['Yes, the bishop hits the king along the diagonal.', 'Да, слон бьёт короля по диагонали.'] }),
      move('4k3/3p1p2/8/8/8/8/5PPP/R5K1 w - - 0 1', 'check', 'Your turn to scare them. Give check with the rook.', 'Теперь напугай соперника сам. Дай шах ладьёй.'),
      quiz('6k1/5ppp/8/8/8/5n2/5PPP/6K1 w - - 0 1', [A(1, 'Yes, it is check', 'Да, это шах'), A(0, 'No, all good', 'Нет, всё спокойно')], 'Is the white king under attack?', 'Белый король под ударом?', { ok: ['Yes. A knight reaches over the pawns.', 'Да. Конь достаёт короля через пешки.'] }),
    ] },
    { id: 'escape', icon: 'k', name: ['Escape', 'Спасение'], title: ['Three ways to escape', 'Три способа спастись'], steps: [
      say('k', 'worry', 'There are only three ways out of check: run, block, or capture the attacker.', 'От шаха есть всего три спасения: убежать, закрыться или побить нападающего.'),
      move('4r1k1/5ppp/8/8/8/8/3P1P2/4K3 w - - 0 1', 'any', 'Way one: run. Move the king to a safe square.', 'Способ первый: убежать. Уведи короля на безопасную клетку.'),
      move('6k1/5ppp/8/1B6/8/8/5PPP/r5K1 w - - 0 1', 'any', 'Way two: block. Put someone between the rook and the king.', 'Способ второй: закрыться. Поставь кого-нибудь между ладьёй и королём.'),
      move('6k1/5ppp/8/4B3/8/8/5PPP/r5K1 w - - 0 1', 'any', 'Way three: capture the attacker.', 'Способ третий: побить того, кто напал.'),
      quiz('6k1/5ppp/8/8/8/5n2/5P1P/6K1 w - - 0 1', [A(0, 'Run', 'Убежать'), A(1, 'Block', 'Закрыться'), A(0, 'Capture', 'Побить')], 'A knight gives check. Which way never works against a knight?', 'Шах дал конь. Какой способ никогда не помогает против коня?', { ok: ['Exactly, a knight jumps over any wall.', 'Точно, конь перепрыгнет любую стену.'] }),
    ] },
    { id: 'mateq', icon: 'q', name: ['Mate', 'Мат'], title: ['Mate with the queen', 'Мат ферзём'], steps: [
      say('q', 'smug', 'Checkmate is a check with no way out. No running, no blocking, no capturing. Game over.', 'Мат — это шах, от которого нет спасения. Не убежать, не закрыться, не побить. Партия окончена.'),
      move('6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', 'mate', 'The king is locked in by his own pawns. Checkmate in one move.', 'Короля заперли собственные пешки. Поставь мат в один ход.'),
      move('7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', 'mate', 'Stand right in front of the king, with your own king behind you.', 'Встань вплотную к королю, а свой король пусть прикроет.', { hint: 'g7' }),
      move('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1', 'mate', 'The most famous beginner mate. The weak square is f7.', 'Самый известный мат новичков. Слабое место — поле f7.'),
      move('5rk1/5ppp/8/8/3Q4/2B5/5PPP/6K1 w - - 0 1', 'mate', 'Queen in front, bishop behind her. Finish it.', 'Ферзь впереди, слон за ним. Закончи партию.'),
    ] },
    { id: 'mater', icon: 'r', name: ['Rooks', 'Ладьи'], title: ['Rooks and a knight', 'Ладьи и конь'], steps: [
      say('r', 'smile', 'Two rooks work like a lawnmower: one holds a row, the other one gives check.', 'Две ладьи работают как газонокосилка: одна держит ряд, другая даёт шах.'),
      move('4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1', 'mate', 'One rook already holds the seventh row. Mate in one.', 'Одна ладья уже держит седьмой ряд. Мат в один ход.'),
      move('3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1', 'mate', 'The black rook guards the back row. Remove it with mate.', 'Чёрная ладья охраняет последний ряд. Сними её с матом.'),
      move('6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', 'mate', 'The king is buried under his own pieces. Only a knight can get through.', 'Короля завалили свои же фигуры. Пробраться сможет только конь.'),
    ] },
    { id: 'stale', icon: 'k', name: ['Stalemate', 'Пат'], title: ['The stalemate trap', 'Ловушка: пат'], steps: [
      say('p', 'worry', 'The saddest thing in chess: you are winning, but the enemy has no moves and is not in check. That is stalemate. A draw.', 'Самое обидное в шахматах: ты выигрываешь, но сопернику некуда ходить, а шаха нет. Это пат. Ничья.'),
      quiz('7k/5Q2/8/6K1/8/8/8/8 b - - 0 1', [A(0, 'Checkmate', 'Мат'), A(1, 'Stalemate', 'Пат'), A(0, 'Game goes on', 'Игра идёт')], "It is Black's move. What is this?", 'Ход чёрных. Что на доске?', { ok: ['Stalemate. The king is not attacked, but he has nowhere to go.', 'Пат. Короля никто не атакует, но идти ему некуда.'] }),
      move('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', 'mate', 'Give mate, not stalemate. Careful!', 'Поставь мат, а не пат. Осторожно!', { wrong: { Qc7: ['Stalemate! The king has no moves, but there is no check. Draw.', 'Пат! Ходов у короля нет, но и шаха нет. Ничья.'] } }),
      move('7k/8/6K1/8/8/8/8/3R4 w - - 0 1', 'mate', 'Same idea with a rook.', 'То же самое ладьёй.'),
    ] },
    { id: 'castle', icon: 'r', name: ['Castling', 'Рокировка'], title: ['Castling', 'Рокировка'], steps: [
      say('r', 'joy', 'Once per game Leo and I can move together. He steps two squares, I jump over him. He is safe, I am in the fight.', 'Раз за партию мы с Лео ходим вдвоём. Он делает два шага, я перепрыгиваю через него. Он в домике, а я уже в игре.'),
      move('r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1', ['O-O'], 'Hide the king: move him two squares toward the near rook.', 'Спрячь короля: передвинь его на две клетки к ближней ладье.'),
      move('r3k2r/pppq1ppp/2npbn2/4p3/4P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ['O-O-O'], 'Now to the other side, toward the far rook.', 'Теперь в другую сторону, к дальней ладье.'),
      quiz('r3k2r/pppp1ppp/8/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1', [A(0, 'Yes', 'Да'), A(1, 'No', 'Нет')], 'The king is in check. Can he castle now?', 'Королю шах. Можно ли сейчас рокироваться?', { ok: ['Right. You cannot castle out of check. First deal with the attack.', 'Верно. Из-под шаха рокироваться нельзя. Сначала отбей нападение.'] }),
    ] },
    { id: 'passant', icon: 'gh', name: ['The shadow', 'Тень'], title: ['The shadow', 'Тень пешки'], end: SHADOW.end, steps: [
      say('gh', 'joy', "I'm a shadow. When a pawn jumps two squares, I stay on the one it skipped. But only for one move.", 'Я тень. Когда пешка прыгает через клетку, я остаюсь на той, которую она пропустила. Но всего на один ход.'),
      move('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', ['exd6'], 'The black pawn jumped right past me. Put me on its shadow.', 'Чёрная пешка пролетела мимо меня. Поставь меня на её тень.', { first: 'd5', hero: 'e5', ok: ['The shadow is caught, and the real pawn is gone too.', 'Тень поймана, и вместе с ней исчезла настоящая пешка.'],
        wrong: { '*': ['Too late, the shadow is gone. It lives for one move only. Rewind and catch it.', 'Поздно, тень исчезла. Она живёт всего один ход. Отмотай назад и поймай её.'] } }),
      quiz('4k3/8/8/3p4/8/Q7/8/4K3 w - - 0 1', [A(0, 'Yes', 'Да'), A(1, 'No', 'Нет')], 'What if the queen steps onto the shadow? Will the pawn disappear?', 'А если на тень встанет ферзь? Исчезнет ли пешка?', { shade: 'd6', ok: ['Right. For the queen it is just an empty square. Only a pawn can catch a shadow.', 'Верно. Для ферзя это просто пустая клетка. Тень ловит только пешка.'] }),
      quiz('8/4k3/8/3pP3/8/8/4K3/8 w - - 0 1', [A(0, 'Yes', 'Да'), A(1, 'No', 'Нет')], 'The pawn jumped, but White moved the king first. Can I still catch it?', 'Пешка прыгнула, но белые сначала пошли королём. Могу я ещё поймать её?', { hero: 'e5', ok: ['Right, the shadow is gone already. It is now or never.', 'Верно, тень уже исчезла. Здесь только сразу или никогда.'] }),
      SHADOW.step,
    ] },
    CHOICE,
  ] },
];
// новые сверху; end.to — короткий адрес задачи в ссылке ?startapp=; from — день выхода ролика: до него карточки в разделе «Видео» нет, а прямая ссылка работает
export const CLIPS = [
  { id: 'hungry', icon: 'r', look: { gape: .8 }, n: 5, from: '2027-01-07', title: ['The hungry rook', 'Голодная ладья'], about: ['It ate 4 in the real game. Can you eat more?', 'В настоящей партии она съела четыре. А сколько съешь ты?'],
    steps: [{ k: 'feast', from: 'g3', real: 4, cheer: ['Full!', 'Наелась!'], fen: 'r3rnk1/pb3pp1/3ppB1p/7q/1P1P4/4N1R1/P4PPP/4R1K1 w - - 0 26',
      text: ['Only the rook moves, and every move must be a check. Eat all you can, and keep the queen for dessert.', 'Ходит только ладья, и каждый ход должен быть с шахом. Ешь всё подряд, а ферзя оставь на десерт.'],
      ok: ['Four, just like in the real game! But the rook missed one free snack there. Can you find it?', 'Четыре, как в настоящей партии! Но одну бесплатную закуску ладья там пропустила. Найдёшь её?'],
      best: ['Five! That is more than in the real game. The king never had a choice.', 'Пять! Это больше, чем в настоящей партии. У короля ни разу не было выбора.'],
      quiet: ['That was not a check, so Black has time to defend. Check the king on every move.', 'Это не шах, и чёрные успеют защититься. Каждый ход должен быть с шахом.'],
      lost: ['Nobody guards the rook there, so it got eaten. Next to the king, only g7 is safe.', 'Там ладью никто не защищает, вот её и съели. Рядом с королём безопасна только клетка g7.'],
      early: ['After dessert the meal is over, and there is still food on the board. Rewind and eat more.', 'После десерта обед закончится, а на доске ещё есть еда. Отмотай назад и ешь дальше.'],
      tips: { back: [['Back to the king!', 'Назад к королю!'], ['Stand right next to him again. The bishop guards the rook there, so the king has to run.', 'Встань снова вплотную к нему. Там ладью защищает слон, и королю придётся уйти.']],
        eat: [['Step aside and eat!', 'Отойди и ешь!'], ['When the rook leaves, the bishop behind it gives check. So the rook can take anything in its row.', 'Когда ладья уходит, шах даёт слон у неё за спиной. Поэтому в своём ряду она может съесть что угодно.']],
        near: [['Get closer to the queen!', 'Ближе к ферзю!'], ['The row is empty. Step aside once more, but this time stop right beside the queen.', 'В ряду пусто. Отойди ещё раз, но теперь остановись рядом с ферзём.']],
        end: [['Time for dessert!', 'Пора за десертом!'], ['Nothing else is left to eat with check. Take the queen.', 'Больше с шахом есть нечего. Забирай ферзя.']] } }],
    end: { who: 'R', h: ['The rook is full', 'Ладья наелась'], p: ['Chess players call this trick the windmill. Carlos Torre beat Emanuel Lasker with it in Moscow in 1925. Want to learn more tricks like this?', 'Шахматисты называют этот приём мельницей. Так Карлос Торре обыграл Эмануила Ласкера в Москве в 1925 году. Хочешь узнать ещё такие приёмы?'], to: 'feast',
      share: ['A hungry rook and a king in the corner. In the real game the rook ate 4. Can you eat more?', 'Голодная ладья и король в углу. В настоящей партии она съела четыре. Сможешь больше?'] } },
  { id: 'locked', icon: 'q', n: 4, from: '2027-01-05', title: ['Give away the queen', 'Отдай ферзя'], about: ['He has two queens. You have one, and you win by giving her away.', 'У соперника два ферзя. У тебя один, и победить можно, только отдав его.'],
    steps: [move('5r1k/6pp/p5nN/3QP3/q2P4/6P1/1b5P/2q2NK1 w - - 0 42', ['Qg8+'], 'There is only one empty square next to his king. Put your queen there. Then your knight will finish the game.', 'Рядом с королём только одна пустая клетка. Поставь туда ферзя. А потом партию закончит конь.', { hero: 'd4',
      wrong: { '*': ['He has two queens, so now he wins. Rewind and put your queen right next to the king.', 'У него два ферзя, и теперь побеждает он. Отмотай назад и поставь ферзя вплотную к королю.'] },
      line: ['Rxg8', ['Nf7#']], then: { cap: ['Now the knight: checkmate', 'Теперь конь: поставь мат'], text: ['His own pieces have locked the king in. Which jump gives check?', 'Свои же фигуры заперли короля. Какой прыжок объявит ему шах?'],
        wrong: { Nxg8: ['You took the rook, but the king is free again, and two queens win. Find the jump with check.', 'Ладья съедена, но король снова на свободе, и два ферзя победят. Найди прыжок с шахом.'], '*': ['No check, so Black has time to win. The king is locked in: find the jump that hits him now.', 'Это не шах, и чёрные успеют победить. Король заперт: найди прыжок, который бьёт по нему сразу.'] } },
      ok: ['Checkmate! His own pieces block every way out. He has two queens, you have none, and the win is yours.', 'Мат! Все пути королю закрыли свои же фигуры. У него два ферзя, у тебя ни одного, а победа твоя.'] })],
    end: { who: 'q', h: ['The king is locked in', 'Король заперт'], p: ['Chess players call this a smothered mate. The position is from a real game. Want to learn more tricks like this?', 'Шахматисты называют это спёртым матом. Позиция из настоящей игры. Хочешь узнать ещё такие приёмы?'], to: 'queen',
      share: ['He has two queens, you have one. And you win by giving her away! Can you find how?', 'У него два ферзя, у тебя один. И победить можно, только отдав его! Найдёшь как?'] } },
  { id: 'crazy', icon: 'r', n: 3, title: ['The crazy rook', 'Бешеная ладья'], about: ['White is losing. One rook can save the game.', 'Белые проигрывают. Спасти партию может одна ладья.'],
    steps: [{ k: 'chase', hero: 'h4', n: 6, cheer: ['A draw!', 'Ничья!'], fen: '8/1R2b3/6p1/3p3p/k5pP/8/4r3/2r3BK w - - 12 66',
      text: ['You are White and you are losing. Only your rook can move. Keep checking the king, or Black wins!', 'Ты за белых и проигрываешь. Ходить может только ладья. Шахуй каждым ходом, не дай королю уйти!'],
      ok: ['He took the rook, and White has no moves. No check either, so it is stalemate. The game is saved!', 'Король съел ладью, и ходить белым нечем. Шаха тоже нет, значит это пат. Партия спасена!'],
      quiet: ['That was not a check. The king can rest now, and Black will win. Check him on every move.', 'Это был не шах. Король передохнул, и чёрные победят. Шахуй каждым ходом.'],
      far: ['He got away. Stand right beside him, on his row: if he takes you, it is a draw, so he must run.', 'Король ушёл. Вставай вплотную, в его ряду: если он тебя съест, будет ничья, вот он и убегает.'] }],
    end: { who: 'r', h: ['You saved a lost game', 'Проигранная партия спасена'], p: ['Chess players call this trick the crazy rook. The position is from a real game. Want to learn more tricks like this?', 'Шахматисты называют такую ладью бешеной. Позиция из настоящей игры. Хочешь узнать ещё такие приёмы?'], to: 'rook',
      share: ['White is losing, but one crazy rook can save the game. Can you keep the king running?', 'Белые проигрывают, но одна бешеная ладья может спасти партию. Сможешь загонять короля?'] } },
  { id: 'shadow', icon: 'gh', n: 2, title: ['The shadow', 'Тень пешки'], about: ['This move looks illegal. But it is checkmate.', 'Кажется, что так ходить нельзя. Но это мат.'], steps: [SHADOW.step], end: SHADOW.end },
  { ...CHOICE, n: 1, about: ['One step to the crown. But a queen loses the game.', 'До короны один шаг. Но ферзь проигрывает партию.'] },
];
export const SOON = [
  { id: 3, name: ['Forks and pins', 'Вилки и связки'], row: 'nbqr' },
  { id: 4, name: ['Opening traps', 'Ловушки в дебюте'], row: 'pnbq' },
  { id: 5, name: ['Hunting the king', 'Охота на короля'], row: 'qrnk' },
  { id: 6, name: ['Making a plan', 'Как строить план'], row: 'rpnb' },
  { id: 7, name: ['Endgames', 'Эндшпиль'], row: 'kprp' },
  { id: 8, name: ['The real crown', 'Настоящая корона'], row: 'pkqn' },
];
