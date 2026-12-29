import numpy as np, wave, subprocess
SR=48000; DUR=37.4; N=int(DUR*SR); rng=np.random.default_rng(7)
mus=np.zeros((N+SR*3,2)); sfx=np.zeros((N+SR*3,2))
NOTE={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
f=lambda n:440*2**((NOTE[n[:-1]]+12*(int(n[-1])+1)-69)/12)
def put(bus,t,x,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,len(bus)-i)]; bus[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.2; bus[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.2
T=lambda d:np.arange(int(d*SR))/SR
def ease(x,a=.003,r=.02):
    n=int(a*SR); m=int(r*SR); x=x.copy(); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); return x
def pizz(n,d=.55):
    t=T(d); h=f(n); return ease(sum(np.sin(2*np.pi*h*k*(1+.0004*k*k)*t+k)*np.exp(-t*(5+3.2*k))/k**1.15 for k in range(1,10))*.5)
def mar(n,d=.8):
    t=T(d); h=f(n); return ease(np.sin(2*np.pi*h*t)*np.exp(-t*6)+.3*np.sin(2*np.pi*h*3.93*t)*np.exp(-t*19)+.1*np.sin(2*np.pi*h*9.5*t)*np.exp(-t*45),.001)
def glock(n,d=1.4):
    t=T(d); h=f(n); return ease(np.sin(2*np.pi*h*t)*np.exp(-t*3.4)+.4*np.sin(2*np.pi*h*2.76*t)*np.exp(-t*8)+.18*np.sin(2*np.pi*h*5.4*t)*np.exp(-t*16),.001)
def bass(n,d=.5):
    t=T(d); h=f(n); return ease((np.sin(2*np.pi*h*t)+.35*np.sin(4*np.pi*h*t)+.12*np.sin(6*np.pi*h*t))*np.exp(-t*4.5),.004)
def pad(ns,d,trem=0,a=.4,bright=5):
    t=T(d); x=np.zeros(len(t))
    for n in ns:
        for det in (-.003,0,.0035): x+=sum(np.sin(2*np.pi*f(n)*(1+det)*k*t+k*det*900)/k**1.5 for k in range(1,bright+1))
    x*=np.minimum(1,t/a)*np.minimum(1,(d-t)/.25)
    if trem: x*=.62+.38*np.sin(2*np.pi*trem*t)
    return x/len(ns)/3
def brass(n,d,bend=0):
    t=T(d); h=f(n)*(1+bend*(t/d)**2); ph=2*np.pi*np.cumsum(h*(1+.006*np.sin(2*np.pi*5.5*t)))/SR
    return ease(sum(np.sin(ph*k)/k**1.1*(1-np.exp(-t*(26/k))) for k in range(1,8))*.35,.02,.09)
def noise(d,lo,hi):
    n=int(d*SR); X=np.fft.rfft(rng.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR); X*=1/(1+(lo/np.maximum(q,1))**4)/(1+(q/hi)**4); x=np.fft.irfft(X,n); return x/np.abs(x).max()
def kick(): t=T(.32); return ease(np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))*.55))*np.exp(-t*11),.001)
def snap(): return noise(.13,1500,7000)*np.exp(-T(.13)*42)
def shk(): return noise(.07,5000,14000)*np.exp(-T(.07)*60)
def tick(h=1800): t=T(.09); return ease(np.sin(2*np.pi*h*t)*np.exp(-t*75)+.5*np.sin(2*np.pi*h*1.5*t)*np.exp(-t*110),.0005,.01)
def wood(h=210): t=T(.2); return ease(np.sin(2*np.pi*h*t)*np.exp(-t*30)+.6*np.sin(2*np.pi*h*2.4*t)*np.exp(-t*50),.0008)+.35*noise(.2,400,3500)*np.exp(-t*90)
def whoosh(d=.4,up=1): t=T(d); e=np.sin(np.pi*(t/d)**(1.8 if up else .6))**2; return noise(d,400,3500)*e
def boom(d=1.3): t=T(d); return ease(np.sin(2*np.pi*(38*t+16*(1-np.exp(-t*9))*.6))*np.exp(-t*3.2)+.3*noise(d,40,300)*np.exp(-t*7),.001)
def pop(h=520): t=T(.14); return ease(np.sin(2*np.pi*(h*t+h*2.2*t*t))*np.exp(-t*24),.001)
C={'C':['E4','G4','C5'],'F':['F4','A4','C5'],'G':['D4','G4','B4'],'Am':['E4','A4','C5'],'Dm':['F4','A4','D5'],'G7':['F4','G4','B4']}
R={'C':('C3','G2'),'F':('F2','C3'),'G':('G2','D3'),'Am':('A2','E3'),'Dm':('D3','A2'),'G7':('G2','D3')}
def oom(t0,chs,beat=.5,g=.3,drums=0):
    for i,c in enumerate(chs):
        for b in range(2):
            t=t0+(i*2+b)*beat; put(mus,t,bass(R[c][b]),g*1.15)
            for j,n in enumerate(C[c]): put(mus,t+beat/2,pizz(n,.3),g*.42,-.35+.35*j)
            if drums: put(mus,t,kick(),g*1.2*drums); put(mus,t+beat/2,snap(),g*.5*drums,.2)
            for s in range(4): put(mus,t+s*beat/4,shk(),g*(.10 if s%2 else .17),.45)
def mel(seq,ins=mar,g=.24,pan=0):
    for t,n in seq: put(mus,t,ins(n),g,pan)
# 1 зацепка: мелодия поднимается до седьмой ноты и ждёт
oom(0,['C','F','G'],.5,.3); mel([(0,'G4'),(.5,'A4'),(.75,'B4'),(1,'A4'),(1.5,'C5'),(1.75,'A4'),(2,'G4'),(2.25,'A4'),(2.5,'B4')])
put(mus,3.0,pad(['A2','C4','Eb4','Gb4'],1.6,11,.5),.34); put(sfx,3.4,whoosh(.5),.3); put(sfx,4.2,boom(),.75)
# 2 знакомство
oom(4.75,['C','Am','F','G','C'],.5,.27); put(mus,9.75,bass('A2'),.3)
mel([(5.42,'C5'),(5.5,'E5'),(5.62,'G5'),(6.25,'E5'),(6.75,'C5'),(7.25,'A4'),(7.75,'C5'),(8.0,'F5'),(8.5,'E5'),(8.75,'D5'),(9.0,'E5'),(9.25,'G5')])
put(sfx,5.40,pop(420),.4); put(sfx,5.95,whoosh(.45),.2)
for i,t in enumerate([6.0,6.12,6.2,6.28]): put(sfx,t+.2,wood(120+i*18),.35,(-.5,.5,-.25,.25)[i])
put(sfx,7.42,whoosh(.3),.16)
for i,n in enumerate(['C6','E6','G6','C7','E7']): put(sfx,8.45+i*.07,glock(n),.11,-.4+.2*i)
put(sfx,10.42,noise(.22,2500,9000)*np.repeat(rng.random(22),480)[:int(.22*SR)]*np.hanning(int(.22*SR)),.4) # бумага
mel([(10.55,'Ab4'),(10.8,'F4'),(11.02,'C4')],mar,.27); put(mus,10.55,pad(['F3','Ab3','C4'],.75,0,.05),.25)
# 3 смех
for i,(t,n) in enumerate([(11.27,'E5'),(11.40,'C5'),(11.53,'A4'),(11.66,'E5'),(11.79,'C5'),(11.92,'A4'),(12.05,'Gb4')]): put(mus,t,mar(n,.3),.3,(-.5,.5)[i%2]); put(mus,t,bass(['C3','Gb2'][i%2],.16),.3); put(sfx,t,pop(300+60*(i%3)),.14,(.5,-.5)[i%2])
# 4 дорога: номер ряда = ступень гаммы
for i in range(15):
    t=12.33+i*.25; put(mus,t,bass('C3' if i%4<2 else 'G2',.22),.26); put(mus,t,shk(),.05,.4)
    if i%2: put(mus,t,pizz('G4',.25),.12)
for t,n in [(14.26,'E5'),(14.96,'F5'),(15.4,'G5'),(15.64,'A5'),(15.9,'B5')]: put(mus,t,mar(n),.34); put(mus,t,glock(n),.1); put(sfx,t,wood(190),.5); put(sfx,t-.27 if t<15 else t-.2,whoosh(.22),.09)
put(mus,15.2,pad(['G3','B3','D4','F4'],1.15,0,.8),.3)
# 5 угроза
put(mus,16.3,pad(['A2','E3','C4','Eb4'],3.9,12,3.2,7),.62); put(sfx,16.28,whoosh(.4),.2); put(sfx,17.5,whoosh(.5),.18)
for i in range(8): put(mus,16.4+i*.5,tick(1500 if i%2 else 1900),.16,.3); put(mus,16.4+i*.5,kick(),.42); put(mus,16.55+i*.5,kick(),.24)
def slide(d): return noise(d,90,900)*np.sin(np.pi*T(d)/d)**.6*(.75+.25*np.sin(2*np.pi*34*T(d)))
put(sfx,18.5,slide(.7),.42,-.2); put(sfx,19.18,wood(110),.6)
def hit(t): put(sfx,t,boom(1.5),.95); put(sfx,t,noise(.5,200,4000)*np.exp(-T(.5)*11),.3); put(mus,t,brass('Eb3',.75,-.03),.34,-.3); put(mus,t,brass('A3',.75,-.03),.3,.3); put(mus,t,brass('A2',.85,-.04),.4)
hit(20.15)
# 6 один ход
for i in range(7): put(mus,21.1+i*.25,tick(2100 if i%2==0 else 1600),.2,(-.3,.3)[i%2])
put(mus,21.1,bass('A2',.9),.25); put(sfx,21.7,pop(560),.4); put(mus,21.7,mar('B4'),.26); put(mus,22.4,mar('B4'),.2)
# 7 ферзь, и сразу мат
put(sfx,22.93,whoosh(.35),.16); put(sfx,23.3,wood(190),.45)
for i,n in enumerate(['C5','E5','G5','C6','E6','G6']): put(mus,23.42+i*.05,glock(n),.2,-.5+.2*i)
for n,p in [('C4',-.3),('E4',0),('G4',.3)]: put(mus,23.42,brass(n,.5),.2,p)
put(mus,23.42,bass('C3',.6),.3); put(sfx,24.0,slide(.42),.5,-.2); put(sfx,24.4,wood(110),.65); hit(24.9)
put(sfx,25.48,wood(95),.75); put(sfx,25.62,wood(120),.3); put(sfx,25.72,wood(140),.18)
for i,(n,d) in enumerate([('Bb3',.2),('A3',.2),('Ab3',.32)]): put(mus,25.66+i*.21,brass(n,d,-.02 if i<2 else -.09),.36)
# 8 перемотка: звук сцены задом наперёд
seg=(mus+sfx)[int(22.9*SR):int(25.95*SR)][::-1].copy(); idx=np.linspace(0,len(seg)-1,int(.9*SR)); rv=np.stack([np.interp(idx,np.arange(len(seg)),seg[:,c]) for c in (0,1)],1)
e=np.minimum(1,np.minimum(np.arange(len(rv)),len(rv)-np.arange(len(rv)))/(.03*SR))[:,None]; mus[int(26.42*SR):int(26.42*SR)+len(rv)]*=.25; sfx[int(26.42*SR):int(26.42*SR)+len(rv)]+=rv*e*.55
t=T(.88); put(sfx,26.42,ease(np.sin(2*np.pi*(500*t+900*t*t))*(.5+.5*np.sign(np.sin(2*np.pi*22*t))),.02,.05),.06); put(sfx,27.3,wood(160),.5)
# 9 кем стать
put(mus,27.35,pad(['F3','C4','E4','B4'],1.75,0,.5),.42)
for t,n in [(28.0,'E5'),(28.2,'G5'),(28.4,'A5'),(28.6,'B5')]: put(mus,t,mar(n),.3); put(sfx,t,pop(480),.25)
# 10 можно выиграть
put(sfx,28.85,whoosh(.3),.2); oom(29.0,['C','F','Am'],.5,.31,.8); put(mus,32.0,bass('G2'),.35); put(mus,32.0,kick(),.3); put(mus,32.0,pad(['G3','B3','F4'],.42,0,.05),.25)
mel([(29.25,'C5'),(29.5,'D5'),(29.72,'G5'),(30.0,'A5'),(30.25,'G5'),(30.5,'F5'),(30.75,'A5'),(31.0,'C6'),(31.25,'B5'),(31.4,'A5'),(31.75,'E5'),(32.0,'B5')],mar,.27); put(mus,29.0,pad(['C4','E4','G4'],1,0,.1),.2); put(mus,30.0,pad(['C4','F4','A4'],1,0,.1),.2); put(mus,31.0,pad(['C4','E4','A4'],1,0,.1),.2)
for t in (29.72,31.2,31.4): put(sfx,t,pop(560),.32)
# 11 варианты
for t,c,n in [(32.5,'C','E5'),(33.1,'F','A5'),(33.78,'G','B5')]:
    put(sfx,t-.12,whoosh(.2),.14); put(sfx,t,pop(500),.35); put(mus,t,bass(R[c][0],.4),.4); put(mus,t,kick(),.4); put(mus,t,mar(n),.3)
    for j,x in enumerate(C[c]): put(mus,t,pizz(x),.2,-.4+.4*j)
    for q in (.2,.4): put(mus,t+q,tick(1800),.12)
# 12 концовка без разрешения: последняя нота ждёт начала ролика
put(sfx,34.42,whoosh(.25),.14); oom(34.4,['F','G','G7'],.5,.29,.6); mel([(34.5,'A4'),(34.65,'C5'),(34.9,'A4'),(35.4,'B4'),(35.65,'D5'),(35.8,'G5'),(36.15,'F5'),(36.4,'G4'),(36.65,'A4'),(36.9,'B4')]); put(sfx,35.8,pop(560),.32); put(sfx,36.85,whoosh(.55),.16)
# короткая реверберация
def rev(x,g):
    n=int(.9*SR); ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*7.5)[:,None]; L=2**21; y=np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(x)]; return x+y*g/np.sqrt(n)*3
mus=rev(mus,.16)[:N]; sfx=rev(sfx,.10)[:N]
raw=subprocess.run(['ffmpeg','-v','error','-i','vo.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; v=np.frombuffer(raw,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
b=int(.02*SR); env=np.sqrt(np.convolve(v**2,np.ones(b)/b,'same')); k=np.convolve((env>.02).astype(float),np.hanning(int(.22*SR))/np.hanning(int(.22*SR)).sum(),'same')
duck=1-.52*np.clip(k*1.3,0,1); ds=1-.25*np.clip(k*1.3,0,1)
def tame(x,th): p=np.abs(x).max(1); g=np.where(p>th,(th+(p-th)*.3)/np.maximum(p,1e-9),1); return x*g[:,None]
mix=v[:,None]*1.5+tame(mus,.5)*duck[:,None]*.62+tame(sfx,.6)*ds[:,None]*.62
q=int(.012*SR); mix[-q:]*=np.linspace(1,0,q)[:,None]
def save(p,x): w=wave.open(p,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close()
pk=np.abs(mix).max(); save('mix_raw.wav',mix/pk*.95)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); sp=k>.5
print('пик',round(pk,2),'| голос',round(rms(v[sp]*1.5),1),'музыка под голосом',round(rms((mus*duck[:,None]*.62)[sp]),1),'эффекты под голосом',round(rms((sfx*ds[:,None]*.62)[sp]),1))
