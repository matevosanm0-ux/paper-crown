import json, chess
U=json.load(open('../data/under.json')); out=[]
for p in U:
    b=chess.Board(p[1]); mv=p[2].split(); b.push_uci(mv[0]); m=chess.Move.from_uci(mv[1])
    if m.promotion!=chess.KNIGHT: continue
    c=b.copy(); c.push(m); mate=c.is_checkmate()
    if not mate: continue
    q=b.copy(); q.push(chess.Move(m.from_square,m.to_square,chess.QUEEN))
    # после ферзя чёрные ставят мат или пат
    lose=any((q.push(x),q.is_checkmate(),q.pop())[1] for x in list(q.legal_moves)); stale=q.is_stalemate()
    others=sum(1 for x in b.legal_moves if x!=m and (b.push(x),b.is_checkmate(),b.pop())[1])
    out.append((len(b.piece_map()),lose,stale,others,b.fen(),m.uci(),p[0],p[3]))
out.sort(key=lambda t:(not t[1],t[0])); print(len(out)); 
for t in out[:14]: print(t)
