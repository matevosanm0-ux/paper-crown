# vo_raw.wav -> vo.wav: срезает прочитанную вслух подсказку в начале и ставит свои паузы
import subprocess,re,numpy as np,wave
SR=48000; START=4.90; TEMPO=1.12
raw=subprocess.run(['ffmpeg','-v','error','-i','vo_raw.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.float32)
log=subprocess.run(['ffmpeg','-hide_banner','-i','vo_raw.wav','-af','silencedetect=noise=-38dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
# (начало паузы в исходнике, новая длина): длинные паузы только там, где на экране есть действие
keep={6.28:.20,7.26:.16,8.20:.44,9.75:.22,10.60:.36,12.82:.22,15.51:.44,19.30:.40,20.60:.42,22.14:.40,24.67:.46,30.01:.28,33.18:.30,34.89:.28,37.11:.46,39.54:.46,41.30:.26,42.39:.95,44.25:.24,46.43:.46,47.77:.30}
out=[]; pos=START; used=0
for s,e in zip(st,en):
    if e<START+.2: continue
    k=min(keep,key=lambda k:abs(k-s)); L=keep[k] if abs(k-s)<.06 else min(e-s,.24); used+=abs(k-s)<.06; L=min(L,e-s)
    out.append(a[int(pos*SR):int((s+L/2)*SR)]); pos=e-L/2
out.append(a[int(pos*SR):]); assert used==len(keep),used
f=int(.006*SR); r=np.linspace(0,1,f)
for i,x in enumerate(out):
    x=x.copy(); x[:f]*=r; x[-f:]*=r[::-1]; out[i]=x
y=np.concatenate(out); w=wave.open('vo_cut.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','vo_cut.wav','-af',f'atempo={TEMPO},highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000','vo.wav'],check=True)
print('вырезано до',round(len(y)/SR,2),'с, итог',round(len(y)/SR/TEMPO,2),'с')
