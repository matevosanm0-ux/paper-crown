import json
G='''This pawn is one step away from becoming a queen.|Этой пешке один шаг до ферзя.
And if he does it... he loses the game.|Но если он его сделает, партия проиграна.
His name is Pip.|Его зовут Пип.
The smallest piece on the board.|Самая маленькая фигура на доске.
He has one dream: a real crown.|У него одна мечта: настоящая корона.
This one... is paper.|Эта... из бумаги.
Everyone laughed at him.|Все над ним смеялись.
But Pip kept walking.|Но Пип шёл вперёд.
One square. Then another. All the way here.|Клетка. Ещё одна. И вот он почти дошёл.
Now look at his king.|Теперь посмотри на его короля.
Next move, this rook slides right here.|Следующим ходом эта ладья встанет сюда.
And that's checkmate.|И это мат.
So Pip has exactly one move.|У Пипа ровно один ход.
He becomes a queen?|Станет ферзём?
The rook slides in. Checkmate. It's over.|Ладья подходит. Мат. Конец.
Rewind!|Перемотка!
Because Pip can become something else.|Ведь Пип может стать кем-то другим.
And win the whole game, right now, in one move.|И выиграть прямо сейчас, одним ходом.
A rook? A bishop? Or a knight?|Ладья? Слон? Или конь?
What should Pip become?|Кем стать Пипу?
Make the move yourself.|Сделай ход сам.'''.split('\n')
w=json.load(open('words.json')); n=0; o=[]
for g in G:
    en,ru=g.split('|'); c=len(en.split()); o.append([ru,w[n][1],w[n+c-1][2]]); n+=c
assert n==len(w)
for i,x in enumerate(o): x[2]=round(min(x[2]+.5,o[i+1][1] if i+1<len(o) else 37.2),2)
json.dump(o,open('ru.json','w'),ensure_ascii=False)
ts=lambda t:f'{int(t//3600):02}:{int(t%3600//60):02}:{int(t%60):02},{int(round(t%1*1000))%1000:03}'
open('out/pip-01-ru.srt','w').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(b)}\n{r}\n' for i,(r,a,b) in enumerate(o)))
import sys; R=sys.argv[1]; f='[0:v]null[v0];'; 
for i,(r,a,b) in enumerate(o): f+=f"[v{i}][{i+2}:v]overlay=0:1590:enable='between(t,{a},{b-.01:.2f})'[v{i+1}];"
open(R+'/f.txt','w').write(f+'[v21]scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p[vo]'); print(len(o))
