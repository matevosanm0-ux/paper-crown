import zstandard, io, csv, json
f=open('../data/puzzles.csv.zst','rb'); r=io.TextIOWrapper(io.BufferedReader(zstandard.ZstdDecompressor().stream_reader(f),1<<22),encoding='utf8')
next(r); under=[]; daily=[]
for line in r:
    u='underPromotion' in line
    e=('mateIn1' in line or 'mateIn2' in line or 'fork' in line or 'hangingPiece' in line or 'pin' in line or 'skewer' in line)
    if not(u or e): continue
    p=line.rstrip('\n').split(',')
    rating=int(p[3]); pop=int(p[5]); n=int(p[6])
    if u and len(p[2].split())<=4: under.append(p)
    if e and rating<=1150 and pop>=95 and n>=3000 or ('mateIn1' in line and rating<=750 and pop>=88 and n>=800): daily.append(p)
json.dump(under,open('../data/under.json','w')); json.dump(daily,open('../data/daily_raw.json','w'))
print(len(under),len(daily))
