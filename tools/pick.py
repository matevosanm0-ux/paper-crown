import json, chess, random
seen=set(); random.seed(8); R=json.load(open('../data/daily_raw.json')); T=[[],[],[]]
def ok(p):
    b=chess.Board(p[1])
    for m in p[2].split():
        mv=chess.Move.from_uci(m)
        if mv not in b.legal_moves: return False
        b.push(mv)
    return True
for p in R:
    r=int(p[3]); th=p[7].split(); n=len(p[2].split())
    if 'underPromotion' in th or p[0] in seen or 'enPassant' in th: continue
    seen.add(p[0])
    if r<=750 and 'mateIn1' in th and n==2: T[0].append(p)
    elif 700<=r<=900 and n==4 and ('mateIn2' in th or 'fork' in th or 'hangingPiece' in th): T[1].append(p)
    elif 950<=r<=1150 and n==4 and any(x in th for x in('mateIn2','fork','skewer','pin')): T[2].append(p)
print([len(t) for t in T]); out=[]
KEY=['mateIn1','mateIn2','fork','skewer','pin','hangingPiece']
sel=[]
for t in T:
    t.sort(key=lambda p:-int(p[5])*1000-min(int(p[6]),30000)/100); t=t[:900]; random.shuffle(t); sel.append([p for p in t if ok(p)][:90])
for d in range(90):
    out.append([[p[0],p[1],p[2],int(p[3]),next((k for k in KEY if k in p[7].split()),'')] for p in (s[d] for s in sel)])
open('../app/puzzles.js','w').write('// Задачи из открытой базы Lichess (CC0): [id, FEN, ходы, рейтинг, тема]\nexport const DAILY = [\n'+',\n'.join(json.dumps(x,separators=(',',':')) for x in out)+'\n];\n')
